import { useEffect, useRef, useState } from "react";
import { PageHead, Card, Button, Select } from "../components/ui";
import { bridgeWsUrl } from "../lib/api";

export default function MicPage() {
  const [bytes, setBytes] = useState(0);
  const pendingRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<number[]>([]);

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
      ws.binaryType = "arraybuffer";
      ws.onmessage = (ev) => {
        if (typeof ev.data === "string") {
          try {
            const m = JSON.parse(ev.data);
            if (m.type === "frame-meta" && (m.kind === "audio" || m.kind === "mic")) pendingRef.current = m.size;
          } catch { /* ignore */ }
        } else {
          const arr = new Uint8Array(ev.data as ArrayBuffer);
          setBytes((b) => b + (pendingRef.current ?? arr.length));
          pendingRef.current = null;
          // append to playback buffer
          try {
            if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
            const ctx = audioCtxRef.current;
            const buf = ctx.createBuffer(1, arr.length, 8000);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < arr.length; i++) ch[i] = (arr[i] - 128) / 128;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            src.start();
          } catch { /* ignore */ }
        }
      };
    })();
    return () => { closed = true; try { ws?.close(); } catch { /* ignore */ } };
  }, []);

  return (
    <div>
      <PageHead title="میکروفون" subtitle="جریان صدای زنده از طریق WebSocket" />
      <div className="split-grid">
        <Card title="ضبط صدا" className="viewer-card">
          <div className="mic-visual on">
            <div className="live-indicator"><span className="pulse" /> جریان صدا فعال است</div>
            <div className="mic-bytes">{bytes.toLocaleString()} بایت دریافتی</div>
          </div>
          <div className="viewer-controls">
            <Select label="کیفیت" options={["پایین", "متوسط", "بالا"]} defaultValue="متوسط" />
            <Button>شروع/توقف</Button>
            <Button>ذخیره در رایانه</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
