import { useRef, useState } from "react";
import { motion } from "motion/react";
import { flyToCart, fadeUp } from "../lib/motion";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMeta, useProduct } from "../lib/queries";
import { useCart } from "../lib/cart";
import { GRADE_MEANING } from "../lib/grades";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { ProductImage } from "../components/ProductImage";
import { Stepper } from "../components/Stepper";
import { useToast } from "../components/Toast";
import { CATEGORY_NAMES } from "../lib/grades";

export default function ProductPage() {
  const { id = "" } = useParams();
  const { data: p, isError } = useProduct(id);
  const { data: meta } = useMeta();
  const cart = useCart();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const photo = useRef<HTMLDivElement>(null);
  if (isError) return <main className="mx-auto max-w-3xl p-16 text-center"><p className="text-lg font-semibold">Product not found</p><Link to="/" className="btn-ghost mt-4">Back to shop</Link></main>;
  if (!p) return <main className="p-16" />;
  const inCart = cart.quantityOf(p.id);
  const left = Math.max(0, p.stock - inCart);
  const soldOut = p.stock <= 0;
  const category = CATEGORY_NAMES[p.category] ?? p.category;
  const add = () => {
    flyToCart(photo.current);
    cart.add(p.id, qty);
    toast(`Added ${qty} × ${p.name} to cart`);
    setQty(1);
  };
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <Link to="/" className="inline-flex items-center gap-2 text-[0.875rem] font-medium text-muted hover:text-midnight"><ArrowLeft size={16} /> Shop</Link>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[6fr_5fr]">
        <div ref={photo} className="lg:sticky lg:top-4"><ProductImage image={p.image} name={p.name} id={p.id} soldOut={soldOut} className="aspect-square rounded-[2rem]" priority /></div>
        <motion.div className="flex flex-col gap-4" initial="hidden" animate="show">
          <motion.div variants={fadeUp} custom={0}>
            <p className="eyebrow">{category}</p>
            <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em]">{p.name}</h1>
            <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">{p.description}</p>
          </motion.div>
          <motion.section variants={fadeUp} custom={1} className="panel p-6" aria-label="Condition card">
            <div className="flex items-center justify-between"><span className="eyebrow">Condition card</span><GradeBadge grade={p.grade} long /></div>
            <p className="mt-3 text-[0.875rem]">{GRADE_MEANING[p.grade]}</p>
            <div className="mt-5">
              <p className="mb-2 text-[0.8125rem] font-medium text-muted">Battery health</p>
              <BatteryBar value={p.battery} size="lg" />
            </div>
            <p className={`mt-5 text-[0.875rem] font-medium ${soldOut || p.stock <= 3 ? "text-raspberry-ink" : ""}`}>
              {soldOut ? "Sold out" : <><span className="num">{p.stock}</span> in stock</>}
            </p>
          </motion.section>
          <motion.section variants={fadeUp} custom={2} className="panel p-6">
            <Money value={p.price} className="text-[2rem] font-semibold tracking-[-0.02em]" />
            {soldOut ? (
              <p className="mt-4 rounded-2xl bg-raspberry-ink px-4 py-3 text-[0.875rem] font-semibold text-white">This device is sold out</p>
            ) : left === 0 ? (
              <p className="mt-4 text-[0.875rem] text-muted">All <span className="num">{p.stock}</span> units are already in your cart.</p>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Stepper value={Math.min(qty, left)} max={left} onChange={setQty} />
                <button type="button" onClick={add} className="pill h-12 flex-1 bg-sea pr-1.5 pl-6 text-[0.875rem] text-midnight hover:bg-[#05c493]">
                  Add to cart <span className="ml-auto grid size-9 place-items-center rounded-full bg-midnight text-sea"><ArrowRight size={16} /></span>
                </button>
              </div>
            )}
            {inCart > 0 && <p className="mt-3 text-[0.8125rem] text-muted">In cart: <span className="num">{inCart}</span> · <Link to="/gio-hang" className="font-medium text-cerulean-ink underline">View cart</Link></p>}
          </motion.section>
        </motion.div>
      </div>
    </main>
  );
}
