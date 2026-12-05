import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { api, ApiError, type Customer } from "../lib/api";
import { useCart } from "../lib/cart";
import { useQuote } from "../lib/useQuote";
import { PHONE_RE, EMAIL_RE } from "../lib/validate";
import { Summary } from "../components/Summary";

const FIELDS: { name: keyof Customer; label: string; placeholder: string; type?: string }[] = [
  { name: "name", label: "Họ và tên", placeholder: "Nguyễn Văn An" },
  { name: "phone", label: "Số điện thoại", placeholder: "0901234567", type: "tel" },
  { name: "email", label: "Email", placeholder: "ten@domain.com", type: "email" },
  { name: "address", label: "Địa chỉ giao hàng", placeholder: "Số nhà, đường, phường, quận" },
];

export default function Checkout() {
  const cart = useCart();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: quote } = useQuote();
  const [failure, setFailure] = useState("");
  const [placed, setPlaced] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Customer>({ mode: "onTouched" });
  // After a successful order the cart is emptied; don't bounce to the empty cart on the way out.
  if (!cart.lines.length && !placed) return <Navigate to="/gio-hang" replace />;

  const submit = handleSubmit(async (customer) => {
    setFailure("");
    try {
      const order = await api.placeOrder(customer, cart.lines);
      sessionStorage.setItem("last-order", JSON.stringify(order));
      setPlaced(true);
      cart.clear();
      qc.invalidateQueries();
      navigate(`/don-hang/${order.code}`, { replace: true });
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.errors).length) {
        for (const [field, message] of Object.entries(e.errors)) setError(field as keyof Customer, { message });
      } else setFailure(e instanceof Error ? e.message : "Không đặt được hàng");
      qc.invalidateQueries({ queryKey: ["quote"] });
    }
  });

  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <h1 className="page-title">Thông tin giao hàng</h1>
      <p className="mt-1 text-[0.875rem] text-muted">Thanh toán khi nhận hàng. Không cần tài khoản.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[8fr_4fr]">
        <form id="checkout" onSubmit={submit} noValidate className="panel grid gap-5 p-8 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.name} className={f.name === "address" ? "sm:col-span-2" : ""}>
              <span className="mb-1.5 block text-[0.8125rem] font-medium">{f.label}</span>
              <input type={f.type ?? "text"} placeholder={f.placeholder} aria-invalid={!!errors[f.name]}
                className={`field ${errors[f.name] ? "field-error" : ""}`}
                {...register(f.name, {
                  validate: (v) => {
                    if (!v.trim()) return `Vui lòng nhập ${f.label.toLowerCase()}`;
                    if (f.name === "phone" && !PHONE_RE.test(v.trim())) return "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0";
                    if (f.name === "email" && !EMAIL_RE.test(v.trim())) return "Email chưa đúng dạng ten@domain.com";
                    return true;
                  },
                })} />
              {errors[f.name] && <span role="alert" className="mt-1.5 block text-[0.8125rem] text-raspberry-ink">{errors[f.name]!.message}</span>}
            </label>
          ))}
          {failure && <p role="alert" className="rounded-2xl bg-raspberry-ink px-4 py-3 text-[0.875rem] font-medium text-white sm:col-span-2">{failure}. <Link to="/gio-hang" className="underline">Kiểm tra giỏ hàng</Link></p>}
        </form>
        {quote && (
          <Summary quote={quote}>
            <button form="checkout" type="submit" disabled={isSubmitting} className="btn-primary mt-5 w-full">
              {isSubmitting ? "Đang đặt hàng" : "Đặt hàng"}
            </button>
          </Summary>
        )}
      </div>
    </main>
  );
}
