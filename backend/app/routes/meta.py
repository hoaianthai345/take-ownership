import os
from typing import get_args

from fastapi import APIRouter

from ..catalog import Status, image_paths, seed_data

router = APIRouter(prefix="/api")


@router.get("/meta")
def meta():
    seed = seed_data()
    return {
        "categories": seed["categories"],
        "grades": seed["grades"],
        "statuses": get_args(Status),
        "images": image_paths(),
        "demo": "VERCEL" in os.environ,
    }
