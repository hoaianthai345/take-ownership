from fastapi import APIRouter
from sqlalchemy import case, func, select

from ..db import Database, orders, products
from ..schemas import Overview

router = APIRouter(prefix="/api/admin")


@router.get("/overview", response_model=Overview)
def overview(db: Database):
    with db.connect() as conn:
        revenue, count = conn.execute(select(
            func.coalesce(func.sum(case((orders.c.status != "Cancelled", orders.c.total), else_=0)), 0),
            func.count(orders.c.id),
        )).one()
        low_stock = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.id)
        ).mappings().all()
        return {"revenue": revenue, "order_count": count, "low_stock": low_stock}
