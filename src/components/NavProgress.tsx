"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A lightweight, dependency-free top progress bar for client-side navigation.
 *
 * On a slow network a Next.js soft-navigation can take a few seconds, and with
 * no visual feedback users think the app is frozen and manually refresh. This
 * bar starts the instant an internal link is tapped and completes when the new
 * route is rendered — making navigation feel smooth and "no-refresh".
 *
 * Works in the browser AND inside the Capacitor WebView (APK).
 */
export default function NavProgress() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  function clearTimers() {
    if (tick.current) clearInterval(tick.current);
    if (safety.current) clearTimeout(safety.current);
    tick.current = null;
    safety.current = null;
  }

  function start() {
    clearTimers();
    setActive(true);
    setProgress(15);
    tick.current = setInterval(() => {
      setProgress((p) => (p < 88 ? p + Math.random() * 11 : p));
    }, 220);
    // safety net: never let the bar get stuck if the route doesn't change
    safety.current = setTimeout(() => finish(), 4000);
  }

  function finish() {
    clearTimers();
    setProgress(100);
    setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 280);
  }

  // Start the bar on any internal (same-origin) link click.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      // ignore modified clicks (new tab, etc.)
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#" || a.target === "_blank") return;
      if (/^(https?:|tel:|mailto:|wa\.me|whatsapp:)/i.test(href)) {
        // external / deep links: only react if it's a different host
        try {
          const u = new URL(href, window.location.origin);
          if (u.origin !== window.location.origin) return;
        } catch {
          return;
        }
      }
      let targetPath = href;
      try {
        targetPath = new URL(href, window.location.origin).pathname;
      } catch {
        /* keep raw */
      }
      if (targetPath === pathRef.current) return; // same page, no navigation
      start();
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Complete the bar once the route actually changes.
  useEffect(() => {
    if (active) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => clearTimers, []);

  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]">
      <div
        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_8px_rgba(251,191,36,0.8)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
