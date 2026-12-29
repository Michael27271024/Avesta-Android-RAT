#!/usr/bin/env node
// Avesta — endpoint smoke sweep. Expects a running backend.
// Usage: node tools/smoke-all.mjs http://127.0.0.1 <port> [token]

import { generateKeyPairSync, createPrivateKey, createPublicKey, diffieHellman,
  hkdfSync, createHash, createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "crypto";

const base = process.argv[2] || "http://127.0.0.1";
const port = process.argv[3] || "7744";
const token = process.argv[4] || "";
let root = `${base}:${port}`;
const H = { "Content-Type": "application/json", ...(token ? { "x-avesta-token": token } : {}) };
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name} ${extra}`);
  cond ? pass++ : fail++;
};

// If no explicit port, discover from the runtime file (random port + token).
if (!process.argv[3]) {
  try {
    const fs = await import("fs");
    const rt = JSON.parse(fs.readFileSync("runtime-smoke.json", "utf8"));
    H["x-avesta-token"] = rt.token;
    root = rt.httpUrl;
  } catch { /* ignore */ }
}

// public endpoints
const health = await fetch(`${root}/api/health`).then(r => r.json()).catch(() => ({}));
ok("health.ok", health.ok === true);

const tpl = await fetch(`${root}/api/templates`).then(r => r.json()).catch(() => []);
ok("templates.list", Array.isArray(tpl) && tpl.length >= 3);

// auth-gated
const devices = await fetch(`${root}/api/devices`, { headers: H }).then(r => r.status).catch(() => -1);
ok("devices.authed", devices === 200, `(status ${devices})`);

const noAuth = await fetch(`${root}/api/devices`).then(r => r.status).catch(() => -1);
ok("devices.unauth.rejected", noAuth === 401, `(status ${noAuth})`);

// v2 transport round-trip
const client = (() => {
  const { publicKey, privateKey } = generateKeyPairSync("x25519");
  return { pub: publicKey.export({ type: "spki", format: "der" }), priv: privateKey.export({ type: "pkcs8", format: "der" }) };
})();
const hs = await fetch(`${root}/api/v2/handshake`, { method: "POST", headers: H, body: JSON.stringify({ pub: client.pub.toString("base64") }) }).then(r => r.json()).catch(() => ({}));
ok("v2.handshake", !!hs.session);
const shared = diffieHellman({ privateKey: createPrivateKey({ key: client.priv, format: "der", type: "pkcs8" }), publicKey: createPublicKey({ key: Buffer.from(hs.pub || "", "base64"), format: "der", type: "spki" }) });
const salt = createHash("sha256").update(Buffer.from(hs.pub || "", "base64")).update(client.pub).digest();
const okm = Buffer.from(hkdfSync("sha256", shared, salt, Buffer.from("avesta-v2-transport"), 64));
const enc = okm.subarray(0, 32), mac = okm.subarray(32, 64);
const seal = (obj) => {
  const plain = Buffer.from(JSON.stringify(obj));
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", enc, iv);
  const ct = Buffer.concat([c.update(plain), c.final()]);
  const tag = c.getAuthTag();
  const body = { v: 1, iv: iv.toString("base64"), tag: tag.toString("base64"), ct: ct.toString("base64") };
  const s = JSON.stringify(body);
  const m = createHmac("sha256", mac).update(s).digest("hex");
  return { s, m };
};
if (hs.session) {
  const p = seal({ hello: "smoke" });
  const echo = await fetch(`${root}/api/v2/echo`, { method: "POST", headers: { ...H, "x-avesta-session": hs.session }, body: JSON.stringify(p) }).then(r => r.json()).catch(() => ({}));
  ok("v2.echo", echo && echo.echo && echo.echo.hello === "smoke");
  const bad = { ...p, m: p.m.slice(0, -1) + (p.m.endsWith("0") ? "1" : "0") };
  const tb = await fetch(`${root}/api/v2/echo`, { method: "POST", headers: { ...H, "x-avesta-session": hs.session }, body: JSON.stringify(bad) }).then(r => r.status).catch(() => -1);
  ok("v2.tamper.rejected", tb === 401, `(status ${tb})`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
