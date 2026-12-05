# Business Logic Model: Take Ownership Web Shop

## Overview
This document describes the core business logic flows and processes for the Take Ownership web shop, organized by user journey and business process.

---

## 1. Customer Purchase Flow

### 1.1 Product Discovery Flow

**Entry Points**:
- Home page (default)
- Category landing page (from navigation or filter)
- Direct product URL (from search engines, social media)

**Flow Diagram**:
```
Customer arrives
    ↓
Home / Category Page
    ↓
[Search? Filter? Sort?]
    ↓
Product Grid displayed
    ↓
Customer clicks product
    ↓
Product Detail Page
```

**Business Logic**:

**Step 1: Load Products**
- Query products table
- Apply filters (category, grade, search query)
- Apply sorting (price, battery, default)
- Filter sold-out products (optionally, based on UI toggle)

**Step 2: Display Product Grid**
- Show product card for each result:
  - Photo (from seed/images/)
  - Name (Vietnamese)
  - Price (formatted VND)
  - Grade badge with tooltip
  - Battery percentage + label (Tốt/Khá/Đã chai)
  - Stock status (Hết hàng / Chỉ còn X máy)
- Apply staggered entry animation (30-40ms delay)
- Real links with href for crawlers

**Step 3: Navigate to Product Page**
- Route: /san-pham/<id>-<slug>
- Validate slug, redirect if wrong
- Load product details
- Check stock availability
- Display add-to-cart if stock > 0

**Edge Cases**:
- Invalid product ID → 404 page
- Wrong slug for valid ID → 301 redirect to correct slug
- Deleted product → 404 page
- No search results → Empty state with suggestion

---

### 1.2 Add to Cart Flow

**Preconditions**:
- Customer on product page
- Product has stock > 0

**Flow Diagram**:
```
Customer selects quantity
    ↓
Customer clicks "Add to Cart"
    ↓
Backend validates stock
    ↓
[Stock available?]
    ↙Yes          ↘No
Cart updated    Error shown
    ↓
Backend returns cart totals
    ↓
Frontend shows success
    ↓
Photo flies to cart icon
    ↓
Cart count updates
```

**Business Logic**:

**Step 1: Quantity Selection**
- Min quantity: 1
- Max quantity: Product stock
- Quantity picker disabled if stock = 0

**Step 2: Add to Cart Request**
```json
POST /api/cart/add
{
  "product_id": "d01",
  "quantity": 2
}
```

**Step 3: Backend Validation**
1. Check product exists
2. Validate stock availability (stock rules module)
3. If valid: Add to cart (or increment if already in cart)
4. Calculate cart totals (subtotal, shipping, total)
5. Return updated cart

**Step 4: Frontend Response**
- Success: Show photo fly animation, update cart count
- Error: Show error message (Vietnamese), no animation
- Cart state persists (zustand with localStorage)

**Edge Cases**:
- Product deleted while customer on page → Error: "Sản phẩm không tồn tại"
- Stock decreased while customer selecting → Error: "Chỉ còn X sản phẩm"
- Product sold out → Error: "Sản phẩm đã hết hàng"
- Quantity exceeds stock → Error from stock rules module

---

### 1.3 Cart Management Flow

**Entry Point**: Customer clicks cart icon in header

**Flow Diagram**:
```
Customer opens cart (/gio-hang)
    ↓
Cart syncs with backend
    ↓
[Deleted products?]
    ↙Yes              ↘No
Remove & notify   Display cart
    ↓                   ↓
Display cart items
    ↓
Customer adjusts quantities
    ↓
Backend recalculates totals
    ↓
Display subtotal, shipping, total
    ↓
Show free shipping progress
    ↓
Customer proceeds to checkout
```

**Business Logic**:

**Step 1: Cart Sync**
- Load cart from zustand (persisted in localStorage)
- Send cart items to backend for validation
- Backend checks:
  - Product still exists (remove deleted)
  - Stock still available (adjust if needed)
- Return validated cart + totals

