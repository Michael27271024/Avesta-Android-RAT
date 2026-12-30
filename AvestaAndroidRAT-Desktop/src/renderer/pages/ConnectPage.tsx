import { useCallback, useEffect, useState } from "react";
import { api, bridgeBase, bridgeToken, type AppSettings } from "../lib/api";
import { PageHead, Card, Button, Badge } from "../components/ui";

interface GuideStep {
  text: string;
  copy?: string;
}

interface Guide {
  id: string;
  title: string;
  badge: string;
  tone: "green" | "cyan" | "violet" | "gray";
  when: string;
  steps: GuideStep[];
}

const GUIDES: Guide[] = [
  {
    id: "cloudflare",
    title: "Cloudflare Tunnel (دامنه ثابت — پیشنهادی)",
    badge: "بهترین",
    tone: "green",
    when: "وقتی یک دامنه (مثلاً example.com) داری و می‌خواهی سرور روی اینترنت در دسترس باشد بدون نیاز به IP عمومی.",
    steps: [
      { text: "در Cloudflare یک حساب بساز و دامنه‌ات را Add کنید." },
      { text: "cloudflared را نصب کن:", copy: "winget install Cloudflare.cloudflared" },
      { text: "احراز هویت در Cloudflare:", copy: "cloudflared tunnel login" },
      { text: "تونل بساز:", copy: "cloudflared tunnel create avesta" },
      { text: "دامنه را به تونل وصل کن (c2.example.com را با دامنه‌ی خود جایگزین کن):", copy: "cloudflared tunnel route dns avesta c2.example.com" },
      { text: "تونل را به پنل (پورت 7744) وصل کن:", copy: "cloudflared tunnel run --url http://127.0.0.1:7744 avesta" },
      { text: "در تنظیمات برنامه، آدرس سرور را c2.example.com و پورت 443 بگذار." },
      { text: "در صفحه «ساخت APK» همان آدرس را وارد کن تا داخل کلاینت تزریق شود." },
    ],
  },
  {
    id: "tailscale",
    title: "Tailscale / ZeroTier (شبکه خصوصی — امن‌ترین)",
    badge: "امن",
    tone: "cyan",
    when: "وقتی فقط دستگاه‌های خودت باید وصل شوند (آزمایشگاه/تست شخصی) و نمی‌خواهی چیزی عمومی باشد.",
    steps: [
      { text: "Tailscale را روی پنل و روی گوشی نصب کن (Play Store / APK)." },
      { text: "با یک اکانت در هر دو دستگاه لاگین کن." },
      { text: "در پنل، IP خصوصی خودت را ببین:", copy: "tailscale ip -4" },
      { text: "خروجی مثال: 100.x.y.z" },
      { text: "در تنظیمات برنامه، آدرس سرور را همان 100.x.y.z بگذار." },
      { text: "در «ساخت APK» همان IP را وارد کن؛ کلاینت فقط داخل شبکه‌ی خصوصی وصل می‌شود." },
    ],
  },
  {
    id: "vps",
    title: "VPS با IP عمومی (استقرار جدی)",
    badge: "حرفه‌ای",
    tone: "violet",
    when: "وقتی سرور باید مستقل و همیشه روشن باشد و دامنه/گواهی TLS داری.",
    steps: [
      { text: "یک VPS بگیر (Ubuntu/Debian) و Node.js نصب کن:", copy: "curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -" },
      { text: "", copy: "sudo apt-get install -y nodejs" },
      { text: "پروژه را روی VPS کپی کن:", copy: "scp -r . user@your-vps-ip:~/avesta-rat" },
      { text: "وابستگی‌ها را نصب و بیلد کن:", copy: "ssh user@your-vps-ip \"cd ~/avesta-rat/AvestaAndroidRAT-Desktop && npm install && npm run build\"" },
      { text: "سرور را اجرا کن:", copy: "cd ~/avesta-rat/AvestaAndroidRAT-Desktop && node dist-electron/server/index.js" },
      { text: "پشت Nginx/Caddy با TLS بگذار (wss/https)." },
      { text: "DNS دامنه را به IP سرور اشاره بده." },
      { text: "در «ساخت APK» آدرس دامنه + پورت 443 را وارد کن." },
    ],
  },
  {
    id: "ngrok",
    title: "ngrok (تست موقت)",
    badge: "موقت",
    tone: "gray",
    when: "فقط برای تست سریع؛ آدرس هر بار عوض می‌شود و برای استفاده‌ی دائم مناسب نیست.",
    steps: [
      { text: "ngrok را نصب کن و اکانت بساز." },
      { text: "تونل را روی پورت 7744 اجرا کن:", copy: "ngrok tcp 7744" },
      { text: "آدرس عمومی که ngrok می‌دهد (مثلاً 0.tcp.ngrok.io:12345) را کپی کن." },
      { text: "همان آدرس را در «ساخت APK» وارد کن تا در کلاینت تزریق شود." },
    ],
  },
  {
    id: "lan",
    title: "شبکه محلی (LAN/Wi-Fi)",
    badge: "ساده",
    tone: "cyan",
    when: "وقتی گوشی و پنل روی یک Wi-Fi هستند (خانه/آزمایشگاه).",
    steps: [
      { text: "IP محلی سیستم را از دکمه «تشخیص IP محلی» همین صفحه بگیر (مثلاً 192.168.1.5)." },
      { text: "در تنظیمات، آدرس سرور را همان IP بگذار." },
      { text: "در «ساخت APK» همان IP را وارد کن." },
      { text: "در فایروال ویندوز پورت 7744 را باز کن:", copy: "netsh advfirewall firewall add rule name=\"Avesta Server\" dir=in action=allow protocol=TCP localport=7744" },
    ],
  },
];

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [text]);

  return (
    <button
      className="copy-btn"
      onClick={handleCopy}
      title="کپی کردن"
      aria-label="کپی کردن متن"
    >
      {copied ? "کپی شد ✓" : "کپی"}
    </button>
  );
};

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
    <div className="connect-page">
      <PageHead
        title="راهنمای اتصال"
        subtitle="چطور کلاینت به سرور وصل شود — بدون IP عمومی هم ممکن است"
      />

      <Card title="IP محلی این سیستم">
        <div className="stack gap-sm">
          <p className="subtitle subtitle-no-margin">
            برای اتصال در شبکه‌ی محلی (LAN)، IP سیستم را تشخیص بده و به‌عنوان آدرس سرور ذخیره کن.
          </p>
          <div className="page-actions">
            <Button onClick={detectLan}>⌕ تشخیص IP محلی</Button>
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
        <div key={g.id} className="guide-card">
          <Card title={g.title}>
            <div className="stack gap-sm">
              <div><Badge tone={g.tone}>{g.badge}</Badge></div>
              <p className="subtitle subtitle-no-margin">{g.when}</p>
              <ol className="guide-steps">
                {g.steps.map((step, i) => (
                  <li key={i} className="guide-step">
                    {step.copy ? (
                      <>
                        <span className="step-text">{step.text}</span>
                        <div className="code-with-copy">
                          <code className="code-block">{step.copy}</code>
                          <CopyButton text={step.copy} />
                        </div>
                      </>
                    ) : (
                      <span className="step-text">{step.text}</span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </Card>
        </div>
      ))}

      <div className="guide-card">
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
