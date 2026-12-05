import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from threading import Barrier

import pytest


def test_quote_above_stock_uses_catalog_price(client):
    line = {"product_id": "d09", "quantity": 31, "unit_price": 1}
    response = client.post("/api/quote", json={"lines": [line]})
    assert response.status_code == 200
    assert response.json() == {
        "lines": [{
            "product_id": "d09", "name": "Sạc USB-C 20 W", "quantity": 31,
            "unit_price": 190_000, "stock": 30, "line_total": 5_890_000,
        }],
        "subtotal": 5_890_000, "shipping": 0, "total": 5_890_000,
    }
    assert client.get("/api/products/d09").json()["stock"] == 30


def test_order_persists_snapshot_and_decrements_stock(client, checkout):
    checkout["customer"] = {key: f"  {value} " for key, value in checkout["customer"].items()}
    checkout["lines"][0]["quantity"] = 2
    response = client.post("/api/orders", json=checkout)
    assert response.status_code == 201
    order = response.json()
    assert re.fullmatch(r"TO-[0-9]{6}", order["code"])
    assert datetime.fromisoformat(order["created_at"]).utcoffset() == timedelta(0)
    assert order == {
        "code": order["code"], "created_at": order["created_at"], "status": "New",
        "customer": {k: v.strip() for k, v in checkout["customer"].items()},
        "lines": [{"product_id": "d09", "name": "Sạc USB-C 20 W", "quantity": 2, "unit_price": 190_000}],
        "subtotal": 380_000, "shipping": 30_000, "total": 410_000,
    }
    assert client.get("/api/products/d09").json()["stock"] == 28
    assert client.get("/api/orders").json() == [order]


@pytest.mark.parametrize(("product_id", "quantity"), [
    ("d01", 5), ("d03", 1), ("d09", 30), ("d09", 10**20),
])
def test_stock_conflict_rolls_back_every_line(client, checkout, product_id, quantity):
    checkout["lines"].append({"product_id": product_id, "quantity": quantity})
    before = client.get("/api/products").json()
    response = client.post("/api/orders", json=checkout)
    assert response.status_code == 409
    detail = response.json()["detail"]
    assert set(detail) == {"product_id", "message"}
    assert detail["product_id"] == product_id and detail["message"]
    assert client.get("/api/products").json() == before
    assert client.get("/api/orders").json() == []


def test_unknown_line_rolls_back(client, checkout):
    checkout["lines"].append({"product_id": "absent", "quantity": 1})
    assert client.post("/api/quote", json=checkout).status_code == 404
    assert client.post("/api/orders", json=checkout).status_code == 404
    assert client.get("/api/products/d09").json()["stock"] == 30
    assert client.get("/api/orders").json() == []


@pytest.mark.parametrize("field", ["name", "phone", "email", "address"])
@pytest.mark.parametrize("value", [" ", None])
def test_customer_blank_or_missing(client, checkout, field, value):
    if value is None:
        del checkout["customer"][field]
    else:
        checkout["customer"][field] = value
    response = client.post("/api/orders", json=checkout)
    assert response.status_code == 422
    errors = response.json()["detail"]["errors"]
    assert set(errors) == {field} and errors[field]
    assert client.get("/api/orders").json() == []
    assert client.get("/api/products/d09").json()["stock"] == 30


@pytest.mark.parametrize(("field", "value"), [
    ("phone", "1234567890"), ("phone", "090123456"), ("phone", "09012345678"),
    ("email", "a@b"), ("email", "a b@example.test"), ("email", "a@@example.test"),
])
def test_invalid_contact(client, checkout, field, value):
    checkout["customer"][field] = value
    response = client.post("/api/orders", json=checkout)
    assert response.status_code == 422
    assert set(response.json()["detail"]["errors"]) == {field}


@pytest.mark.parametrize(("lines", "field"), [
    ([], "lines"), ([{}], "product_id"),
    ([{"product_id": "d09", "quantity": 0}], "quantity"),
    ([{"product_id": "d09", "quantity": 1.5}], "quantity"),
    ([{"product_id": "d09", "quantity": True}], "quantity"),
])
def test_invalid_lines(client, checkout, lines, field):
    checkout["lines"] = lines
    for path in ("/api/orders", "/api/quote"):
        response = client.post(path, json=checkout)
        assert response.status_code == 422
        assert field in response.json()["detail"]["errors"]


def test_phone_lookup_and_order_sequence(client, checkout):
    first = client.post("/api/orders", json=checkout).json()
    checkout["customer"]["phone"] = "0900000002"
    second = client.post("/api/orders", json=checkout).json()
    assert int(second["code"][3:]) == int(first["code"][3:]) + 1
    assert client.get("/api/orders").json() == [second, first]
    assert client.get("/api/orders", params={"phone": second["customer"]["phone"]}).json() == [second]
    assert client.get("/api/orders", params={"phone": "0900"}).json() == []


def test_cancel_restocks_once_and_blocks_status_changes(client, checkout):
    order = client.post("/api/orders", json=checkout).json()
    path = f"/api/orders/{order['code']}"
    for status in ("Shipping", "Completed", "Cancelled"):
        response = client.patch(path, json={"status": status})
        assert response.status_code == 200
        assert response.json() == {**order, "status": status}
    for status in ("Cancelled", "New", "Shipping", "Completed"):
        assert client.patch(path, json={"status": status}).status_code == 409
    assert client.get("/api/products/d09").json()["stock"] == 30
    assert client.get("/api/orders").json()[0]["status"] == "Cancelled"


def test_missing_order_and_invalid_status(client, checkout):
    order = client.post("/api/orders", json=checkout).json()
    path = f"/api/orders/{order['code']}"
    response = client.patch(path, json={"status": "Returned"})
    assert response.status_code == 422
    assert set(response.json()["detail"]["errors"]) == {"status"}
    assert client.patch("/api/orders/TO-123456", json={"status": "Shipping"}).status_code == 404
    assert client.patch("/api/orders/bad-code", json={"status": "Shipping"}).status_code == 404


def test_competing_buyers_and_cancellations(client, checkout):
    checkout["lines"] = [{"product_id": "d06", "quantity": 2}]
    barrier = Barrier(2)

    def buy():
        barrier.wait(timeout=5)
        return client.post("/api/orders", json=checkout)

    def cancel():
        barrier.wait(timeout=5)
        return client.patch(path, json={"status": "Cancelled"})

    with ThreadPoolExecutor(max_workers=2) as pool:
        buyers = [pool.submit(buy) for _ in range(2)]
        assert sorted(f.result().status_code for f in buyers) == [201, 409]
        orders = client.get("/api/orders").json()
        assert len(orders) == 1
        assert client.get("/api/products/d06").json()["stock"] == 0
        path = f"/api/orders/{orders[0]['code']}"
        cancellations = [pool.submit(cancel) for _ in range(2)]
        assert sorted(f.result().status_code for f in cancellations) == [200, 409]
    assert client.get("/api/products/d06").json()["stock"] == 2
