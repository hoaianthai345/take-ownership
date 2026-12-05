from sqlalchemy import select
from sqlalchemy.engine import Connection
from sqlalchemy.sql.elements import ColumnElement

from .db import order_lines, orders


def read_orders(conn: Connection, *filters: ColumnElement[bool]) -> list[dict]:
    query = (
        select(orders, order_lines.c.product_id, order_lines.c.name,
               order_lines.c.quantity, order_lines.c.unit_price)
        .select_from(orders.join(order_lines))
        .where(*filters)
        .order_by(orders.c.id.desc(), order_lines.c.id)
    )
    result = {}
    for row in conn.execute(query).mappings():
        order_id = row["id"]
        if order_id not in result:
            result[order_id] = {
                "code": f"TO-{order_id:06d}",
                "customer": {
                    "name": row["customer_name"], "phone": row["phone"],
                    "email": row["email"], "address": row["address"],
                },
                "status": row["status"],
                "created_at": row["created_at"],
                "subtotal": row["subtotal"],
                "shipping": row["shipping"],
                "total": row["total"],
                "lines": [],
            }
        result[order_id]["lines"].append({
            key: row[key] for key in ("product_id", "name", "quantity", "unit_price")
        })
    return list(result.values())
