import { useEffect, useState } from "react";
import { PageHead, Card, EmptyState } from "./ui";

export default function SimpleListPage({
  title,
  subtitle,
  fetchData,
}: {
  title: string;
  subtitle?: string;
  fetchData: () => Promise<any[]>;
}) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    let alive = true;
    const refresh = () => fetchData().then((d) => alive && setItems(d));
    refresh();
    const id = setInterval(refresh, 4000);
    return () => { alive = false; clearInterval(id); };
  }, [fetchData]);

  return (
    <div>
      <PageHead title={title} subtitle={subtitle} />
      <Card>
        {items.length === 0 ? (
          <EmptyState title="هنوز داده‌ای از بک‌اند نرسیده است" />
        ) : (
          <div className="activity-list">
            {items.map((it, i) => (
              <div key={i} className="frame-item">
                <span className="frame-args">{Object.values(it).join(" | ")}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
