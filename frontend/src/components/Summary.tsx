import type { Quote } from "../lib/api";
import { FREE_SHIPPING_FROM } from "../lib/money";
import { Money } from "./Money";

export function Summary({ quote, children }: { quote: Quote; children?: React.ReactNode }) {
  const missing = Math.max(0, FREE_SHIPPING_FROM - quote.subtotal);
  return (
    <aside className="panel sticky top-4 p-6" aria-label="Order summary">
      <h2 className="eyebrow">Order summary</h2>
      <dl className="mt-4 space-y-3 text-[0.875rem]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd><Money value={quote.subtotal} /></dd></div>
        <div className="flex justify-between"><dt>Shipping</dt><dd data-testid="shipping">{quote.shipping === 0 ? <span className="font-semibold text-sea-ink">Free</span> : <Money value={quote.shipping} />}</dd></div>
        <div className="flex items-baseline justify-between pt-3 text-base font-semibold"><dt>Total</dt><dd data-testid="total"><Money value={quote.total} className="text-2xl" /></dd></div>
      </dl>
      <div className="mt-5 rounded-2xl bg-page p-4">
        <p className="text-[0.8125rem]">
          {missing > 0 ? <>Add <Money value={missing} className="font-semibold" /> more for free shipping</> : "Your order ships free"}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-track">
          <div className="h-full rounded-full bg-sea transition-[width] duration-500" style={{ width: `${Math.min(100, (quote.subtotal / FREE_SHIPPING_FROM) * 100)}%` }} />
        </div>
      </div>
      {children}
    </aside>
  );
}
