"use client";
import { useEffect } from "react";

export default function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Count phones using the Google Play app (see /api/app-ping and /admin).
    if (/(^|; )fees_app=1/.test(document.cookie)) {
      try {
        const last = Number(localStorage.getItem("feesPing")) || 0;
        if (Date.now() - last > 3600e3) {
          localStorage.setItem("feesPing", String(Date.now()));
          fetch("/api/app-ping", { method: "POST", credentials: "same-origin", keepalive: true }).catch(() => {});
        }
      } catch {}
    }
  }, []);
  return null;
}
