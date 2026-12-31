// ---------------------------------------------------------------------------
// Typed contract for the backend bridge.
// Today these return in-memory sample data; every method maps 1:1 to a backend
// capability so the real bridge can be plugged in without touching the UI.
// ---------------------------------------------------------------------------

export interface Device {
  id: string;
  imei: string;
  model: string;
  android: string;
  country: string;
  ip: string;
  online: boolean;
  since: string;
  battery: number;
  storage: string;
}

export interface SmsMessage {
  id: string;
  deviceId: string;
  number: string;
  body: string;
  date: string;
  type: "inbox" | "sent";
}

export interface CallLog {
  id: string;
  deviceId: string;
  number: string;
  name: string;
  date: string;
  type: "incoming" | "outgoing" | "missed";
  duration: string;
}

export interface RemoteFile {
  id: string;
  deviceId: string;
  name: string;
  path: string;
  size: string;
  modified: string;
  kind: "folder" | "file";
}

export interface KeylogEntry {
  id: string;
  deviceId: string;
  text: string;
  app: string;
  at: string;
}

export interface BuildJob {
  id: string;
  name: string;
  icon: string;
  port: string;
  status: "ready" | "building" | "done" | "error";
  builds: number;
  outputPath?: string;
  error?: string;
}

export interface TunnelConfig {
  // ngrok
  ngrokEnabled: boolean;
  ngrokAuthToken: string;
  ngrokDomain: string;
  ngrokRegion: string;

  // FRP
  frpEnabled: boolean;
  frpServerAddr: string;
  frpServerPort: number;
  frpLocalPort: number;
  frpRemotePort: number;
  frpToken: string;

  // Cloudflare Tunnel
  cfEnabled: boolean;
  cfTunnelName: string;
  cfDomain: string;
  cfCredentialsPath: string;

  // SSH Reverse Tunnel
  sshEnabled: boolean;
  sshHost: string;
  sshUser: string;
  sshPort: number;
  sshRemotePort: number;
  sshKeyPath: string;
  sshAutoReconnect: boolean;

  // Yggdrasil
  yggEnabled: boolean;
  yggPeers: string;
  yggListenPort: number;

  // Common
  tunnelMode: "none" | "ngrok" | "frp" | "cloudflare" | "ssh" | "yggdrasil";
  publicHost: string;
  publicPort: number;
}

export interface AppSettings {
  serverPort: number;
  authPassword: string;
  https: boolean;
  autoStart: boolean;
  notifications: boolean;
  theme: "violet" | "cyan";
  ip: string;
  mode: string;
  tunnel: TunnelConfig;
}

export interface BridgeInfo {
  httpUrl: string;
  wsUrl: string;
  token: string;
}

let bridgePromise: Promise<BridgeInfo | null> | null = null;

async function getBridge(): Promise<BridgeInfo | null> {
  if (!bridgePromise) {
    bridgePromise = (async () => {
      try {
        const r = await window.avesta?.runtime?.get();
        if (r && r.httpUrl && r.token) {
          return {
            httpUrl: String(r.httpUrl),
            wsUrl: String(r.wsUrl ?? r.httpUrl.replace(/^http/, "ws")),
            token: String(r.token),
          };
        }
      } catch { /* ignore */ }
      return null;
    })();
  }
  return bridgePromise;
}

export async function bridgeBase(): Promise<string> {
  const b = await getBridge();
  return `${b?.httpUrl ?? "http://127.0.0.1:7744"}/api`;
}

export async function bridgeToken(): Promise<string> {
  const b = await getBridge();
  return b?.token ?? "";
}

export async function bridgeWsUrl(): Promise<string | null> {
  const b = await getBridge();
  if (!b) return null;
  return `${b.wsUrl}?token=${encodeURIComponent(b.token)}`;
}

