import { contextBridge, ipcRenderer } from "electron";

export interface WindowControls {
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
}

export interface BackendBridge {
  ping: () => Promise<{ ok: boolean; app: string; note: string }>;
}

const api = {
  window: {
    minimize: () => ipcRenderer.send("window:minimize"),
    toggleMaximize: () => ipcRenderer.send("window:toggle-maximize"),
    close: () => ipcRenderer.send("window:close"),
  } satisfies WindowControls,
  explorer: {
    show: (p: string) => ipcRenderer.send("explorer:show", p),
    copy: (t: string) => ipcRenderer.send("clipboard:copy", t),
    open: (p: string) => ipcRenderer.send("explorer:open", p),
  },
  backend: {
    ping: () => ipcRenderer.invoke("backend:ping"),
  } satisfies BackendBridge,
  runtime: {
    get: () => ipcRenderer.invoke("runtime:get"),
  },
};

contextBridge.exposeInMainWorld("avesta", api);

export type AvestaApi = typeof api;
