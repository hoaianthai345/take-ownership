import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { GitCompareArrows } from "lucide-react";
import type { Product } from "../lib/api";
import { GradeBadge } from "./GradeBadge";
import { BatteryBar } from "./BatteryBar";
import { Money } from "./Money";
import { ProductImage } from "./ProductImage";
import { useCompare } from "../lib/compare";
import { withTransition } from "../lib/transition";

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const compare = useCompare();
  const soldOut = p.stock <= 0;
  const picked = compare.ids.includes(p.id);
  const open = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    qc.setQueryData(["product", p.id], p);
    withTransition(() => navigate(`/san-pham/${p.id}`));
  };
  return (
    <article className="rise group relative flex flex-col rounded-3xl bg-white p-3" style={{ "--i": i } as React.CSSProperties} data-testid="product-card">
      <Link to={`/san-pham/${p.id}`} onClick={open} className="flex flex-1 flex-col">
        <div className="relative">
          <ProductImage image={p.image} name={p.name} id={p.id} soldOut={soldOut} className="aspect-square rounded-2xl" />
          {soldOut && (
            <span className="absolute top-3 left-3 rounded-full bg-raspberry-ink px-3 py-1 text-[0.8125rem] font-semibold text-white">
              Sold out
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 px-2 pt-4 pb-2">
          <h3 className="text-base leading-snug font-semibold">{p.name}</h3>
          <div className="flex items-center justify-between gap-2">
            <GradeBadge grade={p.grade} />
            <BatteryBar value={p.battery} />
          </div>
          <Money value={p.price} className={`mt-auto pt-2 text-lg font-semibold ${soldOut ? "text-muted" : ""}`} />
        </div>
      </Link>
      <button type="button" onClick={() => compare.toggle(p.id)} disabled={!picked && compare.full}
        aria-pressed={picked} title={picked ? "Remove from compare" : compare.full ? "Compare holds 3 devices" : "Add to compare"}
        className={`absolute top-5 right-5 grid size-9 place-items-center rounded-full transition-colors disabled:opacity-40 ${picked ? "bg-midnight text-sea" : "bg-white/90 text-midnight opacity-0 group-hover:opacity-100 focus-visible:opacity-100"}`}>
        <GitCompareArrows size={16} />
      </button>
    </article>
  );
}