**Step 2: Display Cart**
- Send cart items to POST /api/cart/quote
- Backend returns quote with:
  - Lines: product_id, name, image, unit_price, quantity, line_total, available_stock, notice
  - Subtotal, shipping, total, amount_to_free_shipping
- For each line item:
  - Product photo, name (from quote, not persisted cart)
  - Unit price (from quote)
  - Quantity with +/- controls
  - Line total (from quote)
  - Remove button (no confirmation, immediate collapse)
- Subtotal (from quote)
- Shipping fee (from quote)
- Free shipping progress bar (from quote.amount_to_free_shipping)
- Total (from quote)
- **Frontend never calculates money**: All prices come from backend

**Step 3: Quantity Adjustments**
- Customer clicks +/- or enters quantity
- Frontend debounces updates (300ms)
- Backend validates new quantity
- If valid: Update cart, recalculate totals
- If invalid: Show error, revert to valid quantity

**Step 4: Remove Item**
- Customer clicks remove
- No confirmation dialog (immediate action)
- Remove from cart (zustand)
- Line collapses smoothly (AnimatePresence)
- Next quote request will return updated totals

**Step 5: Proceed to Checkout**
- Button enabled if cart has items
- Navigate to /thanh-toan
- Cart data passed to checkout

**Edge Cases**:
- Cart empty → Show empty state with link to home
- All products deleted → Empty cart, show message
- Some products deleted → Remove those, show notification
- Stock decreased → Adjust quantities, show notification
- Cart from old session → Sync and validate on load

---

### 1.4 Checkout Flow

**Entry Point**: Customer clicks "Proceed to Checkout" from cart

**Preconditions**:
- Cart has at least one item
- All items have available stock

**Flow Diagram**:
```
Customer arrives at /thanh-toan
    ↓
Display order summary + form
    ↓
Customer fills form
    ↓
Customer clicks "Place Order"
    ↓
Frontend validates inputs
    ↓
[Valid?]
    ↙Yes              ↘No
Backend request   Show errors
    ↓
Backend creates order
    ↓
Backend decreases stock
    ↓
Backend generates order code
    ↓
Order saved with status "New"
    ↓
Return order code
    ↓
Navigate to /don-hang/<code>
```

**Business Logic**:

**Step 1: Display Checkout Page**
- Left side: Order summary
  - Cart items (name, quantity, unit price)
  - Subtotal
  - Shipping fee
  - Total
- Right side: Customer information form
  - Full name (required)
  - Phone number (required, validated)
  - Email (required, validated)
  - Delivery address (required, textarea)

**Step 2: Form Validation** (react-hook-form + zod)
- Name: Required, 1-255 chars
- Phone: Required, exactly 10 digits starting with 0
- Email: Required, valid email format
- Address: Required, min 10 chars

**Step 3: Place Order Request**
```json
POST /api/orders
{
  "customer_name": "Nguyễn Văn A",  // trimmed, required
  "customer_phone": "0901234567",    // trimmed, 10 digits starting with 0
  "customer_email": "user@example.com",  // trimmed, valid format
  "delivery_address": "123 Lê Lợi, Q1, TP.HCM",  // trimmed, required (no min length)
  "items": [
    {"product_id": "d01", "quantity": 2},  // quantity >= 1, integer (Pydantic validates)
    {"product_id": "d04", "quantity": 1}
  ]
}
```

**Pydantic Validation**:
- `quantity` must be integer >= 1 (422 if not)
- Empty fields after trim rejected (422)

**Step 4: Backend Order Creation** (single atomic transaction)
1. Generate unique order code (TO-XXXXXX)
2. Fetch current prices for all items
3. Calculate subtotal, shipping (shipping rules module), total
4. Create order record (status = "New")
5. Create order_items records (snapshot product_name and unit_price)
6. **Atomically decrease stock** using conditional updates:
   - For each item: `UPDATE products SET stock = stock - qty WHERE id = pid AND stock >= qty`
   - If rowcount = 0: insufficient stock, rollback entire transaction
   - CHECK(stock >= 0) is backstop only
7. Commit transaction
8. Return order code

**Race Condition Handling**: Two orders for last unit → exactly one succeeds, stock ends at 0

