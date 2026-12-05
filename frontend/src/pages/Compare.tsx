import { Link } from "react-router";
import { X } from "lucide-react";
import type { Product } from "../lib/api";
import { useCompare, pricePerPercent } from "../lib/compare";
import { useMeta, useProducts } from "../lib/queries";
import { GRADE_MEANING } from "../lib/grades";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { ProductImage } from "../components/ProductImage";
import { CATEGORY_NAMES } from "../lib/grades";

const GRADE_RANK = { A: 0, B: 1, C: 2, Parts: 3 } as const;

function best(ps: Product[], score: (p: Product) => number | null, low = false) {
  const vals = ps.map(score).filter((v): v is number => v !== null);
  if (vals.length < 2) return null;
  return low ? Math.min(...vals) : Math.max(...vals);
}

const Best = () => <span className="ml-2 rounded-full bg-sea px-2 py-0.5 text-[0.6875rem] font-semibold text-midnight">Best</span>;

export default function Compare() {
  const { ids, toggle } = useCompare();
  const { data: all = [] } = useProducts();
  const { data: meta } = useMeta();
  const ps = ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Product => !!p);
  if (ps.length === 0)
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="page-title">No devices to compare yet</h1>
        <p className="mt-2 text-[0.875rem] text-muted">Hover a device in the shop and press the compare icon. Pick up to 3.</p>
        <Link to="/" className="btn-primary mt-6">Pick devices</Link>
      </main>
    );
  const bestBattery = best(ps, (p) => p.battery);
  const bestPrice = best(ps, (p) => p.price, true);
  const bestPpp = best(ps, pricePerPercent, true);
  const bestGrade = best(ps, (p) => GRADE_RANK[p.grade], true);
  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    { label: "Category", render: (p) => CATEGORY_NAMES[p.category] ?? p.category },
    { label: "Condition", render: (p) => <div><GradeBadge grade={p.grade} long />{GRADE_RANK[p.grade] === bestGrade && <Best />}<p className="mt-2 text-[0.8125rem] text-muted">{GRADE_MEANING[p.grade]}</p></div> },
    { label: "Battery", render: (p) => <div className="flex items-center"><BatteryBar value={p.battery} />{p.battery === bestBattery && <Best />}</div> },
    { label: "Price", render: (p) => <span className="flex items-center"><Money value={p.price} className="text-lg font-semibold" />{p.price === bestPrice && <Best />}</span> },
    { label: "Price per 1% battery", render: (p) => { const v = pricePerPercent(p); return v === null ? <span className="text-muted">Not applicable</span> : <span className="flex items-center"><Money value={v} />{v === bestPpp && <Best />}</span>; } },
    { label: "Stock", render: (p) => (p.stock > 0 ? <span><span className="num">{p.stock}</span> in stock</span> : <span className="font-semibold text-raspberry-ink">Sold out</span>) },
  ];
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <h1 className="page-title">Compare devices</h1>
      <p className="mt-1 text-[0.875rem] text-muted">"Price per 1% battery" shows what each percent of battery health costs. Lower is better value.</p>
      <div className="mt-6 grid gap-4" style={{ gridTemplateColumns: `12rem repeat(${ps.length}, minmax(0, 1fr))` }}>
        <div />
        {ps.map((p) => (
          <div key={p.id} className="panel relative p-4">
            <button onClick={() => toggle(p.id)} className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full bg-white text-muted hover:text-midnight" aria-label={`Remove ${p.name}`}><X size={16} /></button>
            <ProductImage image={p.image} name={p.name} id={`cmp-${p.id}`} className="aspect-square rounded-2xl" />
            <Link to={`/san-pham/${p.id}`} className="mt-3 block text-lg font-semibold hover:underline">{p.name}</Link>
          </div>
        ))}
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <div className="eyebrow self-center">{r.label}</div>
            {ps.map((p) => <div key={p.id} className="rounded-2xl bg-white px-4 py-4 text-[0.875rem]">{r.render(p)}</div>)}
          </div>
        ))}
      </div>
    </main>
  );
}
