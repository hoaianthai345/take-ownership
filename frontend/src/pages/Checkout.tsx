import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { api, ApiError, type Customer } from "../lib/api";
import { useCart } from "../lib/cart";
import { useQuote } from "../lib/useQuote";
import { PHONE_RE, EMAIL_RE } from "../lib/validate";
import { Summary } from "../components/Summary";
import { SERVER_MESSAGE } from "../lib/grades";

const FIELDS: { name: keyof Customer; label: string; placeholder: string; type?: string }[] = [
  { name: "name", label: "Full name", placeholder: "Nguyễn Văn An" },
  { name: "phone", label: "Phone number", placeholder: "0901234567", type: "tel" },
  { name: "email", label: "Email", placeholder: "name@domain.com", type: "email" },
  { name: "address", label: "Delivery address", placeholder: "Street, ward, district" },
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
        for (const field of Object.keys(e.errors)) setError(field as keyof Customer, { message: SERVER_MESSAGE[field] ?? "Please check this field" });
      } else setFailure(e instanceof ApiError && e.status === 409 ? "Not enough stock for one of the items" : "The order could not be placed");
      qc.invalidateQueries({ queryKey: ["quote"] });
    }
  });

  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <h1 className="page-title">Delivery details</h1>
      <p className="mt-1 text-[0.875rem] text-muted">Pay on delivery. No account needed.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[8fr_4fr]">
        <form id="checkout" onSubmit={submit} noValidate className="panel grid gap-5 p-8 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.name} className={f.name === "address" ? "sm:col-span-2" : ""}>
              <span className="mb-1.5 block text-[0.8125rem] font-medium">{f.label}</span>
              <input type={f.type ?? "text"} placeholder={f.placeholder} aria-invalid={!!errors[f.name]}
                className={`field ${errors[f.name] ? "field-error" : ""}`}
                {...register(f.name, {
                  validate: (v) => {
                    if (!v.trim()) return `Please enter your ${f.label.toLowerCase()}`;
                    if (f.name === "phone" && !PHONE_RE.test(v.trim())) return "Phone number is 10 digits starting with 0";
                    if (f.name === "email" && !EMAIL_RE.test(v.trim())) return "Email should look like name@domain.com";
                    return true;
                  },
                })} />
              {errors[f.name] && <span role="alert" className="mt-1.5 block text-[0.8125rem] text-raspberry-ink">{errors[f.name]!.message}</span>}
            </label>
          ))}
          {failure && <p role="alert" className="rounded-2xl bg-raspberry-ink px-4 py-3 text-[0.875rem] font-medium text-white sm:col-span-2">{failure}. <Link to="/gio-hang" className="underline">Review your cart</Link></p>}
        </form>
        {quote && (
          <Summary quote={quote}>
            <button form="checkout" type="submit" disabled={isSubmitting} className="btn-primary mt-5 w-full">
              {isSubmitting ? "Placing order" : "Place order"}
            </button>
          </Summary>
        )}
      </div>
    </main>
  );
}
