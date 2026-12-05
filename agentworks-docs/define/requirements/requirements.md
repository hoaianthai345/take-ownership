# Requirements: Take Ownership Web Shop

## Intent Check

### User Request Summary
Build a complete e-commerce web shop for Take Ownership, a business selling refurbished laptops, phones, tablets and accessories. The shop includes a customer-facing store and an admin area for the owner.

### Request Analysis
- **Request Type**: New Project (Greenfield)
- **Request Clarity**: Clear and comprehensive with detailed specifications
- **Initial Scope**: System-wide (full web application with frontend, backend, database)
- **Initial Complexity**: Moderate to Complex
  - Multiple user-facing pages with interactions
  - Business rules (shipping, stock management, order status)
  - Modern UI with animations and motion
  - SEO foundations for future deployment
  - Vietnamese interface

### Project Context
- **Stack**: Fixed (Python FastAPI backend, React TypeScript frontend, SQLite with SQLAlchemy Core)
- **Deployment**: Local only (no production deployment required)
- **Detail Level**: Balanced
- **Addons**: Security and Property Testing addons disabled per user direction

---

## 1. Business Problem

Take Ownership sells refurbished devices through chat messages with inventory tracked in spreadsheets. Customers cannot:
- See device condition and battery health
- Check availability
- Browse and compare products

The owner cannot:
- Track orders systematically
- Manage inventory efficiently
- View sales analytics

---

## 2. Proposed Solution

A local web application with two distinct areas:
1. **Store** - Customer-facing e-commerce interface
2. **Admin** - Owner's management dashboard

---

## 3. Functional Requirements

### 3.1 Store Features

#### 3.1.1 Home Page
- **Product Grid Display**:
  - Photo with consistent sizing to prevent layout shift
  - Product name
  - Price in VND format (e.g., `190.000 ₫`)
  - Condition grade badge with tooltip showing meaning
  - Battery percentage as a number (not just bar)
  - Stock status: "Hết hàng" for sold-out items
  
- **Search**:
  - Search by product name
  - Case-insensitive matching
  - Results update dynamically
  - Stays in query parameter (?q=)
  
- **Filtering**:
  - Filter by category (Laptop, Điện thoại, Máy tính bảng, Phụ kiện)
  - Category filter navigates to category landing pages (/danh-muc/<slug>)
  - Filter by grade (A, B, C, Parts)
  - Grade filter stays in query parameter (?grade=)
  - Multiple filters can be applied simultaneously
  
- **Sorting** (Extra Feature):
  - Sort by price (low to high, high to low)
  - Sort by battery health (high to low, low to high)
  - Sort option stays in query parameter (?sort=)

- **Category Landing Pages**:
  - Each category has its own page: /danh-muc/laptop, /danh-muc/dien-thoai, /danh-muc/may-tinh-bang, /danh-muc/phu-kien
  - Each with unique h1 and title
  - Shows filtered products for that category

#### 3.1.2 Product Page
- **URL Structure**: /san-pham/<id>-<slug> (e.g., /san-pham/d01-macbook-air-m1)
- **Slug Handling**: Old or wrong slug redirects to correct one for valid id
- **Product Information**:
  - Large product photo (eager loading, fetchpriority=high)
  - Product name (h1)
  - Description
  - Price in VND
  - Condition grade badge with full explanation:
    - A: "Như mới" - Brief description of condition
    - B: "Trầy nhẹ" - Brief description of condition
    - C: "Trầy rõ" - Brief description of condition
    - Parts: "Lấy linh kiện" - Brief description of condition
  - Battery health:
    - Number + bar visualization
    - Label: "Tốt" (≥85%), "Khá" (80-84%), "Đã chai" (<80%)
    - Accessories show dash, not 0
    - Bar fills from 0 to value when in view
    - Percentage counts up with animation
  - Stock information:
    - "Hết hàng" when stock is 0
    - "Chỉ còn X máy" when stock ≤ 3
    - Regular stock display otherwise
  - Quantity picker (respecting available stock)
  - Add to cart button
  - Breadcrumbs: Trang chủ > Category > Product

#### 3.1.3 Cart
- **Cart Icon** (in header):
  - Shows total number of items (sum of all quantities)
  - Visible on all pages
  - Updates when items added/removed
  
