import { Link, NavLink } from "react-router";
import { ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "../lib/cart";

const nav = [
  { to: "/", label: "Cửa hàng", end: true },
  { to: "/tra-cuu", label: "Tra cứu đơn" },
  { to: "/so-sanh", label: "So sánh" },
  { to: "/admin", label: "Quản trị" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Take Ownership, trang chủ">
      <span className="grid size-10 place-items-center rounded-2xl bg-midnight">
        <span className="size-4 rounded-full bg-sea" />
      </span>
      <span className={`text-lg font-bold tracking-[-0.02em] ${light ? "text-seamist" : "text-midnight"}`}>
        Take Ownership
      </span>
    </Link>
  );
}

export function NavPill() {
  return (
    <nav aria-label="Chính" className="hidden items-center rounded-full bg-midnight p-1.5 shadow-[0_12px_32px_rgb(7_59_76/0.18)] md:flex">
      {nav.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end}
          className={({ isActive }) => `rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors ${isActive ? "bg-seamist/15 text-white" : "text-seamist hover:text-white"}`}>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function CartButton() {
  const { count, bump } = useCart();
  return (
    <div className="flex items-center gap-2">
      <Link to="/tu-van" className="pill h-12 bg-midnight px-4 text-[0.875rem] text-white hover:bg-[#0a4c61]">
        <Sparkles size={16} className="text-sea" /> Tư vấn AI
      </Link>
      <Link to="/gio-hang" className="pill h-12 bg-white pr-1.5 pl-5 text-[0.875rem] text-midnight shadow-[0_12px_32px_rgb(7_59_76/0.12)]" aria-label={`Giỏ hàng, ${count} sản phẩm`}>
        <ShoppingBag size={18} /> Giỏ hàng
        <span key={bump} data-testid="cart-count" className={`num grid h-9 min-w-9 place-items-center rounded-full bg-midnight px-2 text-[0.875rem] font-semibold text-white ${bump ? "bump" : ""}`}>
          {count}
        </span>
      </Link>
    </div>
  );
}

// Pages other than home: a Midnight band with the same nav and cart (ui-spec §6).
export function Header() {
  return (
    <header className="mx-3 mt-3 flex items-center justify-between gap-4 rounded-3xl bg-midnight px-6 py-3">
      <Logo light />
      <NavPill />
      <CartButton />
    </header>
  );
}
