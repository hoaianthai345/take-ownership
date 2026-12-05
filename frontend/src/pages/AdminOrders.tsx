import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Order, type Status } from "../lib/api";
import { STATUS_LABEL } from "../lib/grades";
import { AdminNav } from "../components/AdminNav";
import { Money } from "../components/Money";
import { StatusDot } from "../components/StatusDot";
import { formatNumber } from "../lib/money";
import { Link } from "react-router";

const STATUSES: Status[] = ["New", "Shipping", "Completed", "Cancelled"];

function Overview() {
  const { data } = useQuery({ queryKey: ["overview"], queryFn: api.overview });
  if (!data) return <div className="h-48" />;
  return (
    <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1.6fr]" aria-label="Tổng quan">
      <div className="rise rounded-[2rem] bg-sea p-6 text-midnight">
        <p className="text-[0.875rem] font-medium">Doanh thu</p>
        <p className="num mt-3 text-[3.5rem] leading-none font-semibold tracking-[-0.025em]" data-testid="revenue">
          {formatNumber(data.revenue)}<span className="ml-1 text-2xl font-medium">₫</span>
        </p>
        <p className="mt-3 text-[0.8125rem]">Tổng các đơn không huỷ, gồm phí giao.</p>
      </div>
      <div className="rise panel p-6" style={{ "--i": 1 } as React.CSSProperties}>
        <p className="text-[0.875rem] font-medium">Số đơn</p>
        <p className="num mt-3 text-[3.5rem] leading-none font-semibold tracking-[-0.025em]">{data.order_count}</p>
      </div>
      <div className="rise panel p-6" style={{ "--i": 2 } as React.CSSProperties}>
        <div className="flex items-baseline justify-between">
          <p className="text-[0.875rem] font-medium">Sắp hết hàng</p>
          <span className={`num text-[2rem] leading-none font-semibold ${data.low_stock.length ? "text-raspberry-ink" : ""}`}>{data.low_stock.length}</span>
        </div>
        <ul className="mt-3 space-y-1.5 text-[0.875rem]">
          {data.low_stock.map((p) => (
            <li key={p.id} className="flex justify-between">
              <Link to={`/admin/san-pham/${p.id}`} className="hover:underline">{p.name}</Link>
              <span className={`num font-semibold ${p.stock === 0 ? "text-raspberry-ink" : ""}`}>{p.stock === 0 ? "Hết" : p.stock}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function AdminOrders() {
  const qc = useQueryClient();
  const { data: orders = [] } = useQuery({ queryKey: ["orders", ""], queryFn: () => api.orders() });
  const change = useMutation({
    mutationFn: ({ code, status }: { code: string; status: Status }) => api.setStatus(code, status),
    onSettled: () => qc.invalidateQueries(),
  });
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Quản trị</h1>
        <AdminNav />
      </div>
      <div className="mt-6"><Overview /></div>
      <section className="panel mt-6 overflow-x-auto p-2">
        <table className="w-full text-[0.875rem]">
          <thead>
            <tr className="text-left">
              {["Mã đơn", "Ngày", "Khách hàng", "Sản phẩm", "Tổng", "Trạng thái"].map((h, i) => (
                <th key={h} className={`eyebrow px-4 py-3 ${i === 4 ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">Chưa có đơn hàng</td></tr>}
            {orders.map((o: Order) => (
              <tr key={o.code} className="rounded-2xl hover:bg-midnight/[0.03]" data-testid="order-row">
                <td className="num px-4 py-3 font-semibold">{o.code}</td>
                <td className="px-4 py-3 text-muted">{new Date(o.created_at).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</td>
                <td className="px-4 py-3"><p className="font-medium">{o.customer.name}</p><p className="num text-[0.8125rem] text-muted">{o.customer.phone}</p></td>
                <td className="px-4 py-3">{o.lines.map((l) => `${l.quantity} × ${l.name}`).join(", ")}</td>
                <td className="px-4 py-3 text-right"><Money value={o.total} className="font-semibold" /></td>
                <td className="px-4 py-3">
                  {o.status === "Cancelled" ? <StatusDot status={o.status} /> : (
                    <label className="flex items-center gap-2">
                      <StatusDot status={o.status} />
                      <select aria-label={`Trạng thái ${o.code}`} value={o.status} disabled={change.isPending}
                        onChange={(e) => change.mutate({ code: o.code, status: e.target.value as Status })}
                        className="rounded-full bg-page px-2 py-1 text-[0.8125rem]">
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </label>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