- **Cart Page** (/gio-hang):
  - List of cart items with photo, name, unit price, quantity
  - Quantity adjustment controls
  - Remove item option
  - Subtotal display
  - Shipping fee calculation display
  - Free shipping progress bar: "Mua thêm X ₫ để được miễn phí giao hàng"
    - Fills up to 500.000 ₫ threshold
    - Animates when total changes
  - Total (subtotal + shipping)
  - Proceed to checkout button
  
- **Cart Persistence** (Extra Feature):
  - Cart survives browser refresh using local storage
  - Syncs with backend stock availability

#### 3.1.4 Checkout
- **URL**: /thanh-toan
- **Form Fields** (all required):
  - Full name
  - Phone number (10 digits starting with 0, e.g., 0901234567) - with validation
  - Email (valid format: name@domain.com) - with validation
  - Delivery address
  
- **Validation**:
  - Empty field shows error message
  - Invalid phone format shows specific error
  - Invalid email format shows specific error
  - No order created until all fields valid
  
- **Order Summary**:
  - Cart items review
  - Subtotal, shipping, total
  
- **Place Order Button**:
  - Creates order in database
  - Reduces product stock
  - Navigates to confirmation page

#### 3.1.5 Order Confirmation
- **URL**: /don-hang/<order-code>
- **Display**:
  - Order code with reveal animation and check mark
  - Order items (product names, quantities, prices)
  - Subtotal, shipping, total
  - **Does NOT show**: customer phone, email, or address (security)

#### 3.1.6 Order Lookup (Extra Feature)
- **URL**: /tra-cuu-don-hang
- **Functionality**:
  - Customer enters phone number
  - System displays all orders for that phone
  - Shows order code, date, total, status for each order
  - **Does NOT show**: order items, customer details (security)

#### 3.1.7 Compare Feature (Custom Extra)
- **Functionality**:
  - Customer can select up to 3 devices from home page
  - Compare button/icon on product cards
  - Slide-up comparison tray shows:
    - Photos side by side
    - Grade comparison
    - Battery comparison
    - Price comparison
    - Stock status comparison
  - Direct links to each product page
  - Can remove devices from comparison
  - Responsive layout for 2 or 3 devices

#### 3.1.8 404 Page
- **URL**: Any invalid route
- **Display**:
  - Clear 404 message
  - Links back to all categories
  - Meta robots: noindex

### 3.2 Admin Features

#### 3.2.1 Admin Products
- **URL**: /admin/san-pham
- **Product Table**:
  - Columns: Photo thumbnail, Name, Category, Grade, Battery %, Price, Stock
  - Sortable columns
  - Row fade-in animation
  
- **Add Product**:
  - Form with all product fields
  - Category dropdown
  - Grade dropdown
  - Battery percentage (0-100, optional for accessories)
  - Price in VND
  - Stock quantity
  - Description textarea
  - Photo selection (from seed/images/ or none)
  - Validation before submission
  
- **Edit Product**:
  - Pre-filled form with current values
  - Same validation as add
  - Updates reflected immediately in store
  
- **Delete Product** (Extra Feature):
  - Delete button with confirmation dialog
  - Confirmation modal: "Xác nhận xóa sản phẩm này?"
  - Removes product from database
  - Past orders retain their line items (snapshot data)
  - Order history and totals never change
  - Cart sync removes deleted products and notifies user

#### 3.2.2 Admin Orders
- **URL**: /admin/don-hang
- **Order Table**:
  - Columns: Order Code, Date, Customer Name, Phone, Total, Status
  - Sorted by date (newest first)
  - Row fade-in animation
  
- **Order Details**:
  - Click to expand or view details
  - Shows all order items with quantities
  - Customer information
  - Shipping address
  
- **Change Order Status** (Extra Feature):
  - Status dropdown: New, Shipping, Completed, Cancelled
  - Animated pill transition between states
  - When changed to Cancelled: restores product stock
  - Confirmation for status changes

#### 3.2.3 Admin Overview (Extra Feature)
- **URL**: /admin
- **Dashboard Cards**:
  - Total Revenue (sum of all non-cancelled orders including shipping)
    - Number counts up animation
  - Total Orders (count of all orders)
    - Number counts up animation
  - Low Stock Alert (products with stock ≤ 3, including sold-out)
    - List with product names and current stock

