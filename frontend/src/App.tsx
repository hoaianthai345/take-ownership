import { Route, Routes, useLocation } from "react-router";
import { useEffect } from "react";
import { motion } from "motion/react";
import { Header } from "./components/Header";
import { CompareBar } from "./components/CompareBar";
import { DemoBanner } from "./components/DemoBanner";
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import Lookup from "./pages/Lookup";
import Compare from "./pages/Compare";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import AdminProductForm from "./pages/AdminProductForm";
import Concierge from "./pages/Concierge";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { if (!pathname.startsWith("/so-sanh")) window.scrollTo(0, 0); }, [pathname]);
  const home = pathname === "/";
  return (
    <>
      <DemoBanner />
      {!home && <Header />}
      <motion.div key={pathname.split("/")[1] || "home"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/san-pham/:id" element={<ProductPage />} />
        <Route path="/gio-hang" element={<Cart />} />
        <Route path="/thanh-toan" element={<Checkout />} />
        <Route path="/don-hang/:code" element={<Confirmation />} />
        <Route path="/tra-cuu" element={<Lookup />} />
        <Route path="/so-sanh" element={<Compare />} />
        <Route path="/tu-van" element={<Concierge />} />
        <Route path="/admin" element={<AdminOrders />} />
        <Route path="/admin/san-pham" element={<AdminProducts />} />
        <Route path="/admin/san-pham/moi" element={<AdminProductForm />} />
        <Route path="/admin/san-pham/:id" element={<AdminProductForm />} />
        <Route path="*" element={<main className="p-16 text-center"><h1 className="page-title">Page not found</h1></main>} />
      </Routes>
      </motion.div>
      {!/^\/(so-sanh|admin|tu-van)/.test(pathname) && <CompareBar />}
    </>
  );
}
