from pathlib import Path

import pytest

from backend.app.catalog import ROOT
from backend.app.db import database_path
from backend.app.rules import shipping, totals


@pytest.mark.parametrize(("subtotal", "expected"), [
    (0, 0), (1, 30_000), (499_999, 30_000), (500_000, 0), (500_001, 0),
])
def test_shipping(subtotal, expected):
    assert shipping(subtotal) == expected


def test_totals():
    assert totals(190_000) == {"subtotal": 190_000, "shipping": 30_000, "total": 220_000}


def test_db_path_precedence(monkeypatch, tmp_path):
    monkeypatch.chdir(tmp_path)
    monkeypatch.delenv("SHOP_DB", raising=False)
    monkeypatch.delenv("VERCEL", raising=False)
    assert database_path() == ROOT / "data/shop.db"
    monkeypatch.setenv("VERCEL", "")
    assert database_path() == Path("/tmp/shop.db")
    monkeypatch.setenv("SHOP_DB", str(tmp_path / "custom.sqlite"))
    assert database_path() == tmp_path / "custom.sqlite"
