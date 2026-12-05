from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import func, select

from ..catalog import Category, Grade
from ..db import Database, products
from ..schemas import Product, ProductIn

router = APIRouter(prefix="/api/products")
Sort = Literal["price_asc", "price_desc", "battery_asc", "battery_desc", ""]


@router.get("", response_model=list[Product])
def list_products(
    db: Database, q: str = "", category: Category | Literal[""] = "",
    grade: Grade | Literal[""] = "", sort: Sort = "",
):
    query = select(products)
    if q:
        query = query.where(func.instr(func.casefold(products.c.name), q.casefold()) > 0)
    if category:
        query = query.where(products.c.category == category)
    if grade:
        query = query.where(products.c.grade == grade)
    ordering = {
        "price_asc": products.c.price.asc(),
        "price_desc": products.c.price.desc(),
        "battery_asc": products.c.battery.asc().nulls_last(),
        "battery_desc": products.c.battery.desc().nulls_last(),
    }
    if sort:
        query = query.order_by(ordering[sort])
    with db.connect() as conn:
        return conn.execute(query.order_by(products.c.id)).mappings().all()


@router.get("/{id}", response_model=Product)
def get_product(id: str, db: Database):
    with db.connect() as conn:
        product = conn.execute(select(products).where(products.c.id == id)).mappings().one_or_none()
        if product is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return product


@router.post("", response_model=Product, status_code=201)
def create_product(body: ProductIn, db: Database):
    with db.begin() as conn:
        return conn.execute(
            products.insert().values(id=f"p{uuid4().hex}", **body.model_dump()).returning(products)
        ).mappings().one()


@router.put("/{id}", response_model=Product)
def replace_product(id: str, body: ProductIn, db: Database):
    with db.begin() as conn:
        product = conn.execute(
            products.update().where(products.c.id == id).values(**body.model_dump()).returning(products)
        ).mappings().one_or_none()
        if product is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return product


@router.delete("/{id}", status_code=204)
def delete_product(id: str, db: Database):
    with db.begin() as conn:
        result = conn.execute(products.delete().where(products.c.id == id))
        if result.rowcount == 0:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
    return Response(status_code=204)
