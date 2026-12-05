import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./api";

// Own feature: compare up to three devices side by side.
export const MAX_COMPARE = 3;
const KEY = "take-ownership-compare";

export function toggleId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return ids.length >= MAX_COMPARE ? ids : [...ids, id];
}

// Price per battery percent: what each percent of battery health costs. Accessories have none.
export const pricePerPercent = (p: Pick<Product, "price" | "battery">) =>
  p.battery ? Math.round(p.price / p.battery) : null;

interface CompareApi { ids: string[]; toggle: (id: string) => void; clear: () => void; full: boolean }
const CompareContext = createContext<CompareApi | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(ids)), [ids]);
  const value = useMemo<CompareApi>(() => ({
    ids, full: ids.length >= MAX_COMPARE,
    toggle: (id) => setIds((xs) => toggleId(xs, id)),
    clear: () => setIds([]),
  }), [ids]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare outside CompareProvider");
  return ctx;
}
