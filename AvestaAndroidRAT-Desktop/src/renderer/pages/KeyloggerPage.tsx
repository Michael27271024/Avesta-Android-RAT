import { useEffect, useState } from "react";
import { api, type KeylogEntry } from "../lib/api";
import { PageHead, Card, Badge, Button, EmptyState } from "../components/ui";

export default function KeyloggerPage() {
  const [entries, setEntries] = useState<KeylogEntry[]>([]);
  const [live, setLive] = useState(false);

  useEffect(() => {
    api.keylogger.list().then(setEntries);
  }, []);

  return (
    <div>
      <PageHead
        title="کی‌لاگر"
        subtitle="ثبت لحظه‌ای ضربه‌های صفحه‌کلید دستگاه"
        actions={<Button variant={live ? "danger" : "primary"} onClick={() => setLive(!live)}>{live ? "توقف ضبط" : "شروع ضبط"}</Button>}
      />

      <Card>
        {entries.length === 0 ? (
          <EmptyState title="تاکنون ورودی ثبت نشده" />
        ) : (
          <div className="keylog-list">
            {entries.map((k) => (
              <div key={k.id} className="keylog-item">
                <Badge tone="violet">{k.app}</Badge>
                <code className="keylog-text">{k.text}</code>
                <small>{k.at}</small>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
