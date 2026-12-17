import { useEffect, useState } from "react";
import { api, type AppSettings } from "../lib/api";
import { PageHead, Card, Button, Input, Select, Toggle } from "../components/ui";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const [portMsg, setPortMsg] = useState("");

  useEffect(() => {
    api.settings.get().then(setSettings);
  }, []);

  const save = async () => { if (settings) await api.settings.set(settings); };
  const openPort = async () => {
    if (!settings) return;
    const r = await api.openPort.run(settings.serverPort);
    setPortMsg(r.ok ? "پورت باز شد ✅ (فایروال)" : "خطا: " + r.out.slice(0, 120));
  };

  if (!settings) return null;

  return (
    <div>
      <PageHead title="تنظیمات" subtitle="پیکربندی سرور و برنامه" />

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
    </div>
  );
}
