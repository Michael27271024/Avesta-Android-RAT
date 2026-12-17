// Thin typed wrapper around the preload-exposed API.
// When running the renderer in a plain browser (Vite preview without Electron),
// `window.avesta` is absent — we provide harmless fallbacks so the UI still renders.

const noop = () => {};

const fallback = {
  window: {
    minimize: noop,
    toggleMaximize: noop,
    close: noop,
  },
  backend: {
    ping: async () => ({
      ok: true,
      app: "Avesta Android RAT",
      note: "پیش‌نمایش مرورگر (بدون Electron)",
    }),
  },
};

export const bridge = window.avesta ?? fallback;
