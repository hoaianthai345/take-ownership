# Business Rules: Take Ownership Web Shop

## Overview
This document defines all business rules for the Take Ownership web shop. All rules are implemented in the backend and thoroughly tested with pytest.

---

## 1. Shipping Rules Module

### Module Location
`backend/app/rules/shipping.py`

### Rule: Free Shipping Threshold

**Business Rule**: Shipping is free when subtotal reaches 500.000 ₫, otherwise 30.000 ₫.

**Formula**:
```python
def calculate_shipping(subtotal: int) -> int:
    """
    Calculate shipping fee based on subtotal.
    
    Args:
        subtotal: Order subtotal in VND (integer)
    
    Returns:
        Shipping fee in VND: 0 if subtotal >= 500000, otherwise 30000
    """
    FREE_SHIPPING_THRESHOLD = 500_000
    STANDARD_SHIPPING_FEE = 30_000
    
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    else:
        return STANDARD_SHIPPING_FEE
```

**Test Scenarios** (pytest in `backend/tests/test_shipping.py`):
1. Subtotal 0 ₫ → Shipping 30.000 ₫
2. Subtotal 190.000 ₫ → Shipping 30.000 ₫
3. Subtotal 499.999 ₫ → Shipping 30.000 ₫
4. Subtotal 500.000 ₫ → Shipping 0 ₫
5. Subtotal 500.001 ₫ → Shipping 0 ₫
6. Subtotal 15.000.000 ₫ → Shipping 0 ₫

**Edge Cases**:
- Subtotal exactly at threshold (500.000 ₫) → Free shipping
- Negative subtotal → Should not occur (order validation prevents)
- Zero subtotal → Standard shipping (30.000 ₫)

### Free Shipping Progress Indicator

**Purpose**: Show customers how much more they need to reach free shipping.

**Formula**:
```python
def get_free_shipping_progress(subtotal: int) -> dict:
    """
    Calculate progress toward free shipping.
    
    Args:
        subtotal: Current cart subtotal in VND
    
    Returns:
        dict with:
        - has_free_shipping: bool
        - amount_remaining: int (0 if already free)
        - progress_percentage: float (0-100)
    """
    FREE_SHIPPING_THRESHOLD = 500_000
    
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return {
            "has_free_shipping": True,
            "amount_remaining": 0,
            "progress_percentage": 100.0
        }
    else:
        amount_remaining = FREE_SHIPPING_THRESHOLD - subtotal
        progress_percentage = (subtotal / FREE_SHIPPING_THRESHOLD) * 100
        return {
            "has_free_shipping": False,
            "amount_remaining": amount_remaining,
            "progress_percentage": progress_percentage
        }
```

**UI Display** (Vietnamese):
- `has_free_shipping = True`: "Miễn phí giao hàng"
- `has_free_shipping = False`: "Mua thêm {amount_remaining} ₫ để được miễn phí giao hàng"

---

## 2. Stock Rules Module

### Module Location
`backend/app/rules/stock.py`

### Rule: Stock Availability Validation

**Business Rule**: Customers cannot add more items to cart than available stock. Sold-out items (stock = 0) cannot be added.

**Validation Function**:
```python
def validate_stock_availability(product_id: str, requested_quantity: int) -> dict:
    """
    Validate if requested quantity is available in stock.
    
    Args:
        product_id: Product identifier
        requested_quantity: Quantity customer wants to add/purchase
    
    Returns:
        dict with:
        - is_available: bool
        - available_stock: int
        - error_message: str (Vietnamese, if not available)
    """
    product = get_product_by_id(product_id)
    
    if product is None:
        return {
            "is_available": False,
            "available_stock": 0,
            "error_message": "Sản phẩm không tồn tại"
        }
    
    if product.stock == 0:
        return {
            "is_available": False,
            "available_stock": 0,
            "error_message": "Sản phẩm đã hết hàng"
        }
    
    if requested_quantity > product.stock:
        return {
            "is_available": False,
            "available_stock": product.stock,
            "error_message": f"Chỉ còn {product.stock} sản phẩm trong kho"
        }
    
    return {
        "is_available": True,
        "available_stock": product.stock,
        "error_message": None
    }
```

