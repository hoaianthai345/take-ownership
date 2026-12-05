# Implementation Plan: Take Ownership Web Shop

## Unit Context
**Unit Name**: take-ownership-web-shop
**Unit Type**: Complete web application (single unit of work)
**Stories Delivered**: All requirements from requirements.md (47 success criteria)
**Dependencies**: None (greenfield, single unit)
**Tech Stack**: Python FastAPI backend, React TypeScript frontend, SQLite database

## Code Location
**Workspace Root**: `D:\Tamnd\Side_projects\take-ownership`
**Application Code**: Workspace root (NEVER in agentworks-docs/)
**Structure**:
```
take-ownership/
├── package.json (root npm scripts)
├── pyproject.toml (Python dependencies)
├── uv.lock
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── routes/
│   │   ├── rules/ (shipping, stock, order_status)
│   │   └── seed.py
│   └── tests/ (pytest)
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api.ts
│   │   ├── stores/ (zustand)
│   │   └── main.tsx
│   ├── tests/ (Vitest)
│   └── package.json
└── e2e/ (Playwright)
```

---

## Implementation Steps

This plan follows the 12-step sequence from the execution plan. After each step, the agent will:
1. Report what was built
2. List which files were created/modified
3. Report whether `npm test` passes
4. Wait for team review and commit before proceeding

---

### Step 1: Project Skeleton
**Goal**: Foundation infrastructure with all 4 npm commands working

#### 1.1 Root Package Configuration
- [x] Create `package.json` at workspace root
  - [x] Define workspaces: `["frontend"]`
  - [x] Define npm scripts (cross-platform, no VAR=value prefixes, no rm -rf):
    - [x] `postinstall`: `uv sync` (installs Python dependencies)
    - [x] `dev`: Use concurrently to run backend (port 8000) and frontend (port 5173) together
    - [x] `seed`: `uv run python -m backend.app.seed` (runs as module, needs __init__.py files)
    - [x] `test`: Run pytest, Vitest, and Playwright in sequence, fail if any fail
  - [x] Add devDependencies: `concurrently`
- [x] Create `.gitignore` at workspace root
  - [x] Add `data/*.db` (all database files, isolation for dev/test/e2e)
  - [x] Standard Python and Node ignores

#### 1.2 Python Backend Setup
- [x] Create `pyproject.toml` at workspace root
  - [x] Define project: name, version, Python 3.12+
  - [x] Add dependencies: fastapi, uvicorn, sqlalchemy, pydantic
  - [x] Add dev dependencies: pytest, httpx (for TestClient, no pytest-asyncio)
- [x] Create `backend/__init__.py` (empty, makes backend a package for `python -m backend.app.seed`)
- [x] Create `backend/app/__init__.py` (empty, makes app a package for `python -m backend.app.seed`)
- [x] Create `backend/app/main.py`
  - [x] FastAPI app initialization
  - [x] CORS middleware (allow localhost:5173)
  - [x] Static files for `seed/images/`
  - [x] Include routers (placeholder for now)
  - [x] `html lang="vi"` in any HTML responses
- [x] Create `backend/app/db.py`
  - [x] Database path from TO_DB_PATH env var, default `data/shop.db`
  - [x] On first run: create data/ folder if missing
  - [x] On first run: create schema if missing
  - [x] On first run: load seed/seed-products.json if products table empty (auto-seed)
  - [x] SQLAlchemy engine setup (SQLite)
  - [x] Metadata and table definitions (Products, Orders, Order Items)
  - [x] Database initialization function
  - [x] Connection context manager
- [x] Create `backend/app/models.py`
  - [x] Table definitions using SQLAlchemy Core
  - [x] Products table with all constraints
  - [x] Orders table with order_code unique constraint
  - [x] Order Items table with non-cascading FK on product_id
  - [x] Indexes as specified in domain-entities.md
- [x] Create `backend/app/seed.py`
  - [x] Load `seed/seed-products.json`
  - [x] Drop all tables, recreate schema
  - [x] Insert 10 products with Vietnamese names/descriptions preserved
  - [x] Delete all orders
  - [x] Command-line runnable: `uv run python -m backend.app.seed`
- [x] Create `backend/app/order_code.py`
  - [x] Generate TO-XXXXXX format (6 chars, excluding 0, O, 1, I)
  - [x] Use secrets module (cryptographically secure)
  - [x] Uniqueness check with retry (max 10 attempts)

#### 1.3 Frontend Setup
- [x] Create `frontend/package.json`
  - [x] Dependencies: react@19.3+, react-dom@19.3+, typescript, vite
  - [x] Additional deps: react-router, @tanstack/react-query, zustand, zod, react-hook-form, motion
  - [x] Scripts: `dev` (vite), `build` (vite build), `test` (vitest)
