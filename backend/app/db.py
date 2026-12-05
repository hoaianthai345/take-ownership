import os
from functools import lru_cache
from pathlib import Path
from typing import Annotated

from fastapi import Depends
from sqlalchemy import (
    Column, ForeignKey, Integer, MetaData, String, Table, URL, create_engine, event, inspect,
)
from sqlalchemy.engine import Engine
from sqlalchemy.schema import CreateTable

from .catalog import ROOT, seed_data

metadata = MetaData()
products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", String, nullable=False),
    Column("image", String),
)
orders = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("status", String, nullable=False),
    Column("created_at", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
)
order_lines = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True),
    Column("order_id", ForeignKey("orders.id"), nullable=False, index=True),
    # The product can be deleted. The order owns the identifier, name and price it sold.
    Column("product_id", String, nullable=False),
    Column("name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def database_path() -> Path:
    if path := os.getenv("SHOP_DB"):
        return ROOT / path
    if "VERCEL" in os.environ:
        return Path("/tmp/shop.db")
    return ROOT / "data" / "shop.db"


@lru_cache(maxsize=1)
def _open_database(path: Path) -> Engine:
    path.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        URL.create("sqlite", database=str(path)),
        connect_args={"autocommit": False, "timeout": 15},
    )

    @event.listens_for(engine, "connect")
    def register_casefold(connection, _record):
        connection.create_function("casefold", 1, str.casefold, deterministic=True)

    with engine.begin() as conn:
        # Start with a write so concurrent first requests serialize schema creation and seeding.
        conn.execute(CreateTable(orders, if_not_exists=True))
        new_catalog = not inspect(conn).has_table(products.name)
        metadata.create_all(conn)
        if new_catalog:
            conn.execute(products.insert(), seed_data()["products"])
    return engine


def get_engine() -> Engine:
    return _open_database(database_path())


Database = Annotated[Engine, Depends(get_engine)]
