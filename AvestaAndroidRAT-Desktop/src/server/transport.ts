// Avesta — secure network transport (v2)
// X25519 (ECDH) key agreement + AES-256-GCM authenticated envelopes
// + HMAC-SHA256 message integrity. This is the cryptographic core for
// the device/panel command channel and any out-of-band traffic.

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  createPrivateKey,
  createPublicKey,
  diffieHellman,
  generateKeyPairSync,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "crypto";

const IV_LEN = 12;
const TAG_LEN = 16;
const ENVELOPE_VERSION = 1;

export interface XKeyPair {
  pub: Buffer;
  priv: Buffer;
}

/** Generate an ephemeral X25519 key pair (DER-wrapped). */
export function x25519KeyPair(): XKeyPair {
  const { publicKey, privateKey } = generateKeyPairSync("x25519");
  return {
    pub: publicKey.export({ type: "spki", format: "der" }),
    priv: privateKey.export({ type: "pkcs8", format: "der" }),
  };
}

/** Compute the shared secret from our private key and peer public key. */
export function computeShared(privDer: Buffer, peerPubDer: Buffer): Buffer {
  const priv = createPrivateKey({ key: privDer, format: "der", type: "pkcs8" });
  const pub = createPublicKey({ key: peerPubDer, format: "der", type: "spki" });
  return diffieHellman({ privateKey: priv, publicKey: pub });
}

export function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export interface SessionKeys {
  enc: Buffer; // AES-256-GCM key
  mac: Buffer; // HMAC-SHA256 key
}

/** Derive enc/mac keys from the shared secret + a session salt. */
export function deriveSessionKeys(shared: Buffer, salt: Buffer): SessionKeys {
  const okm = Buffer.from(hkdfSync("sha256", shared, salt, Buffer.from("avesta-v2-transport"), 64));
  return { enc: okm.subarray(0, 32), mac: okm.subarray(32, 64) };
}

export interface Envelope {
  v: number;
  s: string;   // canonical serialized body
  m: string;   // HMAC over s
  iv: string;
  tag: string;
  ct: string;
}

export function seal(macKey: Buffer, encKey: Buffer, obj: unknown): Envelope {
  const plain = Buffer.from(JSON.stringify(obj));
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", encKey, iv);
  const ct = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  const body = {
    v: ENVELOPE_VERSION,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ct: ct.toString("base64"),
  };
  const s = JSON.stringify(body);
  const m = createHmac("sha256", macKey).update(s).digest("hex");
  return { ...body, s, m };
}

/** Open and authenticate an envelope; throws on any tampering. */
export function open(macKey: Buffer, encKey: Buffer, s: string, m: string): unknown {
  const mac = createHmac("sha256", macKey).update(s).digest("hex");
  const a = Buffer.from(mac);
  const b = Buffer.from(m);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("bad mac");
  const body = JSON.parse(s) as { iv: string; tag: string; ct: string };
  const iv = Buffer.from(body.iv, "base64");
  const tag = Buffer.from(body.tag, "base64");
  const ct = Buffer.from(body.ct, "base64");
  const decipher = createDecipheriv("aes-256-gcm", encKey, iv);
  decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8"));
}

export { randomBytes };
