export default function PlaceholderPage({ title, note }: { title: string; note?: string }) {
  return (
    <div className="placeholder">
      <h2>{title}</h2>
      <p>{note ?? "این بخش در حال آماده‌سازی است — پل بک‌اند به‌زودی وصل می‌شود."}</p>
    </div>
  );
}