### 3.3 Data Model

#### 3.3.1 Product
- **Fields**:
  - `id` (string, primary key) - e.g., "d01"
  - `name` (string) - Vietnamese product name
  - `category` (enum: laptop, dien-thoai, may-tinh-bang, phu-kien)
  - `grade` (enum: A, B, C, Parts)
  - `battery` (integer 0-100, nullable for accessories)
  - `price` (integer, VND)
  - `stock` (integer, ≥0)
  - `description` (text, Vietnamese)
  - `image` (string, path relative to seed/)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

#### 3.3.2 Order
- **Fields**:
  - `id` (auto-increment integer, primary key)
  - `order_code` (string, unique) - Format: "TO-" + 6 random chars (uppercase letters and digits, excluding 0, O, 1, I), e.g., "TO-7K3M9Q"
  - `customer_name` (string)
  - `customer_phone` (string, 10 digits)
  - `customer_email` (string)
  - `delivery_address` (text)
  - `subtotal` (integer, VND)
  - `shipping_fee` (integer, VND)
  - `total` (integer, VND)
  - `status` (enum: New, Shipping, Completed, Cancelled)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

**Order Code Generation**:
- Backend generates non-guessable codes
- Format: TO-XXXXXX (6 chars: uppercase A-Z excluding O and I, digits 2-9 excluding 0 and 1)
- Must be unique
- Example: TO-7K3M9Q, TO-R5P8N4

#### 3.3.3 Order Item
- **Fields**:
  - `id` (auto-increment integer, primary key)
  - `order_id` (foreign key to Order)
  - `product_id` (string, references Product, NOT cascading on delete)
  - `product_name` (string, snapshot)
  - `quantity` (integer, >0)
  - `unit_price` (integer, VND, snapshot at time of order)

**Important**: `product_id` is NOT a cascading foreign key. When a product is deleted:
- Orders retain their line items with snapshots (name, price)
- Order history and totals never change
- Cancelled orders skip restock for deleted product lines

### 3.4 Business Rules

#### 3.4.1 Condition Grades
**Definitions** (shown on product page and in badge tooltips):
- **A (Như mới)**: Gần như không có dấu hiệu sử dụng, mọi chức năng hoạt động tốt.
- **B (Trầy nhẹ)**: Có vài vết xước nhỏ, khó thấy khi dùng, mọi chức năng hoạt động tốt.
- **C (Trầy rõ)**: Có vết trầy hoặc cấn thấy rõ, mọi chức năng hoạt động tốt.
- **Parts (Lấy linh kiện)**: Có bộ phận hỏng, chỉ bán để lấy linh kiện, không bảo đảm hoạt động.

