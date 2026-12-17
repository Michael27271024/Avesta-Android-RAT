import { useEffect, useRef, useState } from "react";
import { PageHead, Card, Button, Select } from "../components/ui";

export default function CameraPage() {
  const [live, setLive] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let ws: WebSocket;
    try {
      ws = new WebSocket("ws://127.0.0.1:7744");
    } catch {
      return;
    }
    ws.onmessage = (ev) => {
      if (typeof ev.data === "string") {
        try {
          const m = JSON.parse(ev.data);
          if (m.type === "frame-meta" && m.kind === "camera" && imgRef.current) {
            // binary frame follows
          }
        } catch { /* ignore */ }
      } else if (imgRef.current) {
        const blob = new Blob([ev.data], { type: "image/jpeg" });
        imgRef.current.src = URL.createObjectURL(blob);
        setLive(true);
      }
    };
    return () => { try { ws.close(); } catch { /* ignore */ } };
  }, []);

  return (
    <div>
      <PageHead title="دوربین" subtitle="پخش زنده واقعی از طریق WebSocket" />
      <div className="split-grid">
        <Card title="پخش زنده" className="viewer-card">
          <div className="viewer on">
            <img ref={imgRef} alt="live" className="live-img" />
            {!live && <div className="viewer-empty">در انتظار فریم دوربین ...</div>}
          </div>
          <div className="viewer-controls">
            <Select label="دوربین" options={["پشتی", "جلویی"]} defaultValue="پشتی" />
            <Button>{live ? "در حال پخش" : "منتظر سیگنال"}</Button>
            <Button>عکس</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
