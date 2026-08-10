"use client";

import { useState } from "react";

/**
 * tawk.to live chat widget.
 *
 * The bottom-right launcher is a VISUAL PLACEHOLDER styled to match the site
 * until a real tawk.to property ID is wired up. To go live:
 *   1. Sign up at https://www.tawk.to and copy your Property ID / Widget ID.
 *   2. Replace TAWK_PROPERTY_ID and TAWK_WIDGET_ID below, OR
 *   3. Paste the official tawk.to snippet into a <Script> in src/app/layout.tsx.
 */
const TAWK_PROPERTY_ID = "YOUR-PROPERTY-ID";
const TAWK_WIDGET_ID = "YOUR-WIDGET-ID";
const TAWK_LIVE = TAWK_PROPERTY_ID !== "YOUR-PROPERTY-ID";

export default function LiveChat() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Chat panel placeholder */}
      <div
        className={`fixed bottom-24 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm origin-bottom-right transition-all duration-300 sm:right-6 ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-3xl border border-blush-100 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-blush-600 to-peach-500 p-4 text-white">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-white/20 text-xl backdrop-blur">
              💬
            </div>
            <div className="flex-1">
              <p className="font-display text-lg font-bold leading-tight">Gardenia Support</p>
              <p className="flex items-center gap-1.5 text-xs text-white/85">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
                Online · replies in minutes
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="bg-blush-50/60 p-4">
            <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-ink-800 shadow-sm">
              👋 Hi there! Welcome to Gardenia Wholesale. How can we help your
              business today?
            </div>
            {!TAWK_LIVE && (
              <p className="mt-3 rounded-xl border border-dashed border-blush-300 bg-white/70 p-2.5 text-[11px] leading-relaxed text-ink-700">
                📍 <strong>tawk.to widget placeholder.</strong> Add your Property ID in
                <code className="mx-1 rounded bg-blush-100 px-1 py-0.5 text-blush-700">src/components/LiveChat.tsx</code>
                to enable live chat.
              </p>
            )}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 border-t border-ink-200 p-3">
            <input
              disabled={!TAWK_LIVE}
              placeholder={TAWK_LIVE ? "Type a message…" : "Chat will appear here when live"}
              className="flex-1 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blush-400 focus:ring-4 focus:ring-blush-100 disabled:opacity-60"
            />
            <button
              disabled={!TAWK_LIVE}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-600 text-white transition hover:bg-blush-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-blush-600 to-peach-500 p-4 pr-5 text-white shadow-soft transition hover:scale-105 hover:shadow-[0_14px_46px_-12px_rgba(219,39,104,0.6)] sm:right-6"
        aria-label="Open live chat"
      >
        <span className="relative grid h-7 w-7 place-items-center">
          {open ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          )}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-ping rounded-full bg-green-300" />
          )}
          {!open && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-green-400" />}
        </span>
        <span className="hidden text-sm font-bold sm:inline">Chat with us</span>
      </button>
    </>
  );
}
