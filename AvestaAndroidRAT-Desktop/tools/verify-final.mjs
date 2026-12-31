#!/usr/bin/env node
import { execSync } from "child_process";
import { mkdirSync, readFileSync, rmSync, copyFileSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const b = require("../dist-electron/server/buildApk.js");

const apk = "c:/Users/Avesta/Desktop/Avesta Android RAT/Resources/Imports/Payload/Avesta_Builds/Avesta_HostInjectTest.apk";
const PAYLOAD_DIR = "C:\\Users\\Avesta\\Desktop\\Avesta Android RAT\\Resources\\Imports\\Payload";

const dir = join(tmpdir(), "avesta-verify-" + Date.now());
mkdirSync(dir, { recursive: true });
const zipCopy = join(tmpdir(), "avesta-verify-" + Date.now() + ".zip");

try {
  copyFileSync(apk, zipCopy);
  execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${zipCopy}' -DestinationPath '${dir}' -Force"`, { stdio: "ignore" });
  const bootRaw = readFileSync(join(dir, "assets", "avesta_boot.json"), "utf8");
  const boot = JSON.parse(bootRaw);
  const dec = b.decryptBootstrap(PAYLOAD_DIR, "HostInjectTest", JSON.stringify(boot));
  console.log("BOOTSTRAP DECRYPTED:", JSON.stringify(dec));
  console.log("VERIFY OK");
} catch (e) {
  console.error("FAIL:", e.message);
} finally {
  try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { rmSync(zipCopy, { force: true }); } catch { /* ignore */ }
}