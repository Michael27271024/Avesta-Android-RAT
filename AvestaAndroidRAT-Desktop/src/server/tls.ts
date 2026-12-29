// Avesta — optional TLS material for the panel (stage 7: legitimate TLS).
// When AVESTA_TLS=1, the backend serves HTTPS/wss using a self-signed cert
// generated with openssl into the payload dir. Off by default.

import { spawnSync } from "child_process";
import { join } from "path";
import { existsSync, readFileSync, mkdirSync } from "fs";

export interface TlsMaterial {
  key: Buffer;
  cert: Buffer;
}

export function ensureTlsMaterial(payloadDir: string): TlsMaterial | null {
  try {
    const dir = join(payloadDir, "tls");
    mkdirSync(dir, { recursive: true });
    const keyPath = join(dir, "avesta-key.pem");
    const certPath = join(dir, "avesta-cert.pem");
    if (!existsSync(keyPath) || !existsSync(certPath)) {
      const r = spawnSync(
        "openssl",
        [
          "req", "-x509", "-newkey", "rsa:2048",
          "-keyout", keyPath, "-out", certPath,
          "-days", "730", "-nodes",
          "-subj", "/CN=127.0.0.1/CN=localhost",
          "-addext", "subjectAltName=IP:127.0.0.1,DNS:localhost",
        ],
        { encoding: "utf8", windowsHide: true }
      );
      if (r.status !== 0 || !existsSync(keyPath) || !existsSync(certPath)) {
        return null;
      }
    }
    return { key: readFileSync(keyPath), cert: readFileSync(certPath) };
  } catch {
    return null;
  }
}
