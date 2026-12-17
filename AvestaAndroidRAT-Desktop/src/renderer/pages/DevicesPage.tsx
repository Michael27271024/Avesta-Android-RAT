import { useEffect, useState } from "react";
import { api, type Device } from "../lib/api";
import { PageHead, Card, Badge, Button, EmptyState } from "../components/ui";

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    api.devices.list().then(setDevices);
  }, []);

  return (
    <div>
      <PageHead
        title="دستگاه‌ها"
        subtitle="لیست گوشی‌های متصل و آنلاین"
        actions={<Button onClick={() => api.devices.list().then(setDevices)}>تازه‌سازی</Button>}
      />

      <Card className="table-card-large">
        {devices.length === 0 ? (
          <EmptyState title="دستگاهی یافت نشد" />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>وضعیت</th>
                <th>مدل</th>
                <th>IMEI</th>
                <th>IP / کشور</th>
                <th>باتری</th>
                <th>حافظه</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Badge tone={d.online ? "green" : "gray"}>{d.online ? "آنلاین" : "آفلاین"}</Badge>
                  </td>
                  <td>{d.model}</td>
                  <td className="mono">{d.imei}</td>
                  <td className="mono">{d.ip} · {d.country}</td>
                  <td>
                    <div className="battery">
                      <div className="battery-fill" style={{ width: `${d.battery}%` }} />
                      <span>{d.battery}%</span>
                    </div>
                  </td>
                  <td>{d.storage}</td>
                  <td>
                    <div className="row-actions">
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "apps")}>اپ‌ها</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "vibrate")}>ویبره</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "screen")}>اسکرین</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "torch")}>چراغ‌قوه</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "lock-screen")}>قفل</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "screen-on")}>روشن</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "screen-off")}>خاموش</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "start-camera")}>دوربین</Button>
                      <Button variant="ghost" onClick={() => api.commands.send(d.id, "start-mic")}>میکروفون</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