async function call<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const [base, token] = await Promise.all([bridgeBase(), bridgeToken()]);
    const res = await fetch(`${base}${path}`, {
      headers: { "Content-Type": "application/json", "x-avesta-token": token },
      ...init,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const api = {
  devices: {
    list: async (): Promise<Device[]> => (await call<Device[]>("/devices")) ?? [],
  },
  sms: {
    list: async (deviceId?: string): Promise<SmsMessage[]> => {
      const q = deviceId ? `?deviceId=${encodeURIComponent(deviceId)}` : "";
      return (await call<SmsMessage[]>(`/sms${q}`)) ?? [];
    },
    send: async (number: string, body: string, deviceId = "d1"): Promise<void> => {
      await call("/sms", { method: "POST", body: JSON.stringify({ number, body, deviceId }) });
    },
  },
  calls: {
    list: async (deviceId?: string): Promise<CallLog[]> => {
      const q = deviceId ? `?deviceId=${encodeURIComponent(deviceId)}` : "";
      return (await call<CallLog[]>(`/calls${q}`)) ?? [];
    },
  },
  files: {
    list: async (deviceId: string): Promise<RemoteFile[]> =>
      (await call<RemoteFile[]>(`/files?deviceId=${encodeURIComponent(deviceId)}`)) ?? [],
    createFolder: async (name: string, deviceId = "d1"): Promise<void> => {
      await call("/files", { method: "POST", body: JSON.stringify({ name, deviceId }) });
    },
  },
  keylogger: {
    list: async (deviceId?: string): Promise<KeylogEntry[]> => {
      const q = deviceId ? `?deviceId=${encodeURIComponent(deviceId)}` : "";
      return (await call<KeylogEntry[]>(`/keylogger${q}`)) ?? [];
    },
  },
  apps: { list: async (): Promise<any[]> => (await call<any[]>("/apps")) ?? [] },
  chat: { list: async (): Promise<any[]> => (await call<any[]>("/chat")) ?? [] },
  terminal: { list: async (): Promise<any[]> => (await call<any[]>("/terminal")) ?? [] },
  location: { list: async (): Promise<any[]> => (await call<any[]>("/location")) ?? [] },
  accounts: { list: async (): Promise<any[]> => (await call<any[]>("/accounts")) ?? [] },
  downloads: { list: async (): Promise<any[]> => (await call<any[]>("/downloads")) ?? [] },
  notepad: { list: async (): Promise<any[]> => (await call<any[]>("/notepad")) ?? [] },
  settingsDevice: { list: async (): Promise<any[]> => (await call<any[]>("/settings-device")) ?? [] },
  systemInfo: { list: async (): Promise<any[]> => (await call<any[]>("/systeminfo")) ?? [] },
  build: {
    list: async (): Promise<BuildJob[]> => (await call<BuildJob[]>("/build")) ?? [],
    start: async (id: string): Promise<void> => {
      await call<unknown>("/build", { method: "POST", body: JSON.stringify({ id }) });
    },
    remove: async (id: string): Promise<void> => {
      await call<unknown>("/build", { method: "DELETE", body: JSON.stringify({ id }) });
    },
    create: async (name: string, port: string, icon?: string, opts?: { hidable?: boolean; autoStart?: boolean; admin?: boolean; template?: string; host?: string }): Promise<void> => {
      await call<unknown>("/build", { method: "POST", body: JSON.stringify({ name, port, icon, template: opts?.template, host: opts?.host, ...opts }) });
    },
  },
  templates: {
    list: async (): Promise<{ id: string; name: string; emoji: string; label: string; description: string }[]> =>
      (await call<any[]>("/templates")) ?? [],
  },
  settings: {
    get: async (): Promise<AppSettings> => (await call<AppSettings>("/settings")) ?? settingsSample,
    set: async (s: AppSettings): Promise<void> => {
      const ok = await call<AppSettings>("/settings", { method: "POST", body: JSON.stringify(s) });
      if (!ok) Object.assign(settingsSample, s);
    },
  },
  commands: {
    send: async (deviceId: string, action: string, payload?: unknown): Promise<void> => {
      await call("/commands", { method: "POST", body: JSON.stringify({ deviceId, action, payload }) });
    },
    results: async (): Promise<{ deviceId: string; action: string; ok: boolean; at: string }[]> =>
      (await call<any[]>("/commands/results")) ?? [],
    broadcast: async (cmd: string): Promise<void> => {
      await call("/broadcast", { method: "POST", body: JSON.stringify({ cmd }) });
    },
  },
  openPort: {
    run: async (port: number): Promise<{ ok: boolean; out: string }> =>
      (await call<{ ok: boolean; out: string }>("/open-port", { method: "POST", body: JSON.stringify({ port }) })) ?? { ok: false, out: "" },
  },
  activity: {
    list: async (): Promise<{ deviceId: string; bytes: number; at: string }[]> =>
      (await call<any[]>("/activity")) ?? [],
  },
  frames: {
    list: async (): Promise<{ args: string[]; at: string }[]> =>
      (await call<any[]>("/frames")) ?? [],
  },
};

export const defaultTunnel: TunnelConfig = {
  ngrokEnabled: false,
  ngrokAuthToken: "",
  ngrokDomain: "",
  ngrokRegion: "us",
  frpEnabled: false,
  frpServerAddr: "",
  frpServerPort: 7000,
  frpLocalPort: 7744,
  frpRemotePort: 7443,
  frpToken: "",
  cfEnabled: false,
  cfTunnelName: "",
  cfDomain: "",
  cfCredentialsPath: "",
  sshEnabled: false,
  sshHost: "",
  sshUser: "",
  sshPort: 22,
  sshRemotePort: 7443,
  sshKeyPath: "",
  sshAutoReconnect: true,
  yggEnabled: false,
  yggPeers: "",
  yggListenPort: 0,
  tunnelMode: "none",
  publicHost: "",
  publicPort: 0,
};

const settingsSample: AppSettings = {
  serverPort: 7744,
  authPassword: "0123456789",
  https: false,
  autoStart: true,
  notifications: true,
  theme: "violet",
  ip: "",
  mode: "tcp",
  tunnel: defaultTunnel,
};

// (fake sample data removed — the UI now only consumes real backend data)
