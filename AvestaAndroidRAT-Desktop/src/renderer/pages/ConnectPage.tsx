import { useEffect, useState } from "react";
import { api, bridgeBase, bridgeToken, type AppSettings } from "../lib/api";
import { PageHead, Card, Button, Badge } from "../components/ui";

interface Guide {
  id: string;
  title: string;
  badge: string;
  tone: "green" | "cyan" | "violet" | "gray";
  when: string;
  steps: string[];
}

const GUIDES: Guide[] = [
  {
    id: "cloudflare",
    title: "Cloudflare Tunnel (دامنه ثابت — پیشنهادی)",
    badge: "بهترین",
    tone: "green",
    when: "وقتی یک دامنه (مثلاً example.com) داری و می‌خواهی سرور روی اینترنت در دسترس باشد بدون IP عمومی.",
    steps: [
      "در Cloudflare یک حساب بساز و دامنه‌ات را Add کنید.",
      "cloudflared را نصب کن: winget install Cloudflare.cloudflared",
      "احراز هویت: cloudflared tunnel login",
      "تونل بساز: cloudflared tunnel create avesta",
      "مسیر را وصل کن: cloudflared tunnel route dns avesta c2.example.com",
      "اجرای تونل به پنل: cloudflared tunnel run --url http://127.0.0.1:7744 avesta",
      "در تنظیمات برنامه، آدرس سرور را c2.example.com و پورت 443 بگذار.",
      "در صفحه «ساخت APK» همان آدرس را وارد کن تا داخل کلاینت تزریق شود.",
    ],
  },
  {
    id: "tailscale",
    title: "Tailscale / ZeroTier (شبکه خصوصی — امن‌ترین)",
    badge: "امن",
    tone: "cyan",
    when: "وقتی فقط دستگاه‌های خودت باید وصل شوند (آزمایشگاه/تست شخصی) و نمی‌خواهی چیزی عمومی باشد.",
    steps: [
      "Tailscale را روی پنل و روی گوشی نصب کن (Play Store / APK).",
      "با یک اکانت در هر دو لاگین کن.",
      "در پنل، IP خصوصی خودت را ببین: tailscale ip -4 (مثلاً 100.x.y.z).",
      "در تنظیمات برنامه، آدرس سرور را همان 100.x.y.z بگذار.",
      "در «ساخت APK» همان IP را وارد کن؛ کلاینت فقط داخل شبکه‌ی خصوصی وصل می‌شود.",
    ],
  },
  {
    id: "vps",
    title: "VPS با IP عمومی (استقرار جدی)",
    badge: "حرفه‌ای",
    tone: "violet",
    when: "وقتی سرور باید مستقل و همیشه روشن باشد و دامنه/گواهی TLS داری.",
    steps: [
      "یک VPS بگیر (Ubuntu/Debian) و Node.js نصب کن.",
      "پروژه را روی VPS کپی کن و سرور را اجرا کن (node dist-electron/server/index.js).",
      "پشت Nginx/Caddy با TLS بگذار (wss/https).",
      "DNS دامنه را به IP سرور اشاره بده.",
      "در «ساخت APK» آدرس دامنه + پورت 443 را وارد کن.",
    ],
  },
  {
    id: "ngrok",
    title: "ngrok (تست موقت)",
    badge: "موقت",
    tone: "gray",
    when: "فقط برای تست سریع؛ آدرس هر بار عوض می‌شود و برای استفاده‌ی دائم مناسب نیست.",
    steps: [
      "ngrok را نصب کن و اکانت بساز.",
      "اجرا: ngrok http 7744",
      "آدرس عمومی که می‌دهد (مثلاً https://xxxx.ngrok.io) را کپی کن.",
      "همان آدرس را در «ساخت APK» وارد کن تا در کلاینت تزریق شود.",
    ],
  },
  {
    id: "lan",
    title: "شبکه محلی (LAN/Wi-Fi)",
    badge: "ساده",
    tone: "cyan",
    when: "وقتی گوشی و پنل روی یک Wi-Fi هستند (خانه/آزمایشگاه).",
    steps: [
      "IP محلی سیستم را از دکمه «تشخیص IP محلی» همین صفحه بگیر (مثلاً 192.168.1.5).",
      "در تنظیمات، آدرس سرور را همان IP بگذار.",
      "در «ساخت APK» همان IP را وارد کن.",
      "در فایروال ویندوز پورت را باز کن (دکمه در تنظیمات).",
    ],
  },
];

export default function ConnectPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [lanIp, setLanIp] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.settings.get().then(setSettings);
  }, []);

  const detectLan = async () => {
    const base = await bridgeBase();
    const token = await bridgeToken();
    const res = await fetch(`${base}/lan-ip`, {
      headers: { "x-avesta-token": token },
    }).catch(() => null);
    if (res && res.ok) {
      const j = await res.json();
      if (j.ip) { setLanIp(j.ip); setMsg(""); return; }
    }
    setMsg("تشخیص IP محلی ناموفق بود — از ipconfig بگیر.");
  };

  const applyToSettings = async (ip: string) => {
    if (!settings) return;
    const s = { ...settings, ip };
    setSettings(s);
    await api.settings.set(s);
    setMsg(`آدرس سرور روی «${ip}» تنظیم و ذخیره شد. حالا در صفحه‌ی ساخت APK همین آدرس را وارد کن.`);
  };

  return (
    <div>
      <PageHead
        title="راهنمای اتصال"
        subtitle="چطور کلاینت به سرور وصل شود — بدون IP عمومی هم ممکن است"
      />

      <Card title="IP محلی این سیستم">
        <div className="stack gap-sm">
          <p className="subtitle" style={{ margin: 0 }}>
            برای اتصال در شبکه‌ی محلی (LAN)، IP سیستم را تشخیص بده و به‌عنوان آدرس سرور ذخیره کن.
          </p>
          <div className="page-actions">
            <Button onClick={detectLan}>🔍 تشخیص IP محلی</Button>
            {lanIp && (
              <>
                <Badge tone="cyan">{lanIp}</Badge>
                <Button variant="ghost" onClick={() => applyToSettings(lanIp)}>ذخیره به‌عنوان آدرس سرور</Button>
              </>
            )}
          </div>
          {msg && <p className="subtitle">{msg}</p>}
        </div>
      </Card>

      {GUIDES.map((g) => (
        <div key={g.id} style={{ marginTop: 16 }}>
          <Card title={g.title}>
            <div className="stack gap-sm">
              <div><Badge tone={g.tone}>{g.badge}</Badge></div>
              <p className="subtitle" style={{ margin: 0 }}>{g.when}</p>
              <ol style={{ paddingRight: 20, display: "flex", flexDirection: "column", gap: 6 }}>
                {g.steps.map((s, i) => (
                  <li key={i} style={{ fontSize: 13 }}>{s}</li>
                ))}
              </ol>
            </div>
          </Card>
        </div>
      ))}

      <div style={{ marginTop: 16 }}>
        <Card title="نکته‌ی مهم">
          <p className="subtitle" style={{ margin: 0 }}>
            آدرسی که در صفحه‌ی «ساخت APK» وارد می‌کنی، به‌صورت رمزنگاری‌شده (AES-GCM) داخل فایل APK تزریق می‌شود
            و در متن ساده‌ی APK دیده نمی‌شود. کلاینت هنگام اجرا آن را می‌خواند و به همان آدرس وصل می‌شود.
          </p>
        </Card>
      </div>
    </div>
  );
}
