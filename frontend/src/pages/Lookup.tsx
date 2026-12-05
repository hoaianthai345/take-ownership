import { useState } from "react";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api } from "../lib/api";
import { PHONE_RE } from "../lib/validate";
import { Money } from "../components/Money";
import { StatusDot } from "../components/StatusDot";

export default function Lookup() {
  const [params, setParams] = useSearchParams();
  const phone = params.get("phone") ?? "";
  const [input, setInput] = useState(phone);
  const [error, setError] = useState("");
  const { data, isFetching } = useQuery({ queryKey: ["orders", phone], queryFn: () => api.orders(phone), enabled: !!phone });
  return (
    <main className="mx-auto max-w-3xl px-6 pt-8 pb-24">
      <h1 className="page-title">Tra cứu đơn hàng</h1>
      <p className="mt-1 text-[0.875rem] text-muted">Nhập số điện thoại đã dùng khi đặt hàng.</p>
      <form className="mt-6 flex gap-3" onSubmit={(e) => {
        e.preventDefault();
        if (!PHONE_RE.test(input.trim())) return setError("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0");
        setError(""); setParams({ phone: input.trim() });
      }}>
        <label className="relative flex-1">
          <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input className={`field bg-white pl-11 ${error ? "field-error" : ""}`} value={input} onChange={(e) => setInput(e.target.value)} placeholder="0901234567" aria-label="Số điện thoại" inputMode="tel" />
        </label>
        <button className="btn-dark">Tra cứu</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[0.8125rem] text-raspberry-ink">{error}</p>}
      {phone && !isFetching && data && (
        <section className="mt-6 space-y-3">
          {data.length === 0 && <p className="panel p-8 text-center text-[0.875rem] text-muted">Không có đơn nào với số này.</p>}
          {data.map((o) => (
            <article key={o.code} className="panel p-6">
              <div className="flex items-center justify-between">
                <span className="num text-lg font-semibold">{o.code}</span>
                <StatusDot status={o.status} />
              </div>
              <p className="mt-1 text-[0.8125rem] text-muted">{new Date(o.created_at).toLocaleString("vi-VN")}</p>
              <ul className="mt-3 space-y-1 text-[0.875rem]">
                {o.lines.map((l) => <li key={l.product_id} className="flex justify-between"><span>{l.quantity} × {l.name}</span><Money value={l.unit_price * l.quantity} /></li>)}
              </ul>
              <div className="mt-3 flex justify-between font-semibold"><span>Tổng</span><Money value={o.total} /></div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