**Test Scenarios** (pytest in `backend/tests/test_stock.py`):
1. Product with stock 5, request 3 → Available
2. Product with stock 5, request 5 → Available (exactly at stock)
3. Product with stock 5, request 6 → Not available (over stock)
4. Product with stock 0, request 1 → Not available (sold out)
5. Product doesn't exist, request 1 → Not available (product not found)
6. Product with stock 3, request 0 → API rejects with 422 (Pydantic validation, quantity must be >= 1)
7. Product with stock 3, request 1.5 → API rejects with 422 (Pydantic validation, quantity must be integer)

**Pydantic Validation** (backend API):
- `quantity` field: `int = Field(ge=1)` (must be integer >= 1)
- Applies to: POST /api/cart/add, POST /api/cart/quote, POST /api/orders

### Rule: Stock Decrease on Order

**Business Rule**: When an order is placed with status "New", decrease stock for all order items atomically using conditional updates.

**Update Function** (SQLAlchemy Core):
```python
from sqlalchemy import update

def decrease_stock_for_order(conn, order_items: list[dict]) -> dict:
    """
    Atomically decrease stock for all items in an order.
    Must be called in a database transaction with order creation.
    Uses conditional UPDATE to prevent race conditions.
    
    Args:
        conn: Database connection (transaction)
        order_items: List of dicts with product_id and quantity
    
    Returns:
        dict with:
        - success: bool
        - updated_products: list of product_ids
        - errors: list of error messages
    
    Raises:
        InsufficientStockError: If any item has insufficient stock
    """
    updated_products = []
    errors = []
    
    for item in order_items:
        product_id = item["product_id"]
        quantity = item["quantity"]
        
        # Atomic conditional update: only decrease if stock >= quantity
        result = conn.execute(
            update(products)
            .where(products.c.id == product_id)
            .where(products.c.stock >= quantity)
            .values(stock=products.c.stock - quantity)
        )
        
        # rowcount 0 means insufficient stock or product doesn't exist
        if result.rowcount == 0:
            # Check if product exists
            product = conn.execute(
                select(products).where(products.c.id == product_id)
            ).fetchone()
            
            if product is None:
                errors.append({
                    "product_id": product_id,
                    "message": "Sản phẩm không tồn tại"
                })
            else:
                errors.append({
                    "product_id": product_id,
                    "message": f"Chỉ còn {product.stock} sản phẩm trong kho"
                })
            continue
        
        updated_products.append(product_id)
    
    if errors:
        # Rollback transaction
        raise InsufficientStockError(errors)
    
    return {
        "success": True,
        "updated_products": updated_products,
        "errors": []
    }
```

**Test Scenarios**:
1. Order with 2 items, sufficient stock → Stock decreased for both
2. Order with 2 items, insufficient stock for one → Transaction rolled back, no stock change
3. Order with item at exact stock → Stock becomes 0
4. **Race condition test**: Two orders racing for last unit → Exactly one succeeds, stock ends at 0
5. Product deleted during order → Error, transaction rolled back

### Rule: Stock Display

**Business Rule**: Display stock status honestly to customers.

**Display Logic**:
```python
def get_stock_display(stock: int) -> str:
    """
    Get Vietnamese stock display text.
    
    Args:
        stock: Current stock quantity
    
    Returns:
        str: Vietnamese stock status message
    """
    if stock == 0:
        return "Hết hàng"
    elif stock <= 3:
        return f"Chỉ còn {stock} máy"
    else:
        return f"{stock} sản phẩm có sẵn"
```

**UI Display Rules**:
- Stock = 0: "Hết hàng" (red text, add to cart disabled)
- Stock 1-3: "Chỉ còn X máy" (orange/warning text)
- Stock > 3: Normal display

