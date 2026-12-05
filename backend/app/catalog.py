import json
from pathlib import Path
from typing import Literal

ROOT = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT / "seed"
IMAGE_DIR = SEED_DIR / "images"

Category = Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
Grade = Literal["A", "B", "C", "Parts"]
Status = Literal["New", "Shipping", "Completed", "Cancelled"]


def seed_data() -> dict:
    return json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))


def image_paths() -> list[str]:
    return sorted(f"images/{path.name}" for path in IMAGE_DIR.glob("*.jpg") if path.is_file())
