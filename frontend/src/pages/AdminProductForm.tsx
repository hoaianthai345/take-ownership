import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImageOff, Check } from "lucide-react";
import { api, ApiError, type ProductIn } from "../lib/api";
import { useMeta, useProduct } from "../lib/queries";
import { useToast } from "../components/Toast";

type FormValues = Omit<ProductIn, "battery" | "price" | "stock"> & { battery: string; price: string; stock: string };

const EMPTY: FormValues = { name: "", category: "laptop", grade: "A", battery: "", price: "", stock: "1", description: "", image: null };

export default function AdminProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const { data: meta } = useMeta();
  const { data: product } = useProduct(id ?? "");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { register, handleSubmit, reset, watch, setValue, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({ defaultValues: EMPTY });
  useEffect(() => {
    if (product && !isNew) reset({ ...product, battery: product.battery === null ? "" : String(product.battery), price: String(product.price), stock: String(product.stock) });
  }, [product, isNew, reset]);
  const category = watch("category");
  const image = watch("image");
  const accessory = category === "phu-kien";

  const save = handleSubmit(async (v) => {
    const body: ProductIn = {
      ...v, name: v.name.trim(), description: v.description.trim(),
      battery: accessory || v.battery === "" ? null : Number(v.battery),
      price: Number(v.price), stock: Number(v.stock),
    };
    try {
      const saved = isNew ? await api.createProduct(body) : await api.updateProduct(id!, body);
      await qc.invalidateQueries();
      toast(isNew ? `Đã thêm ${saved.name}` : `Đã lưu ${saved.name}`);
      navigate("/admin/san-pham");
    } catch (e) {
      if (e instanceof ApiError) for (const [f, m] of Object.entries(e.errors)) setError(f as keyof FormValues, { message: m });
    }
  });

  const err = (f: keyof FormValues) => errors[f] && <span role="alert" className="mt-1.5 block text-[0.8125rem] text-raspberry-ink">{errors[f]!.message}</span>;
  const label = "mb-1.5 block text-[0.8125rem] font-medium";
  return (
    <main className="mx-auto max-w-4xl px-6 pt-8 pb-24">
      <Link to="/admin/san-pham" className="inline-flex items-center gap-2 text-[0.875rem] font-medium text-muted hover:text-midnight"><ArrowLeft size={16} /> Sản phẩm</Link>
      <h1 className="page-title mt-4">{isNew ? "Thêm sản phẩm" : `Sửa ${product?.name ?? ""}`}</h1>
      <form onSubmit={save} noValidate className="panel mt-6 grid gap-5 p-8 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className={label}>Tên sản phẩm</span>
          <input className={`field ${errors.name ? "field-error" : ""}`} {...register("name", { validate: (v) => !!v.trim() || "Vui lòng nhập tên" })} />{err("name")}</label>
        <label><span className={label}>Danh mục</span>
          <select className="field" {...register("category")}>{meta?.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
        <label><span className={label}>Grade tình trạng</span>
          <select className="field" {...register("grade")}>{meta?.grades.map((g) => <option key={g.code} value={g.code}>{g.code} · {g.name}</option>)}</select></label>
        <label><span className={label}>Pin (%)</span>
          <input type="number" min={0} max={100} disabled={accessory} placeholder={accessory ? "Phụ kiện không có pin" : "0 đến 100"}
            className={`field num disabled:opacity-50 ${errors.battery ? "field-error" : ""}`}
            {...register("battery", { validate: (v) => accessory || (/^\d+$/.test(v) && +v <= 100) || "Pin là số nguyên từ 0 đến 100" })} />{err("battery")}</label>
        <label><span className={label}>Giá (₫)</span>
          <input type="number" min={0} className={`field num ${errors.price ? "field-error" : ""}`} {...register("price", { validate: (v) => /^\d+$/.test(v) || "Giá là số nguyên không âm" })} />{err("price")}</label>
        <label><span className={label}>Tồn kho</span>
          <input type="number" min={0} className={`field num ${errors.stock ? "field-error" : ""}`} {...register("stock", { validate: (v) => /^\d+$/.test(v) || "Tồn kho là số nguyên không âm" })} />{err("stock")}</label>
        <label className="sm:col-span-2"><span className={label}>Mô tả</span>
          <textarea rows={3} className="w-full rounded-3xl bg-page px-5 py-3 outline-none focus:ring-2 focus:ring-midnight" {...register("description")} /></label>
        <fieldset className="sm:col-span-2">
          <legend className={label}>Ảnh (chọn từ thư viện có sẵn)</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            <button type="button" onClick={() => setValue("image", null)} aria-pressed={image === null}
              className={`tile aspect-square rounded-2xl ${image === null ? "ring-2 ring-midnight" : ""}`}>
              <span className="flex flex-col items-center gap-1 text-[0.6875rem] text-muted"><ImageOff size={18} />Không ảnh</span>
            </button>
            {meta?.images.map((img) => (
              <button type="button" key={img} onClick={() => setValue("image", img)} aria-pressed={image === img} aria-label={img}
                className={`tile relative aspect-square rounded-2xl ${image === img ? "ring-2 ring-midnight" : ""}`}>
                <img src={`/${img}`} alt="" className="tile-img p-2" />
                {image === img && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-midnight text-sea"><Check size={12} /></span>}
              </button>
            ))}
          </div>
          {err("image")}
        </fieldset>
        <div className="flex justify-end gap-3 sm:col-span-2">
          <Link to="/admin/san-pham" className="btn-ghost">Huỷ</Link>
          <button className="btn-primary" disabled={isSubmitting}>{isNew ? "Thêm sản phẩm" : "Lưu thay đổi"}</button>
        </div>
      </form>
    </main>
  );
}
