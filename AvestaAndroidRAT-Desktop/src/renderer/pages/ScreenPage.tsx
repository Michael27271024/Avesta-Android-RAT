import { useEffect, useRef, useState } from "react";
import { PageHead, Card, Button, EmptyState } from "../components/ui";
import { api, bridgeWsUrl } from "../lib/api";

export default function ScreenPage() {
  const [img, setImg] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [deviceId, setDeviceId] = useState("d1");

  useEffect(() => {
    let closed = false;
    let ws: WebSocket | undefined;
    (async () => {
      const url = await bridgeWsUrl();
      if (!url || closed) return;
      try {
        ws = new WebSocket(url);
      } catch {
        return;
      }
      ws.onmessage = (ev) => {
        if (typeof ev.data === "string") {
          try { const m = JSON.parse(ev.data); if (m.type === "frame-meta" && m.kind === "screen") { /* binary follows */ } } catch { /* ignore */ }
        } else if (imgRef.current) {
          const blob = new Blob([ev.data], { type: "image/jpeg" });
          imgRef.current.src = URL.createObjectURL(blob);
          setImg("live");
        }
      };
    })();
    return () => { closed = true; try { ws?.close(); } catch { /* ignore */ } };
  }, []);

  const request = async () => {
    await api.commands.send(deviceId, "screen");
  };

  return (
    <div>
      <PageHead title="اسکرین‌شات / ضبط صفحه" subtitle="دریافت صفحه‌ی نمایش دستگاه" />
      <Card className="viewer-card">
        <div className="viewer on">
          {img ? (
            <img ref={imgRef} alt="screen" className="live-img" />
          ) : (
            <EmptyState title="برای دریافت تصویر، دکمه را بزن" />
          )}
        </div>
        <div className="viewer-controls">
          <label className="field">
            <span className="field-label">شناسه‌ی دستگاه</span>
            <input className="input" dir="ltr" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} />
          </label>
          <Button onClick={request}>📸 دریافت اسکرین‌شات</Button>
        </div>
      </Card>
    </div>
  );
}
