import { useEffect } from "react";

function Toast({ message, type = "info", onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return <div className={`toast ${type}`}>{message}</div>;
}

export default Toast;