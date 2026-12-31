import { useEffect, useState } from "react";
import { api, type BuildJob } from "../lib/api";
import { PageHead, Card, Button, Input, Select, Badge, EmptyState, Toggle } from "../components/ui";

const statusLabel: Record<BuildJob["status"], string> = {
  ready: "آماده",
  building: "در حال ساخت",
  done: "ساخته شد",
  error: "خطا",
};
const statusTone: Record<BuildJob["status"], string> = {
  ready: "gray",
  building: "cyan",
  done: "green",
  error: "red",
};

export default function BuildPage() {
  const [jobs, setJobs] = useState<BuildJob[]>([]);
  const [name, setName] = useState("");
  const [port, setPort] = useState("7744");
  const [icon, setIcon] = useState("");
  const [hidable, setHidable] = useState(false);
  const [autoStart, setAutoStart] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [template, setTemplate] = useState("instagram-vip");
  const [templates, setTemplates] = useState<{ id: string; name: string; emoji: string; description: string }[]>([]);
  const [host, setHost] = useState("");

  const refresh = () => api.build.list().then(setJobs);

  useEffect(() => {
    refresh();
    api.templates.list().then(setTemplates);
    api.settings.get().then((s) => { if (s.ip) setHost(s.ip); });
  }, []);

  const start = async (id: string) => {
    await api.build.start(id);
    refresh();
    setTimeout(refresh, 3000);
  };

  const remove = async (id: string) => {
    if (!window.confirm("حذف این کلاینت ساخته‌شده؟ (فایل APK هم حذف می‌شود)")) return;
    await api.build.remove(id);
    refresh();
  };

  return (
    <div>
      <PageHead title="ساخت APK" subtitle="ساخت و مدیریت کلاینت‌های اندروید" />

      <div className="split-grid">
        <Card title="کلاینت‌های ساخته‌شده">
          {jobs.length === 0 ? (
            <EmptyState title="کلاینت‌ای وجود ندارد" />
          ) : (
            <div className="build-list">
              {jobs.map((j) => (
                <div key={j.id} className="build-item">
                  <span className="file-ico">{j.icon}</span>
                  <div className="file-meta">
                    <strong>{j.name}</strong>
                    <small>پورت {j.port} · {j.builds} نسخه</small>
                  </div>
                  <Badge tone={statusTone[j.status]}>{statusLabel[j.status]}</Badge>
                  {j.status === "error" && j.error && <div className="build-output error">⚠️ {j.error}</div>}
                  {j.outputPath && <div className="build-output">📦 {j.outputPath}</div>}
                  {j.outputPath && (
                    <>
                      <Button variant="ghost" onClick={() => window.avesta.explorer.show(j.outputPath!)}>📂 نمایش در اکسپلورر</Button>
                      <Button variant="ghost" onClick={() => { window.avesta.explorer.copy(j.outputPath!); window.avesta.explorer.open(j.outputPath!); }}>🔗 اشتراک‌گذاری</Button>
                    </>
                  )}
                  <Button variant="ghost" onClick={() => start(j.id)} disabled={j.status === "building"}>
                    ساخت دوباره
                  </Button>
                  <Button variant="danger" onClick={() => remove(j.id)} disabled={j.status === "building"}>
                    🗑 حذف
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="کلاینت جدید">
          <div className="stack">
            <label className="field">
              <span className="field-label">نام کلاینت</span>
              <input className="input" placeholder="client_v3" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">آدرس سرور (IP یا دامنه — داخل کلاینت تزریق می‌شود)</span>
              <input className="input" dir="ltr" value={host} onChange={(e) => setHost(e.target.value)} placeholder="مثلاً 192.168.1.5 یا c2.example.com" />
            </label>
            <label className="field">
              <span className="field-label">پورت سرور</span>
              <input className="input" value={port} onChange={(e) => setPort(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">نام برنامه (روی گوشی دیده می‌شود)</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: Calculator" />
            </label>
            <label className="field">
              <span className="field-label">مسیر آیکون (اختیاری)</span>
              <input className="input" dir="ltr" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="C:\path\icon.png" />
            </label>
            <label className="field">
              <span className="field-label">قالب ظاهری</span>
              <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
                {templates.length === 0 && <option value="instagram-vip">📸 Instagram VIP</option>}
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>
                ))}
              </select>
            </label>
            <div className="stack gap-sm">
              <label className="toggle-row"><span>پنهان‌سازی آیکون</span><input type="checkbox" className="toggle" checked={hidable} onChange={(e) => setHidable(e.target.checked)} /></label>
              <label className="toggle-row"><span>شروع خودکار</span><input type="checkbox" className="toggle" checked={autoStart} onChange={(e) => setAutoStart(e.target.checked)} /></label>
              <label className="toggle-row"><span>مدیر دستگاه (ضدحذف)</span><input type="checkbox" className="toggle" checked={admin} onChange={(e) => setAdmin(e.target.checked)} /></label>
            </div>
            <Button onClick={async () => { if (!name.trim()) return; await api.build.create(name.trim(), port.trim(), icon.trim() || undefined, { hidable, autoStart, admin, template, host: host.trim() }); setName(""); setIcon(""); setHidable(false); setAutoStart(false); setAdmin(false); refresh(); setTimeout(refresh, 3000); }}>
              شروع ساخت
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
