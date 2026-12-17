import Logo from "./Logo";

export default function TitleBar({ title }: { title: string }) {
  return (
    <header className="titlebar">
      <div className="titlebar-brand">
        <Logo size={26} rounded={7} />
        <span className="titlebar-name">{title}</span>
      </div>

      <div className="titlebar-controls">
        <button
          className="wc"
          aria-label="کوچک کردن"
          onClick={() => window.avesta.window.minimize()}
        >
          <svg width="12" height="12" viewBox="0 0 12 12"><rect x="1" y="5.5" width="10" height="1.4" rx="0.7" fill="currentColor" /></svg>
        </button>
        <button
          className="wc"
          aria-label="بزرگنمایی"
          onClick={() => window.avesta.window.toggleMaximize()}
        >
          <svg width="12" height="12" viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </button>
        <button
          className="wc wc-close"
          aria-label="بستن"
          onClick={() => window.avesta.window.close()}
        >
          <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 2 L10 10 M10 2 L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}
