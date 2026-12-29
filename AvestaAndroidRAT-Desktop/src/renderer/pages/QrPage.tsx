import { useEffect, useState } from "react";
import { PageHead, Card } from "../components/ui";
import { bridgeBase, bridgeToken } from "../lib/api";

export default function QrPage() {
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");

  useEffect(() => {
    (async () => {
      const base = await bridgeBase();
      const token = await bridgeToken();
      const u = `${base}/auth?token=${encodeURIComponent(token)}`;
      setUrl(u);
      setQr(`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(u)}`);
    })();
  }, []);

  return (
    <div>
      <PageHead title="QR-Login" subtitle="اتصال سریع با اسکن QR" />
      <Card className="viewer-card">
        <div className="viewer on">
          {qr ? <img src={qr} alt="QR" className="live-img" style={{ width: 220, height: 220 }} /> : <p>در حال تولید QR...</p>}
        </div>
        <p className="backend-note">این QR کد، آدرس ورود به بک‌اند را نمایش می‌دهد. اسکن آن دستگاه را به پنل متصل می‌کند.</p>
      </Card>
    </div>
  );
}
