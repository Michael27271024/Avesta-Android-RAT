# Avesta Android RAT — Security & Setup Notes

## Architecture
- **Panel**: Electron shell + React renderer → local Node backend (`src/server/index.ts`).
- **Backend**: single Node HTTP+WebSocket service bound to `127.0.0.1` on a **random port** each boot.
- **Build pipeline**: `src/server/buildApk.ts` decodes a stub via apktool, patches label/icon/template, injects assets, rebuilds and signs.
- **Legacy engine**: `SpyNote V6.4/` (VB.NET) and `builder/` — out of scope for the modern panel.

## Security model (implemented)
| Layer | Mechanism |
|---|---|
| Local bridge port | Random per boot; identity written to runtime file (userData/avesta-runtime.json) |
| Bridge auth | Random token per boot; only SHA-256 hash kept in memory; timing-safe compare; `x-avesta-token` header |
| Bridge crypto | AES-256-GCM (authenticated) primitives in `src/server/security.ts` |
| CORS | Closed allowlist (localhost:5173, 127.0.0.1:5173, `null` for file:// builds); no wildcard |
| Rate limiting | Sliding window 90 req/10s per remote address |
| Headers | `no-store`, `nosniff`, `X-Frame-Options: DENY`, CSP `default-src 'none'` |
| WebSocket | Requires `?token=` (hash-compared); closes 4001 on failure |
| v2 transport | X25519 handshake → AES-GCM envelope + HMAC-SHA256; `/api/v2/handshake`, `/echo`, `/stat` |
| Build names | Sanitized (no path separators / `..`, max 64 chars) |
| Build bootstrap | C2 host/port sealed (AES-GCM) into `assets/avesta_boot.json` — never plaintext |
| Polymorphism | Random per-build nonce → unique artifact hash |
| TLS (optional) | Set `AVESTA_TLS=1` (requires openssl) → https/wss; falls back to http gracefully |

## Templates
`GET /api/templates` returns disguise templates (Instagram VIP, Chrome, System Update, Google Play Services, Telegram Plus, Calculator). Select one in the Build page; it controls label, optional launcher hiding, and an optional activity-alias disguise.

## Run
```powershell
cd AvestaAndroidRAT-Desktop
npm install
npm run build
npm start        # build + launch Electron
# dev:
npm run dev
```

## Smoke tests
```powershell
node tools/transport-client.mjs http://127.0.0.1 <port>   # v2 handshake+echo+tamper
node tools/smoke-all.mjs http://127.0.0.1 <port> <token>  # endpoint sweep
```

## Signing
- Preferred: Android build-tools `apksigner` (v1+v2+v3) + `zipalign`.
- Fallback: `jarsigner`.
- If `uber-apk-signer*.jar` is present in the payload dir, it is used as a final fallback.
