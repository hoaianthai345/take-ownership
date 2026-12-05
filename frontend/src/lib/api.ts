// Calls to the backend's JSON API (agentworks-docs/api-contract.md).
export type Category = "laptop" | "dien-thoai" | "may-tinh-bang" | "phu-kien";
export type Grade = "A" | "B" | "C" | "Parts";
export type Status = "New" | "Shipping" | "Completed" | "Cancelled";

export interface Product {
  id: string; name: string; category: Category; grade: Grade; battery: number | null;
  price: number; stock: number; description: string; image: string | null;
}
export type ProductIn = Omit<Product, "id">;
export interface Customer { name: string; phone: string; email: string; address: string }
export interface Line { product_id: string; quantity: number }
export interface OrderLine { product_id: string; name: string; quantity: number; unit_price: number }
export interface Quote {
  lines: (OrderLine & { line_total: number; stock: number })[];
  subtotal: number; shipping: number; total: number;
}
export interface Order {
  code: string; customer: Customer; lines: OrderLine[]; subtotal: number; shipping: number;
  total: number; status: Status; created_at: string;
}
export interface Meta {
  categories: { slug: Category; name: string }[]; grades: { code: Grade; name: string }[];
  statuses: Status[]; images: string[]; demo: boolean;
}
export interface Overview { revenue: number; order_count: number; low_stock: Product[] }

export class ApiError extends Error {
  constructor(public status: number, public errors: Record<string, string>, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = body?.detail;
    const errors = d?.errors ?? {};
    const message = d?.message ?? (typeof d === "string" ? d : "Something went wrong, please try again");
    throw new ApiError(res.status, errors, message);
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export interface ProductQuery { q?: string; category?: string; grade?: string; sort?: string }

export const api = {
  meta: () => request<Meta>("/api/meta"),
  products: (query: ProductQuery = {}) => {
    const p = new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][]);
    return request<Product[]>(`/api/products${p.size ? `?${p}` : ""}`);
  },
  product: (id: string) => request<Product>(`/api/products/${encodeURIComponent(id)}`),
  createProduct: (data: ProductIn) => request<Product>("/api/products", json("POST", data)),
  updateProduct: (id: string, data: ProductIn) => request<Product>(`/api/products/${id}`, json("PUT", data)),
  deleteProduct: (id: string) => request<void>(`/api/products/${id}`, { method: "DELETE" }),
  quote: (lines: Line[]) => request<Quote>("/api/quote", json("POST", { lines })),
  placeOrder: (customer: Customer, lines: Line[]) => request<Order>("/api/orders", json("POST", { customer, lines })),
  orders: (phone?: string) => request<Order[]>(`/api/orders${phone ? `?phone=${encodeURIComponent(phone)}` : ""}`),
  setStatus: (code: string, status: Status) => request<Order>(`/api/orders/${code}`, json("PATCH", { status })),
  overview: () => request<Overview>("/api/admin/overview"),
};

export const imageUrl = (image: string | null) => (image ? `/${image}` : null);
