import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CountUp, EASE, Tilt, fadeUp } from "../lib/motion";
import { formatNumber } from "../lib/money";
import { api, type Product } from "../lib/api";
import { useMeta, useProducts } from "../lib/queries";
import { Logo, NavPill, CartButton } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { ProductImage } from "../components/ProductImage";
import { GRADE_STYLE } from "../lib/grades";
import type { Grade } from "../lib/api";
import { CATEGORY_NAMES } from "../lib/grades";
import { GRADE_NAMES } from "../components/GradeBadge";

function Hero({ all }: { all: Product[] }) {
  const inStock = all.filter((p) => p.stock > 0);
  const withBattery = all.filter((p) => p.battery !== null);
  const avg = withBattery.length ? Math.round(withBattery.reduce((s, p) => s + (p.battery ?? 0), 0) / withBattery.length) : 0;
  // The featured device: in stock, best grade, then highest battery.
  const order: Grade[] = ["A", "B", "C", "Parts"];
  const star = [...inStock].sort((a, b) => order.indexOf(a.grade) - order.indexOf(b.grade) || (b.battery ?? 0) - (a.battery ?? 0))[0];
  return (
    <section className="relative mx-3 mt-3 overflow-hidden rounded-[2rem] bg-sea text-midnight">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_47px,rgb(7_59_76/0.05)_47px_48px)]" />
      <div className="relative mx-auto max-w-[1360px] px-6 pt-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <NavPill />
          <CartButton />
        </div>
        <div className="grid items-center gap-10 pt-14 pb-14 lg:grid-cols-[1.25fr_1fr]">
          <motion.div initial="hidden" animate="show">
            <motion.p variants={fadeUp} custom={0} className="flex items-center gap-2 text-[0.8125rem] font-semibold tracking-[0.14em] uppercase">
              <span className="size-1.5 rounded-full bg-midnight" /> Checked devices · Real battery numbers
            </motion.p>
            <h1 className="mt-5 text-[3.25rem] leading-[0.98] font-extrabold tracking-[-0.035em] xl:text-[5rem]">
              {["Know the device", "before you buy"].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 }}>{line}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p variants={fadeUp} custom={4} className="mt-5 max-w-xl pb-1 font-serif text-2xl leading-[1.25] italic">
              Every device is graded and battery-tested before it goes on the shelf.
            </motion.p>
            <motion.div variants={fadeUp} custom={5} className="mt-8 flex flex-wrap gap-3">
              <a href="#may" className="pill h-12 bg-white pr-1.5 pl-6 text-[0.875rem] text-midnight">
                Shop devices <span className="grid size-9 place-items-center rounded-full bg-midnight text-sea"><ArrowRight size={16} /></span>
              </a>
              <Link to="/tu-van" className="btn-ghost group/ai">
                <Sparkles size={16} className="transition-transform duration-300 group-hover/ai:rotate-12 group-hover/ai:scale-125" /> Ask our AI advisor
              </Link>
            </motion.div>
            <motion.dl variants={fadeUp} custom={6} className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
              <div><dt className="text-[0.8125rem] font-medium">In stock</dt><dd className="num text-[2rem] leading-tight font-semibold"><CountUp value={inStock.length} /></dd></div>
              <div><dt className="text-[0.8125rem] font-medium">Average battery</dt><dd className="num text-[2rem] leading-tight font-semibold"><CountUp value={avg} /><span className="text-2xl">%</span></dd></div>
              <div><dt className="text-[0.8125rem] font-medium">Free shipping from</dt><dd className="num text-[2rem] leading-tight font-semibold"><CountUp value={500000} format={formatNumber} /><span className="ml-1 text-2xl">₫</span></dd></div>
            </motion.dl>
          </motion.div>
          {star && (
            <motion.div initial={{ opacity: 0, y: 60, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: -3 }} transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.35 }} className="mx-auto w-full max-w-sm">
            <Tilt className="[transform-style:preserve-3d]">
            <Link to={`/san-pham/${star.id}`} className="relative block rounded-[2rem] bg-white p-4 shadow-[0_30px_70px_-10px_rgb(7_59_76/0.35)]">
              <div className="flex items-center justify-between px-2 pb-3">
                <span className="eyebrow">Condition card</span>
                <span className="num text-[0.6875rem] text-muted">#{star.id.toUpperCase()}</span>
              </div>
              <ProductImage image={star.image} name={star.name} id={`hero-${star.id}`} className="aspect-[4/3] rounded-2xl" priority />
              <div className="px-2 pt-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">{star.name}</h2>
                  <GradeBadge grade={star.grade} long />
                </div>
                <div className="mt-4"><BatteryBar value={star.battery} size="lg" /></div>
                <div className="mt-4 flex items-center justify-between">
                  <Money value={star.price} className="text-xl font-semibold" />
                  <span className="text-[0.8125rem] text-muted"><span className="num">{star.stock}</span> in stock</span>
                </div>
              </div>
            </Link>
            </Tilt>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