**Test Scenarios**:
1. Stock 0 → "Hết hàng"
2. Stock 1 → "Chỉ còn 1 máy"
3. Stock 2 → "Chỉ còn 2 máy"
4. Stock 3 → "Chỉ còn 3 máy"
5. Stock 4 → "4 sản phẩm có sẵn"
6. Stock 30 → "30 sản phẩm có sẵn"

---

## 3. Order Status Transition Rules Module

### Module Location
`backend/app/rules/order_status.py`

### Rule: Valid Status Transitions

**Business Rule**: Orders follow a strict status workflow. Completed and Cancelled are final states.

**Transition Matrix**:
```
Current Status  → Allowed Next States
--------------------------------
New            → Shipping, Cancelled
Shipping       → Completed, Cancelled
Completed      → (none - final state)
Cancelled      → (none - final state)
```

**Atomic Status Update Function** (SQLAlchemy Core):
```python
from sqlalchemy import update

def update_order_status(conn, order_code: str, new_status: str) -> dict:
    """
    Atomically update order status with transition validation.
    Uses conditional UPDATE to enforce valid transitions and prevent races.
    
    Args:
        conn: Database connection (transaction)
        order_code: Order code
        new_status: Requested new status
    
    Returns:
        dict with:
        - success: bool
        - old_status: str (if successful)
        - error_message: str (Vietnamese, if invalid)
    """
    # Define allowed transitions
    ALLOWED_TRANSITIONS = {
        "New": ["Shipping", "Cancelled"],
        "Shipping": ["Completed", "Cancelled"],
        "Completed": [],
        "Cancelled": []
    }
    
    # Determine which statuses can transition to new_status
    allowed_from = [
        status for status, allowed in ALLOWED_TRANSITIONS.items()
        if new_status in allowed
    ]
    
    if not allowed_from:
        return {
            "success": False,
            "error_message": f"Trạng thái {new_status} không hợp lệ"
        }
    
    # Atomic conditional update: only update if current status allows transition
    result = conn.execute(
        update(orders)
        .where(orders.c.order_code == order_code)
        .where(orders.c.status.in_(allowed_from))
        .values(status=new_status, updated_at=func.now())
        .returning(orders.c.status)  # Return old status
    )
    
    row = result.fetchone()
    
    if row is None:
        # Either order doesn't exist or transition not allowed
        order = conn.execute(
            select(orders).where(orders.c.order_code == order_code)
        ).fetchone()
        
        if order is None:
            return {
                "success": False,
                "error_message": "Đơn hàng không tồn tại"
            }
        
        # Order exists but transition not allowed
        if not ALLOWED_TRANSITIONS[order.status]:
            return {
                "success": False,
                "error_message": f"Không thể thay đổi đơn hàng ở trạng thái {order.status}"
            }
        else:
            return {
                "success": False,
                "error_message": f"Không thể chuyển từ {order.status} sang {new_status}"
            }
    
    return {
        "success": True,
        "old_status": row.status,
        "error_message": None
    }
```

**Validation Function** (kept for reference):
```python
def validate_status_transition(current_status: str, new_status: str) -> dict:
    """
    Validate if status transition is allowed.
    
    Args:
        current_status: Current order status
        new_status: Requested new status
    
    Returns:
        dict with:
        - is_valid: bool
        - error_message: str (Vietnamese, if invalid)
    """
    ALLOWED_TRANSITIONS = {
        "New": ["Shipping", "Cancelled"],
        "Shipping": ["Completed", "Cancelled"],
        "Completed": [],
        "Cancelled": []
    }
    
    if current_status not in ALLOWED_TRANSITIONS:
        return {
            "is_valid": False,
            "error_message": f"Trạng thái không hợp lệ: {current_status}"
        }
    
    allowed_next = ALLOWED_TRANSITIONS[current_status]
    
    if new_status not in allowed_next:
        if not allowed_next:
            return {
                "is_valid": False,
                "error_message": f"Không thể thay đổi đơn hàng ở trạng thái {current_status}"
            }
        else:
            return {
                "is_valid": False,
                "error_message": f"Không thể chuyển từ {current_status} sang {new_status}"
            }
    
    return {
        "is_valid": True,
        "error_message": None
    }
```

