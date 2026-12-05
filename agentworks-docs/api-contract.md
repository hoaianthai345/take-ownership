# API contract

Base: backend FastAPI on `http://127.0.0.1:8000`. The Vite dev server proxies `/api` and `/images`
to it (target from env `API_TARGET`, default `http://127.0.0.1:8000`). All money is an integer VND.

## Types
```ts
type Category = "laptop" | "dien-thoai" | "may-tinh-bang" | "phu-kien";   // slugs from seed
type Grade = "A" | "B" | "C" | "Parts";
type Status = "New" | "Shipping" | "Completed" | "Cancelled";

interface Product {
  id: string; name: string; category: Category; grade: Grade;
  battery: number | null;      // 0..100 integer; null only for "phu-kien"
  price: number; stock: number; description: string;
  image: string | null;        // "images/x.jpg" (relative to seed/) or null; URL = "/" + image
}
interface ProductIn { name; category; grade; battery; price; stock; description; image }  // no id
interface Customer { name: string; phone: string; email: string; address: string }
interface Line { product_id: string; quantity: number }
interface OrderLine { product_id: string; name: string; quantity: number; unit_price: number }
interface Order {
  code: string;                // "TO-" + 6 digits, e.g. "TO-000042"
  customer: Customer; lines: OrderLine[];
  subtotal: number; shipping: number; total: number;
  status: Status; created_at: string;   // ISO 8601 UTC
}
```

## Endpoints
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/meta` | | `{categories:[{slug,name}], grades:[{code,name}], statuses: Status[], images: string[], demo: boolean}` — `images` lists `images/*.jpg` in seed/images; `demo` true when env `VERCEL` is set |
| GET | `/api/products?q=&category=&grade=&sort=` | | `Product[]`. `q` matches name case-insensitively; `sort` ∈ `price_asc, price_desc, battery_desc, battery_asc` (null battery last); default order by id |
| GET | `/api/products/{id}` | | `Product` or 404 |
| POST | `/api/products` | `ProductIn` | 201 `Product` (id generated, e.g. `p` + 8 hex) |
| PUT | `/api/products/{id}` | `ProductIn` | `Product` or 404 |
| DELETE | `/api/products/{id}` | | 204 or 404. Existing orders keep their line snapshots |
| POST | `/api/quote` | `{lines: Line[]}` | `{lines:[OrderLine & {line_total, stock}], subtotal, shipping, total}`. Unknown product → 404. Does not check stock |
| POST | `/api/orders` | `{customer: Customer, lines: Line[]}` | 201 `Order`. Checks and lowers stock in one transaction |
| GET | `/api/orders?phone=` | | `Order[]` newest first; `phone` filters exact match (order lookup) |
| PATCH | `/api/orders/{code}` | `{status: Status}` | `Order`. Moving to Cancelled puts the items back in stock once; a Cancelled order can't change again (409) |
| GET | `/api/admin/overview` | | `{revenue, order_count, low_stock: Product[]}` — revenue = sum of totals of orders not Cancelled (shipping included); low stock = stock ≤ 3, sold out included |
| GET | `/images/{file}` | | the photo from `seed/images/` |

## Validation and errors
- Field errors → **422** with `{"detail": {"errors": {"<field>": "<message>"}}}`; field names are
  the body's (`name`, `phone`, `email`, `address`, `battery`, `price`, …). Messages in Vietnamese.
- Customer: all four required (trimmed, non-empty). Phone `^0\d{9}$`. Email `^[^@\s]+@[^@\s]+\.[^@\s]+$`.
- Product: name required; category and grade from the sets; price ≥ 0 and stock ≥ 0 integers;
  battery integer 0–100 required unless category is `phu-kien`, where it must be null;
  image null or one of `meta.images`.
- Order lines: at least one; quantity integer ≥ 1. Not enough stock (or sold out) →
  **409** `{"detail": {"message": "...", "product_id": "..."}}`, no order created, no stock changed.

## Rules (backend/app/rules.py)
`shipping(subtotal)`: 0 when subtotal is 0 or ≥ 500000, else 30000. `total = subtotal + shipping`.

## Data
SQLite through SQLAlchemy Core, no raw SQL. DB path: env `SHOP_DB` if set; else `/tmp/shop.db` when
env `VERCEL` is set; else `data/shop.db` (git-ignored). A new database seeds itself from
`seed/seed-products.json`. `uv run python -m backend.seed` resets products and deletes every order.
