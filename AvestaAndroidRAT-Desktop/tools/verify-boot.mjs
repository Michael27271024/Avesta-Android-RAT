#!/usr/bin/env node
// Verify the encrypted bootstrap inside a built APK.
// Usage: node tools/verify-boot.mjs <apkPath> <buildName>
import { execSync } from "child_process";
import { mkdirSync, readFileSync, rmSync } from "fs";
import * as path from "path";
import * as os from "os";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const b = require("../dist-electron/server/buildApk.js");

// payloadDir must match EXACTLY what the build used (path format matters for key derivation)
const PAYLOAD_DIR = "c:\\Users\\Avesta\\Desktop\\Avesta Android RAT\\Resources\\Imports\\Payload";

const apk = process.argv[2];
const name = process.argv[3];
if (!apk || !name) {
  console.error("Usage: node tools/verify-boot.mjs <apkPath> <buildName>");
  process.exit(1);
}

const dir = path.join(os.tmpdir(), "avesta-verify-" + Date.now());
mkdirSync(dir, { recursive: true });
const zipCopy = path.join(os.tmpdir(), "avesta-verify-" + Date.now() + ".zip");
try {
  // Expand-Archive requires a .zip extension — copy the APK first
  const { copyFileSync } = await import("fs");
  copyFileSync(apk, zipCopy);
  execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${zipCopy}' -DestinationPath '${dir}' -Force"`, { stdio: "ignore" });
  const bootRaw = readFileSync(path.join(dir, "assets", "avesta_boot.json"), "utf8");
  const boot = JSON.parse(bootRaw);
  const dec = b.decryptBootstrap(PAYLOAD_DIR, name, JSON.stringify(boot));
  console.log("BOOTSTRAP DECRYPTED:", JSON.stringify(dec));
  console.log("VERIFY OK");
} finally {
  try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { rmSync(zipCopy, { force: true }); } catch { /* ignore */ }
}
