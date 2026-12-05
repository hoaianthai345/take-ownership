"""
Database table definitions using SQLAlchemy Core.
"""

from sqlalchemy import (
    MetaData,
    Table,
    Column,
    String,
    Integer,
    Text,
    Float,
    DateTime,
    ForeignKey,
    CheckConstraint,
    Index,
    func,
)

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String(10), primary_key=True),
    Column("name", String(255), nullable=False),
    Column("category", String(50), nullable=False),  # Laptop, Phone, Tablet, Accessory
    Column("grade", String(10), nullable=False),  # A, B, C, Parts
    Column("battery", Integer, nullable=True),  # 0-100 for devices, NULL for accessories
    Column("price", Integer, nullable=False),  # VND as integer
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False),
    Column("image", String(255), nullable=True),  # Relative path from seed/images/
    CheckConstraint("stock >= 0", name="check_stock_non_negative"),
    CheckConstraint("battery IS NULL OR (battery >= 0 AND battery <= 100)", name="check_battery_range"),
    Index("idx_products_category", "category"),
    Index("idx_products_grade", "grade"),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String(12), unique=True, nullable=False, index=True),  # TO-XXXXXX
    Column("customer_name", String(255), nullable=False),
    Column("customer_phone", String(15), nullable=False),
    Column("customer_email", String(255), nullable=False),
    Column("delivery_address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String(20), nullable=False, index=True),  # New, Shipping, Completed, Cancelled
    Column("created_at", DateTime, nullable=False, server_default=func.now()),
    Index("idx_orders_customer_phone", "customer_phone"),
    Index("idx_orders_created_at", "created_at"),
)

order_items = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False),
    # Non-cascading FK: orders retain snapshots even if product deleted
    Column("product_id", String(10), ForeignKey("products.id", ondelete="SET NULL"), nullable=True),
    Column("product_name", String(255), nullable=False),  # Snapshot
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),  # Snapshot
    CheckConstraint("quantity > 0", name="check_quantity_positive"),
    Index("idx_order_items_order", "order_id"),
    Index("idx_order_items_product", "product_id"),
)
