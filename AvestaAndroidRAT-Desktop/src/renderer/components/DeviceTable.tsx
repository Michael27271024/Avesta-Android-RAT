import type { DeviceRow } from "../../shared/types";

const FLAGS: Record<string, string> = {
  IR: "IR · ایران",
  US: "US · USA",
  GB: "GB · UK",
  DE: "DE · آلمان",
  FR: "FR · فرانسه",
  RU: "RU · روسیه",
  TR: "TR · ترکیه",
  IN: "IN · هند",
  CN: "CN · چین",
  AE: "AE · امارات",
  IQ: "IQ · عراق",
  SA: "SA · عربستان",
};

function flagOf(code?: string): string {
  if (!code) return "--";
  return FLAGS[code.toUpperCase()] ?? code.toUpperCase();
}

export default function DeviceTable({ rows }: { rows: DeviceRow[] }) {
  return (
    <div className="table-card">
      <div className="table-head">
        <h2>دستگاه‌های متصل</h2>
        <button className="btn-ghost">تازه‌سازی</button>
      </div>

      <table className="devices">
        <thead>
          <tr>
            <th>وضعیت</th>
            <th>IMEI</th>
            <th>مدل</th>
            <th>کشور</th>
            <th>IP</th>
            <th>آخرین فعالیت</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id}>
              <td><span className={`dot ${d.online ? "on" : "off"}`} /> {d.online ? "آنلاین" : "آفلاین"}</td>
              <td className="mono">{d.imei}</td>
              <td>{d.model}</td>
              <td>{flagOf(d.country)}</td>
              <td className="mono">{d.ip}</td>
              <td>{d.since}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
