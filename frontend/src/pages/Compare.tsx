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

const GRADE_RANK = { A: 0, B: 1, C: 2, Parts: 3 } as const;

function best(ps: Product[], score: (p: Product) => number | null, low = false) {
  const vals = ps.map(score).filter((v): v is number => v !== null);
  if (vals.length < 2) return null;
  return low ? Math.min(...vals) : Math.max(...vals);
}

const Best = () => <span className="ml-2 rounded-full bg-sea px-2 py-0.5 text-[0.6875rem] font-semibold text-midnight">Tốt nhất</span>;

export default function Compare() {
  const { ids, toggle } = useCompare();
  const { data: all = [] } = useProducts();
  const { data: meta } = useMeta();
  const ps = ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Product => !!p);
  if (ps.length === 0)
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="page-title">Chưa chọn máy để so sánh</h1>
        <p className="mt-2 text-[0.875rem] text-muted">Rê chuột lên một máy ở cửa hàng và bấm biểu tượng so sánh. Chọn tối đa 3 máy.</p>
        <Link to="/" className="btn-primary mt-6">Chọn máy</Link>
      </main>
    );
  const bestBattery = best(ps, (p) => p.battery);
  const bestPrice = best(ps, (p) => p.price, true);
  const bestPpp = best(ps, pricePerPercent, true);
  const bestGrade = best(ps, (p) => GRADE_RANK[p.grade], true);
  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    { label: "Danh mục", render: (p) => meta?.categories.find((c) => c.slug === p.category)?.name ?? p.category },
    { label: "Tình trạng", render: (p) => <div><GradeBadge grade={p.grade} long />{GRADE_RANK[p.grade] === bestGrade && <Best />}<p className="mt-2 text-[0.8125rem] text-muted">{GRADE_MEANING[p.grade]}</p></div> },
    { label: "Pin", render: (p) => <div className="flex items-center"><BatteryBar value={p.battery} />{p.battery === bestBattery && <Best />}</div> },
    { label: "Giá", render: (p) => <span className="flex items-center"><Money value={p.price} className="text-lg font-semibold" />{p.price === bestPrice && <Best />}</span> },
    { label: "Giá cho mỗi 1% pin", render: (p) => { const v = pricePerPercent(p); return v === null ? <span className="text-muted">Không áp dụng</span> : <span className="flex items-center"><Money value={v} />{v === bestPpp && <Best />}</span>; } },
    { label: "Tồn kho", render: (p) => (p.stock > 0 ? <span><span className="num">{p.stock}</span> máy</span> : <span className="font-semibold text-raspberry-ink">Hết hàng</span>) },
  ];
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <h1 className="page-title">So sánh thiết bị</h1>
      <p className="mt-1 text-[0.875rem] text-muted">"Giá cho mỗi 1% pin" cho biết mỗi phần trăm sức khoẻ pin tốn bao nhiêu tiền: càng thấp càng đáng tiền.</p>
      <div className="mt-6 grid gap-4" style={{ gridTemplateColumns: `12rem repeat(${ps.length}, minmax(0, 1fr))` }}>
        <div />
        {ps.map((p) => (
          <div key={p.id} className="panel relative p-4">
            <button onClick={() => toggle(p.id)} className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full bg-white text-muted hover:text-midnight" aria-label={`Bỏ ${p.name}`}><X size={16} /></button>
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
