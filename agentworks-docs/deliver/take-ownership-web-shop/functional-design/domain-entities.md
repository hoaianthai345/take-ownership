# Domain Entities: Take Ownership Web Shop

## Overview
This document defines the database schema and domain entities for the Take Ownership web shop. The design uses SQLite with SQLAlchemy Core (no raw SQL).

---

## Entity Relationship Diagram

```
Products (1) ----< (N) Order Items (N) >---- (1) Orders
   |                      |
   |                      |
   id (PK)               product_id (non-cascading FK)
                         order_id (FK)
```

**Key Relationships**:
- One Product can appear in many Order Items (1:N)
- One Order contains many Order Items (1:N)
- Order Items.product_id is NOT cascading (snapshot preservation)

---

## 1. Product Entity

### Purpose
Represents refurbished devices and accessories available for purchase.

### Table: `products`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | VARCHAR(10) | PRIMARY KEY | Unique product identifier (e.g., "d01") |
| `name` | VARCHAR(255) | NOT NULL | Product name in Vietnamese |
| `category` | VARCHAR(50) | NOT NULL | Enum: 'laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien' |
| `grade` | VARCHAR(10) | NOT NULL | Enum: 'A', 'B', 'C', 'Parts' |
| `battery` | INTEGER | NULL | Battery health 0-100, NULL for accessories |
| `price` | INTEGER | NOT NULL | Price in VND (smallest denomination) |
| `stock` | INTEGER | NOT NULL, CHECK >= 0 | Available quantity |
| `description` | TEXT | NOT NULL | Product description in Vietnamese |
| `image` | VARCHAR(255) | NULL | Path relative to seed/, e.g., "images/macbook-air-m1.jpg" |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

### Indexes
- PRIMARY KEY on `id`
- INDEX on `category` (for category filtering)
- INDEX on `grade` (for grade filtering)
- INDEX on `updated_at` (for sitemap lastmod)

### Constraints
- `stock` CHECK(stock >= 0) - Backstop only; application uses atomic conditional updates
- `battery` CHECK(battery IS NULL OR (battery >= 0 AND battery <= 100))
- `category` CHECK(category IN ('laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'))
- `grade` CHECK(grade IN ('A', 'B', 'C', 'Parts'))

### Business Rules
- Battery is required for laptops, phones, tablets (enforced in application logic)
- Battery is NULL for accessories
- Stock cannot be negative (CHECK constraint as backstop, atomic updates in application)
- Stock updates use atomic conditional SQL: `UPDATE ... WHERE stock >= quantity`
- Price is always in VND (integer, no decimals)
- Deletion does not cascade to order_items (snapshot preservation)

---

## 2. Order Entity

### Purpose
Represents a customer order with delivery information and status tracking.

### Table: `orders`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Internal order ID |
| `order_code` | VARCHAR(12) | NOT NULL, UNIQUE | Public order code (TO-XXXXXX format) |
| `customer_name` | VARCHAR(255) | NOT NULL | Customer full name |
| `customer_phone` | VARCHAR(10) | NOT NULL | Vietnamese phone (10 digits starting with 0) |
| `customer_email` | VARCHAR(255) | NOT NULL | Customer email address |
| `delivery_address` | TEXT | NOT NULL | Full delivery address |
| `subtotal` | INTEGER | NOT NULL | Sum of line items in VND |
| `shipping_fee` | INTEGER | NOT NULL | Shipping cost in VND (0 or 30000) |
| `total` | INTEGER | NOT NULL | subtotal + shipping_fee |
| `status` | VARCHAR(20) | NOT NULL | Enum: 'New', 'Shipping', 'Completed', 'Cancelled' |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Order placement timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last status change timestamp |

### Indexes
- PRIMARY KEY on `id`
- UNIQUE INDEX on `order_code`
- INDEX on `customer_phone` (for order lookup)
- INDEX on `created_at` (for sorting newest first)
- INDEX on `status` (for filtering by status)

### Constraints
- `order_code` UNIQUE
- `customer_phone` CHECK(LENGTH(customer_phone) = 10 AND customer_phone LIKE '0%')
- `status` CHECK(status IN ('New', 'Shipping', 'Completed', 'Cancelled'))
- `subtotal` CHECK(subtotal >= 0)
- `shipping_fee` CHECK(shipping_fee IN (0, 30000))
- `total` CHECK(total = subtotal + shipping_fee)

### Order Code Format
- **Pattern**: TO-XXXXXX
- **Length**: 9 characters total (TO- + 6 random chars)
- **Character set**: Uppercase A-Z (excluding O, I), digits 2-9 (excluding 0, 1)
- **Example**: TO-7K3M9Q, TO-R5P8N4, TO-4D7M3H
- **Generation**: Backend generates non-guessable code
- **Uniqueness**: Database UNIQUE constraint + retry on collision

### Status Transitions
- **New** → Shipping, Cancelled
- **Shipping** → Completed, Cancelled
- **Completed** → (final state, no transitions)
- **Cancelled** → (final state, no transitions)

**Atomic Status Updates**: Status changes use conditional SQL:
```sql
UPDATE orders 
SET status = :new_status, updated_at = CURRENT_TIMESTAMP
WHERE order_code = :code AND status IN (:allowed_from_statuses)
```
Rowcount 0 means transition not allowed or already occurred (idempotent).

---

## 3. Order Item Entity

### Purpose
Represents individual line items within an order, with product snapshots to preserve order history.

