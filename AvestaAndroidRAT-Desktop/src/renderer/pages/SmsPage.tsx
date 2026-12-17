import { useEffect, useState } from "react";
import { api, type SmsMessage } from "../lib/api";
import { PageHead, Card, Button, Input, Badge, EmptyState } from "../components/ui";

export default function SmsPage() {
  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [number, setNumber] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    api.sms.list().then(setMessages);
  }, []);

  const send = async () => {
    if (!number.trim() || !body.trim()) return;
    await api.sms.send(number.trim(), body.trim());
    setBody("");
    api.sms.list().then(setMessages);
  };

  return (
    <div className="split">
      <PageHead title="پیامک" subtitle="خواندن و ارسال پیامک از دستگاه" />

      <div className="split-grid">
        <Card title="صندوق ورودی">
          {messages.length === 0 ? (
            <EmptyState title="پیامکی وجود ندارد" />
          ) : (
            <div className="sms-list">
              {messages.map((m) => (
                <div key={m.id} className="sms-item">
                  <div className="sms-top">
                    <strong className="mono">{m.number}</strong>
                    <Badge tone={m.type === "inbox" ? "cyan" : "gray"}>{m.type === "inbox" ? "ورودی" : "ارسالی"}</Badge>
                  </div>
                  <p>{m.body}</p>
                  <small>{m.date}</small>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="ارسال پیامک">
          <div className="stack">
            <label className="field">
              <span className="field-label">شماره</span>
              <input className="input" placeholder="+98..." value={number} onChange={(e) => setNumber(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">متن پیام</span>
              <textarea className="input textarea" rows={5} placeholder="متن پیام..." value={body} onChange={(e) => setBody(e.target.value)} />
            </label>
            <Button onClick={send}>ارسال</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
