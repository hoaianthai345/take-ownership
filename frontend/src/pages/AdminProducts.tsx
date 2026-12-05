import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, type Product } from "../lib/api";
import { useMeta, useProducts } from "../lib/queries";
import { AdminNav } from "../components/AdminNav";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { ProductImage } from "../components/ProductImage";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import { CATEGORY_NAMES } from "../lib/grades";

export default function AdminProducts() {
  const { data: products = [] } = useProducts();
  const { data: meta } = useMeta();
  const qc = useQueryClient();
  const toast = useToast();
  const [doomed, setDoomed] = useState<Product | null>(null);
  const remove = useMutation({
    mutationFn: (id: string) => api.deleteProduct(id),
    onSuccess: () => { toast(`Deleted ${doomed?.name}`); setDoomed(null); qc.invalidateQueries(); },
  });
  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Products</h1>
        <div className="flex items-center gap-3">
          <AdminNav />
          <Link to="/admin/san-pham/moi" className="btn-primary"><Plus size={16} /> Add product</Link>
        </div>
      </div>
      <section className="panel mt-6 overflow-x-auto p-2">
        <table className="w-full text-[0.875rem]">
          <thead>
            <tr className="text-left">
              {["Product", "Category", "Grade", "Battery", "Price", "Stock", ""].map((h, i) => (
                <th key={i} className={`eyebrow px-4 py-3 ${i === 4 || i === 5 ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-midnight/[0.03]" data-testid="admin-product-row">
                <td className="px-4 py-2">
                  <div className="flex items-center gap-3">
                    <ProductImage image={p.image} name={p.name} id={`adm-${p.id}`} className="size-12 shrink-0 rounded-xl" />
                    <div><p className="font-semibold">{p.name}</p><p className="num text-[0.6875rem] text-muted">{p.id}</p></div>
                  </div>
                </td>
                <td className="px-4 py-2">{CATEGORY_NAMES[p.category]}</td>
                <td className="px-4 py-2"><GradeBadge grade={p.grade} /></td>
                <td className="px-4 py-2"><BatteryBar value={p.battery} /></td>
                <td className="px-4 py-2 text-right"><Money value={p.price} /></td>
                <td className={`num px-4 py-2 text-right font-semibold ${p.stock <= 3 ? "text-raspberry-ink" : ""}`}>{p.stock}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-1">
                    <Link to={`/admin/san-pham/${p.id}`} className="grid size-9 place-items-center rounded-full hover:bg-page" aria-label={`Edit ${p.name}`}><Pencil size={16} /></Link>
                    <button onClick={() => setDoomed(p)} className="grid size-9 place-items-center rounded-full text-muted hover:bg-page hover:text-raspberry-ink" aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Modal open={!!doomed} title="Delete this product?" onClose={() => setDoomed(null)}>
        <p><strong className="text-midnight">{doomed?.name}</strong> will be removed from the shop. Past orders keep its name and price.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-ghost" onClick={() => setDoomed(null)}>Keep it</button>
          <button className="pill h-12 bg-raspberry-ink px-6 text-[0.875rem] text-white" disabled={remove.isPending} onClick={() => doomed && remove.mutate(doomed.id)}>Clear</button>
        </div>
      </Modal>
    </main>
  );
}