**Test Scenarios** (pytest in `backend/tests/test_order_status.py`):

**Valid Transitions**:
1. New → Shipping: Valid
2. New → Cancelled: Valid
3. Shipping → Completed: Valid
4. Shipping → Cancelled: Valid

**Invalid Transitions**:
5. New → Completed: Invalid
6. Completed → Shipping: Invalid (final state)
7. Completed → Cancelled: Invalid (final state)
8. Cancelled → Shipping: Invalid (final state)
9. Cancelled → New: Invalid (final state)
10. Shipping → New: Invalid (can't go backward)

### Rule: Restock on Cancellation

**Business Rule**: When an order is moved to "Cancelled", restore stock for all order items exactly once, in the same transaction. Skip restocking for deleted products. Uses atomic conditional status update to prevent duplicate restock.

**Restock Function** (SQLAlchemy Core):
```python
from sqlalchemy import update

def restock_cancelled_order(conn, order_id: int) -> dict:
    """
    Atomically restore stock for cancelled order items.
    Must be called in same transaction as status change.
    Uses conditional UPDATE to skip deleted products.
    
    Args:
        conn: Database connection (transaction)
        order_id: Order identifier
    
    Returns:
        dict with:
        - success: bool
        - restocked_items: list of product_ids restocked
        - skipped_items: list of product_ids skipped (deleted products)
    """
    order_items = conn.execute(
        select(order_items_table).where(order_items_table.c.order_id == order_id)
    ).fetchall()
    
    restocked_items = []
    skipped_items = []
    
    for item in order_items:
        product_id = item.product_id
        quantity = item.quantity
        
        # Atomic conditional update: only increase if product exists
        # This skips deleted products automatically (rowcount will be 0)
        result = conn.execute(
            update(products)
            .where(products.c.id == product_id)
            .values(stock=products.c.stock + quantity)
        )
        
        if result.rowcount == 0:
            # Product was deleted, skip restocking
            skipped_items.append(product_id)
        else:
            restocked_items.append(product_id)
    
    return {
        "success": True,
        "restocked_items": restocked_items,
        "skipped_items": skipped_items
    }
```

**Test Scenarios**:
1. Cancel order with 2 items, both products exist → Both restocked
2. Cancel order with 2 items, one product deleted → One restocked, one skipped
3. Cancel order with all deleted products → All skipped, no errors
4. **Idempotency test**: Cancel order twice (two simultaneous clicks) → Restock happens exactly once
5. Order with item quantity 3, product stock 5 → After cancel, stock is 8

**Transaction Requirements**:
- Status change and restock must be in same transaction
- If restock fails, status change rolls back
- Exactly-once guarantee (idempotent if status check prevents duplicate)

---

## 4. Product Deletion Rules

### Module Location
`backend/app/rules/product_deletion.py`

### Rule: Product Deletion with Snapshot Preservation

**Business Rule**: Products can be deleted even if they appear in past orders. Order history and totals never change because order_items captures snapshots.

**Deletion Function**:
```python
def delete_product(product_id: str) -> dict:
    """
    Delete a product from the products table.
    Order history preserved via snapshots in order_items.
    
    Args:
        product_id: Product identifier to delete
    
    Returns:
        dict with:
        - success: bool
        - affected_orders: int (count of orders with this product)
        - message: str
    """
    # Check if product exists
    product = get_product_by_id(product_id)
    if product is None:
        return {
            "success": False,
            "affected_orders": 0,
            "message": "Sản phẩm không tồn tại"
        }
    
    # Count orders containing this product
    affected_orders = count_orders_with_product(product_id)
    
    # Delete product (order_items.product_id becomes invalid but row persists)
    delete_product_from_db(product_id)
    
    return {
        "success": True,
        "affected_orders": affected_orders,
        "message": f"Đã xóa sản phẩm. {affected_orders} đơn hàng vẫn giữ thông tin sản phẩm này."
    }
```

**Test Scenarios**:
1. Delete product with no orders → Success, 0 affected orders
2. Delete product with 3 past orders → Success, 3 affected orders, order totals unchanged
3. Delete product then view order → Order shows product_name snapshot, not error
4. Delete product then cancel order containing it → Restock skipped for that item
5. Cart contains deleted product → Next sync removes it and notifies user

### Rule: Cart Sync with Deleted Products

**Business Rule**: When cart syncs with backend, remove deleted products and notify user.

**Cart Sync Function**:
```python
def sync_cart_with_backend(cart_items: list[dict]) -> dict:
    """
    Validate cart items against current products.
    Remove deleted products, validate stock.
    
    Args:
        cart_items: List of cart items with product_id and quantity
    
    Returns:
        dict with:
        - valid_items: list of items still valid
        - removed_items: list of removed item details
        - stock_issues: list of items with insufficient stock
    """
    valid_items = []
    removed_items = []
    stock_issues = []
    
    for item in cart_items:
        product_id = item["product_id"]
        quantity = item["quantity"]
        
        # Check if product exists
        product = get_product_by_id(product_id)
        if product is None:
            removed_items.append({
                "product_id": product_id,
                "reason": "Sản phẩm đã bị xóa khỏi cửa hàng"
            })
            continue
        
        # Validate stock
        validation = validate_stock_availability(product_id, quantity)
        if not validation["is_available"]:
            stock_issues.append({
                "product_id": product_id,
                "product_name": product.name,
                "requested": quantity,
                "available": validation["available_stock"],
                "message": validation["error_message"]
            })
            # Adjust quantity to available stock
            item["quantity"] = validation["available_stock"]
        
        valid_items.append(item)
    
    return {
        "valid_items": valid_items,
        "removed_items": removed_items,
        "stock_issues": stock_issues
    }
```

**UI Notification** (Vietnamese):
- Removed items: "Sản phẩm {name} đã bị xóa và đã được loại khỏi giỏ hàng"
- Stock issues: "{name}: Chỉ còn {available} sản phẩm, số lượng đã được điều chỉnh"

---

## 5. Order Code Generation Rules

### Module Location
`backend/app/rules/order_code.py`

### Rule: Non-Guessable Order Code

**Business Rule**: Generate short, non-guessable order codes in format TO-XXXXXX (6 random characters).

**Character Set**:
- Uppercase letters: A-Z excluding O (looks like 0) and I (looks like 1)
- Digits: 2-9 excluding 0 and 1
- Total: 24 letters + 8 digits = 32 possible characters
- Combinations: 32^6 = 1,073,741,824 (over 1 billion unique codes)

**Generation Function**:
```python
import secrets
import string

def generate_order_code(max_retries: int = 10) -> str:
    """
    Generate unique order code in TO-XXXXXX format.
    
    Args:
        max_retries: Maximum attempts if collision occurs
    
    Returns:
        str: Unique order code (e.g., TO-7K3M9Q)
    
    Raises:
        OrderCodeGenerationError: If unable to generate unique code
    """
    # Character set: A-Z except O, I; 2-9 except 0, 1
    letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"  # 24 letters
    digits = "23456789"  # 8 digits
    char_set = letters + digits  # 32 chars total
    
    for attempt in range(max_retries):
        # Generate 6 random characters
        code_suffix = ''.join(secrets.choice(char_set) for _ in range(6))
        order_code = f"TO-{code_suffix}"
        
        # Check uniqueness in database
        if not order_code_exists(order_code):
            return order_code
    
    # If all retries fail, raise error
    raise OrderCodeGenerationError(
        f"Không thể tạo mã đơn hàng duy nhất sau {max_retries} lần thử"
    )

def order_code_exists(order_code: str) -> bool:
    """
    Check if order code already exists in database.
    
    Args:
        order_code: Order code to check
    
    Returns:
        bool: True if exists, False otherwise
    """
    return db.query(Order).filter(Order.order_code == order_code).first() is not None
```

**Test Scenarios**:
1. Generate code → Format is TO-XXXXXX
2. Generate code → Length is exactly 9 characters
3. Generate code → Contains only allowed characters
4. Generate code → Does not contain O, I, 0, or 1
5. Generate 1000 codes → All unique
6. Code exists in DB → Retry generates different code
7. Max retries exceeded → Raises OrderCodeGenerationError

**Security Properties**:
- Cryptographically secure randomness (secrets module, not random)
- Non-sequential (cannot guess next code)
- No timestamp encoding (no information leakage)
- Uniform distribution across character set

---

## 6. Validation Rules

### Phone Number Validation

**Business Rule**: Vietnamese phone numbers are exactly 10 digits starting with 0.

**Validation Function**:
```python
import re

def validate_phone_number(phone: str) -> dict:
    """
    Validate Vietnamese phone number format.
    
    Args:
        phone: Phone number string
    
    Returns:
        dict with:
        - is_valid: bool
        - error_message: str (Vietnamese, if invalid)
    """
    if not phone:
        return {
            "is_valid": False,
            "error_message": "Số điện thoại không được để trống"
        }
    
    if not re.match(r'^0\d{9}$', phone):
        return {
            "is_valid": False,
            "error_message": "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0"
        }
    
    return {
        "is_valid": True,
        "error_message": None
    }
```

**Test Scenarios**:
1. "0901234567" → Valid
2. "0987654321" → Valid
3. "1234567890" → Invalid (doesn't start with 0)
4. "090123456" → Invalid (only 9 digits)
5. "09012345678" → Invalid (11 digits)
6. "090-123-4567" → Invalid (contains dashes)
7. "" → Invalid (empty)

### Email Validation

**Business Rule**: Email must have valid format (name@domain.com).

**Validation Function**:
```python
import re

def validate_email(email: str) -> dict:
    """
    Validate email address format.
    
    Args:
        email: Email address string
    
    Returns:
        dict with:
        - is_valid: bool
        - error_message: str (Vietnamese, if invalid)
    """
    if not email:
        return {
            "is_valid": False,
            "error_message": "Email không được để trống"
        }
    
    # Basic email pattern
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    
    if not re.match(email_pattern, email):
        return {
            "is_valid": False,
            "error_message": "Email không đúng định dạng"
        }
    
    return {
        "is_valid": True,
        "error_message": None
    }
```

**Test Scenarios**:
1. "user@example.com" → Valid
2. "test.user@domain.co.vn" → Valid
3. "user+tag@example.com" → Valid
4. "@example.com" → Invalid (no local part)
5. "user@" → Invalid (no domain)
6. "user" → Invalid (no @)
7. "user@domain" → Invalid (no TLD)
8. "" → Invalid (empty)

---

## 7. Business Rule Testing Strategy

### Test Organization
```
backend/tests/
├── test_shipping.py          # Shipping calculation tests
├── test_stock.py             # Stock validation and updates
├── test_order_status.py      # Status transitions and restock
├── test_product_deletion.py  # Deletion with snapshot preservation
├── test_order_code.py        # Code generation and uniqueness
└── test_validation.py        # Phone and email validation
```

### Test Coverage Requirements
- **100% coverage** of all business rule functions
- **All branches** tested (if/else, edge cases)
- **Error cases** tested (invalid inputs, database errors)
- **Race conditions** tested (concurrent operations)
- **Transaction rollbacks** tested (failure scenarios)

### Test Data
- Use pytest fixtures for test database setup
- Each test gets fresh database
- Test data mirrors seed data structure
- Mock external dependencies (if any)

---

## End of Business Rules Document
