import { useState } from "react";
import { PageHead, Card, Button, Input, Select } from "../components/ui";
import { api } from "../lib/api";

export default function DeviceSettingsPage() {
  const [deviceId, setDeviceId] = useState("d1");
  const [volume, setVolume] = useState(50);
  const [volumeType, setVolumeType] = useState("0"); // 0 ringtone, 1 media, 2 notification, 3 system
  const [mode, setMode] = useState("0"); // 0 normal, 1 vibrate, 2 silent

  return (
    <div>
      <PageHead title="تنظیمات دستگاه" subtitle="کنترل صدای دستگاه از راه دور" />

      <div className="split-grid">
        <Card title="صدا">
          <div className="stack">
            <Input label="شناسه‌ی دستگاه" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} />
            <Select label="نوع صدا" options={["رینگ‌تون", "رسانه", "اعلان", "سیستم"]} defaultValue="رینگ‌تون" onChange={(v) => setVolumeType(v === "رسانه" ? "1" : v === "اعلان" ? "2" : v === "سیستم" ? "3" : "0")} />
            <label className="field">
              <span className="field-label">میزان صدا: {volume}%</span>
              <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
            </label>
            <Button onClick={() => api.commands.send(deviceId, "set-volume", `${volumeType}|${volume}`)}>اعمال حجم</Button>
          </div>
        </Card>

        <Card title="حالت صدا">
          <div className="stack">
            <Select label="حالت" options={["عادی", "بی‌صدا", "سکوت"]} defaultValue="عادی" onChange={(v) => setMode(v === "بی‌صدا" ? "1" : v === "سکوت" ? "2" : "0")} />
            <Button onClick={() => api.commands.send(deviceId, "sound-mode", mode)}>اعمال حالت</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
