import { app, BrowserWindow, ipcMain, shell, nativeImage, clipboard } from "electron";
import { join } from "path";
import { existsSync, readFileSync } from "fs";
import { spawn, type ChildProcess } from "child_process";

const isDev = process.env.NODE_ENV === "development";

let mainWindow: BrowserWindow | null = null;
let backendProc: ChildProcess | null = null;

const runtimeFile = () => join(app.getPath("userData"), "avesta-runtime.json");

function waitForRuntime(timeoutMs = 8000): Promise<any | null> {
  const f = runtimeFile();
  const start = Date.now();
  return new Promise((resolve) => {
    const tick = () => {
      try {
        if (existsSync(f)) {
          resolve(JSON.parse(readFileSync(f, "utf8")));
          return;
        }
      } catch { /* ignore */ }
      if (Date.now() - start > timeoutMs) return resolve(null);
      setTimeout(tick, 150);
    };
    tick();
  });
}

function startBackend(): void {
  if (backendProc) return;
  const serverPath = join(__dirname, "../server/index.js");
  try {
    backendProc = spawn("node", [serverPath], {
      stdio: "ignore",
      windowsHide: true,
      env: { ...process.env, AVESTA_RUNTIME_FILE: runtimeFile() },
    });
    console.log(`[main] backend spawned: ${serverPath}`);
  } catch (err) {
    console.error("[main] failed to spawn backend", err);
  }
}

function stopBackend(): void {
  if (backendProc) {
    backendProc.kill();
    backendProc = null;
  }
}

function createWindow(): void {
  const appIcon = nativeImage.createFromPath(join(__dirname, "../../src/renderer/assets/logo.png"));
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    frame: false,
    backgroundColor: "#120b26",
    title: "Avesta Android RAT",
    icon: appIcon,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Custom frameless window controls
  ipcMain.on("window:minimize", () => mainWindow?.minimize());
  ipcMain.on("window:toggle-maximize", () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on("window:close", () => mainWindow?.close());
  ipcMain.on("explorer:show", (_e, p) => { if (typeof p === "string") shell.showItemInFolder(p); });
  ipcMain.on("explorer:open", (_e, p) => { if (typeof p === "string") shell.openPath(p); });
  ipcMain.on("clipboard:copy", (_e, t) => { if (typeof t === "string") clipboard.writeText(t); });

  let runtimeInfo: unknown = null;
  ipcMain.handle("runtime:get", async () => {
    if (!runtimeInfo) runtimeInfo = await waitForRuntime();
    return runtimeInfo;
  });
  ipcMain.handle("backend:ping", async () => {
    const info = await waitForRuntime();
    return { ok: !!info, app: "Avesta Android RAT", note: info ? "Backend connected" : "Backend offline" };
  });

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(join(__dirname, "../../dist-renderer/index.html"));
  }
}

app.whenReady().then(() => {
  startBackend();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("will-quit", () => {
  stopBackend();
});
