import { useEffect } from "react";

// Live-refresh hook: updates data on every WebSocket event,
// with a slow polling fallback so the UI stays fresh even if WS drops.
export function useLiveRefresh(onEvent: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    let ws: WebSocket | undefined;
    let timer: number | undefined;

    const connect = () => {
      try {
        ws = new WebSocket("ws://127.0.0.1:7744");
      } catch {
        return;
      }
      ws.onmessage = () => onEvent();
      ws.onclose = () => {
        ws = undefined;
      };
      ws.onerror = () => {
        ws = undefined;
      };
    };

    connect();
    timer = window.setInterval(onEvent, 10000); // safety fallback

    return () => {
      try { ws?.close(); } catch { /* ignore */ }
      clearInterval(timer);
    };
  }, [onEvent, enabled]);
}
