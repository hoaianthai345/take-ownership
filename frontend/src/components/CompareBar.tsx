import { Link } from "react-router";
import { X } from "lucide-react";
import { useCompare, MAX_COMPARE } from "../lib/compare";
import { useProducts } from "../lib/queries";
import { imageUrl } from "../lib/api";

export function CompareBar() {
  const { ids, toggle, clear } = useCompare();
  const { data } = useProducts();
  if (!ids.length) return null;
  const picked = ids.map((id) => data?.find((p) => p.id === id)).filter(Boolean);
  return (
    <div className="toast-in fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-midnight p-2 pl-5 text-white shadow-[0_16px_40px_rgb(7_59_76/0.35)]">
      <span className="text-[0.875rem] text-seamist">Compare <span className="num">{ids.length}/{MAX_COMPARE}</span></span>
      <div className="flex gap-1.5">
        {picked.map((p) => (
          <button key={p!.id} onClick={() => toggle(p!.id)} className="group relative grid size-10 place-items-center overflow-hidden rounded-full bg-white" aria-label={`Remove ${p!.name}`}>
            {p!.image && <img src={imageUrl(p!.image)!} alt="" className="size-8 object-contain mix-blend-multiply" />}
            <span className="absolute inset-0 hidden place-items-center bg-midnight/70 group-hover:grid"><X size={14} /></span>
          </button>
        ))}
      </div>
      <button onClick={clear} className="px-2 text-[0.8125rem] text-seamist hover:text-white">Clear</button>
      <Link to="/so-sanh" className="pill h-10 bg-sea px-5 text-[0.875rem] text-midnight">Compare</Link>
    </div>
  );
}
