import { useState } from "react";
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

export default function ProductPage() {
  const { id = "" } = useParams();
  const { data: p, isError } = useProduct(id);
  const { data: meta } = useMeta();
  const cart = useCart();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  if (isError) return <main className="mx-auto max-w-3xl p-16 text-center"><p className="text-lg font-semibold">Không tìm thấy sản phẩm</p><Link to="/" className="btn-ghost mt-4">Về cửa hàng</Link></main>;
  if (!p) return <main className="p-16" />;
  const inCart = cart.quantityOf(p.id);
  const left = Math.max(0, p.stock - inCart);
  const soldOut = p.stock <= 0;
  const category = meta?.categories.find((c) => c.slug === p.category)?.name ?? p.category;
  const add = () => {
    cart.add(p.id, qty);
    toast(`Đã thêm ${qty} × ${p.name} vào giỏ`);
    setQty(1);
  };
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <Link to="/" className="inline-flex items-center gap-2 text-[0.875rem] font-medium text-muted hover:text-midnight"><ArrowLeft size={16} /> Cửa hàng</Link>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[6fr_5fr]">
        <ProductImage image={p.image} name={p.name} id={p.id} soldOut={soldOut} className="aspect-square rounded-[2rem] lg:sticky lg:top-4" priority />
        <div className="flex flex-col gap-4">
          <div>
            <p className="eyebrow">{category}</p>
            <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em]">{p.name}</h1>
            <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">{p.description}</p>
          </div>
          <section className="panel p-6" aria-label="Phiếu tình trạng">
            <div className="flex items-center justify-between"><span className="eyebrow">Phiếu tình trạng</span><GradeBadge grade={p.grade} long /></div>
            <p className="mt-3 text-[0.875rem]">{GRADE_MEANING[p.grade]}</p>
            <div className="mt-5">
              <p className="mb-2 text-[0.8125rem] font-medium text-muted">Sức khoẻ pin</p>
              <BatteryBar value={p.battery} size="lg" />
            </div>
            <p className={`mt-5 text-[0.875rem] font-medium ${soldOut || p.stock <= 3 ? "text-raspberry-ink" : ""}`}>
              {soldOut ? "Hết hàng" : <>Còn <span className="num">{p.stock}</span> máy</>}
            </p>
          </section>
          <section className="panel p-6">
            <Money value={p.price} className="text-[2rem] font-semibold tracking-[-0.02em]" />
            {soldOut ? (
              <p className="mt-4 rounded-2xl bg-raspberry-ink px-4 py-3 text-[0.875rem] font-semibold text-white">Máy này đã bán hết</p>
            ) : left === 0 ? (
              <p className="mt-4 text-[0.875rem] text-muted">Bạn đã có tất cả <span className="num">{p.stock}</span> máy trong giỏ.</p>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Stepper value={Math.min(qty, left)} max={left} onChange={setQty} />
                <button type="button" onClick={add} className="pill h-12 flex-1 bg-sea pr-1.5 pl-6 text-[0.875rem] text-midnight hover:bg-[#05c493]">
                  Thêm vào giỏ <span className="ml-auto grid size-9 place-items-center rounded-full bg-midnight text-sea"><ArrowRight size={16} /></span>
                </button>
              </div>
            )}
            {inCart > 0 && <p className="mt-3 text-[0.8125rem] text-muted">Trong giỏ: <span className="num">{inCart}</span> · <Link to="/gio-hang" className="font-medium text-cerulean-ink underline">Xem giỏ hàng</Link></p>}
          </section>
        </div>
      </div>
    </main>
  );
}
