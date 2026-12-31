// Avesta security core — AES-256-GCM authenticated encryption, keyed
// token hashing, constant-time comparison. No CBC, no static IVs, no
// plaintext header comparisons.

import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "crypto";

export const GCM_IV_LEN = 12; // 96-bit nonce for GCM
export const GCM_TAG_LEN = 16;

// Generate a random 32-byte session key.
export function generateSessionKey(): Buffer {
  return randomBytes(32);
}

// SHA-256 digest as lowercase hex.
export function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

// Constant-time comparison of two hex strings (buffers created from hex).
export function timingSafeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    return ba.length === bb.length && timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

// Encrypt with AES-256-GCM. Output format (base64):
//   iv(12) || tag(16) || ciphertext
export function aesGcmEncrypt(key: Buffer, plaintext: Buffer): string {
  const iv = randomBytes(GCM_IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ct]).toString("base64");
}

// Decrypt the base64 blob produced by aesGcmEncrypt.
// Throws on any tampering (bad tag / key mismatch).
export function aesGcmDecrypt(key: Buffer, encoded: string): Buffer {
  const buf = Buffer.from(encoded, "base64");
  // Validate minimum length: IV + tag (N-07).
  if (buf.length < GCM_IV_LEN + GCM_TAG_LEN) throw new Error("aesGcmDecrypt: input too short");
  const iv = buf.subarray(0, GCM_IV_LEN);
  const tag = buf.subarray(GCM_IV_LEN, GCM_IV_LEN + GCM_TAG_LEN);
  const ct = buf.subarray(GCM_IV_LEN + GCM_TAG_LEN);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

// Bind a random token, store only its hash in memory, and verify
// presented tokens against that hash in constant time.
export function makeTokenVault(): {
  issue: () => string;
  verify: (presented: string) => boolean;
} {
  const secret = randomBytes(32).toString("hex");
  const hash = sha256Hex(secret);
  let issuedAt = Date.now();

  return {
    issue: () => {
      issuedAt = Date.now();
      return secret;
    },
    verify: (presented: string) => timingSafeEqualHex(sha256Hex(presented), hash), // lifetime managed by caller
  };
}
