# Requirements — Take Ownership web shop

Detail level: **Lean** · Addons: security essentials **off**, property testing **off**
Source of truth: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`. This file restates
them as numbered requirements so the plan and tests can trace back to them.

## Intent check
Build a local web shop for a refurbished-device seller: a store (browse, filter, buy) and an admin
(products, orders). What sets it apart is that every device shows its condition grade and battery
health. 90-minute build: required part first, extras after.

## Functional requirements
| ID | Requirement | Success criterion |
|---|---|---|
| FR-01 | Home grid: photo, name, price, grade badge, battery as a number; "Sold out" when stock is 0 | SC1 |
| FR-02 | Search by name (case-insensitive), filter by category and grade | SC2 |
| FR-03 | Product page: photo, description, price, grade with meaning, battery bar, stock, quantity picker, add to cart | SC3 |
| FR-04 | Header cart count counts every unit; cart changes quantity, removes lines, shows subtotal, shipping, total | SC3, SC4 |
| FR-05 | Checkout: name, phone, email, address all required; an empty field shows an error and creates no order; confirmation shows order code and total | SC3 |
| FR-06 | Admin products: table with grade and battery; add and edit; photo optional or one of `seed/images/` | SC5 |
| FR-07 | Admin orders: newest first, code, customer, total, status | SC3 |
| FR-08 | Shipping free from 500.000 ₫ subtotal, otherwise 30.000 ₫; total = subtotal + shipping | SC4 |
| FR-09 | Sold-out devices and quantities above stock can't be bought; placing an order lowers stock | SC4 |
| FR-10 | Battery integer 0–100, required for laptops, phones, tablets; none for accessories | SC5 |
| FR-11 | First run loads the 10 seed devices unchanged; `npm run seed` resets and deletes orders | SC1, SC6 |

## Extras (in build order)
EX-1 sort by price / battery · EX-2 cart survives refresh · EX-3 phone (`0` + 9 digits) and email
validation · EX-4 delete product with confirmation · EX-5 change order status, Cancelled restocks ·
EX-6 order lookup by phone · EX-7 admin overview (revenue, orders, low stock ≤ 3) ·
EX-8 own feature: **compare up to 3 devices** side by side, with price per battery percent.

## Non-functional requirements
- NFR-01 Stack fixed by `docs/TECH_STACK.md`; four npm commands from the repo root.
- NFR-02 Runs offline (fonts bundled through npm); data persists in one SQLite file.
- NFR-03 The backend is the source of truth for prices, totals and stock.
- NFR-04 Interface follows `docs/BRAND.md`; layout and quality bar in `ui-spec.md`.
- NFR-05 `npm test` runs Vitest, pytest and one Playwright test on its own database; no console errors.
