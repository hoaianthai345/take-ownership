import { Link, useParams } from "react-router";
import type { Order } from "../lib/api";
import { Money } from "../components/Money";

export default function Confirmation() {
  const { code = "" } = useParams();
  let order: Order | null = null;
  try { order = JSON.parse(sessionStorage.getItem("last-order") ?? "null"); } catch { /* none */ }
  if (order?.code !== code) order = null;
  return (
    <main className="mx-auto max-w-3xl px-6 pt-10 pb-24">
      <section className="rise rounded-[2rem] bg-sea p-10 text-midnight">
        <p className="text-[0.8125rem] font-semibold tracking-[0.14em] uppercase">Đã nhận đơn</p>
        <p className="mt-4 text-[0.875rem] font-medium">Mã đơn hàng</p>
        <p className="num text-[3.5rem] leading-none font-semibold tracking-[-0.025em]" data-testid="order-code">{code}</p>
        {order && (
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
            <div><p className="text-[0.8125rem] font-medium">Tổng thanh toán</p><Money value={order.total} className="text-2xl font-semibold" /></div>
            <div><p className="text-[0.8125rem] font-medium">Giao tới</p><p className="text-base font-semibold">{order.customer.name} · <span className="num">{order.customer.phone}</span></p></div>
          </div>
        )}
        <p className="mt-6 font-serif text-xl italic">Cửa hàng sẽ gọi xác nhận trước khi giao. Thanh toán khi nhận máy.</p>
      </section>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-dark">Tiếp tục mua</Link>
        <Link to={order ? `/tra-cuu?phone=${order.customer.phone}` : "/tra-cuu"} className="btn-ghost">Tra cứu đơn</Link>
      </div>
    </main>
  );
}
