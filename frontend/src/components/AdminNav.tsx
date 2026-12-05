import { NavLink } from "react-router";

export function AdminNav() {
  const cls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-[0.875rem] font-medium ${isActive ? "bg-midnight text-white" : "text-midnight hover:bg-track"}`;
  return (
    <nav className="flex gap-1 rounded-full bg-white p-1" aria-label="Quản trị">
      <NavLink to="/admin" end className={cls}>Tổng quan & đơn hàng</NavLink>
      <NavLink to="/admin/san-pham" className={cls}>Sản phẩm</NavLink>
    </nav>
  );
}
