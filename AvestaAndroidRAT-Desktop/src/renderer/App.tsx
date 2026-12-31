import { useState } from "react";
import TitleBar from "./components/TitleBar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import DevicesPage from "./pages/DevicesPage";
import FilesPage from "./pages/FilesPage";
import SmsPage from "./pages/SmsPage";
import CallsPage from "./pages/CallsPage";
import CameraPage from "./pages/CameraPage";
import MicPage from "./pages/MicPage";
import KeyloggerPage from "./pages/KeyloggerPage";
import BuildPage from "./pages/BuildPage";
import SettingsPage from "./pages/SettingsPage";
import ScreenPage from "./pages/ScreenPage";
import SystemPage from "./pages/SystemPage";
import DeviceSettingsPage from "./pages/DeviceSettingsPage";
import QrPage from "./pages/QrPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ConnectPage from "./pages/ConnectPage";
import SimpleListPage from "./components/SimpleListPage";
import { api } from "./lib/api";
import type { PageKey } from "../shared/types";

export default function App() {
  const [page, setPage] = useState<PageKey>("dashboard");

  let content;
  switch (page) {
    case "devices": content = <DevicesPage />; break;
    case "files": content = <FilesPage />; break;
    case "sms": content = <SmsPage />; break;
    case "calls": content = <CallsPage />; break;
    case "camera": content = <CameraPage />; break;
    case "mic": content = <MicPage />; break;
    case "keylogger": content = <KeyloggerPage />; break;
    case "build": content = <BuildPage />; break;
    case "settings": content = <SettingsPage />; break;
    case "apps": content = <SimpleListPage title="اپلیکیشن‌ها" subtitle="لیست اپ‌های نصب‌شده روی دستگاه" fetchData={() => api.apps.list()} />; break;
    case "chat": content = <SimpleListPage title="چت" subtitle="گفت‌وگو با دستگاه" fetchData={() => api.chat.list()} />; break;
    case "terminal": content = <SimpleListPage title="ترمینال" subtitle="خروجی شل دستگاه" fetchData={() => api.terminal.list()} />; break;
    case "location": content = <SimpleListPage title="لوکیشن" subtitle="موقعیت جغرافیایی دستگاه‌ها" fetchData={() => api.location.list()} />; break;
    case "accounts": content = <SimpleListPage title="اکانت‌ها" subtitle="حساب‌های کاربری دستگاه" fetchData={() => api.accounts.list()} />; break;
    case "downloads": content = <SimpleListPage title="دانلودها" subtitle="فایل‌های انتقال‌یافته" fetchData={() => api.downloads.list()} />; break;
    case "notepad": content = <SimpleListPage title="نوت‌پد" subtitle="فایل‌های متنی دستگاه" fetchData={() => api.notepad.list()} />; break;
    case "settings-device": content = <DeviceSettingsPage />; break;
    case "screen": content = <ScreenPage />; break;
    case "system": content = <SystemPage />; break;
    case "qr": content = <QrPage />; break;
    case "analytics": content = <AnalyticsPage />; break;
    case "connect": content = <ConnectPage />; break;
    default: content = <Dashboard />;
  }

  return (
    <div className="app" dir="rtl">
      <TitleBar title="Avesta Android RAT" />
      <div className="shell">
        <Sidebar active={page} onNavigate={setPage} />
        <main className="content">{content}</main>
      </div>
    </div>
  );
}
