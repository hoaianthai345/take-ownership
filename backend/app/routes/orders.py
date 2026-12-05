import re
from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..db import Database, order_lines, orders
from ..order_store import read_orders
from ..rules import price_cart, restore_stock
from ..schemas import Cart, Checkout, Order, Quote, StatusChange

router = APIRouter(prefix="/api")


@router.post("/quote", response_model=Quote)
def quote(body: Cart, db: Database):
    with db.connect() as conn:
        return price_cart(conn, body.lines)


@router.post("/orders", response_model=Order, status_code=201)
def place_order(body: Checkout, db: Database):
    with db.begin() as conn:
        cart = price_cart(conn, body.lines, reserve=True)
        customer = body.customer
        order_id = conn.execute(
            orders.insert().values(
                customer_name=customer.name, phone=customer.phone, email=customer.email,
                address=customer.address, status="New", created_at=datetime.now(UTC).isoformat(),
                subtotal=cart.subtotal, shipping=cart.shipping, total=cart.total,
            )
        ).inserted_primary_key[0]
        if order_id > 999_999:
            raise HTTPException(503, "Đã hết mã đơn hàng")
        conn.execute(order_lines.insert(), [
            {"order_id": order_id, **line.model_dump(exclude={"stock", "line_total"})}
            for line in cart.lines
        ])
        return read_orders(conn, orders.c.id == order_id)[0]


@router.get("/orders", response_model=list[Order])
def list_orders(db: Database, phone: str | None = None):
    with db.connect() as conn:
        if phone is not None:
            return read_orders(conn, orders.c.phone == phone)
        return read_orders(conn)


@router.patch("/orders/{code}", response_model=Order)
def change_status(code: str, body: StatusChange, db: Database):
    if not re.fullmatch(r"TO-[0-9]{6}", code):
        raise HTTPException(404, "Không tìm thấy đơn hàng")
    order_id = int(code[3:])
    with db.begin() as conn:
        # Claim the transition before restocking, including across simultaneous cancellations.
        changed = conn.execute(
            orders.update().where(orders.c.id == order_id, orders.c.status != "Cancelled")
            .values(status=body.status).returning(orders.c.id)
        ).scalar_one_or_none()
        if changed is None:
            if conn.scalar(select(orders.c.id).where(orders.c.id == order_id)) is None:
                raise HTTPException(404, "Không tìm thấy đơn hàng")
            raise HTTPException(409, "Đơn đã hủy không thể đổi trạng thái")
        if body.status == "Cancelled":
            restore_stock(conn, order_id)
        return read_orders(conn, orders.c.id == order_id)[0]
