# 🛡️ Avesta Android RAT

> پنل کنترل از راه دور دستگاه‌های اندروید — **Electron + React + TypeScript** (فرانت‌اند مدرن) + **موتور VB.NET/WinForms** (بک‌اند واقعی).

---

## 📌 معرفی

Avesta Android RAT یک مجموعه‌ی کامل «مدیریت و نظارت از راه دور» برای دستگاه‌های اندروید است:

| بخش | فناوری | نقش |
|---|---|---|
| پنل کنترل (فرانت‌اند) | Electron + React + TypeScript | UI مدرن، فارسی، RTL |
| موتور (بک‌اند) | VB.NET / WinForms | اتصال به دستگاه‌ها، تحویل دستورها، ساخت APK |
| بک‌اند محلی | Node.js (HTTP + WebSocket) | پل داده و زنده‌سازی |

### ✨ ویژگی‌های پیشرفته
- 📱 لیست زنده‌ی دستگاه‌ها (آنلاین/آفلاین، باتری، IP، کشور)
- 💬 پیامک (خواندن/ارسال)، ☎️ تماس‌ها، ⌨️ کی‌لاگر
- 📂 مدیریت فایل + پیش‌نمایش زنده
- 🎥 دوربین زنده، 🎙️ میکروفون زنده (با پخش صدا)
- 📦 ساخت APK واقعی (امضای v1/v2/v3) + تاریخچه + «نمایش در اکسپلورر» + «اشتراک‌گذاری»
- 🧩 اپ/چت/ترمینال/لوکیشن/اکانت/دانلود/نوت‌پد/تنظیمات دستگاه
- 🎛️ کنترل دستگاه: ویبره، اسکرین، قفل، چراغ‌قوه، روشن/خاموش، صدا
- 🗺️ سیستم/نقشه (Google Maps)
- 🔐 احراز هویت توکن
- 🫥 پنهان‌سازی آیکون، شروع خودکار، ضدحذف (گزینه‌های ساخت)

---

## 👤 سازنده و منبع
| | |
|---|---|
| سازنده | Avesta Hasanzadeh |
| وب‌سایت | https://avesta-cyber-team.lovable.app/ |
| تلگرام | https://t.me/AvestaCyberTeam |

> **کپی و بازتولید فقط با ذکر منبع و سازنده مجاز است.**

---

## ⚠️ اطلاعیه‌ی قانونی
این ابزار فقط برای «مقاصد آموزشی و امنیتی مجاز» (آزمایش روی دستگاه‌های خودتان) است. دسترسی غیرمجاز به دستگاه دیگران غیرقانونی است.

---

## 🧰 نصب ابزارها

| ابزار | روش |
|---|---|
| Node.js 18+ | nodejs.org |
| .NET SDK | dotnet.microsoft.com |
| Java JDK 21 | adoptium.net |
| Android build-tools | `winget install --id Google.AndroidCLI` یا روش دستی/آینه (در پایین) |
| ADB | `sdkmanager "platform-tools"` |

### نصب build-tools (مهم برای امضای APK)
```powershell
# روش ساده
winget install --id Google.AndroidCLI
$env:AVESTA_ANDROID_SDK="$env:USERPROFILE\AppData\Local\Android\Sdk"

# اگر block بود — روش آینه (تأییدشده):
curl.exe -L -o C:\Android\bt34.zip "https://mirrors.cloud.tencent.com/AndroidSDK/build-tools_r34-windows.zip"
Expand-Archive -Path C:\Android\bt34.zip -DestinationPath "C:\Android\build-tools\34.0.0" -Force
Get-ChildItem "C:\Android\build-tools\34.0.0\android-14" -Force | Move-Item -Destination "C:\Android\build-tools\34.0.0" -Force
```

---

## 🏗️ راه‌اندازی

### ۱) نصب وابستگی‌های پنل
```powershell
cd "path\to\AvestaAndroidRAT-Desktop"
npm install
```

### ۲) بیلد موتور VB
```powershell
cd "path\to\SpyNote V6.4"
dotnet msbuild "SpyNote V6.4\SpyNote V6.4\SpyNote V6.4.vbproj" /t:Build /p:Configuration=Debug
```

### ۳) اجرا
**فایل پرتابگر (ساده):**
- دابل کلیک روی **`Avesta-Launch.bat`** (در ریشه‌ی پروژه) — پنل را می‌سازد و اجرا می‌کند.
- یا برای اجرای ادمین: `Launch-Avesta-Admin.vbs`.

**از خط فرمان:**
```powershell
cd "path\to\AvestaAndroidRAT-Desktop"
.\start-desktop.ps1        # دسکتاپ
# یا
.\start-web.ps1            # پیش‌نمایش وب (http://localhost:4173)
```

---

## 📲 ساخت APK و نصب روی گوشی

1. موتور VB (`Avesta Android RAT.exe`) را اجرا کن.
2. در پنل → «ساخت APK» → نام/پورت/آیکون + گزینه‌ها (پنهان‌سازی/شروع خودکار/ضدحذف) → «شروع ساخت».
3. بعد از ساخت، مسیر خروجی نمایش داده می‌شود → «نمایش در اکسپلورر» یا «اشتراک‌گذاری».
4. فایل `.apk` را به گوشی بفرست و نصب کن (با فعال‌سازی «منابع ناشناس»).
5. گوشی به سرور (پورت اعلام‌شده) متصل می‌شود و در داشبورد ظاهر می‌شود.

---

## 🔌 اتصال از اینترنت
برای اتصال از بیرون، از Tunnel استفاده کن (مثلاً ngrok):
```powershell
ngrok tcp 7744
# آدرس خروجی (مثل 0.tcp.ngrok.io:12345) را به‌عنوان IP/پورت در ساخت وارد کن.
```

---

## 🔧 عیب‌یابی سریع
| مشکل | راه‌حل |
|---|---|
| پنل خالی است | موتور VB را اجرا کن و گوشی را وصل کن |
| APK نصب نمی‌شود | build-tools (apksigner) را نصب کن؛ نسخه‌ی قبلی برنامه را حذف کن |
| Electron نصب نشد | `node node_modules/electron/install.js` (با `ELECTRON_MIRROR` در صورت نیاز) |
| پورت 7744 گرفته | برنامه‌ی قبلی را ببند یا پورت را در `src/server/index.ts` عوض کن |

---

## 🗂️ ساختار
```
Avesta Android RAT
├── AvestaAndroidRAT-Desktop/   ← پنل (Electron/React/TS)
│   ├── src/main, preload, server, renderer, shared
│   ├── COMMANDS.md
│   └── start-desktop.ps1 / start-web.ps1
├── SpyNote V6.4/               ← موتور VB
├── Resources/                  ← منابع
├── builder/                    ← سازنده‌ی کلاینت
├── lib/                        ← وابستگی DLLها
└── README.md
```

---

## 📜 مجوز
**کپی و بازتولید فقط با ذکر منبع.**
© Avesta Hasanzadeh — Avesta Cyber Team