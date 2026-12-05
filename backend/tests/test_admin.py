import json
import subprocess

from backend.app.catalog import ROOT


def test_overview_includes_shipping_and_counts_cancelled_orders(client, checkout):
    initial = client.get("/api/admin/overview").json()
    assert initial["revenue"] == initial["order_count"] == 0
    assert initial["low_stock"] == [p for p in client.get("/api/products").json() if p["stock"] <= 3]
    first = client.post("/api/orders", json=checkout).json()
    checkout["lines"] = [{"product_id": "d01", "quantity": 1}]
    second = client.post("/api/orders", json=checkout).json()
    both = client.get("/api/admin/overview").json()
    assert both["revenue"] == 220_000 + 14_900_000
    assert "d01" in [p["id"] for p in both["low_stock"]]
    assert client.patch(f"/api/orders/{second['code']}", json={"status": "Cancelled"}).status_code == 200
    final = client.get("/api/admin/overview").json()
    assert final == {"revenue": first["total"], "order_count": 2, "low_stock": initial["low_stock"]}


def test_snapshot_survives_price_name_change_and_product_deletion(client, checkout):
    checkout["lines"].append({"product_id": "d01", "quantity": 1})
    order = client.post("/api/orders", json=checkout).json()
    product = client.get("/api/products/d09").json()
    product.pop("id")
    product.update(name="Bộ sạc", price=400_000)
    assert client.put("/api/products/d09", json=product).status_code == 200
    assert client.get("/api/orders").json() == [order]
    assert client.delete("/api/products/d09").status_code == 204
    assert client.get("/api/orders").json() == [order]
    cancelled = client.patch(f"/api/orders/{order['code']}", json={"status": "Cancelled"})
    assert cancelled.json() == {**order, "status": "Cancelled"}
    assert client.get("/api/products/d09").status_code == 404
    assert client.get("/api/products/d01").json()["stock"] == 4


def test_seed_cli_resets_persisted_database(client, checkout, tmp_path):
    assert client.post("/api/orders", json=checkout).status_code == 201
    added = client.get("/api/products/d01").json()
    del added["id"]
    assert client.post("/api/products", json=added).status_code == 201
    assert client.delete("/api/products/d07").status_code == 204
    # Simulate a separate invocation from outside the repository against the same SHOP_DB.
    subprocess.run(
        ["uv", "run", "--project", str(ROOT), "python", "-m", "backend.seed"],
        cwd=tmp_path, check=True,
    )
    expected = json.loads((ROOT / "seed/seed-products.json").read_text(encoding="utf-8"))["products"]
    assert client.get("/api/products").json() == expected
    assert client.get("/api/orders").json() == []