**Step 5: Navigate to Confirmation**
- Clear cart (zustand)
- Navigate to /don-hang/<order-code>
- Show success animation

**Edge Cases**:
- Stock decreased during checkout → Error: "Insufficient stock", suggest adjusting cart
- Product deleted during checkout → Error: "Product no longer available", remove from cart
- Order code collision (extremely rare) → Retry generation (max 10 times)
- Transaction failure → Rollback, show error, cart unchanged
- Validation errors → Highlight fields, show Vietnamese error messages

---

### 1.5 Order Confirmation Flow

**Entry Point**: After successful order placement

**Flow Diagram**:
```
Customer arrives at /don-hang/<code>
    ↓
Backend fetches order by code
    ↓
[Order found?]
    ↙Yes              ↘No
Display order      404 page
    ↓
Show order code with animation
    ↓
Show check mark drawing
    ↓
Show order items
    ↓
Show totals
```

**Business Logic**:

**Step 1: Fetch Order**
- Query orders table by order_code
- Include order_items (with product snapshots)
- Do NOT show customer phone, email, address (security)

**Step 2: Display Confirmation**
- Order code (prominent, animated reveal)
- Check mark icon (drawing animation)
- Order items table:
  - Product name (from snapshot)
  - Quantity
  - Unit price (from snapshot)
  - Line total
- Subtotal
- Shipping fee
- Total

**Step 3: What's NOT Shown** (Security)
- Customer phone (privacy)
- Customer email (privacy)
- Delivery address (privacy)

**Edge Cases**:
- Invalid order code → 404 page
- Customer tries to guess codes → Non-guessable format prevents
- Direct URL access → Works (shareable link)

---

### 1.6 Order Lookup Flow

**Entry Point**: Customer navigates to /tra-cuu-don-hang

**Flow Diagram**:
```
Customer arrives at /tra-cuu-don-hang
    ↓
Display phone number input
    ↓
Customer enters phone
    ↓
Customer clicks "Look Up"
    ↓
Backend queries orders
    ↓
[Orders found?]
    ↙Yes              ↘No
Display list      Show "No orders"
    ↓
Show order code, date, total, status
```

**Business Logic**:

**Step 1: Phone Input**
- Input field with validation
- Requires exactly 10 digits starting with 0
- Validate on submit

**Step 2: Lookup Request**
```json
POST /api/orders/lookup
{
  "phone": "0901234567"
}
```

**Step 3: Backend Query**
- Query orders table: WHERE customer_phone = ?
- Order by created_at DESC (newest first)
- Return order list

**Step 4: Display Results**
- Table with columns:
  - Order code (link to /don-hang/<code>)
  - Date (formatted Vietnamese)
  - Total (formatted VND)
  - Status (New / Shipping / Completed / Cancelled)
- Do NOT show: order items, customer details

**Edge Cases**:
- No orders found → "Không tìm thấy đơn hàng nào"
- Invalid phone format → Validation error
- Many orders → Paginate (if > 10)

---

## 2. Admin Management Flow

### 2.1 Product Management Flow

**Entry Point**: Admin navigates to /admin/san-pham

**Flow Diagram for Add**:
```
Admin clicks "Add Product"
    ↓
Display product form (empty)
    ↓
Admin fills form
    ↓
Admin clicks "Save"
    ↓
Frontend validates
    ↓
[Valid?]
    ↙Yes              ↘No
Backend request   Show errors
    ↓
Backend creates product
    ↓
Return to product list
    ↓
Success message
```

**Flow Diagram for Edit**:
```
Admin clicks "Edit" on product
    ↓
Display product form (pre-filled)
    ↓
Admin modifies fields
    ↓
Admin clicks "Save"
    ↓
Frontend validates
    ↓
Backend updates product
    ↓
Return to product list
    ↓
Success message + live in store
```

**Flow Diagram for Delete**:
```
Admin clicks "Delete" on product
    ↓
Show confirmation modal
    ↓
Admin confirms
    ↓
Backend deletes product
    ↓
Order items retain snapshots
    ↓
Return to product list
    ↓
Success message
```