- [x] Create `frontend/vite.config.ts`
  - [x] React plugin
  - [x] Proxy `/api` and `/seed/images` to backend (http://localhost:8000)
  - [x] Proxy `/robots.txt` and `/sitemap.xml` to backend
- [x] Create `frontend/tsconfig.json`
  - [x] Strict mode enabled
  - [x] Path aliases: `@/` → `./src/`
- [x] Create `frontend/src/main.tsx`
  - [x] React 19 setup with StrictMode
  - [x] QueryClientProvider setup
  - [x] MotionConfig with reducedMotion="user"
  - [x] Router setup
- [x] Create `frontend/index.html`
  - [x] `<html lang="vi">`
  - [x] Google Fonts: Instrument Sans, Instrument Serif, JetBrains Mono (preconnect, display=swap)
  - [x] Root div with id="root"

#### 1.4 Routing Setup
- [x] Create `frontend/src/App.tsx`
  - [x] React Router setup
  - [x] Route definitions with Vietnamese paths and :idSlug pattern:
    - [x] `/` → HomePage
    - [x] `/danh-muc/:slug` → CategoryPage
    - [x] `/san-pham/:idSlug` → ProductPage (split at first hyphen, e.g., d01-macbook-air-m1, wrong slug redirects with replace)
    - [x] `/gio-hang` → CartPage
    - [x] `/thanh-toan` → CheckoutPage
    - [x] `/don-hang/:code` → OrderConfirmationPage
    - [x] `/tra-cuu-don-hang` → OrderLookupPage
    - [x] `/so-sanh` → ComparePage
    - [x] `/admin` → AdminOverviewPage (lazy)
    - [x] `/admin/san-pham` → AdminProductsPage (lazy)
    - [x] `/admin/don-hang` → AdminOrdersPage (lazy)
    - [x] `*` → NotFoundPage
  - [x] Semantic HTML landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`

#### 1.5 Basic Styling
- [x] Create `frontend/src/index.css`
  - [x] CSS reset / normalize
  - [x] Brand colors as CSS custom properties
  - [x] Instrument Sans for body text
  - [x] Page background: #F0F4F5
  - [x] White panels with border-radius
  - [x] Midnight text color: #073B4C

#### 1.6 Test Setup
- [x] Create `frontend/vitest.config.ts`
  - [x] Configure Vitest with React testing library
- [x] Create `backend/pytest.ini`
  - [x] Configure pytest for backend/tests/
- [x] Create `backend/tests/conftest.py`
  - [x] Database fixture using tmp_path (temporary database per test for isolation)
  - [x] Never touches dev database (data/shop.db)
- [x] Create `e2e/playwright.config.ts`
  - [x] Use installed Chrome (`channel: 'chrome'`)
  - [x] Set `reducedMotion: 'reduce'`
  - [x] Base URL: http://localhost:5174 (E2E frontend port)
  - [x] webServer: Array with two servers:
    - [x] Backend on port 8001 with TO_DB_PATH=data/e2e.db (env in webServer config, not VAR=value prefix)
    - [x] Frontend on port 5174
  - [x] reuseExistingServer: false (always start fresh)
  - [x] globalSetup: Reset e2e.db to seed data before run
- [x] Create `e2e/global-setup.ts`
  - [x] Delete data/e2e.db if exists
  - [x] Run seed script with TO_DB_PATH=data/e2e.db

**Verification**: After this step, all 4 commands work:
- `npm install` → Installs both sides, runs postinstall (uv sync)
- `npm run dev` → Starts backend (port 8000) and frontend (port 5173), auto-loads seed on first run
- `npm run seed` → Resets database to 10 products, 0 orders
- `npm test` → Runs all tests (may have 0 tests at this point, but command works)
- **Tests never touch dev data**: pytest uses tmp_path, Playwright uses data/e2e.db on ports 8001/5174

**Commit Point**: "Project skeleton with working commands"

---

### Step 2: Home Page
**Goal**: Product browsing with search, filters, sort

#### 2.1 Backend Product Endpoints
- [ ] Create `backend/app/routes/products.py`
  - [ ] GET `/api/products`
    - [ ] Query params: `search` (string), `category` (string), `grade` (string), `sort` (string)
    - [ ] Search by name (case-insensitive LIKE)
    - [ ] Filter by category
    - [ ] Filter by grade
    - [ ] Sort: `price-asc`, `price-desc`, `battery-asc`, `battery-desc`, default by id
    - [ ] Return list of products with all fields
  - [ ] Mount router in main.py

#### 2.2 Frontend API Client
- [ ] Create `frontend/src/api.ts`
  - [ ] Axios instance with base URL `/api`
  - [ ] Product fetching functions
  - [ ] Error handling

#### 2.3 React Query Setup
- [ ] Create `frontend/src/hooks/useProducts.ts`
  - [ ] useQuery for products list with filters
  - [ ] Query key includes filter values
  - [ ] Caching and refetch strategy

#### 2.4 HomePage Component
- [ ] Create `frontend/src/pages/HomePage.tsx`
  - [ ] One `<h1>`: "Thiết bị tân trang chất lượng"
  - [ ] Read query params: `?q=`, `?grade=`, `?sort=`
  - [ ] SearchBar component (controlled input)
  - [ ] FilterBar component:
    - [ ] Category links to `/danh-muc/<slug>` (real `<a>` with href)
    - [ ] Grade filter buttons (update query param)
    - [ ] Sort dropdown (update query param)
  - [ ] ProductGrid component (semantic `<ul>`)
  - [ ] Loading skeletons (same size as cards)
  - [ ] Empty state if no results

#### 2.5 Shared Components
- [ ] Create `frontend/src/components/ProductCard.tsx`
  - [ ] Real `<Link>` with href (not click handler on div)
  - [ ] `<ViewTransition name={product-${id}}>` wrapping image
  - [ ] Fixed image size: width="300" height="300"
  - [ ] Lazy loading for images below first row (index >= 6)
  - [ ] Alt text: `${name}, loại ${grade}`
  - [ ] GradeBadge with tooltip
  - [ ] BatteryDisplay (number + bar, no animation yet)
  - [ ] MoneyDisplay (JetBrains Mono, VND format)
  - [ ] StockDisplay: "Hết hàng" / "Chỉ còn X máy" / normal
  - [ ] Staggered entry animation (fade + 8px rise, 30-40ms delay per card)
- [ ] Create `frontend/src/components/GradeBadge.tsx`
  - [ ] Badge with grade-specific color (A: Sea Green, B: Marigold, C: Coral, Parts: Raspberry)
  - [ ] Tooltip with Vietnamese description
  - [ ] Grade name: A "Như mới", B "Trầy nhẹ", C "Trầy rõ", Parts "Lấy linh kiện"
- [ ] Create `frontend/src/components/BatteryDisplay.tsx`
  - [ ] Number display (JetBrains Mono)
  - [ ] Horizontal bar (no animation yet, that comes in step 9)
  - [ ] Label: "Tốt" (≥85), "Khá" (80-84), "Đã chai" (<80)
  - [ ] Show "-" for accessories (battery = null)
- [ ] Create `frontend/src/components/MoneyDisplay.tsx`
  - [ ] Format: `190.000 ₫` (thousands separator with period)
  - [ ] JetBrains Mono font
- [ ] Create `frontend/src/components/StockDisplay.tsx`
  - [ ] Logic: stock = 0 → "Hết hàng", stock ≤ 3 → "Chỉ còn X máy", else normal
- [ ] Create `frontend/src/components/Header.tsx`
  - [ ] Site logo (link to `/`)
  - [ ] Navigation links to 4 categories (real `<a>` with href)
  - [ ] Cart icon (link to `/gio-hang`)
  - [ ] Cart count badge (from zustand, counts total items)
- [ ] Create `frontend/src/components/Footer.tsx`
  - [ ] Simple footer with copyright

#### 2.6 Brand Styling
- [ ] Apply Instrument Sans to all text
- [ ] Instrument Serif for tagline (if added)
- [ ] JetBrains Mono for prices and numbers
- [ ] Product grid: white rounded cards on #F0F4F5 background
- [ ] No single-edge borders
- [ ] Hover: slight lift and shadow (transform and opacity only)

**Verification**: After this step:
- Home page loads with 10 products
- Search by name works
- Filter by grade works (query param)
- Sort works (query param)
- Category links navigate to category pages (implemented in step 3)
- All images load with correct sizes
- Tests never touch dev data (npm test can run while npm run dev is running)
- No console errors

**Commit Point**: "Home page with search, filters, sort"

---

### Step 3: Category Landing Pages & Product Page
**Goal**: SEO-friendly pages with semantic HTML and ViewTransition

#### 3.1 Slug Generation Utility
- [ ] Create `frontend/src/utils/slug.ts`
  - [ ] `generateSlug(name: string)`: lowercase, no diacritics, hyphens
  - [ ] Example: "MacBook Air M1" → "macbook-air-m1"

#### 3.2 Backend Product Detail Endpoint
- [ ] Add to `backend/app/routes/products.py`:
  - [ ] GET `/api/products/:id`
    - [ ] Return single product or 404
    - [ ] All fields included

#### 3.3 CategoryPage Component
- [ ] Create `frontend/src/pages/CategoryPage.tsx`
  - [ ] Read `:slug` param
  - [ ] Map slug to category: laptop, dien-thoai, may-tinh-bang, phu-kien
  - [ ] Unique `<h1>` per category: "Laptop", "Điện thoại", "Máy tính bảng", "Phụ kiện"
  - [ ] Breadcrumbs: Trang chủ > Category (semantic `<nav aria-label="breadcrumb">`)
  - [ ] Use useProducts with category filter
  - [ ] Same ProductGrid as home
  - [ ] Support search, grade filter, sort via query params

#### 3.4 ProductPage Component
- [ ] Create `frontend/src/pages/ProductPage.tsx`
  - [ ] Parse route: `/san-pham/:idSlug` (split at first hyphen to get id and slug)
  - [ ] Fetch product by id
  - [ ] Slug validation: if slug wrong, redirect to correct slug with replace
  - [ ] If product not found: show NotFoundPage
  - [ ] `<ViewTransition name={product-${id}}>` wrapping image
  - [ ] Image: loading="eager", fetchPriority="high"
  - [ ] One `<h1>`: product name
  - [ ] Breadcrumbs: Trang chủ > Category > Product
  - [ ] GradeBadge with full description shown below badge
  - [ ] Battery: number + bar + label (Tốt/Khá/Đã chai)
  - [ ] Price (MoneyDisplay)
  - [ ] Stock: "Hết hàng" / "Chỉ còn X máy" / normal
  - [ ] Description (Vietnamese)
  - [ ] QuantityPicker (1 to stock, disabled if stock = 0)
  - [ ] AddToCartButton (disabled if stock = 0)

#### 3.5 Quantity Picker Component
- [ ] Create `frontend/src/components/QuantityPicker.tsx`
  - [ ] Input with +/- buttons
  - [ ] Min: 1, Max: stock
  - [ ] Disabled if stock = 0

#### 3.6 Add to Cart (Backend)
- [ ] Create `backend/app/routes/cart.py`
  - [ ] POST `/api/cart/add`
    - [ ] Pydantic model: `product_id: str`, `quantity: int = Field(ge=1)`
    - [ ] Validate product exists
    - [ ] Validate stock availability
    - [ ] Return success (frontend handles cart state)
  - [ ] Mount router in main.py

#### 3.7 Add to Cart (Frontend)
- [ ] Create `frontend/src/stores/cartStore.ts` (zustand)
  - [ ] State: `items: Array<{product_id: string, quantity: number}>`
  - [ ] Persist to localStorage
  - [ ] Actions: `addItem`, `updateQuantity`, `removeItem`, `clearCart`
  - [ ] Only stores product_id and quantity (no prices)
- [ ] Add useAddToCart mutation in ProductPage
  - [ ] On success: show photo fly animation (placeholder for now, full animation in step 9)
  - [ ] Update cart count in header
  - [ ] On error: show Vietnamese error message

**Verification**: After this step:
- Category pages work with unique h1
- Product page loads with correct data
- Wrong slug redirects to correct slug
- Add to cart validates stock
- Cart count updates in header
- Breadcrumbs work
- ViewTransition names set (animation not visible yet, that's step 9)
- All semantic HTML in place

**Commit Point**: "Category pages and product page"

---

### Step 4: Cart
**Goal**: Shopping cart with backend quote for all prices

#### 4.1 Business Rules Module
- [ ] Create `backend/app/rules/shipping.py`
  - [ ] `calculate_shipping(subtotal: int) -> int`
    - [ ] Free (0) if subtotal >= 500,000
    - [ ] Standard (30,000) otherwise
  - [ ] `get_free_shipping_progress(subtotal: int) -> dict`
    - [ ] has_free_shipping, amount_remaining, progress_percentage
- [ ] Create `backend/app/rules/stock.py`
  - [ ] `validate_stock_availability(product_id: str, quantity: int) -> dict`
    - [ ] Check product exists
    - [ ] Check stock >= quantity
    - [ ] Return is_available, available_stock, error_message (Vietnamese)

#### 4.2 Backend Cart Quote Endpoint
- [ ] Add to `backend/app/routes/cart.py`:
  - [ ] POST `/api/cart/quote`
    - [ ] Pydantic model: `items: list[{product_id: str, quantity: int = Field(ge=1)}]`
    - [ ] For each item:
      - [ ] Check if product exists (if not: mark as "removed")
      - [ ] Check stock availability (if insufficient: mark as "adjusted", set quantity to available_stock)
      - [ ] Fetch current price, name, image
      - [ ] Calculate line_total = unit_price * quantity
    - [ ] Calculate subtotal (sum of line_totals)
    - [ ] Calculate shipping (using shipping rules)
    - [ ] Calculate total = subtotal + shipping
    - [ ] Calculate amount_to_free_shipping (from shipping rules)
    - [ ] Return: `{ lines: [...], subtotal, shipping, total, amount_to_free_shipping }`
      - [ ] Each line: `{ product_id, name, image, unit_price, quantity, line_total, available_stock, notice: "removed" | "adjusted" | null }`

#### 4.3 Backend Shipping Tests
- [ ] Create `backend/tests/test_shipping.py`
  - [ ] Test 6 scenarios from business-rules.md:
    - [ ] Subtotal 0 → 30,000
    - [ ] Subtotal 190,000 → 30,000
    - [ ] Subtotal 499,999 → 30,000
    - [ ] Subtotal 500,000 → 0
    - [ ] Subtotal 500,001 → 0
    - [ ] Subtotal 15,000,000 → 0

#### 4.4 Backend Stock Tests
- [ ] Create `backend/tests/test_stock.py`
  - [ ] Test 7 scenarios from business-rules.md:
    - [ ] Stock 5, request 3 → Available
    - [ ] Stock 5, request 5 → Available
    - [ ] Stock 5, request 6 → Not available
    - [ ] Stock 0, request 1 → Not available (sold out)
    - [ ] Product doesn't exist → Not available
    - [ ] Stock 3, request 0 → API rejects with 422 (Pydantic)
    - [ ] Stock 3, request 1.5 → API rejects with 422 (Pydantic)

#### 4.5 CartPage Component
- [ ] Create `frontend/src/pages/CartPage.tsx`
  - [ ] One `<h1>`: "Giỏ hàng"
  - [ ] Read items from zustand cart store
  - [ ] useCartQuote hook fetches quote from backend
  - [ ] Display loading skeleton while fetching
  - [ ] Show notifications for removed/adjusted items (toast or inline)
  - [ ] Empty state if cart empty
  - [ ] CartItemList component:
    - [ ] For each line from quote:
      - [ ] Product image (no ViewTransition name)
      - [ ] Product name (from quote)
      - [ ] Unit price (from quote, MoneyDisplay)
      - [ ] QuantityPicker (update zustand on change)
      - [ ] Line total (from quote, MoneyDisplay)
      - [ ] Remove button (no confirmation, immediate collapse with AnimatePresence)
  - [ ] CartSummary component:
    - [ ] Subtotal (from quote)
    - [ ] Shipping (from quote)
    - [ ] Free shipping progress bar: "Mua thêm X ₫ để được miễn phí giao hàng"
    - [ ] Total (from quote)
  - [ ] Proceed to checkout button

#### 4.6 React Query Hooks
- [ ] Create `frontend/src/hooks/useCartQuote.ts`
  - [ ] useQuery for cart quote
  - [ ] Automatically refetches when cart items change
  - [ ] Query key includes cart items

**Verification**: After this step:
- Cart page displays items with prices from backend
- Quantities can be adjusted
- Lines can be removed (immediate collapse)
- Subtotal, shipping, total calculated by backend
- Free shipping progress bar shows correct amount
- Deleted products show "removed" notification
- Over-stock items show "adjusted" notification
- npm test passes (shipping and stock tests)
- No console errors

**Commit Point**: "Shopping cart with persistence"

---

### Step 5: Checkout & Confirmation
**Goal**: Order creation with atomic stock updates and E2E test

#### 5.1 Order Status Transition Rules
- [ ] Create `backend/app/rules/order_status.py`
  - [ ] `validate_status_transition(current: str, new: str) -> dict`
    - [ ] Define allowed transitions
    - [ ] Return is_valid, error_message (Vietnamese)
  - [ ] `update_order_status(conn, order_code: str, new_status: str) -> dict`
    - [ ] Atomic conditional UPDATE using `where(status.in_(allowed_from))`
    - [ ] Return success, old_status, error_message
  - [ ] `restock_cancelled_order(conn, order_id: int) -> dict`
    - [ ] Atomic conditional UPDATE: `stock = stock + quantity WHERE id = product_id`
    - [ ] Skip deleted products (rowcount = 0)
    - [ ] Return restocked_items, skipped_items

#### 5.2 Backend Order Endpoints
- [ ] Create `backend/app/routes/orders.py`
  - [ ] POST `/api/orders`
    - [ ] Pydantic model:
      - [ ] customer_name: str (trim, min 1)
      - [ ] customer_phone: str (trim, regex: ^0\d{9}$)
      - [ ] customer_email: str (trim, email format)
      - [ ] delivery_address: str (trim, min 1)
      - [ ] items: list[{product_id: str, quantity: int = Field(ge=1)}]
    - [ ] In transaction:
      - [ ] Generate order code (TO-XXXXXX)
      - [ ] Fetch current prices for all items
      - [ ] Calculate subtotal
      - [ ] Calculate shipping
      - [ ] Calculate total
      - [ ] Create order record (status = "New")
      - [ ] Create order_items records (snapshot product_name, unit_price)
      - [ ] **Atomically decrease stock** for each item:
        - [ ] `UPDATE products SET stock = stock - qty WHERE id = pid AND stock >= qty`
        - [ ] If rowcount = 0: raise InsufficientStockError, rollback
      - [ ] Commit transaction
    - [ ] Return order_code
  - [ ] GET `/api/orders/:code`
    - [ ] Fetch order by order_code
    - [ ] Include order_items
    - [ ] Do NOT return customer_phone, customer_email, delivery_address (security)
    - [ ] Return: order_code, items (product_name, quantity, unit_price), subtotal, shipping, total, status, created_at
  - [ ] Mount router in main.py

#### 5.3 Backend Order Status Tests
- [ ] Create `backend/tests/test_order_status.py`
  - [ ] Test valid transitions (4 scenarios):
    - [ ] New → Shipping
    - [ ] New → Cancelled
    - [ ] Shipping → Completed
    - [ ] Shipping → Cancelled
  - [ ] Test invalid transitions (6 scenarios):
    - [ ] New → Completed
    - [ ] Completed → Shipping
    - [ ] Completed → Cancelled
    - [ ] Cancelled → Shipping
    - [ ] Cancelled → New
    - [ ] Shipping → New
  - [ ] **Test race condition**: Two orders for last unit → exactly one succeeds, stock ends at 0
  - [ ] **Test idempotency**: Two cancels of same order → restock happens exactly once

#### 5.4 CheckoutPage Component
- [ ] Create `frontend/src/pages/CheckoutPage.tsx`
  - [ ] One `<h1>`: "Thanh toán"
  - [ ] Two-column layout:
    - [ ] Left: Order summary (from cart quote)
    - [ ] Right: Customer information form
  - [ ] Form with react-hook-form + zod:
    - [ ] customerName (required, trimmed)
    - [ ] customerPhone (required, trimmed, 10 digits starting with 0)
    - [ ] customerEmail (required, trimmed, valid email)
    - [ ] deliveryAddress (required, trimmed, no min length)
  - [ ] Submit handler:
    - [ ] Call POST /api/orders
    - [ ] On success: clearCart (zustand), navigate to `/don-hang/${orderCode}`
    - [ ] On error: show Vietnamese error messages

#### 5.5 OrderConfirmationPage Component
- [ ] Create `frontend/src/pages/OrderConfirmationPage.tsx`
  - [ ] One `<h1>`: "Đặt hàng thành công"
  - [ ] Parse `:code` param
  - [ ] Fetch order by code
  - [ ] Display:
    - [ ] Order code (prominent, JetBrains Mono)
    - [ ] Check mark icon (placeholder for animation in step 9)
    - [ ] Order items table (product_name, quantity, unit_price, line total)
    - [ ] Subtotal, shipping, total
  - [ ] Do NOT show customer phone, email, address
  - [ ] Link back to home

#### 5.6 E2E Test
- [ ] Create `e2e/order-flow.spec.ts`
  - [ ] Start app (backend + frontend)
  - [ ] Navigate to home page
  - [ ] Click on a product
  - [ ] Add to cart
  - [ ] Go to cart
  - [ ] Proceed to checkout
  - [ ] Fill form with valid data
  - [ ] Submit order
  - [ ] Verify: order confirmation page shows order code
  - [ ] Verify: cart is empty
  - [ ] Navigate to admin orders (future step, may need to wait)
  - [ ] Verify: order appears in admin
  - [ ] Verify backend: stock decreased for ordered product

**Verification**: After this step:
- Checkout form validates all fields
- Order creation works end-to-end
- Stock decreases atomically
- Order confirmation shows order code and items
- E2E test passes
- npm test passes (all pytest tests including race condition and idempotency)
- No console errors

**Commit Point**: "Checkout and order creation"

---

### Step 6: Admin Products
**Goal**: Product CRUD with deletion handling

#### 6.1 Backend Admin Product Endpoints
- [ ] Add to `backend/app/routes/products.py`:
  - [ ] POST `/api/products`
    - [ ] Pydantic model: all product fields
    - [ ] Validation: battery required for laptops/phones/tablets, NULL for accessories
    - [ ] Create product record
    - [ ] Return created product
  - [ ] PUT `/api/products/:id`
    - [ ] Pydantic model: all product fields except id
    - [ ] Update product record
    - [ ] Return updated product
  - [ ] DELETE `/api/products/:id`
    - [ ] Delete product from database
    - [ ] Count orders containing this product (for confirmation message)
    - [ ] Order items retain snapshots (non-cascading FK)
    - [ ] Return: success, affected_orders count

#### 6.2 AdminLayout Component
- [ ] Create `frontend/src/pages/admin/AdminLayout.tsx`
  - [ ] Admin navigation sidebar/header
  - [ ] Links: Overview, Sản phẩm, Đơn hàng
  - [ ] Outlet for child routes

#### 6.3 AdminProductsPage Component
- [ ] Create `frontend/src/pages/admin/AdminProductsPage.tsx`
  - [ ] One `<h1>`: "Quản lý sản phẩm"
  - [ ] "Thêm sản phẩm" button (opens modal/form)
  - [ ] Product table:
    - [ ] Columns: Photo, Name, Category, Grade, Battery, Price, Stock, Actions
    - [ ] Edit button (opens modal/form with pre-filled data)
    - [ ] Delete button (shows confirmation modal)
  - [ ] Table rows fade in (motion animation)

#### 6.4 ProductForm Component
- [ ] Create `frontend/src/components/admin/ProductForm.tsx`
  - [ ] React-hook-form + zod
  - [ ] Fields: id (disabled for edit), name, category (dropdown), grade (dropdown), battery (number, disabled for accessories), price, stock, description, image (dropdown of seed/images files or none)
  - [ ] Battery auto-disabled when category = "phu-kien"
  - [ ] Submit handler: POST or PUT based on mode

#### 6.5 Delete Confirmation Modal
- [ ] Create `frontend/src/components/admin/DeleteConfirmModal.tsx`
  - [ ] Message: "Xác nhận xóa sản phẩm này?"
  - [ ] Confirm and Cancel buttons
  - [ ] On confirm: call DELETE endpoint, show success message with affected orders count

**Verification**: After this step:
- Admin can add products (all fields validated)
- Admin can edit products (changes visible immediately in store)
- Admin can delete products (confirmation shown, snapshots preserved)
- E2E test still passes (no regression)
- No console errors

**Commit Point**: "Admin product management"

---

### Step 7: Admin Orders
**Goal**: Order management with atomic status changes

#### 6.6 Backend Admin Order Endpoints
- [ ] Add to `backend/app/routes/orders.py`:
  - [ ] GET `/api/orders`
    - [ ] Return all orders, sorted by created_at DESC (newest first)
    - [ ] Include: order_code, customer_name, customer_phone, total, status, created_at
    - [ ] Include order_items for expanded view
  - [ ] PATCH `/api/orders/:id/status`
    - [ ] Pydantic model: status (string)
    - [ ] In transaction:
      - [ ] **Atomically update status** using conditional UPDATE
      - [ ] If update succeeded AND new_status = "Cancelled":
        - [ ] Call restock_cancelled_order (atomic)
      - [ ] Commit transaction
    - [ ] Return: success, old_status, error_message

#### 6.7 AdminOrdersPage Component
- [ ] Create `frontend/src/pages/admin/AdminOrdersPage.tsx`
  - [ ] One `<h1>`: "Quản lý đơn hàng"
  - [ ] Order table:
    - [ ] Columns: Order Code, Date, Customer, Phone, Total, Status, Actions
    - [ ] Sorted by date (newest first)
    - [ ] Click to expand/collapse details
  - [ ] Expanded view:
    - [ ] Order items table (product_name snapshot, quantity, unit_price)
    - [ ] Customer details (name, phone, email, address)
    - [ ] Status dropdown (admin can change)
  - [ ] Status change:
    - [ ] On select new status: call PATCH endpoint
    - [ ] On success: update UI, show success message
    - [ ] On error: show error message (e.g., "Không thể thay đổi đơn hàng đã hoàn thành")

**Verification**: After this step:
- Admin can view all orders (newest first)
- Admin can expand order details
- Admin can change order status (with validation)
- Cancelled orders restock items (skip deleted products)
- Status transitions enforced (final states immutable)
- E2E test still passes (no regression)
- No console errors

**Commit Point**: "Admin order management"

---

### Step 8: Extras
**Goal**: Order lookup and admin overview

#### 8.1 Backend Order Lookup Endpoint
- [ ] Add to `backend/app/routes/orders.py`:
  - [ ] POST `/api/orders/lookup`
    - [ ] Pydantic model: phone (string, 10 digits starting with 0)
    - [ ] Query: `WHERE customer_phone = ? ORDER BY created_at DESC`
    - [ ] Return: list of orders with order_code, created_at, total, status only
    - [ ] Do NOT return: order items, customer details

#### 8.2 Backend Admin Metrics Endpoint
- [ ] Add to `backend/app/routes/admin.py` (new file)
  - [ ] GET `/api/admin/metrics`
    - [ ] Calculate revenue: `SUM(total) WHERE status != 'Cancelled'`
    - [ ] Count orders: `COUNT(*)`
    - [ ] Low stock products: `SELECT * WHERE stock <= 3 ORDER BY stock ASC, name ASC`
    - [ ] Return: `{ revenue, order_count, low_stock_products }`
  - [ ] Mount router in main.py

#### 8.3 OrderLookupPage Component
- [ ] Create `frontend/src/pages/OrderLookupPage.tsx`
  - [ ] One `<h1>`: "Tra cứu đơn hàng"
  - [ ] Phone input field (validation: 10 digits starting with 0)
  - [ ] "Tra cứu" button
  - [ ] Display results:
    - [ ] Table: Order Code (link to `/don-hang/<code>`), Date, Total, Status
    - [ ] Empty state: "Không tìm thấy đơn hàng nào"

#### 8.4 AdminOverviewPage Component
- [ ] Create `frontend/src/pages/admin/AdminOverviewPage.tsx`
  - [ ] One `<h1>`: "Tổng quan"
  - [ ] Three metric cards:
    - [ ] Revenue (MoneyDisplay, placeholder for count-up animation in step 9)
    - [ ] Order count (number, placeholder for count-up animation in step 9)
    - [ ] Low stock products (table: Name, Stock)
  - [ ] No charts (dropped per requirements)

**Verification**: After this step:
- Order lookup by phone works
- Admin overview shows correct metrics
- Low stock list shows products with stock ≤ 3
- E2E test still passes (no regression)
- No console errors

**Commit Point**: "Order lookup and admin overview"

---

### Step 9: Motion Polish
**Goal**: All animations per specification

#### 9.1 Product Grid Animations
- [ ] Update ProductGrid component:
  - [ ] Staggered entry already implemented (step 2)
  - [ ] Add layout animations for filter/search/sort changes (AnimatePresence)
  - [ ] Card hover: lift (transform) and shadow (box-shadow)

#### 9.2 Product Card Hover
- [ ] Update ProductCard component:
  - [ ] Photo zoom 3% on hover (transform: scale)
  - [ ] Duration: 200ms, ease-out

#### 9.3 Add to Cart Animation
- [ ] Update AddToCartButton handler:
  - [ ] After backend success: clone photo element
  - [ ] Animate clone to cart icon position (motion/react)
  - [ ] Remove clone after animation
  - [ ] Cart count bump animation
  - [ ] With reduced motion: skip flight, only bump count

#### 9.4 Battery Bar Animation
- [ ] Update BatteryDisplay component:
  - [ ] Bar fills from 0 to value when in view (useInView from motion/react)
  - [ ] Number counts up simultaneously (custom hook or framer-motion value)
  - [ ] Duration: 1000ms, ease-out

#### 9.5 Cart Animations
- [ ] Update CartItemList component:
  - [ ] Removed lines collapse (AnimatePresence, height animation)
  - [ ] Subtotal/shipping/total count to new values (not instant)
  - [ ] Free shipping bar animates (width change with spring)

#### 9.6 Order Confirmation Animation
- [ ] Update OrderConfirmationPage:
  - [ ] Order code reveal (fade in + slight scale)
  - [ ] Check mark draws itself (SVG stroke-dashoffset animation)

#### 9.7 Admin Animations
- [ ] Update admin tables:
  - [ ] Rows fade in (already implemented in step 6)
  - [ ] Status pill transitions between states (animate color change)
  - [ ] Overview numbers count up (custom hook)

#### 9.8 Loading Skeletons
- [ ] Already implemented in earlier steps
  - [ ] Soft shimmer effect (linear gradient animation)
  - [ ] Same size as final content

#### 9.9 ViewTransition Activation
- [ ] React 19 ViewTransition already set up (step 3)
  - [ ] Photo morph from card to product page works automatically
  - [ ] No React Router legacy viewTransition prop

#### 9.10 MotionConfig
- [ ] Already set up in step 1
  - [ ] reducedMotion="user" at root
  - [ ] All animations respect prefers-reduced-motion

#### 9.11 CSS Animations
- [ ] Wrap all CSS animations in `@media (prefers-reduced-motion: no-preference)`

**Verification**: After this step:
- All animations work as specified
- Photo morph works (product card → product page)
- Staggered grid entry works
- Add to cart flight works
- Battery bar fills and counts up
- Cart animations work
- Order confirmation animations work
- Admin animations work
- Reduced motion respected everywhere
- E2E test still passes (reducedMotion: 'reduce' in Playwright config)
- No console errors
- No layout shift from animations (only transform/opacity)

**Commit Point**: "Animation and motion design"

---

### Step 10: Compare Feature
**Goal**: Side-by-side product comparison

#### 10.1 Compare Store
- [ ] Create `frontend/src/stores/compareStore.ts` (zustand)
  - [ ] State: `compareIds: string[]` (max 3)
  - [ ] Actions: `addToCompare`, `removeFromCompare`, `clearCompare`

#### 10.2 Compare Selection UI
- [ ] Update ProductCard component:
  - [ ] Add "So sánh" button/checkbox
  - [ ] Shows current compare count (e.g., "So sánh (2/3)")
  - [ ] Disabled when compareIds.length >= 3 and product not in list

#### 10.3 Compare Tray
- [ ] Create `frontend/src/components/CompareTray.tsx`
  - [ ] Slide-up tray (bottom of screen)
  - [ ] Shows selected products (thumbnails, no ViewTransition names)
  - [ ] "Xem so sánh" button (navigates to `/so-sanh`)
  - [ ] Remove button for each product

#### 10.4 ComparePage Component
- [ ] Create `frontend/src/pages/ComparePage.tsx`
  - [ ] One `<h1>`: "So sánh sản phẩm"
  - [ ] Fetch products by compareIds
  - [ ] Comparison table (side by side):
    - [ ] Row: Photo
    - [ ] Row: Name (link to product page)
    - [ ] Row: Grade (with badge)
    - [ ] Row: Battery (number + label)
    - [ ] Row: Price
    - [ ] Row: Stock status
  - [ ] Remove from compare buttons
  - [ ] Empty state if no products selected

**Verification**: After this step:
- Can select up to 3 products for comparison
- Compare tray shows selected products
- Compare page displays side-by-side comparison
- Can remove products from comparison
- E2E test still passes (no regression)
- No console errors

**Commit Point**: "Compare feature"

---

### Step 11: SEO Metadata & Crawl Control
**Goal**: Search engine optimization

#### 11.1 Structured Data Module
- [ ] Create `frontend/src/utils/structuredData.ts`
  - [ ] `generateProductSchema(product, siteUrl)`: Product schema with offers
  - [ ] `generateBreadcrumbSchema(items, siteUrl)`: BreadcrumbList schema
  - [ ] `generateOrganizationSchema(siteUrl)`: Organization schema
  - [ ] `generateWebSiteSchema(siteUrl)`: WebSite schema
  - [ ] All as JSON-LD format

#### 11.2 Structured Data Vitest Tests
- [ ] Create `frontend/tests/structuredData.test.ts`
  - [ ] Test product schema generation
  - [ ] Test breadcrumb schema generation
  - [ ] Test organization schema generation
  - [ ] Test website schema generation
  - [ ] Validate JSON-LD format
  - [ ] Check all required fields present

#### 11.3 Metadata on Pages
- [ ] Update HomePage:
  - [ ] React 19 `<title>`: "Thiết bị tân trang chất lượng | Take Ownership"
  - [ ] `<meta name="description">`: Site description
  - [ ] `<link rel="canonical">`: http://localhost:5173/
  - [ ] Open Graph tags (og:type, og:title, og:description, og:image, og:url, og:locale, og:site_name)
  - [ ] Twitter card (summary_large_image)
  - [ ] JSON-LD: Organization + WebSite schemas
- [ ] Update CategoryPage:
  - [ ] Unique title per category
  - [ ] Meta description per category
  - [ ] Canonical: /danh-muc/<slug>
  - [ ] Open Graph tags
  - [ ] JSON-LD: BreadcrumbList
- [ ] Update ProductPage:
  - [ ] Title: `${name}, loại ${grade}, pin ${battery}% | Take Ownership` (under 60 chars)
  - [ ] Meta description: from product description + grade + battery + price (about 150 chars)
  - [ ] Canonical: /san-pham/<id>-<correct-slug>
  - [ ] Open Graph tags (og:type="product", og:image absolute URL)
  - [ ] JSON-LD: Product schema + BreadcrumbList
- [ ] Update admin, cart, checkout, confirmation, lookup pages:
  - [ ] `<meta name="robots" content="noindex">`

#### 11.4 Backend SEO Endpoints
- [ ] Create `backend/app/routes/seo.py`
  - [ ] GET `/robots.txt`
    - [ ] Return text/plain
    - [ ] Allow: /
    - [ ] Disallow: /admin, /gio-hang, /thanh-toan, /don-hang, /api
    - [ ] Sitemap: http://localhost:5173/sitemap.xml
  - [ ] GET `/sitemap.xml`
    - [ ] Query database for all products (with updated_at)
    - [ ] Generate XML:
      - [ ] Home page (priority 1.0, changefreq daily)
      - [ ] 4 category pages (priority 0.8, changefreq weekly)
      - [ ] All products (priority 0.6, changefreq weekly, lastmod from updated_at)
    - [ ] Return application/xml
  - [ ] Mount router in main.py

#### 11.5 Backend SEO Tests
- [ ] Create `backend/tests/test_seo.py`
  - [ ] Test GET `/robots.txt`: verify format, disallows, sitemap line
  - [ ] Test GET `/sitemap.xml`: verify XML format, all URLs present, lastmod dates

#### 11.6 Vite Proxy
- [ ] Update `frontend/vite.config.ts`:
  - [ ] Proxy `/robots.txt` to `http://localhost:8000/robots.txt`
  - [ ] Proxy `/sitemap.xml` to `http://localhost:8000/sitemap.xml`

#### 11.7 SITE_URL Configuration
- [ ] Create `.env` file (or use default):
  - [ ] `VITE_SITE_URL=http://localhost:5173`
  - [ ] Used for absolute URLs in structured data and Open Graph

**Verification**: After this step:
- All pages have unique titles and meta descriptions
- Canonical links correct
- Open Graph tags present
- JSON-LD structured data valid (Vitest tests pass)
- /robots.txt serves correct content (pytest test passes)
- /sitemap.xml serves correct XML (pytest test passes)
- Noindex on admin/cart/checkout/confirmation/lookup
- E2E test still passes (no regression)
- npm test passes (all tests including structured data and SEO endpoints)
- No console errors

**Commit Point**: "SEO metadata and crawl control"

---

### Step 12: Final Testing & Polish
**Goal**: Verification and quality assurance

#### 12.1 Test Verification
- [ ] Run `npm test`
  - [ ] All pytest tests pass (shipping, stock, order status, SEO)
  - [ ] All Vitest tests pass (structured data, components)
  - [ ] Playwright E2E test passes (complete order flow)
- [ ] Check test database separate from dev database

#### 12.2 Lighthouse Audits
- [ ] Run Lighthouse on home page (http://localhost:5173):
  - [ ] SEO score (target: ≥95)
  - [ ] Accessibility score (target: ≥90)
  - [ ] Performance (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1)
  - [ ] Record scores
- [ ] Run Lighthouse on product page (e.g., /san-pham/d01-macbook-air-m1):
  - [ ] SEO score (target: ≥95)
  - [ ] Accessibility score (target: ≥90)
  - [ ] Performance scores
  - [ ] Record scores

#### 12.3 Browser Console Check
- [ ] Open app in browser
- [ ] Navigate through all pages
- [ ] Verify: no console errors
- [ ] Verify: no React warnings

#### 12.4 Success Criteria Verification
- [ ] Check all 47 success criteria from requirements.md:
  - [ ] Core functionality (12 criteria)
  - [ ] Admin functionality (4 criteria)
  - [ ] Extra features (10 criteria)
  - [ ] SEO & Accessibility (7 criteria)
  - [ ] Quality & UX (14 criteria)
- [ ] Document any deviations or notes

#### 12.5 Data Persistence Check
- [ ] Restart backend
- [ ] Verify: data persists (orders, products)
- [ ] Run `npm run seed`
- [ ] Verify: database reset to 10 products, 0 orders

#### 12.6 Documentation
- [ ] Create `agentworks-docs/deliver/take-ownership-web-shop/code/implementation-summary.md`
  - [ ] Summary of all files created
  - [ ] Architecture overview
  - [ ] Key design decisions
  - [ ] Test coverage summary
  - [ ] Lighthouse scores
  - [ ] Known issues or future improvements

**Verification**: After this step:
- All tests pass (100%)
- Lighthouse scores meet targets
- No console errors or warnings
- All 47 success criteria met
- Data persistence works
- Seed command works
- Ready for team review

**Commit Point**: "Final tests and polish"

---

## End of Implementation Plan

**Total Steps**: 12 major steps with sub-tasks
**Estimated Scope**: Complete web shop application
**Testing Strategy**: Progressive testing with E2E test from step 5 onward
**Commit Strategy**: Team commits after each step (agent does not commit)

**Next Action**: Wait for user approval of this implementation plan before proceeding to code generation (Part 2).
