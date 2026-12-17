import { useEffect, useState } from "react";
import { api, type CallLog } from "../lib/api";
import { PageHead, Card, Badge, EmptyState } from "../components/ui";

const callTone: Record<CallLog["type"], string> = {
  incoming: "green",
  outgoing: "cyan",
  missed: "red",
};
const callLabel: Record<CallLog["type"], string> = {
  incoming: "ورودی",
  outgoing: "خروجی",
  missed: "از دست رفته",
};

export default function CallsPage() {
  const [calls, setCalls] = useState<CallLog[]>([]);

  useEffect(() => {
    api.calls.list().then(setCalls);
  }, []);

  return (
    <div>
      <PageHead title="تماس‌ها" subtitle="گزارش تماس‌های دستگاه‌ها" />
      <Card>
        {calls.length === 0 ? (
          <EmptyState title="تماسی ثبت نشده" />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>نوع</th>
                <th>نام</th>
                <th>شماره</th>
                <th>مدت</th>
                <th>زمان</th>
              </tr>
            </thead>
            <tbody>
              {calls.map((c) => (
                <tr key={c.id}>
                  <td><Badge tone={callTone[c.type]}>{callLabel[c.type]}</Badge></td>
                  <td>{c.name}</td>
                  <td className="mono">{c.number}</td>
                  <td>{c.duration}</td>
                  <td>{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
