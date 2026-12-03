import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import api from "../api";

function Scan() {
  const [message, setMessage] = useState("Start the camera or upload a QR image");
  const [status, setStatus] = useState("idle"); // idle | ok | error
  const [scanning, setScanning] = useState(false);
  const [manualId, setManualId] = useState("");
  const scannerRef = useRef(null);
  const busy = useRef(false);
  const fileInput = useRef(null);

  const verify = async (ticketId) => {
    if (busy.current || !ticketId) return;
    busy.current = true;
    try {
      const res = await api.post("/ticket/verify", { ticketId });
      setStatus("ok");
      setMessage(res.data.message);
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.message || "Could not connect to the server");
    }
    setTimeout(() => (busy.current = false), 2000);
  };

  const startScan = async () => {
    try {
      const scanner = new Html5Qrcode("reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 220 },
        (text) => verify(text),
        () => {}
      );
      setScanning(true);
    } catch {
      setStatus("error");
      setMessage("Could not open the camera. Allow camera access and try again.");
    }
  };

  const stopScan = async () => {
    try {
      await scannerRef.current?.stop();
      scannerRef.current?.clear();
    } catch {
      // already stopped
    }
    setScanning(false);
  };

  const scanFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const reader = new Html5Qrcode("file-reader");
      const text = await reader.scanFile(file, false);
      await verify(text);
    } catch {
      setStatus("error");
      setMessage("Could not read a QR code from this image");
    }
    e.target.value = "";
  };

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, []);

  return (
    <div>
      <h2>Scan Ticket</h2>

      <div className="scan-box">
        <div id="reader" className={scanning ? "reader on" : "reader"}></div>
        {!scanning && <div className="scan-placeholder">📷</div>}
      </div>

      <div className="scan-actions">
        {!scanning ? (
          <button className="btn-sm" onClick={startScan}>Start camera</button>
        ) : (
          <button className="btn-sm btn-ghost" onClick={stopScan}>Stop camera</button>
        )}
        <button className="btn-sm btn-ghost" onClick={() => fileInput.current.click()}>
          Upload QR image
        </button>
        <input ref={fileInput} type="file" accept="image/*" onChange={scanFile} hidden />
      </div>

      <div className={`scan-result ${status}`}>
        {status === "ok" && "✅ "}
        {status === "error" && "❌ "}
        {message}
      </div>

      <p className="muted">Or enter the ticket ID manually</p>
      <div className="scan-actions">
        <input
          value={manualId}
          onChange={(e) => setManualId(e.target.value)}
          placeholder="Ticket ID"
        />
        <button className="btn-sm" onClick={() => verify(manualId.trim())}>Verify</button>
      </div>

      <div id="file-reader" style={{ display: "none" }}></div>
    </div>
  );
}

export default Scan;