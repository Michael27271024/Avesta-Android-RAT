import { useEffect, useState } from "react";
import { api, type AppSettings, type TunnelConfig, defaultTunnel } from "../lib/api";
import { PageHead, Card, Button, Input, Select, Toggle, Badge } from "../components/ui";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [activeTunnelTab, setActiveTunnelTab] = useState<keyof TunnelConfig | "common">("common");

  const [portMsg, setPortMsg] = useState("");

  useEffect(() => {
    api.settings.get().then((s) => {
      if (s) {
        // ensure tunnel config exists
        setSettings({ ...defaultTunnel, ...s, tunnel: { ...defaultTunnel, ...s.tunnel } });
      }
    });
  }, []);

  const save = async () => { if (settings) await api.settings.set(settings); };
  const openPort = async () => {
    if (!settings) return;
    const r = await api.openPort.run(settings.serverPort);
    setPortMsg(r.ok ? "پورت باز شد ✅ (فایروال)" : "خطا: " + r.out.slice(0, 120));
  };

  const updateTunnel = (field: keyof TunnelConfig, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, tunnel: { ...settings.tunnel, [field]: value } });
  };

  const tunnelTabs = [
    { key: "common", label: "عمومی", icon: "⚙" },
    { key: "ngrokEnabled", label: "ngrok", icon: "🌐" },
    { key: "frpEnabled", label: "FRP", icon: "⚡" },
    { key: "cfEnabled", label: "Cloudflare", icon: "☁" },
    { key: "sshEnabled", label: "SSH Tunnel", icon: "🔐" },
    { key: "yggEnabled", label: "Yggdrasil", icon: "🕸" },
  ] as const;

  const renderTunnelTab = () => {
    if (!settings) return null;
    const t = settings.tunnel;

    switch (activeTunnelTab) {
      case "common":
        return (
          <div className="stack gap-sm">
            <Select
              label="حالت تونل"
              options={["none", "ngrok", "frp", "cloudflare", "ssh", "yggdrasil"]}
              defaultValue={t.tunnelMode}
              onChange={(v) => updateTunnel("tunnelMode", v)}
            />
            <label className="field">
              <span className="field-label">آدرس عمومی (Host:Port)</span>
              <input className="input" dir="ltr" value={t.publicHost} onChange={(e) => updateTunnel("publicHost", e.target.value)} placeholder="c2.example.com:443" />
            </label>
            <label className="field">
              <span className="field-label">پورت عمومی</span>
              <input className="input" type="number" value={t.publicPort} onChange={(e) => updateTunnel("publicPort", Number(e.target.value) || 0)} />
            </label>
            <p className="subtitle">این مقادیر در bootstrap کلاینت تزریق می‌شوند و beacon به این آدرس وصل می‌شود.</p>
          </div>
        );
      case "ngrokEnabled":
        return (
          <div className="stack gap-sm">
            <Toggle label="فعال‌سازی ngrok" checked={t.ngrokEnabled} onChange={(v) => updateTunnel("ngrokEnabled", v)} />
            <label className="field"><span className="field-label">Authtoken</span>
              <input className="input" type="password" value={t.ngrokAuthToken} onChange={(e) => updateTunnel("ngrokAuthToken", e.target.value)} placeholder="ngrok config add-authtoken <TOKEN>" />
            </label>
            <label className="field"><span className="field-label">دامنه سفارشی (اختیاری)</span>
              <input className="input" dir="ltr" value={t.ngrokDomain} onChange={(e) => updateTunnel("ngrokDomain", e.target.value)} placeholder="c2.example.com" />
            </label>
            <Select label="منطقه" options={["us", "eu", "ap", "au", "sa", "jp", "in"]} defaultValue={t.ngrokRegion} onChange={(v) => updateTunnel("ngrokRegion", v)} />
            <p className="subtitle">نسخه رایگان آدرس را هر بار عوض می‌کند. برای دامنه ثابت، اشتراک بگیرید.</p>
          </div>
        );
      case "frpEnabled":
        return (
          <div className="stack gap-sm">
            <Toggle label="فعال‌سازی FRP" checked={t.frpEnabled} onChange={(v) => updateTunnel("frpEnabled", v)} />
            <label className="field"><span className="field-label">آدرس سرور FRP (frps)</span>
              <input className="input" dir="ltr" value={t.frpServerAddr} onChange={(e) => updateTunnel("frpServerAddr", e.target.value)} placeholder="1.2.3.4" />
            </label>
            <label className="field"><span className="field-label">پورت سرور FRP</span>
              <input className="input" type="number" value={t.frpServerPort} onChange={(e) => updateTunnel("frpServerPort", Number(e.target.value) || 7000)} />
            </label>
            <label className="field"><span className="field-label">پورت محلی C2</span>
              <input className="input" type="number" value={t.frpLocalPort} onChange={(e) => updateTunnel("frpLocalPort", Number(e.target.value) || 7744)} />
            </label>
            <label className="field"><span className="field-label">پورت ریموت (روی VPS)</span>
              <input className="input" type="number" value={t.frpRemotePort} onChange={(e) => updateTunnel("frpRemotePort", Number(e.target.value) || 7443)} />
            </label>
            <label className="field"><span className="field-label">توکن احراز هویت FRP</span>
              <input className="input" type="password" value={t.frpToken} onChange={(e) => updateTunnel("frpToken", e.target.value)} />
            </label>
            <p className="subtitle">frpc روی ماشین C2 اجرا می‌شود و به frps روی VPS وصل می‌شود. beacon به {"<IP VPS>"}:remotePort وصل می‌شود.</p>
          </div>
        );
      case "cfEnabled":
        return (
          <div className="stack gap-sm">
            <Toggle label="فعال‌سازی Cloudflare Tunnel" checked={t.cfEnabled} onChange={(v) => updateTunnel("cfEnabled", v)} />
            <label className="field"><span className="field-label">نام تونل</span>
              <input className="input" value={t.cfTunnelName} onChange={(e) => updateTunnel("cfTunnelName", e.target.value)} placeholder="c2" />
            </label>
            <label className="field"><span className="field-label">دامنه</span>
              <input className="input" dir="ltr" value={t.cfDomain} onChange={(e) => updateTunnel("cfDomain", e.target.value)} placeholder="c2.example.com" />
            </label>
            <label className="field"><span className="field-label">مسیر credentials.json</span>
              <input className="input" dir="ltr" value={t.cfCredentialsPath} onChange={(e) => updateTunnel("cfCredentialsPath", e.target.value)} placeholder="~/.cloudflared/xxx.json" />
            </label>
            <p className="subtitle">برای پایداری از Named Tunnel استفاده کنید: cloudflared tunnel login → create → route dns → run</p>
          </div>
        );
      case "sshEnabled":
        return (
          <div className="stack gap-sm">
            <Toggle label="فعال‌سازی SSH Reverse Tunnel" checked={t.sshEnabled} onChange={(v) => updateTunnel("sshEnabled", v)} />
            <label className="field"><span className="field-label">آدرس VPS</span>
              <input className="input" dir="ltr" value={t.sshHost} onChange={(e) => updateTunnel("sshHost", e.target.value)} placeholder="1.2.3.4" />
            </label>
            <label className="field"><span className="field-label">کاربر SSH</span>
              <input className="input" value={t.sshUser} onChange={(e) => updateTunnel("sshUser", e.target.value)} placeholder="root" />
            </label>
            <label className="field"><span className="field-label">پورت SSH</span>
              <input className="input" type="number" value={t.sshPort} onChange={(e) => updateTunnel("sshPort", Number(e.target.value) || 22)} />
            </label>
            <label className="field"><span className="field-label">پورت ریموت (روی VPS)</span>
              <input className="input" type="number" value={t.sshRemotePort} onChange={(e) => updateTunnel("sshRemotePort", Number(e.target.value) || 7443)} />
            </label>
            <label className="field"><span className="field-label">مسیر کلید خصوصی SSH</span>
              <input className="input" dir="ltr" value={t.sshKeyPath} onChange={(e) => updateTunnel("sshKeyPath", e.target.value)} placeholder="~/.ssh/id_ed25519" />
            </label>
            <Toggle label="اتصال مجدد خودکار (autossh)" checked={t.sshAutoReconnect} onChange={(v) => updateTunnel("sshAutoReconnect", v)} />
            <p className="subtitle">روی VPS باید GatewayPorts yes در sshd_config فعال باشد. برای reconnect خودکار از autossh استفاده کنید.</p>
          </div>
        );
      case "yggEnabled":
        return (
          <div className="stack gap-sm">
            <Toggle label="فعال‌سازی Yggdrasil" checked={t.yggEnabled} onChange={(v) => updateTunnel("yggEnabled", v)} />
            <label className="field"><span className="field-label">Peers (جدا شده با کاما)</span>
              <input className="input" value={t.yggPeers} onChange={(e) => updateTunnel("yggPeers", e.target.value)} placeholder="tcp://1.2.3.4:1234,tcp://[ipv6]:5678" />
            </label>
            <label className="field"><span className="field-label">پورت گوش‌دهنده</span>
              <input className="input" type="number" value={t.yggListenPort} onChange={(e) => updateTunnel("yggListenPort", Number(e.target.value) || 0)} />
            </label>
            <p className="subtitle">Yggdrasil یک شبکه مشبک IPv6 است. فایروال نمی‌تواند گره مشبک را مستقیم مسدود کند. آدرس IPv6 کلاینت در bootstrap تزریق می‌شود.</p>
          </div>
        );
      default:
        return null;
    }
  };

  if (!settings) return null;

  return (
    <div>
      <PageHead title="تنظیمات" subtitle="پیکربندی سرور، تونل و برنامه" />

      <Card title="سرور ارتباطی">
        <div className="form-grid">
          <label className="field"><span className="field-label">آدرس سرور (IP)</span>
            <input className="input" dir="ltr" value={settings.ip} onChange={(e) => setSettings({ ...settings, ip: e.target.value })} />
          </label>
          <label className="field"><span className="field-label">پورت سرور</span>
            <input className="input" type="number" value={settings.serverPort} onChange={(e) => setSettings({ ...settings, serverPort: Number(e.target.value) || 7744 })} />
          </label>
          <Input label="رمز عبور" defaultValue={settings.authPassword} />
          <Select label="روش ارتباط" options={["tcp", "websocket", "http", "helper"]} defaultValue={settings.mode} />
          <Select label="تم" options={["بنفش", "فیروزه‌ای"]} defaultValue="بنفش" />
        </div>
        <div className="stack gap-sm">
          <Toggle label="فعال‌سازی SSL/HTTPS" checked={settings.https} />
          <Toggle label="شروع خودکار با ویندوز" checked={settings.autoStart} />
          <Toggle label="اعلان‌های سیستم" checked={settings.notifications} />
        </div>
        <div className="page-actions" style={{ marginTop: 16 }}>
          <Button onClick={save}>ذخیره تنظیمات</Button>
          <Button variant="ghost" onClick={openPort}>🔥 باز کردن پورت (فایروال)</Button>
        </div>
        {portMsg && <p className="subtitle">{portMsg}</p>}
      </Card>

      <Card title="تنظیمات تونل معکوس (C2 بدون IP عمومی)">
        <div className="stack gap-sm" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {tunnelTabs.map((tab) => (
              <button
                key={tab.key}
                className={`btn ${activeTunnelTab === tab.key ? "primary" : "ghost"}`}
                onClick={() => setActiveTunnelTab(tab.key as any)}
                style={{ fontSize: 12, padding: "6px 12px" }}
              >
                <span style={{ marginLeft: 6 }}>{tab.icon}</span>{tab.label}
              </button>
            ))}
          </div>
          {renderTunnelTab()}
        </div>
      </Card>
    </div>
  );
}