### Table: `order_items`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Internal line item ID |
| `order_id` | INTEGER | NOT NULL, FOREIGN KEY(orders.id) | Reference to parent order |
| `product_id` | VARCHAR(10) | NULL | Reference to product (non-cascading) |
| `product_name` | VARCHAR(255) | NOT NULL | Product name snapshot |
| `quantity` | INTEGER | NOT NULL, CHECK > 0 | Quantity ordered |
| `unit_price` | INTEGER | NOT NULL | Price per unit at order time (VND) |

### Indexes
- PRIMARY KEY on `id`
- INDEX on `order_id` (for fetching order items)
- INDEX on `product_id` (for product deletion checks)

### Constraints
- `order_id` FOREIGN KEY REFERENCES orders(id) ON DELETE CASCADE
- `product_id` **NOT** FOREIGN KEY (non-cascading, allows product deletion)
- `quantity` CHECK(quantity > 0)
- `unit_price` CHECK(unit_price >= 0)

### Business Rules - Snapshot Preservation
- **At order creation**: Capture `product_name` and `unit_price` from product
- **Product deletion**: `product_id` becomes invalid but row persists
- **Order history**: Snapshots ensure order totals never change
- **Restock on cancellation**: Skip restocking for deleted products (product_id doesn't exist)

**Non-Cascading Rationale**: When a product is deleted from the products table:
- Order items retain their data (product_name, unit_price)
- Order history remains intact
- Order totals remain correct
- Cart sync removes deleted products

---

## 4. Seed Data Loading

### Initial State
On first run, database is initialized with:
- 10 products from `seed/seed-products.json`
- Categories: laptop, dien-thoai, may-tinh-bang, phu-kien
- Grades: A, B, C, Parts
- 0 orders initially

### Seed Data Structure
```json
{
  "categories": [
    { "slug": "laptop", "name": "Laptop" },
    { "slug": "dien-thoai", "name": "Điện thoại" },
    { "slug": "may-tinh-bang", "name": "Máy tính bảng" },
    { "slug": "phu-kien", "name": "Phụ kiện" }
  ],
  "grades": [
    { "code": "A", "name": "Như mới" },
    { "code": "B", "name": "Trầy nhẹ" },
    { "code": "C", "name": "Trầy rõ" },
    { "code": "Parts", "name": "Lấy linh kiện" }
  ],
  "products": [...]
}
```

### Seed Command Behavior
`npm run seed` resets database:
1. Drop all tables
2. Recreate schema
3. Load 10 products from seed/seed-products.json
4. Delete all orders
5. Reset auto-increment counters

---

## 5. Database Schema SQL

### SQLite Schema Definition
```sql
-- Products table
CREATE TABLE products (
    id VARCHAR(10) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK(category IN ('laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien')),
    grade VARCHAR(10) NOT NULL CHECK(grade IN ('A', 'B', 'C', 'Parts')),
    battery INTEGER CHECK(battery IS NULL OR (battery >= 0 AND battery <= 100)),
    price INTEGER NOT NULL CHECK(price >= 0),
    stock INTEGER NOT NULL CHECK(stock >= 0),
    description TEXT NOT NULL,
    image VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_grade ON products(grade);
CREATE INDEX idx_products_updated_at ON products(updated_at);

-- Orders table
CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code VARCHAR(12) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(10) NOT NULL CHECK(LENGTH(customer_phone) = 10),
    customer_email VARCHAR(255) NOT NULL,
    delivery_address TEXT NOT NULL,
    subtotal INTEGER NOT NULL CHECK(subtotal >= 0),
    shipping_fee INTEGER NOT NULL CHECK(shipping_fee IN (0, 30000)),
    total INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL CHECK(status IN ('New', 'Shipping', 'Completed', 'Cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_orders_order_code ON orders(order_code);
CREATE INDEX idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_status ON orders(status);

-- Order items table
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id VARCHAR(10),
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
```

---

## 6. Data Validation Rules

### Product Validation
- `id`: Required, 1-10 chars
- `name`: Required, 1-255 chars, Vietnamese
- `category`: Required, one of 4 valid values
- `grade`: Required, one of 4 valid values
- `battery`: 0-100 or NULL (NULL for accessories only)
- `price`: Required, positive integer
- `stock`: Required, non-negative integer
- `description`: Required, Vietnamese text
- `image`: Optional, path relative to seed/

### Order Validation
- `order_code`: Generated by backend, TO-XXXXXX format
- `customer_name`: Required, 1-255 chars
- `customer_phone`: Required, exactly 10 digits starting with 0
- `customer_email`: Required, valid email format
- `delivery_address`: Required, text
- `subtotal`: Required, calculated from order items
- `shipping_fee`: Required, 0 or 30000 (from business rules)
- `total`: Required, subtotal + shipping_fee
- `status`: Required, one of 4 valid values

### Order Item Validation
- `order_id`: Required, must exist in orders table
- `product_id`: Optional (can be NULL if product deleted)
- `product_name`: Required, snapshot from product
- `quantity`: Required, positive integer
- `unit_price`: Required, non-negative integer, snapshot from product

---

## 7. Test Database

### Separate Test Database
- Tests use a separate SQLite database
- Test database path: `test.db` (dev database: `shop.db`)
- Tests never modify dev data
- Each test suite gets fresh database

### Test Data Setup
- Pytest fixtures create test database
- Vitest tests mock API responses
- Playwright E2E test starts with seeded test database
- All tests clean up after themselves

---

## 8. Data Migration Strategy

### No Migrations Required
- Greenfield project, no existing data
- Schema created on first run
- `npm run seed` resets to initial state

### Future Migrations
- If schema changes needed: use Alembic
- Maintain backward compatibility
- Preserve order history snapshots

---

## End of Domain Entities Document
