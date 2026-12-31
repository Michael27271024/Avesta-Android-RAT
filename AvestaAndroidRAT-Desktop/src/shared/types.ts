export interface DeviceRow {
  id: string;
  imei: string;
  model: string;
  android?: string;
  country?: string;
  ip: string;
  online: boolean;
  since: string;
}

export interface StatCardData {
  title: string;
  value: string;
  hint?: string;
  accent?: "violet" | "cyan" | "emerald" | "rose";
}

export type PageKey =
  | "dashboard"
  | "devices"
  | "files"
  | "sms"
  | "calls"
  | "camera"
  | "mic"
  | "keylogger"
  | "settings"
  | "build"
  | "apps"
  | "chat"
  | "terminal"
  | "location"
  | "accounts"
  | "downloads"
  | "notepad"
  | "settings-device"
  | "screen"
  | "system"
  | "qr"
  | "analytics"
  | "connect";
