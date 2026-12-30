import { useEffect, useRef, useState } from "react";
import { api, bridgeWsUrl, type RemoteFile } from "../lib/api";
import { PageHead, Card, Button, Badge, EmptyState } from "../components/ui";

export default function FilesPage() {
  const [files, setFiles] = useState<RemoteFile[]>([]);
  const [hasPreview, setHasPreview] = useState(false);
  const previewRef = useRef<HTMLImageElement>(null);

  const refresh = () => api.files.list("d1").then(setFiles);

  useEffect(() => {
    refresh();
  }, []);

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
          try {
            const m = JSON.parse(ev.data);
            if (m.type === "frame-meta" && m.kind === "filepreview" && previewRef.current) {
              // binary frame follows
            }
          } catch { /* ignore */ }
        } else if (previewRef.current) {
          const blob = new Blob([ev.data], { type: "image/png" });
          previewRef.current.src = URL.createObjectURL(blob);
          setHasPreview(true);
        }
      };
    })();
    return () => { closed = true; try { ws?.close(); } catch { /* ignore */ } };
  }, []);

  const newFolder = async () => {
    const name = window.prompt("نام پوشه جدید:");
    if (name && name.trim()) {
      await api.files.createFolder(name.trim());
      refresh();
    }
  };

  return (
    <div>
      <PageHead title="مدیریت فایل" subtitle="مرور و مدیریت فایل‌های دستگاه" />

      <Card
        title="/storage/emulated/0"
        actions={
          <>
            <Button variant="ghost" onClick={newFolder}>پوشه جدید</Button>
            <Button>بارگذاری فایل</Button>
          </>
        }
      >
        {files.length === 0 ? (
          <EmptyState title="پوشه خالی است" />
        ) : (
          <div className="file-grid">
            {files.map((f) => (
              <div key={f.id} className="file-item">
                <span className="file-ico">{f.kind === "folder" ? "▣" : "▤"}</span>
                <div className="file-meta">
                  <strong>{f.name}</strong>
                  <small>{f.size} · {f.modified}</small>
                </div>
                <Badge tone={f.kind === "folder" ? "cyan" : "gray"}>{f.kind === "folder" ? "پوشه" : "فایل"}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="پیش‌نمایش زنده فایل" className="viewer-card files-preview">
        <div className="viewer on">
          <img ref={previewRef} alt="preview" className="live-img" />
          {!hasPreview && <div className="viewer-empty">منتظر پیش‌نمایش فایل ...</div>}
        </div>
      </Card>
    </div>
  );
}
