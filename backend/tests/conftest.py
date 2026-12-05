import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("SHOP_DB", str(tmp_path / "shop.db"))
    from backend.app.main import app

    with TestClient(app) as client:
        yield client


@pytest.fixture
def checkout():
    return {
        "customer": {
            "name": "Khách thử", "phone": "0900000001",
            "email": "shopper@example.test", "address": "Địa chỉ thử",
        },
        "lines": [{"product_id": "d09", "quantity": 1}],
    }
