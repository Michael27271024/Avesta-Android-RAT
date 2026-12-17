import { useEffect, useState } from "react";
import { PageHead, Card } from "../components/ui";
import { api } from "../lib/api";

export default function AnalyticsPage() {
  const [devices, setDevices] = useState<any[]>([]);
  const [sms, setSms] = useState<any[]>([]);
  const [calls, setCalls] = useState<any[]>([]);

  useEffect(() => {
    const refresh = () => {
      api.devices.list().then(setDevices);
      api.sms.list().then(setSms);
      api.calls.list().then(setCalls);
    };
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  const online = devices.filter((d) => d.online).length;
  const total = devices.length;
  const bars = [
    { label: "دستگاه آنلاین", value: online, max: Math.max(total, 1), color: "var(--emerald)" },
    { label: "پیامک", value: sms.length, max: Math.max(sms.length, 1), color: "var(--cyan)" },
    { label: "تماس‌ها", value: calls.length, max: Math.max(calls.length, 1), color: "var(--violet-bright)" },
  ];

  return (
    <div>
      <PageHead title="داشبورد ابری / آمار" subtitle="نمای زنده از داده‌های پنل" />
      <div className="split-grid">
        <Card title="آمار کلی">
          <div className="stats" style={{ gridTemplateColumns: "1fr" }}>
            {bars.map((b) => (
              <div key={b.label} className="stat">
                <span className="stat-title">{b.label}</span>
                <span className="stat-value">{b.value}</span>
                <div className="battery"><div className="battery-fill" style={{ width: `${(b.value / b.max) * 100}%`, background: b.color }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
