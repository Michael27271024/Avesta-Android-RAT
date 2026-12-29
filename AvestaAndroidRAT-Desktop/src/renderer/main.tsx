import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/global.css";
import "./styles/components.css";

// Extend the Window type with the bridge exposed by preload.
declare global {
  interface Window {
    avesta: {
      window: {
        minimize: () => void;
        toggleMaximize: () => void;
        close: () => void;
      };
      explorer: {
        show: (p: string) => void;
        copy: (t: string) => void;
        open: (p: string) => void;
      };
      backend: {
        ping: () => Promise<{ ok: boolean; app: string; note: string }>;
      };
      runtime: {
        get: () => Promise<any>;
      };
    };
  }
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