**Business Logic**:

**Add Product**:
- Form fields:
  - ID (string, unique, 1-10 chars)
  - Name (Vietnamese, required)
  - Category (dropdown: Laptop, Điện thoại, Máy tính bảng, Phụ kiện)
  - Grade (dropdown: A, B, C, Parts)
  - Battery (number 0-100, disabled for Phụ kiện)
  - Price (number, VND)
  - Stock (number, non-negative)
  - Description (textarea, Vietnamese)
  - Image (dropdown of images in seed/images/, or none)
- Validation (zod schema)
- Backend creates product
- Product immediately visible in store

**Edit Product**:
- Same form as add, pre-filled
- ID cannot be changed (read-only)
- All other fields editable
- Validation same as add
- Backend updates product
- Changes immediately visible in store

**Delete Product**:
- Confirmation modal: "Xác nhận xóa sản phẩm này?"
- Backend checks: count orders with this product
- Delete from products table
- Order items keep snapshots (non-cascading FK)
- Success message: "Đã xóa sản phẩm. X đơn hàng vẫn giữ thông tin sản phẩm này."

**Edge Cases**:
- Duplicate ID on add → Error: "Mã sản phẩm đã tồn tại"
- Invalid battery for category → Client-side validation prevents
- Delete product in active carts → Next cart sync removes it
- Delete product then cancel order → Restock skipped for that item

---

### 2.2 Order Management Flow

**Entry Point**: Admin navigates to /admin/don-hang

**Flow Diagram**:
```
Admin arrives at /admin/don-hang
    ↓
Display orders table (newest first)
    ↓
Admin clicks order to expand
    ↓
Display order details
    ↓
Admin changes status dropdown
    ↓
Backend validates transition
    ↓
[Valid?]
    ↙Yes              ↘No
Update status     Show error
    ↓
[New status = Cancelled?]
    ↙Yes              ↘No
Restock items    Done
    ↓
Success message
```

**Business Logic**:

**Display Orders Table**:
- Columns:
  - Order code
  - Date (formatted Vietnamese)
  - Customer name
  - Customer phone
  - Total (formatted VND)
  - Status (pill with color)
- Sorted by created_at DESC (newest first)
- Click to expand/collapse details

**Order Details** (expanded):
- Order items:
  - Product name (snapshot)
  - Quantity
  - Unit price (snapshot)
  - Line total
- Subtotal, shipping, total
- Customer info (name, phone, email, address)
- Status dropdown (admin can change)

**Change Status** (atomic):
1. Admin selects new status from dropdown
2. Frontend sends update request
3. **Backend atomically updates status**:
   - `UPDATE orders SET status = :new WHERE code = :code AND status IN (:allowed_from)`
   - If rowcount = 0: transition not allowed or already occurred
4. If update succeeded AND new status = Cancelled:
   - **Atomically restock items** in same transaction:
   - For each item: `UPDATE products SET stock = stock + qty WHERE id = pid`
   - Skip deleted products (rowcount will be 0)
5. Commit transaction
6. Return success/error
7. Frontend updates UI

**Idempotency**: Two simultaneous cancels → restock happens exactly once (conditional update prevents second)

**Status Validation**:
- Use order_status rules module
- Final states (Completed, Cancelled) cannot be changed
- Invalid transitions show error message

**Restock on Cancellation**:
- Triggered automatically when status → Cancelled
- For each order item:
  - If product exists: add quantity back to stock
  - If product deleted: skip (log in skipped_items)
- Same transaction as status update
- Exactly once (status check prevents duplicate)

**Edge Cases**:
- Try to change Completed order → Error: "Không thể thay đổi đơn hàng đã hoàn thành"
- Try to change Cancelled order → Error: "Không thể thay đổi đơn hàng đã hủy"
- Cancel order with deleted product → Restock skips that item
- Cancel order twice → Second attempt fails (already Cancelled)

---

### 2.3 Admin Overview Flow

**Entry Point**: Admin navigates to /admin

