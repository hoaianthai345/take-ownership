import { Link, useParams } from "react-router";
import type { Order } from "../lib/api";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { CountUp } from "../lib/motion";
import { formatNumber } from "../lib/money";

export default function Confirmation() {
  const { code = "" } = useParams();
  let order: Order | null = null;
  try { order = JSON.parse(sessionStorage.getItem("last-order") ?? "null"); } catch { /* none */ }
  if (order?.code !== code) order = null;
  return (
    <main className="mx-auto max-w-3xl px-6 pt-10 pb-24">
      <motion.section initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="rounded-[2rem] bg-sea p-10 text-midnight">
        <div className="flex items-center gap-3">
          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.25 }} className="grid size-10 place-items-center rounded-full bg-midnight text-sea"><Check size={20} strokeWidth={3} /></motion.span>
          <p className="text-[0.8125rem] font-semibold tracking-[0.14em] uppercase">Order received</p>
        </div>
        <p className="mt-4 text-[0.875rem] font-medium">Order code</p>
        <p className="num text-[3.5rem] leading-none font-semibold tracking-[-0.025em]" data-testid="order-code">{code}</p>
        {order && (
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
            <div><p className="text-[0.8125rem] font-medium">Total to pay</p><span className="num text-2xl font-semibold"><CountUp value={order.total} format={formatNumber} /> ₫</span></div>
            <div><p className="text-[0.8125rem] font-medium">Deliver to</p><p className="text-base font-semibold">{order.customer.name} · <span className="num">{order.customer.phone}</span></p></div>
          </div>
        )}
        <p className="mt-6 font-serif text-xl italic">We will call to confirm before delivery. Pay when your device arrives.</p>
      </motion.section>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-dark">Keep shopping</Link>
        <Link to={order ? `/tra-cuu?phone=${order.customer.phone}` : "/tra-cuu"} className="btn-ghost">Track order</Link>
      </div>
    </main>
  );
}
