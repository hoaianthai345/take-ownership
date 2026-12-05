from .app.catalog import seed_data
from .app.db import get_engine, order_lines, orders, products


def reset() -> int:
    devices = seed_data()["products"]
    with get_engine().begin() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        conn.execute(products.insert(), devices)
    return len(devices)


if __name__ == "__main__":
    print(f"Đã khôi phục {reset()} sản phẩm mẫu và xóa tất cả đơn hàng.")
