import { useEffect, useState } from "react";
import { PageHead, Card, Button, EmptyState } from "../components/ui";
import { api } from "../lib/api";

export default function SystemPage() {
  const [info, setInfo] = useState<any[]>([]);
  const [loc, setLoc] = useState<any[]>([]);

  useEffect(() => {
    const refresh = () => {
      api.systemInfo.list().then(setInfo);
      api.location.list().then(setLoc);
    };
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  const latestLoc = loc[0];

  return (
    <div>
      <PageHead title="سیستم / نقشه" subtitle="اطلاعات دستگاه و موقعیت جغرافیایی" />
      <div className="split-grid">
        <Card title="اطلاعات سیستم">
          {info.length === 0 ? (
            <EmptyState title="هنوز اطلاعاتی نرسیده است" />
          ) : (
            <div className="activity-list">
              {info.map((it, i) => (
                <div key={i} className="frame-item">
                  <span className="frame-args">{Object.entries(it).map(([k, v]) => `${k}: ${v}`).join(" · ")}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="موقعیت روی نقشه" className="viewer-card">
          {latestLoc?.lat && latestLoc?.lng ? (
            <iframe
              title="map"
              className="live-img"
              style={{ border: 0 }}
              src={`https://maps.google.com/maps?q=${latestLoc.lat},${latestLoc.lng}&z=15&output=embed`}
            />
          ) : (
            <EmptyState title="موقعیتی در دسترس نیست" />
          )}
          <div className="viewer-controls">
            <Button onClick={() => { api.location.list().then(setLoc); }}>تازه‌سازی نقشه</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
