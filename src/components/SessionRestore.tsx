"use client";
import { useEffect } from "react";

/**
 * Native-app session keeper. While the app is open it copies the server's
 * readable `rmf_tok` cookie into durable localStorage on every load. If the
 * app is reopened and the httpOnly session cookie was lost (WebView quirk on
 * close/kill), it restores the session from localStorage so the user stays
 * logged in until they manually log out. Web browsers are unaffected.
 */
export default function SessionRestore() {
  useEffect(() => {
    (async () => {
      let native = false;
      try {
        native = !!(window as any).Capacitor?.isNativePlatform?.();
      } catch {
        native = false;
      }
      if (!native) return;

      // Keep durable storage fresh from the readable cookie (only native gets it).
      try {
        const m = document.cookie.match(/(?:^|; )rmf_tok=([^;]+)/);
        if (m) localStorage.setItem("rmf_restore", decodeURIComponent(m[1]));
      } catch {
        /* ignore */
      }

      // Do we already have a valid session cookie?
      let okSession = false;
      try {
        const r = await fetch("/api/admin/session", { credentials: "include" });
        if (r.ok) okSession = true;
      } catch {
        /* ignore */
      }
      if (!okSession) {
        try {
          const r = await fetch("/api/customer/me", { credentials: "include" });
          if (r.ok) okSession = true;
        } catch {
          /* ignore */
        }
      }
      if (okSession) return;

      // No session cookie -> try to restore from durable storage (once per session).
      let restored = false;
      try {
        restored = sessionStorage.getItem("rmf_restored") === "1";
      } catch {
        /* ignore */
      }
      if (restored) return;
      let tok = "";
      try {
        tok = localStorage.getItem("rmf_restore") || "";
      } catch {
        tok = "";
      }
      if (!tok) return;
      try {
        const r = await fetch("/api/auth/restore", {
          method: "POST",
          headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
          credentials: "include",
        });
        if (r.ok) {
          try {
            sessionStorage.setItem("rmf_restored", "1");
          } catch {
            /* ignore */
          }
          window.location.reload();
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);
  return null;
}
