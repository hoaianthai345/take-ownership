import json
from pathlib import Path

import pytest

SEED_DIR = Path(__file__).resolve().parents[2] / "seed"
SEED = json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))


def product_input(id="d01"):
    return {k: v for k, v in next(p for p in SEED["products"] if p["id"] == id).items() if k != "id"}


def test_first_run_matches_seed_and_images(client):
    assert client.get("/api/products").json() == SEED["products"]
    assert client.get("/api/orders").json() == []
    for product in SEED["products"]:
        image = client.get("/" + product["image"])
        assert image.status_code == 200
        assert image.headers["content-type"] == "image/jpeg"
        assert image.content == (SEED_DIR / product["image"]).read_bytes()


def test_meta(client, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    assert client.get("/api/meta").json() == {
        "categories": SEED["categories"], "grades": SEED["grades"],
        "statuses": ["New", "Shipping", "Completed", "Cancelled"],
        "images": sorted(p.relative_to(SEED_DIR).as_posix() for p in (SEED_DIR / "images").glob("*.jpg")),
        "demo": False,
    }
    monkeypatch.setenv("VERCEL", "1")
    assert client.get("/api/meta").json()["demo"] is True


@pytest.mark.parametrize(("params", "ids"), [
    ({"q": "MACBOOK"}, ["d01"]),
    ({"q": "SẠC"}, ["d09"]),
    ({"q": "%"}, []),
    ({"category": "dien-thoai"}, ["d04", "d05", "d06"]),
    ({"grade": "B"}, ["d02", "d05", "d08", "d10"]),
    ({"grade": "B", "category": "dien-thoai", "q": "PIXEL"}, ["d05"]),
    ({"q": "", "category": "", "grade": "", "sort": ""}, [p["id"] for p in SEED["products"]]),
])
def test_search_and_filter(client, params, ids):
    assert [p["id"] for p in client.get("/api/products", params=params).json()] == ids


@pytest.mark.parametrize("sort", ["price_asc", "price_desc", "battery_asc", "battery_desc"])
def test_sort(client, sort):
    field, direction = sort.split("_")
    devices = client.get("/api/products", params={"sort": sort}).json()
    values = [p[field] for p in SEED["products"] if p[field] is not None]
    expected = sorted(values, reverse=direction == "desc") + [None] * (len(SEED["products"]) - len(values))
    assert [p[field] for p in devices] == expected


@pytest.mark.parametrize(("field", "invalid"), [
    ("name", " "), ("category", "phone"), ("grade", "D"), ("battery", None),
    ("battery", -1), ("battery", 101), ("battery", 42.1), ("battery", False),
    ("price", -1), ("price", 1.5), ("stock", -1), ("stock", "1"), ("image", "images/missing.jpg"),
])
def test_product_field_errors(client, field, invalid):
    body = product_input()
    response = client.put("/api/products/d01", json={**body, field: invalid})
    assert response.status_code == 422
    assert set(response.json()["detail"]["errors"]) == {field}
    assert client.get("/api/products/d01").json() == {"id": "d01", **body}


def test_battery_required_except_accessories(client):
    body = product_input()
    del body["battery"]
    invalid = client.post("/api/products", json=body)
    assert invalid.status_code == 422
    assert "battery" in invalid.json()["detail"]["errors"]
    accessory = {**body, "category": "phu-kien", "battery": 0}
    invalid = client.post("/api/products", json=accessory)
    assert invalid.status_code == 422
    assert "battery" in invalid.json()["detail"]["errors"]
    valid = client.post("/api/products", json={**accessory, "battery": None})
    assert valid.status_code == 201
    assert valid.json()["battery"] is None


def test_create_replace_delete(client):
    body = {**product_input(), "battery": 0, "image": None}
    created = client.post("/api/products", json=body)
    assert created.status_code == 201
    product_id = created.json()["id"]
    assert created.json() == {"id": product_id, **body}
    path = f"/api/products/{product_id}"
    updated = {**body, "battery": 100, "stock": 0, "price": 0}
    assert client.put(path, json=updated).json() == {"id": product_id, **updated}
    assert client.get(path).json() == {"id": product_id, **updated}
    response = client.delete(path)
    assert response.status_code == 204 and response.content == b""
    assert client.get(path).status_code == 404
    assert client.put(path, json=body).status_code == 404
    assert client.delete(path).status_code == 404


@pytest.mark.parametrize("origin", ["http://localhost:5173", "http://127.0.0.1:5173"])
def test_cors(client, origin):
    response = client.options("/api/products/d01", headers={
        "Origin": origin, "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "content-type",
    })
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
