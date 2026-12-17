# Avesta Android RAT — Command Map (Protocol)

> Stage 1 deliverable: complete enumeration of inbound commands handled in `Data_0`
> (file: `SN/Data.vb`). Each ID is the `Store.BFF(Store.buff, id)` token the client sends.

## Legend
- **Inbound** = handled in `Data_0` (device → panel).
- **Outbound** = panel sends to device (used in forms).

---

## Protocol sentinels
| ID | Meaning |
|---|---|
| 1 | `SplitByte` |
| 2 | `SplitData` |
| 3 | `SplitLines` |
| 4 | `SplitArray` |
| 5 | `SplitPaths` |

---

## Inbound commands (`Data_0`)
| ID | Feature | Notes |
|---|---|---|
| 6 | Handshake / registration | device info: imei, name, network, battery, screen |
| 14 | File Manager — open/show + list | `File_Manager.TData` |
| 15 | File Manager — operation/thumbnail | subcommands 100/101 |
| 27 | SMS Manager — open/show + data | `SMSManager.TData` |
| 30 | Chat — set nickname (outbound) | server → client |
| 32 | Call Phone — open/show + data | `CallPhone.TData` |
| 34 | Download socket — connect/ready | transfers start |
| 37 | Terminal — open/show + data | `Terminal.TData` |
| 48 | Settings — open/show + data | `FSettings.TData` |
| 49 | Settings — sound/volume state | ringtone/media/notification/system + toggles |
| 50 | Keylogger — open/show + data | `key_logger.TData` |
| 53 | Keylogger — request log list (outbound) | server → client |
| 62 | FUN — open/show | vibrate & utilities |
| 66 | Microphone — setup/receive | uses PlayerJava; sub 104 |
| 67 | Microphone — open/show + data | `Microphone.TData` |
| 68 | Microphone — audio packets | stream to `Store.Java` |
| 69 | Camera — open/show + data | `CameraManager.TData` |
| 70 | Camera — connect/handshake | |
| 71 | Camera — frame stream | image packets |
| 72 | Downloads — open/new + data | subcommands 102/103 |
| 73 | Location — update | `LocationManager.TData` |
| 74 | Location — open/show + data | |
| 75 | Calls — open/show + data | `CallsManager.TData` |
| 76 | Accounts — open/show + data | `AccountManager.TData` |
| 77 | Contacts — open/show + data | `ContactsManager.TData` |
| 78 | Apps — open/show + data | `Apps.TData` |
| 79 | Chat — open/show + data | `Chat.TData` |
| 80 | Settings — key/status message | |
| 81 | AppProperties — open/show + data | `aProperties.TData` |
| 82 | Notepad — open/show + data | `Notepad.TData` |
| 85 | Device telemetry update | wallpaper/network/battery/screen/doze |

### Subcommands
| ID | Parent | Meaning |
|---|---|---|
| 100 | 15 | File manager — thumbnail/list |
| 101 | 15 | File manager — image preview |
| 102 | 72 | Download — file metadata/progress |
| 103 | 72 | Download — file data chunk |
| 104 | 66 | Microphone — audio start |
| 109 | 85 | Status — DOZE-ON |
| 110 | 85 | Status — DOZE-OFF |
| 115 | 50 | Keylogger — live single keystroke |

---

## Outbound commands (panel → device, used in forms)
| ID | Feature |
|---|---|
| 28 | Get installed apps list |
| 61 | Uninstall app (payload = package) |
| 64 | Vibrate |
| 65 | Vibrate with duration |
| 59 | Change settings |
| 49 | Set media volume |

---

## Where to extend the web bridge
- Inbound parsing hook: `BackendBridge.PushFrame(array2)` in `Data_0`.
- Command execution hook: `BackendBridge.Dispatch(action, deviceId)` maps web actions → `SocketClient.Send(BFF(id))`.

---

## Structured payload mapping (stage 3)

| ID | Structured | Fields |
|---|---|---|
| 27 (SMS) | `PushSmsStructured` | number, name, date, type, body |
| 75 (Calls) | `PushCallStructured` | name, number, type, date, duration |
| 73/74 (Location) | `PushLocationStructured` | lat, lng, provider, speed, ts |
| 78 (Apps) | `PushList("apps")` | arg0=package, arg1=label, arg2=icon |
| 79 (Chat) | `PushList("chat")` | arg0, arg1 |
| 37 (Terminal) | `PushList("terminal")` | arg0, arg1, arg2 |
| 76 (Accounts) | `PushList("accounts")` | arg0, arg1 |
| 72 (Downloads) | `PushList("downloads")` | arg0=name, arg1=size, arg2=path |
| 82 (Notepad) | `PushList("notepad")` | arg0, arg1, arg2 |
| 48/49 (FSettings) | `PushList("settings-device")` | arg0, arg1 |
| 115 (Keylogger live) | `PushKeylog` | text, app, at |
| 71 (Camera) | `PushMedia("camera")` | binary JPEG |
| 68 (Mic) | `PushMedia("mic")` | binary audio |
| 101 (File preview) | `PushMedia("filepreview")` | binary PNG |
