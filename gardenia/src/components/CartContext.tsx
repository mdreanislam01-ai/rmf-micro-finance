"use client";

import { createContext, useContext, useMemo, useState, useCallback } from "react";
import type { Product } from "@/lib/data";

export type CartLine = {
  id: string;
  title: string;
  sku: string;
  image: string;
  qty: number;
  unitPrice: number;
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  lastAdded: string | null;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const priceFor = (p: Product, qty: number) => {
    const tier = [...p.tiers].reverse().find((t) => qty >= t.minQty);
    return tier ? tier.price : p.tiers[0].price;
  };

  const add = useCallback((p: Product, qty = p.moq) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === p.id);
      const nextQty = (existing ? existing.qty : 0) + qty;
      const unitPrice = priceFor(p, nextQty);
      if (existing) {
        return prev.map((l) => (l.id === p.id ? { ...l, qty: nextQty, unitPrice } : l));
      }
      return [
        ...prev,
        { id: p.id, title: p.title, sku: p.sku, image: p.image, qty: nextQty, unitPrice },
      ];
    });
    setLastAdded(p.id);
    setOpen(true);
    setTimeout(() => setLastAdded(null), 1500);
  }, []);

  const setQty = useCallback(
    (id: string, qty: number) => {
      setLines((prev) =>
        prev
          .map((l) => {
            const prod = PRODUCT_REF[id];
            if (!prod) return l;
            const safeQty = Math.max(prod.moq, qty);
            return { ...l, qty: safeQty, unitPrice: priceFor(prod, safeQty) };
          })
          .filter((l) => l.qty > 0)
      );
    },
    []
  );

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const { count, subtotal } = useMemo(
    () => ({
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.unitPrice, 0),
    }),
    [lines]
  );

  return (
    <Ctx.Provider value={{ lines, count, subtotal, add, remove, setQty, clear, open, setOpen, lastAdded }}>
      {children}
    </Ctx.Provider>
  );
}

// product lookup for re-pricing on qty change (keeps context self-contained)
import { PRODUCTS } from "@/lib/data";
const PRODUCT_REF: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export const formatBDT = (n: number) =>
  "৳" + n.toLocaleString("en-BD", { maximumFractionDigits: 0 });