// One marquee on the page: the live catalogue scrolling by, grade and battery first.
function Marquee({ all }: { all: Product[] }) {
  if (!all.length) return null;
  const items = [...all, ...all];
  return (
    <div className="mx-3 mt-3 overflow-hidden rounded-3xl bg-midnight py-4" aria-hidden>
      <div className="marquee flex w-max gap-10 pr-10">
        {items.map((p, i) => (
          <span key={i} className="flex items-center gap-3 text-[0.875rem] font-semibold whitespace-nowrap text-seamist uppercase tracking-[0.04em]">
            <span className={`num grid size-6 place-items-center rounded-full text-[0.75rem] ${GRADE_STYLE[p.grade]}`}>{p.grade === "Parts" ? "P" : p.grade}</span>
            {p.name}
            <span className="num text-sea">{p.battery === null ? "No battery" : `${p.battery}%`}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const SORTS = [
  { v: "", label: "Featured" },
  { v: "price_asc", label: "Price: low to high" },
  { v: "price_desc", label: "Price: high to low" },
  { v: "battery_desc", label: "Battery: highest" },
  { v: "battery_asc", label: "Battery: lowest" },
];

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const grade = params.get("grade") ?? "";
  const sort = params.get("sort") ?? "";
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const { data: meta } = useMeta();
  const { data: all = [] } = useProducts();
  const query = useMemo(() => ({ q, category, grade, sort }), [q, category, grade, sort]);
  const { data: list = [], isLoading } = useQuery({
    queryKey: ["products", query], queryFn: () => api.products(query), placeholderData: keepPreviousData,
  });

  return (
    <>
      <Hero all={all} />
      <Marquee all={all} />
      <main id="may" className="mx-auto max-w-[1360px] scroll-mt-4 px-6 pt-10 pb-28 lg:px-10">
        <div className="sticky top-3 z-30 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_12px_32px_rgb(7_59_76/0.08)]">
          <label className="relative min-w-60 flex-1">
            <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input className="field pl-11" placeholder="Search by name" value={q} onChange={(e) => set("q", e.target.value)} aria-label="Search by name" name="q" />
          </label>
          <div className="flex rounded-full bg-page p-1" role="group" aria-label="Category">
            {[{ slug: "", name: "All" }, ...(meta?.categories ?? []).map((c) => ({ slug: c.slug, name: CATEGORY_NAMES[c.slug] ?? c.name }))].map((c) => (
              <button key={c.slug} type="button" onClick={() => set("category", c.slug)} aria-pressed={category === c.slug}
                className={`relative rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors ${category === c.slug ? "text-white" : "text-midnight hover:bg-track"}`}>
                {category === c.slug && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-midnight" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1.5" role="group" aria-label="Grade">
            {(meta?.grades ?? []).map((g) => (
              <button key={g.code} type="button" onClick={() => set("grade", grade === g.code ? "" : g.code)} aria-pressed={grade === g.code} title={GRADE_NAMES[g.code]}
                className={`num h-10 min-w-10 rounded-full px-3 text-[0.875rem] font-semibold transition-colors ${grade === g.code ? GRADE_STYLE[g.code] : "bg-page text-midnight hover:bg-track"}`}>
                {g.code}
              </button>
            ))}
          </div>
          <select className="field w-auto pr-8" value={sort} onChange={(e) => set("sort", e.target.value)} aria-label="Sort" name="sort">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
          </select>
        </div>
        <p className="mt-4 px-2 text-[0.8125rem] text-muted" aria-live="polite">
          Showing <span className="num">{list.length}</span> of <span className="num">{all.length}</span> devices
        </p>
        {!isLoading && list.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-white p-16 text-center">
            <p className="text-lg font-semibold">No devices match</p>
            <button className="btn-ghost mt-4" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
          </div>
        ) : (
          <motion.div layout className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((p, i) => (
                <motion.div key={p.id} layout
                  initial={{ opacity: 0, scale: 0.94, y: 24 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.55, ease: EASE, delay: (i % 4) * 0.06 }}>
                  <ProductCard p={p} i={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </>
  );
}
