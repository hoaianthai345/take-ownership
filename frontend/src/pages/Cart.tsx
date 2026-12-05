import { Link } from "react-router";
import { Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../lib/cart";
import { useQuote } from "../lib/useQuote";
import { useProducts } from "../lib/queries";
import { Money } from "../components/Money";
import { Stepper } from "../components/Stepper";
import { ProductImage } from "../components/ProductImage";
import { Summary } from "../components/Summary";

export default function Cart() {
  const cart = useCart();
  const { data: quote } = useQuote();
  const { data: products = [] } = useProducts();
  if (!cart.lines.length)
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShoppingBag className="mx-auto text-muted" size={40} />
        <h1 className="page-title mt-4">Your cart is empty</h1>
        <Link to="/" className="btn-primary mt-6">Shop devices</Link>
      </main>
    );
  const overStock = quote?.lines.some((l) => l.quantity > l.stock);
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <h1 className="page-title">Cart</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[8fr_4fr]">
        <section className="panel p-3" aria-label="Items in cart">
          {(quote?.lines ?? []).map((l) => {
            const p = products.find((x) => x.id === l.product_id);
            return (
              <div key={l.product_id} className="flex items-center gap-4 rounded-2xl p-3 hover:bg-page/60" data-testid="cart-line">
                <ProductImage image={p?.image ?? null} name={l.name} id={`cart-${l.product_id}`} className="size-20 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <Link to={`/san-pham/${l.product_id}`} className="font-semibold hover:underline">{l.name}</Link>
                  <p className="text-[0.8125rem] text-muted"><Money value={l.unit_price} /> each · <span className="num">{l.stock}</span> in stock</p>
                  {l.quantity > l.stock && <p className="text-[0.8125rem] font-medium text-raspberry-ink">Only {l.stock} left, lower the quantity</p>}
                </div>
                <Stepper value={l.quantity} min={1} max={Math.max(1, l.stock)} onChange={(v) => cart.set(l.product_id, v)} />
                <Money value={l.line_total} className="w-36 text-right font-semibold" />
                <button type="button" onClick={() => cart.set(l.product_id, 0)} className="grid size-10 place-items-center rounded-full text-muted hover:bg-page hover:text-raspberry-ink" aria-label={`Remove ${l.name}`}>
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </section>
        {quote && (
          <Summary quote={quote}>
            <Link to="/thanh-toan" aria-disabled={overStock} className={`btn-primary mt-5 w-full ${overStock ? "pointer-events-none opacity-50" : ""}`}>Checkout</Link>
          </Summary>
        )}
      </div>
    </main>
  );
}
