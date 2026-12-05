from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.engine import Connection

from .db import order_lines, products
from .schemas import Line, Quote, QuotedLine


def shipping(subtotal: int) -> int:
    return 0 if subtotal == 0 or subtotal >= 500_000 else 30_000


def totals(subtotal: int) -> dict[str, int]:
    fee = shipping(subtotal)
    return {"subtotal": subtotal, "shipping": fee, "total": subtotal + fee}


def _reserve(conn: Connection, line: Line):
    match = products.c.id == line.product_id
    # A quantity larger than SQLite's largest integer exceeds every possible stock.
    if line.quantity <= 2**63 - 1:
        result = conn.execute(
            products.update().where(match, products.c.stock >= line.quantity)
            .values(stock=products.c.stock - line.quantity)
            .returning(products.c.name, products.c.price, products.c.stock)
        ).mappings().one_or_none()
        if result is not None:
            return result
    if conn.scalar(select(products.c.id).where(match)) is not None:
        raise HTTPException(409, {
            "message": "Số lượng trong kho không đủ",
            "product_id": line.product_id,
        })
    return None


def price_cart(conn: Connection, lines: list[Line], *, reserve: bool = False) -> Quote:
    priced = []
    for line in lines:
        if reserve:
            result = _reserve(conn, line)
        else:
            result = conn.execute(
                select(products.c.name, products.c.price, products.c.stock)
                .where(products.c.id == line.product_id)
            ).mappings().one_or_none()
        if result is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        priced.append(QuotedLine(
            product_id=line.product_id, name=result["name"], quantity=line.quantity,
            unit_price=result["price"], line_total=result["price"] * line.quantity,
            stock=result["stock"],
        ))
    return Quote(lines=priced, **totals(sum(line.line_total for line in priced)))


def restore_stock(conn: Connection, order_id: int) -> None:
    lines = conn.execute(
        select(order_lines.c.product_id, order_lines.c.quantity)
        .where(order_lines.c.order_id == order_id)
    )
    for product_id, quantity in lines:
        conn.execute(
            products.update().where(products.c.id == product_id)
            .values(stock=products.c.stock + quantity)
        )
