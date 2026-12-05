"""
Database initialization and connection management.
"""

import os
import json
from pathlib import Path
from contextlib import contextmanager
from sqlalchemy import create_engine, select
from sqlalchemy.pool import StaticPool

from .models import metadata, products

# Database path from environment variable, default to data/shop.db
DB_PATH = os.getenv("TO_DB_PATH", "data/shop.db")

# Ensure data directory exists
db_path = Path(DB_PATH)
db_path.parent.mkdir(parents=True, exist_ok=True)

# Create engine with SQLite
# Use StaticPool for consistency in testing
engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


def init_db():
    """
    Initialize database:
    - Create all tables if they don't exist
    - Load seed data if products table is empty (first run auto-seed)
    """
    # Create all tables
    metadata.create_all(engine)
    
    # Check if products table is empty (first run)
    with get_connection() as conn:
        result = conn.execute(select(products)).first()
        if result is None:
            # Load seed data
            _load_seed_data(conn)
            conn.commit()


def _load_seed_data(conn):
    """Load seed products from seed/seed-products.json"""
    seed_path = Path("seed/seed-products.json")
    if not seed_path.exists():
        print(f"Warning: {seed_path} not found, skipping seed data load")
        return
    
    with open(seed_path, "r", encoding="utf-8") as f:
        seed_products = json.load(f)
    
    # Insert all products
    for product in seed_products:
        conn.execute(products.insert().values(**product))
    
    print(f"Loaded {len(seed_products)} products from seed data")


@contextmanager
def get_connection():
    """
    Context manager for database connections.
    Usage:
        with get_connection() as conn:
            result = conn.execute(...)
            conn.commit()
    """
    conn = engine.connect()
    try:
        yield conn
    finally:
        conn.close()
