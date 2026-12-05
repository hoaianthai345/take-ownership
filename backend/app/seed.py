"""
Database seeding script.
Run with: uv run python -m backend.app.seed
"""

import json
from pathlib import Path
from sqlalchemy import delete

from .db import engine, get_connection
from .models import metadata, products, orders, order_items


def seed_database():
    """
    Reset database to seed state:
    - Drop and recreate all tables
    - Load seed products from seed/seed-products.json
    - Delete all orders
    """
    print("Seeding database...")
    
    # Drop all tables and recreate
    metadata.drop_all(engine)
    metadata.create_all(engine)
    print("Tables recreated")
    
    # Load seed products
    seed_path = Path("seed/seed-products.json")
    if not seed_path.exists():
        print(f"Error: {seed_path} not found")
        return
    
    with open(seed_path, "r", encoding="utf-8") as f:
        seed_products = json.load(f)
    
    with get_connection() as conn:
        # Insert all products
        for product in seed_products:
            conn.execute(products.insert().values(**product))
        conn.commit()
        print(f"Loaded {len(seed_products)} products")
    
    print("Database seeded successfully!")


if __name__ == "__main__":
    seed_database()
