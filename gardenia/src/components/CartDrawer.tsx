"use client";

import { useCart, formatBDT } from "@/components/CartContext";

export function CartDrawer() {
  const { lines, open, setOpen, subtotal, remove, setQty, clear, count } = useCart();

  return (
    <>
      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
      />

      {/* Panel */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
          <div>
            <h3 className="font-display text-xl font-bold text-ink-900">Wholesale Cart</h3>
            <p className="text-xs text-ink-700">{count} pieces in cart</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-700 hover:bg-blush-50"
            aria-label="Close cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-blush-50 text-4xl">🛍️</div>
              <p className="font-semibold text-ink-900">Your cart is empty</p>
              <p className="mt-1 max-w-[16rem] text-sm text-ink-700">
                Add wholesale products to request a bulk quotation.
              </p>
              <button onClick={() => setOpen(false)} className="btn-outline mt-5">
                Continue browsing
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-3 rounded-2xl border border-ink-200 p-3">
                  <img
                    src={l.image}
                    alt={l.title}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="truncate text-sm font-bold text-ink-900">{l.title}</h4>
                      <button
                        onClick={() => remove(l.id)}
                        className="shrink-0 text-ink-700 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-ink-700">SKU: {l.sku}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink-200">
                        <button
                          onClick={() => setQty(l.id, l.qty - 1)}
                          className="grid h-8 w-8 place-items-center text-ink-700 hover:text-blush-600"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-9 text-center text-sm font-bold">{l.qty}</span>
                        <button
                          onClick={() => setQty(l.id, l.qty + 1)}
                          className="grid h-8 w-8 place-items-center text-ink-700 hover:text-blush-600"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-blush-700">
                        {formatBDT(l.unitPrice)}
                        <span className="text-[10px] font-medium text-ink-700">/pc</span>
                      </span>
                    </div>
                  </div>
                </li>
              ))}
              <button onClick={clear} className="text-xs font-semibold text-ink-700 underline hover:text-red-500">
                Clear cart
              </button>
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-ink-200 bg-blush-50/60 px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-ink-700">Estimated subtotal</span>
              <span className="font-display text-2xl font-bold text-ink-900">{formatBDT(subtotal)}</span>
            </div>
            <p className="mb-3 rounded-lg bg-white/70 p-2.5 text-[11px] leading-relaxed text-ink-700">
              💡 Final wholesale pricing and shipping are confirmed after your B2B account is verified.
            </p>
            <button className="btn-primary w-full">Proceed to Wholesale Checkout</button>
          </div>
        )}
      </aside>
    </>
  );
}