**Flow Diagram**:
```
Admin arrives at /admin
    ↓
Backend calculates metrics
    ↓
Display dashboard cards
    ↓
Revenue (count-up animation)
    ↓
Order count (count-up animation)
    ↓
Low stock list
```

**Business Logic**:

**Revenue Calculation**:
- Query: SUM(total) WHERE status != 'Cancelled'
- Includes shipping fees
- Cancelled orders excluded
- Formatted VND

**Order Count**:
- Query: COUNT(*) FROM orders
- Includes all statuses (New, Shipping, Completed, Cancelled)

**Low Stock List**:
- Query: SELECT * FROM products WHERE stock <= 3 ORDER BY stock ASC, name ASC
- Includes sold-out items (stock = 0)
- Display:
  - Product name
  - Current stock
  - Color-coded (red for 0, orange for 1-3)

**UI Animations**:
- Numbers count up from 0 to actual value
- Duration: 800ms with ease-out
- Respects prefers-reduced-motion

**Edge Cases**:
- No orders → Revenue = 0 ₫, Order count = 0
- No low stock → "Tất cả sản phẩm có đủ hàng"
- Large numbers → Format with thousands separator

---

## 3. SEO Flow

### 3.1 URL Routing Flow

**Product Page URL**:
- Pattern: /san-pham/<id>-<slug>
- Example: /san-pham/d01-macbook-air-m1
- Slug generation: lowercase, no diacritics, hyphens
- Old/wrong slug → 301 redirect to correct slug

**Category Page URL**:
- Pattern: /danh-muc/<slug>
- Slugs: laptop, dien-thoai, may-tinh-bang, phu-kien
- Each has unique h1 and title

**Other URLs**:
- Cart: /gio-hang (noindex)
- Checkout: /thanh-toan (noindex)
- Order confirmation: /don-hang/<code> (noindex)
- Order lookup: /tra-cuu-don-hang (noindex)
- Admin: /admin/* (noindex, disallowed in robots.txt)

**Canonical Logic**:
- Base pages: self-referencing canonical
- Search/filter views: canonical points to base (no query params)
- Product with wrong slug: canonical uses correct slug

---

### 3.2 Sitemap Generation Flow

**Entry Point**: Crawler requests /sitemap.xml

**Flow Diagram**:
```
Request to /sitemap.xml
    ↓
Vite dev server proxies to backend
    ↓
Backend queries database
    ↓
Generate XML
    ↓
Return sitemap
```

**Business Logic**:
- Backend endpoint: GET /sitemap.xml
- Query products table (all products, including sold-out)
- Generate entries:
  - Home page (priority 1.0, changefreq daily)
  - 4 category pages (priority 0.8, changefreq weekly)
  - All products (priority 0.6, changefreq weekly, lastmod from updated_at)
- Return XML with proper headers

**Example**:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>http://localhost:5173/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>http://localhost:5173/danh-muc/laptop</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>http://localhost:5173/san-pham/d01-macbook-air-m1</loc>
    <lastmod>2026-12-05</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
  ...
</urlset>
```

---

### 3.3 Robots.txt Flow

**Entry Point**: Crawler requests /robots.txt

**Business Logic**:
- Backend endpoint: GET /robots.txt
- Returns:
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /gio-hang
Disallow: /thanh-toan
Disallow: /don-hang
Disallow: /api

Sitemap: http://localhost:5173/sitemap.xml
```

---

## 4. Data Synchronization Flow

### 4.1 Cart-Backend Sync

**Trigger**: Page load, add to cart, quantity change

**Flow**:
1. Frontend sends cart items to backend
2. Backend validates each item (product exists, stock available)
3. Backend returns validated cart + totals
4. Frontend updates local state
5. If changes: show notifications

---

### 4.2 Real-Time Stock Updates

**Scenario**: Admin updates product, customer has it in cart

**Flow**:
1. Admin saves product changes (stock, price)
2. Database updated immediately
3. Next customer cart sync detects changes
4. If stock insufficient: adjust quantity, notify
5. If price changed: show updated price
6. If product deleted: remove from cart, notify

---

## End of Business Logic Model
