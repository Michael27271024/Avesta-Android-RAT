import { useCallback, useEffect, useState } from "react";
import DeviceTable from "./DeviceTable";
import { Badge } from "./ui";
import { api, type Device } from "../lib/api";
import { useLiveRefresh } from "../lib/useLiveRefresh";
import type { StatCardData } from "../../shared/types";

interface ActivityRow { deviceId: string; bytes: number; at: string; }
interface FrameRow { args: string[]; at: string; }

export default function Dashboard() {
  const [backendNote, setBackendNote] = useState<string>("");
  const [devices, setDevices] = useState<Device[]>([]);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [frames, setFrames] = useState<FrameRow[]>([]);

  const refresh = useCallback(() => {
    api.devices.list().then(setDevices);
    api.activity.list().then(setActivity);
    api.frames.list().then(setFrames);
  }, []);

  useEffect(() => {
    window.avesta.backend.ping().then((r) => setBackendNote(r.note)).catch(() => setBackendNote("پل بک‌اند متصل نیست"));
    refresh();
  }, [refresh]);

  useLiveRefresh(refresh);

  const online = devices.filter((d) => d.online).length;
  const stats: StatCardData[] = [
    { title: "دستگاه آنلاین", value: String(online), hint: `از ${devices.length} کل`, accent: "violet" },
    { title: "کل دستگاه‌ها", value: String(devices.length), accent: "cyan" },
    { title: "رکوردهای دریافتی", value: String(activity.length), accent: "emerald" },
    { title: "پیام‌های زنده", value: String(frames.length), accent: "rose" },
  ];

  return (
    <div className="dashboard">
      <header className="page-head">
        <h1>داشبورد</h1>
        <p className="subtitle">نمای کلی کنترل پنل — Avesta Android RAT</p>
      </header>

      <section className="stats">
        {stats.map((s) => (
          <div key={s.title} className={`stat ${s.accent ?? ""}`}>
            <span className="stat-value">{s.value}</span>
            <span className="stat-title">{s.title}</span>
            {s.hint && <span className="stat-hint">{s.hint}</span>}
          </div>
        ))}
      </section>

      <DeviceTable rows={devices} />

      <section className="card activity-card">
        <div className="card-head">
          <h3>فعالیت زنده (ورودی واقعی از سوکت)</h3>
        </div>
        {activity.length === 0 ? (
          <p className="empty small">فعلاً بسته‌ای دریافت نشده — تا اتصال دستگاه واقعی.</p>
        ) : (
          <div className="activity-list">
            {activity.slice(0, 12).map((a) => (
              <div key={a.deviceId + a.at + Math.random()} className="activity-item">
                <Badge tone="violet">{a.deviceId}</Badge>
                <span>{a.bytes} بایت</span>
                <small>{a.at}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card activity-card">
        <div className="card-head">
          <h3>فریم‌های رمزگشایی‌شده (زنده)</h3>
        </div>
        {frames.length === 0 ? (
          <p className="empty small">تاکنون فریمی دریافت نشده.</p>
        ) : (
          <div className="activity-list">
            {frames.slice(0, 15).map((fr, idx) => (
              <div key={idx} className="frame-item">
                <code className="frame-cmd">{fr.args[0]}</code>
                <span className="frame-args">{fr.args.slice(1).join(" | ")}</span>
                <small>{fr.at}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="backend-note">{backendNote}</footer>
    </div>
  );
}
