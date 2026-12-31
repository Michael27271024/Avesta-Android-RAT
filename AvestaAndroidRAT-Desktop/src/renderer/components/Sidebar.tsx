import Logo from "./Logo";
import type { PageKey } from "../../shared/types";

const NAV: { key: PageKey; label: string; icon: string }[] = [
  { key: "dashboard", label: "داشبورد", icon: "▦" },
  { key: "devices", label: "دستگاه‌ها", icon: "⌂" },
  { key: "files", label: "مدیریت فایل", icon: "🗀" },
  { key: "sms", label: "پیامک", icon: "✉" },
  { key: "calls", label: "تماس‌ها", icon: "☎" },
  { key: "camera", label: "دوربین", icon: "◉" },
  { key: "mic", label: "میکروفون", icon: "🎙" },
  { key: "keylogger", label: "کی‌لاگر", icon: "⌨" },
  { key: "build", label: "ساخت APK", icon: "⚙" },
  { key: "apps", label: "اپلیکیشن‌ها", icon: "▦" },
  { key: "location", label: "لوکیشن", icon: "⌖" },
  { key: "terminal", label: "ترمینال", icon: ">_" },
  { key: "chat", label: "چت", icon: "✆" },
  { key: "accounts", label: "اکانت‌ها", icon: "☰" },
  { key: "downloads", label: "دانلودها", icon: "⬇" },
  { key: "notepad", label: "نوت‌پد", icon: "📝" },
  { key: "screen", label: "اسکرین‌شات", icon: "🖥️" },
  { key: "system", label: "سیستم/نقشه", icon: "🗺️" },
  { key: "analytics", label: "آمار/ابر", icon: "📊" },
  { key: "qr", label: "QR-Login", icon: "📱" },
  { key: "settings-device", label: "تنظیمات دستگاه", icon: "⚙" },
  { key: "settings", label: "تنظیمات سرور", icon: "⚙" },
  { key: "connect", label: "راهنمای اتصال", icon: "🔗" },
];

export default function Sidebar({
  active,
  onNavigate,
}: {
  active: PageKey;
  onNavigate: (p: PageKey) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Logo size={40} rounded={10} />
        <span className="sidebar-title">Avesta</span>
      </div>

      <nav className="sidebar-nav">
        {NAV.map((item) => (
          <button
            key={item.key}
            className={`nav-item ${active === item.key ? "active" : ""}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">نوع ۶.۴ · Avesta Android RAT</div>
    </aside>
  );
}