**Badge Colors**:
- A: Sea Green (#06D6A0)
- B: Marigold (#FFC145)
- C: Coral (#F78C6B)
- Parts: Raspberry (#EF476F)

**Display**:
- Product page: Full grade name and description
- Badge tooltips: Grade name and description
- Product grid: Badge with tooltip

#### 3.4.2 Battery Health
- **Applicable to**: Laptops, phones, tablets only
- **Not applicable to**: Accessories (show dash "-", not 0)
- **Display**: Number + horizontal bar
- **Labels**:
  - 85-100%: "Tốt" (Good)
  - 80-84%: "Khá" (Fair)
  - 0-79%: "Đã chai" (Worn)

#### 3.4.3 Shipping Rules
- **Free shipping**: Subtotal ≥ 500.000 ₫
- **Standard shipping**: 30.000 ₫ when subtotal < 500.000 ₫
- **Total calculation**: Subtotal + Shipping Fee

**Implementation**: 
- Rules must be in one backend module
- Module must have pytest tests covering all cases
- Frontend never calculates total for saving (backend is source of truth)

#### 3.4.4 Stock Management Rules
- **Validation**:
  - Cannot add more to cart than available stock
  - Sold-out items (stock = 0) cannot be added to cart
  - Stock check happens at both add-to-cart and checkout
  
- **Stock Updates**:
  - Stock decreases when order is placed (status: New)
  - Stock increases when order status changes to Cancelled
  
- **Display**:
  - "Hết hàng" when stock = 0
  - "Chỉ còn X máy" when stock ≤ 3 and stock > 0
  - Normal display when stock > 3

**Implementation**:
- Rules must be in one backend module
- Module must have pytest tests covering all cases

#### 3.4.5 Order Status Workflow
**Status Transitions** (enforced by backend):
- **New** → Can transition to: Shipping, Cancelled
- **Shipping** → Can transition to: Completed, Cancelled
- **Completed** → Final state, no transitions allowed
- **Cancelled** → Final state, no transitions allowed

**Restock on Cancellation**:
- Moving to Cancelled restocks items exactly once
- Restock happens in same transaction as status change
- If product was deleted, skip restock for that line
- API refuses transitions out of Completed or Cancelled states

**Implementation**:
- Rules must be in same backend module as stock rules
- Module must have pytest tests covering all transition scenarios
- Tests must cover: valid transitions, invalid transitions, restock logic, deleted product handling

#### 3.4.6 Money Formatting
- **Currency**: Vietnamese Dong (VND)
- **Format**: `190.000 ₫` (thousands separator with period, space before ₫)
- **Storage**: Integer (smallest denomination)

---

## 4. Non-Functional Requirements

### 4.1 User Experience & Design

#### 4.1.1 Brand Compliance
- **Colors**:
  - Page background: #F0F4F5
  - Panels: white, rounded, no outline
  - Text: Midnight (#073B4C)
  - Primary: Sea Green (#06D6A0)
  - Secondary: Marigold (#FFC145)
  - Tertiary: Coral (#F78C6B)
  - Information: Cerulean (#118AB2)
  - Alert: Raspberry (#EF476F)
  
- **Typography**:
  - Headings & body: Instrument Sans
  - Accent/tagline: Instrument Serif
  - Prices, codes, numbers: JetBrains Mono
  - Loaded from Google Fonts with preconnect and display=swap
  
- **Design Guidelines**:
  - No single-edge borders
  - No borders at top of page
  - Gradients used sparingly (at most once)
  - Darken Sea Green and Marigold for small text readability

#### 4.1.2 Motion & Animation
**Library**: motion (import from motion/react) + React 19 ViewTransition

**Animations**:
1. **Product Card to Product Page**:
   - Photo morphs using React ViewTransition
   - Same view transition name on both sides
   - React/React DOM 19.3+
   - Don't use React Router's legacy viewTransition prop

2. **Home Grid**:
   - Cards enter with stagger (fade + 8px rise, 30-40ms apart)
   - Layout animations when filters/search/sort change
   - Use AnimatePresence for smooth transitions

3. **Card Hover**:
   - Slight lift with shadow
   - Photo zooms 3%
   - Buttons: small press scale

4. **Add to Cart**:
   - After backend confirms: photo copy flies to cart icon
   - Cart count bumps
   - On error: show error, no flight animation

5. **Battery Bar & Number**:
   - Bar fills from 0 to value when in view
   - Number counts up simultaneously

6. **Cart**:
   - Removed lines collapse smoothly
   - Subtotal/shipping/total count to new values
   - Free shipping bar animates

7. **Order Confirmation**:
   - Order code reveal animation
   - Check mark draws itself

8. **Admin**:
   - Table rows fade in
   - Status pills animate between states
   - Overview numbers count up

9. **Loading States**:
   - Skeleton cards with soft shimmer
   - No spinners
   - Skeletons same size as final content

**Animation Guidelines**:
- Durations: 150-400ms
- Easing: ease-out, springs for layout
- No infinite loops
- Maximum one bounce
- Only transform and opacity (no width/height/top/left for CLS)

**Accessibility**:
- MotionConfig reducedMotion="user" at root
- CSS animations wrapped in prefers-reduced-motion: no-preference
- With reduced motion: cart count bump only, no flight
- Playwright config: reducedMotion: 'reduce'

#### 4.1.3 Responsive Design
- **Desktop-first**: Primary focus on desktop layout
- **Mobile**: Not required per constraints
- **Minimum viewport**: Design for 1280px+ width

#### 4.1.4 Language
- **Interface**: Vietnamese
- **Labels**: Short, plain, no exclamation marks
- **Product content**: Vietnamese (names, descriptions from seed data)
- **Translations for new content**:
  - "Sold out" → "Hết hàng"
  - "Only 2 left" → "Chỉ còn 2 máy"
  - "Add X more for free shipping" → "Mua thêm X ₫ để được miễn phí giao hàng"

### 4.2 SEO Foundations

#### 4.2.1 URL Structure
**Requirements**:
- Readable, stable, lowercase, no diacritics
- Product: `/san-pham/<id>-<slug>` (e.g., `/san-pham/d01-macbook-air-m1`)
- Old/wrong slug redirects to correct one for valid id
- Category: `/danh-muc/<slug>` (laptop, dien-thoai, may-tinh-bang, phu-kien)
- Search/grade/sort: query parameters (?q=, ?grade=, ?sort=)
- Canonical on search/filter views points to base page without parameters

#### 4.2.2 Metadata
**Implementation**: React 19 built-in elements (title, meta, link) in route components
- No react-helmet
- Exactly one of each per page

**Per Page**:
- **Title**: Unique, <60 chars (e.g., "MacBook Air M1, loại A, pin 92% | Take Ownership")
- **Meta Description**: ~150 chars from description, grade, battery, price
- **Canonical**: Link to canonical URL
- **Open Graph**:
  - og:type (product or website)
  - og:title
  - og:description
  - og:image (absolute URL)
  - og:url
  - og:locale (vi_VN)
  - og:site_name
- **Twitter Card**: summary_large_image
- **SITE_URL**: Environment variable, default http://localhost:5173

#### 4.2.3 Structured Data (JSON-LD)
**Implementation**: One module with Vitest tests

**Product Page**:
- Schema: Product
- Fields: name, image (absolute), description, sku (id), category
- Offers: Offer with url, price (number), priceCurrency (VND), availability (InStock/OutOfStock), itemCondition (RefurbishedCondition for A/B/C, DamagedCondition for Parts)
- Seller: Organization (Take Ownership)
- ShippingDetails: Rate for one unit (0 or 30.000 VND) to VN
- AdditionalProperty: Grade and battery (accessories omit battery)

**Breadcrumbs**:
- Schema: BreadcrumbList
- Pages: Product and category pages
- Levels: Trang chủ > Category > Product

**Home Page**:
- Schema: Organization and WebSite

#### 4.2.4 Crawl Control
**Backend Endpoints**:
- `/robots.txt`: Allow /, disallow /admin, /gio-hang, /thanh-toan, /don-hang, /api, plus Sitemap line
- `/sitemap.xml`: Home, 4 category pages, all products with lastmod
- Both served from database (product changes reflect immediately)
- Pytest tests for both endpoints

**Frontend**:
- Vite dev server proxies both to backend
- Noindex on: admin, cart, checkout, confirmation, order lookup, 404

#### 4.2.5 Semantic HTML
- `<html lang="vi">`
- One `<h1>` per page
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`
- Product grid as `<ul>` or `<ol>`
- Breadcrumbs as `<nav aria-label="breadcrumb">`
- Product cards and category filters as real links with href
- Alt text descriptive (e.g., "MacBook Air M1, loại A")
- All buttons properly labelled

#### 4.2.6 Core Web Vitals
**Targets**: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1

**Techniques**:
- Width/height or aspect-ratio on all images
- Product page photo: eager loading, fetchpriority="high"
- Grid images below first row: loading="lazy", decoding="async"
- Skeletons same size as final cards
- Animations only on transform and opacity
- Google Fonts: preconnect, display=swap, only needed weights
- Admin routes code-split
- Lightweight add-to-cart and filter handlers

#### 4.2.7 Pre-rendering Note
- Not implemented now (local only)
- Document in SUBMISSION.md: before deployment, store routes should be prerendered for crawlers and social previews

### 4.3 Performance

#### 4.3.1 Load Time
- Initial page load <3 seconds on modern hardware
- Subsequent navigation <1 second (SPA routing)

#### 4.3.2 Data Fetching
- Use @tanstack/react-query for API calls
- Proper caching strategy
- Loading states for all async operations

#### 4.3.3 Code Splitting
- Admin routes lazy-loaded
- Store bundle kept minimal

### 4.4 Quality & Testing

#### 4.4.1 Test Coverage
- **Backend**: pytest
  - Shipping rules (all scenarios)
  - Stock rules (all scenarios)
  - API endpoints
  - robots.txt and sitemap.xml endpoints
  - Business logic
  
- **Frontend**: Vitest
  - Component unit tests
  - Structured data generation test
  - Utility functions
  
- **E2E**: Playwright
  - Complete order flow test
  - Runs in installed Chrome
  - Starts app itself
  - Uses test database
  - Reduced motion enabled

#### 4.4.2 Code Quality
- No console errors in browser
- No React warnings
- TypeScript strict mode
- Proper error handling

#### 4.4.3 Accessibility
- Lighthouse accessibility score ≥90
- Keyboard navigation functional
- ARIA labels where appropriate
- Semantic HTML

### 4.5 Technical Stack (Fixed)

#### 4.5.1 Frontend
- **Runtime**: Node.js 22.12+
- **Language**: TypeScript
- **Framework**: React 19.3+ (for ViewTransition)
- **Build**: Vite
- **Routing**: react-router (without legacy viewTransition prop)
- **State**: zustand with persist middleware (cart)
- **API**: @tanstack/react-query
- **Forms**: react-hook-form with zod validation
- **Animation**: motion (from motion/react)
- **Testing**: Vitest
- **Location**: `frontend/` directory

#### 4.5.2 Backend
- **Language**: Python 3.12
- **Package Manager**: uv
- **Framework**: FastAPI
- **Database**: SQLite
- **ORM**: SQLAlchemy Core (no raw SQL)
- **Image Serving**: Static files from `seed/images/`
- **Testing**: pytest
- **Location**: `backend/` directory
- **Config**: `pyproject.toml` and `uv.lock` at repo root

#### 4.5.3 Commands (npm scripts at root)
- `npm install`: Install both sides (postinstall runs `uv sync`)
- `npm run dev`: Start backend and frontend together
- `npm run seed`: Reset database to seed data, delete all orders
- `npm test`: Run all tests (Vitest + pytest + Playwright), fail if any fail

#### 4.5.4 Database
- Single SQLite file
- Auto-loads `seed/seed-products.json` on first run
- Test database separate from dev database

### 4.6 Development Constraints

#### 4.6.1 Not Required
- User authentication/sign-in
- Online payment processing
- Discount codes/coupons
- Serial number tracking per device
- Image upload functionality
- Email notifications
- Dark mode
- Mobile/tablet responsive layout
- Production deployment

#### 4.6.2 Development Environment
- Runs locally with `npm run dev`
- No internet required (except Google Fonts)
- Data persists across restarts
- Cross-platform (Mac, Linux, Windows)

---

## 5. Sample Data

### 5.1 Initial Products
Load from `seed/seed-products.json`:
- 10 devices across 4 categories
- Keep exact id, name, category, grade, battery, price, stock
- Vietnamese names and descriptions preserved
- Photos in `seed/images/` (credits in `seed/images/CREDITS.md`)
- No orders initially

### 5.2 Categories
From seed data:
- laptop: "Laptop"
- dien-thoai: "Điện thoại"
- may-tinh-bang: "Máy tính bảng"
- phu-kien: "Phụ kiện"

### 5.3 Grades
From seed data:
- A: "Như mới"
- B: "Trầy nhẹ"
- C: "Trầy rõ"
- Parts: "Lấy linh kiện"

---

## 6. Success Criteria

### 6.1 Core Functionality
1. ✓ `npm install` then `npm run dev` starts the app
2. ✓ Home page shows all 10 sample devices with correct photo, price, grade, battery
3. ✓ Search by name works (case-insensitive)
4. ✓ Filter by category works (navigates to category pages)
5. ✓ Filter by grade works (query parameter)
6. ✓ Customer can complete purchase: add to cart → adjust quantity → checkout → confirmation
7. ✓ Stock decreases when order placed
8. ✓ Order appears in admin
9. ✓ Shipping rules followed: free at 500k+, 30k otherwise
10. ✓ Total calculated correctly
11. ✓ Sold-out devices cannot be purchased
12. ✓ Quantities above stock cannot be purchased

### 6.2 Admin Functionality
13. ✓ Owner can add products (all fields including grade and battery)
14. ✓ Owner can edit products
15. ✓ Store shows changes immediately
16. ✓ Owner can view all orders with details

### 6.3 Extra Features
17. ✓ Sort by price and battery works
18. ✓ Cart survives browser refresh
19. ✓ Phone validation: exactly 10 digits starting with 0
20. ✓ Email validation: proper email format
21. ✓ Delete product with confirmation
22. ✓ Change order status
23. ✓ Cancelled orders restock items
24. ✓ Order lookup by phone number
25. ✓ Admin overview: revenue, order count, low stock alerts
26. ✓ Compare feature: up to 3 devices side by side

### 6.4 SEO & Accessibility
27. ✓ Readable URLs with correct structure
28. ✓ Metadata on all pages (title, description, OG, canonical)
29. ✓ Structured data (Product, BreadcrumbList, Organization, WebSite)
30. ✓ robots.txt and sitemap.xml served from backend
31. ✓ Semantic HTML throughout
32. ✓ Lighthouse SEO score ≥95
33. ✓ Lighthouse accessibility score ≥90

### 6.5 Quality & UX
34. ✓ All animations working per specification
35. ✓ Reduced motion respected
36. ✓ Brand guidelines followed exactly
37. ✓ Vietnamese interface throughout
38. ✓ No console errors
39. ✓ No React warnings
40. ✓ Data persists across restarts
41. ✓ `npm run seed` resets to sample data
42. ✓ `npm test` passes all tests
43. ✓ Shipping tests in pytest
44. ✓ Stock tests in pytest
45. ✓ Structured data test in Vitest
46. ✓ Sitemap and robots.txt tests in pytest
47. ✓ E2E test passes (order flow)

---

## 7. Implementation Order

Per user direction, implement in this sequence with clear commit points:

**IMPORTANT**: SEO fundamentals (URL structure, semantic HTML, landmarks, h1, image sizing) are built in from the start (steps 1-3), not retrofitted at the end.

### Step 1: Project Skeleton
- Root package.json with all 4 npm commands working
- Backend structure (FastAPI, SQLAlchemy, database)
- Order code generation (TO-XXXXXX format)
- Frontend structure (React, TypeScript, Vite)
- Seed data loading
- Basic routing with Vietnamese paths
- html lang="vi", semantic landmarks (header, nav, main, footer)
- **Commit point**: "Project skeleton with working commands"

### Step 2: Home Page
- Product grid with semantic list markup
- Real links with href (not click handlers on divs)
- Fixed image sizes (width/height or aspect-ratio)
- One h1 per page
- Search functionality (query parameter)
- Category filter as real links to /danh-muc/<slug> pages
- Grade filter (query parameter)
- Sort functionality (query parameter)
- Basic styling per brand (Instrument Sans, colors, spacing)
- **Commit point**: "Home page with search, filters, sort"

### Step 3: Category Landing Pages & Product Page
**Category Pages** (/danh-muc/laptop, /danh-muc/dien-thoai, etc.):
- Each with unique h1 and filtered products
- Semantic HTML and landmarks

**Product Page** (/san-pham/<id>-<slug>):
- URL routing with slug validation/redirect
- Fixed image size (eager loading, fetchpriority="high")
- One h1 (product name)
- Full grade descriptions and tooltips
- Battery with label (Tốt/Khá/Đã chai)
- Add to cart (backend integration)
- Breadcrumbs as semantic nav with aria-label
- Alt text on images
- **Commit point**: "Category pages and product page"

### Step 4: Cart
- Cart icon in header with count
- Cart page (/gio-hang) with items
- Quantity adjustments
- Remove items (checks for deleted products, notifies user)
- Subtotal/shipping/total
- Free shipping progress bar
- Persistence (zustand with persist middleware)
- **Commit point**: "Shopping cart with persistence"

### Step 5: Checkout & Confirmation
- Checkout form (/thanh-toan) with validation (phone, email)
- Order creation with random code generation (TO-XXXXXX)
- Stock update
- Order status rules module with pytest tests
- Confirmation page (/don-hang/<code>) showing code, items, total only
- **Commit point**: "Checkout and order creation"

### Step 6: Admin Products
- Product table (/admin/san-pham)
- Add product
- Edit product
- Delete product with confirmation
- Handles deletion of products in past orders (snapshot preservation)
- **Commit point**: "Admin product management"

### Step 7: Admin Orders
- Order table (/admin/don-hang, newest first)
- Order details
- Status changes with validation (New→Shipping/Cancelled, etc.)
- Cancelled restock (handles deleted products)
- Final status enforcement (Completed/Cancelled)
- **Commit point**: "Admin order management"

### Step 8: Extras
- Order lookup (/tra-cuu-don-hang) showing code, date, total, status
- Admin overview (/admin) with revenue, order count, low stock list
- **Commit point**: "Order lookup and admin overview"

### Step 9: Motion Polish
- All animations per spec using motion/react
- React 19 ViewTransition for page transitions
- Staggered grid entry, layout animations
- Battery bar fill and count-up
- Cart animations
- Admin animations
- Loading skeletons
- MotionConfig reducedMotion="user"
- Playwright config reducedMotion: 'reduce'
- **Commit point**: "Animation and motion design"

### Step 10: Compare Feature
- Selection UI on product cards
- Comparison tray (slide-up)
- Side-by-side display (up to 3 devices)
- Grade, battery, price, stock comparison
- **Commit point**: "Compare feature"

### Step 11: SEO Metadata & Crawl Control
- React 19 metadata (title, meta, link) per page
- Canonical links
- Open Graph tags (og:*, twitter:card)
- JSON-LD structured data module with Vitest test
- robots.txt endpoint with pytest test
- sitemap.xml endpoint with pytest test
- Vite proxy configuration
- Noindex on appropriate pages
- **Commit point**: "SEO metadata and crawl control"

### Step 12: Final Testing & Polish
- All pytest tests (shipping, stock, order status, sitemap, robots.txt)
- All Vitest tests (structured data, components)
- E2E test (complete order flow)
- Lighthouse audits (SEO 95+, A11y 90+)
- Browser console check (no errors/warnings)
- Verify all 47 success criteria
- **Commit point**: "Final tests and polish"

---

## 8. Research Brief Integration

The following research findings inform the requirements above:

### 8.1 Trust Through Transparency
- Battery always shown as number + bar
- Battery separate from cosmetic grade
- Plain battery labels (Tốt/Khá/Đã chai)
- Accessories show dash for battery
- Grade badges with meanings
- Honest stock display (Hết hàng, Chỉ còn X máy)
- Free shipping progress bar

### 8.2 Modern Motion
- Purposeful animations using motion/react
- React 19 ViewTransition for page transitions
- Staggered grid entry
- Layout animations on filter changes
- Smooth state transitions
- Loading skeletons, not spinners
- Respects prefers-reduced-motion

### 8.3 Clean Visual Design
- Follows docs/BRAND.md precisely
- Light mode only
- No single-edge borders
- Minimal gradient use
- Three font families for hierarchy
- Grade-specific badge colors
- Proper color contrast

### 8.4 Engineering Excellence
- Popular libraries over custom code
- Backend owns business logic
- Frontend never calculates totals
- Shipping and stock rules tested
- No console errors
- SEO foundations built in

---

## 9. Addon Configuration

Per user direction, addons are disabled for this project:

| Addon | Enabled | Reason |
|---|---|---|
| Security Essentials | No | User explicitly disabled |
| Property Testing | No | User explicitly disabled |

---

## 10. Notes

- **Interface Language**: Vietnamese throughout (matching seed data)
- **Stack**: Fixed per docs/TECH_STACK.md, no alternatives
- **Deployment**: Local only, no production deployment
- **SEO**: Foundations built for future deployment
- **Motion**: Modern animations with accessibility considerations
- **Testing**: Comprehensive coverage (unit, integration, E2E)
- **Lighthouse**: Run in Build & Verify phase (SEO 95+, A11y 90+)
- **Commits**: Team handles commits, agent does not commit
- **Detail Level**: Balanced (per user direction)
- **Single Unit**: Entire project built as one unit of work

---

## End of Requirements Document
