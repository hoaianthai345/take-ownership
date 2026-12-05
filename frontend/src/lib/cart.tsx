import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Line } from "./api";

// The cart lives in localStorage so it survives a refresh (extra). Totals always come from the
// backend's /api/quote; the frontend only keeps product ids and quantities.
const KEY = "take-ownership-cart";

export function readCart(): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((l) => l && typeof l.product_id === "string" && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function addLine(lines: Line[], product_id: string, quantity: number): Line[] {
  const found = lines.find((l) => l.product_id === product_id);
  if (found) return lines.map((l) => (l.product_id === product_id ? { ...l, quantity: l.quantity + quantity } : l));
  return [...lines, { product_id, quantity }];
}

export function setLine(lines: Line[], product_id: string, quantity: number): Line[] {
  return quantity <= 0
    ? lines.filter((l) => l.product_id !== product_id)
    : lines.map((l) => (l.product_id === product_id ? { ...l, quantity } : l));
}

export const countUnits = (lines: Line[]) => lines.reduce((n, l) => n + l.quantity, 0);

interface CartApi {
  lines: Line[]; count: number; bump: number;
  add: (id: string, qty: number) => void; set: (id: string, qty: number) => void; clear: () => void;
  quantityOf: (id: string) => number;
}
const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>(readCart);
  const [bump, setBump] = useState(0);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(lines)), [lines]);
  const value = useMemo<CartApi>(() => ({
    lines, count: countUnits(lines), bump,
    add: (id, qty) => { setLines((ls) => addLine(ls, id, qty)); setBump((b) => b + 1); },
    set: (id, qty) => setLines((ls) => setLine(ls, id, qty)),
    clear: () => setLines([]),
    quantityOf: (id) => lines.find((l) => l.product_id === id)?.quantity ?? 0,
  }), [lines, bump]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside CartProvider");
  return ctx;
}
