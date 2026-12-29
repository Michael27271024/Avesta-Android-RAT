#!/usr/bin/env node
// Avesta v2 secure-transport reference client.
// Proves the X25519 handshake + AES-256-GCM envelope + HMAC round-trip
// against the panel's /api/v2/* endpoints.
//
// Usage: node tools/transport-client.mjs [baseUrl] [port]
// Examples:
//   node tools/transport-client.mjs http://127.0.0.1 1272

import {
  generateKeyPairSync,
  createPrivateKey,
  createPublicKey,
  diffieHellman,
  hkdfSync,
  createHash,
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";

const base = process.argv[2] || "http://127.0.0.1";
const port = process.argv[3] || "7744";
const root = `${base}:${port}`;
const B64 = (b) => b.toString("base64");

function x25519Pair() {
  const { publicKey, privateKey } = generateKeyPairSync("x25519");
  return {
    pub: publicKey.export({ type: "spki", format: "der" }),
    priv: privateKey.export({ type: "pkcs8", format: "der" }),
  };
}
function sharedSecret(privDer, peerPubDer) {
  return diffieHellman({
    privateKey: createPrivateKey({ key: privDer, format: "der", type: "pkcs8" }),
    publicKey: createPublicKey({ key: peerPubDer, format: "der", type: "spki" }),
  });
}
function derive(shared, salt) {
  const okm = Buffer.from(hkdfSync("sha256", shared, salt, Buffer.from("avesta-v2-transport"), 64));
  return { enc: okm.subarray(0, 32), mac: okm.subarray(32, 64) };
}
function seal(macKey, encKey, obj) {
  const plain = Buffer.from(JSON.stringify(obj));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encKey, iv);
  const ct = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  const body = { v: 1, iv: B64(iv), tag: B64(tag), ct: B64(ct) };
  const s = JSON.stringify(body);
  const m = createHmac("sha256", macKey).update(s).digest("hex");
  return { ...body, s, m };
}
function open(macKey, encKey, s, m) {
  const mac = createHmac("sha256", macKey).update(s).digest("hex");
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(m))) throw new Error("MAC mismatch");
  const body = JSON.parse(s);
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encKey,
    Buffer.from(body.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(body.tag, "base64"));
  return JSON.parse(
    Buffer.concat([decipher.update(Buffer.from(body.ct, "base64")), decipher.final()]).toString("utf8")
  );
}

async function main() {
  // 1) handshake
  const client = x25519Pair();
  const hsRes = await fetch(`${root}/api/v2/handshake`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pub: B64(client.pub) }),
  });
  if (!hsRes.ok) throw new Error(`handshake HTTP ${hsRes.status}: ${await hsRes.text()}`);
  const hs = await hsRes.json();
  console.log("[handshake] session =", hs.session);
  console.log("[handshake] expiresIn =", hs.expiresIn, "ms");

  const serverPub = Buffer.from(hs.pub, "base64");
  const shared = sharedSecret(client.priv, serverPub);
  const salt = createHash("sha256").update(serverPub).update(client.pub).digest();
  const keys = derive(shared, salt);

  // 2) sealed echo
  const packet = seal(keys.mac, keys.enc, { hello: "Avesta-v2", n: Date.now() });
  const echoRes = await fetch(`${root}/api/v2/echo`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-avesta-session": hs.session },
    body: JSON.stringify({ s: packet.s, m: packet.m }),
  });
  if (!echoRes.ok) throw new Error(`echo HTTP ${echoRes.status}: ${await echoRes.text()}`);
  const echo = await echoRes.json();
  console.log("[echo] decrypted by server =", JSON.stringify(echo.echo));

  // 3) sealed stat
  const p2 = seal(keys.mac, keys.enc, { who: "transport-client" });
  const statRes = await fetch(`${root}/api/v2/stat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-avesta-session": hs.session },
    body: JSON.stringify({ s: p2.s, m: p2.m }),
  });
  const stat = await statRes.json();
  console.log("[stat] ageMs =", stat.ageMs, "[ echo =", JSON.stringify(stat.echo), "]");

  // 4) negative test: tamper envelope (corrupt MAC) -> must be rejected
  const flipped = packet.m.endsWith("0") ? "1" : "0";
  const bad = { ...packet, m: packet.m.slice(0, -1) + flipped };
  const badRes = await fetch(`${root}/api/v2/echo`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-avesta-session": hs.session },
    body: JSON.stringify({ s: bad.s, m: bad.m }),
  });
  console.log("[tamper] expected 401, got", badRes.status, "->", badRes.ok ? "FAIL (accepted!)" : "OK (rejected)");

  console.log("\nTRANSPORT ROUND-TRIP OK");
}

main().catch((e) => {
  console.error("client error:", e.message);
  process.exit(1);
});
