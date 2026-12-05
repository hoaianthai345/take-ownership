from typing import Annotated

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, StringConstraints, ValidationInfo, field_validator

from .catalog import Category, Grade, Status, image_paths

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
NonNegativeInt = Annotated[int, Field(strict=True, ge=0)]
Quantity = Annotated[int, Field(strict=True, ge=1)]
Battery = Annotated[int, Field(strict=True, ge=0, le=100)]


class ProductIn(BaseModel):
    name: Name
    category: Category
    grade: Grade
    battery: Battery | None = Field(default=None, validate_default=True)
    price: NonNegativeInt
    stock: NonNegativeInt
    description: str
    image: str | None = None

    @field_validator("battery")
    @classmethod
    def check_battery(cls, value: int | None, info: ValidationInfo) -> int | None:
        category = info.data.get("category")
        if category is not None and (category == "phu-kien") != (value is None):
            raise ValueError("Pin phải để trống cho phụ kiện và bắt buộc cho thiết bị.")
        return value

    @field_validator("image")
    @classmethod
    def check_image(cls, value: str | None) -> str | None:
        if value is not None and value not in image_paths():
            raise ValueError("Vui lòng chọn ảnh trong danh sách")
        return value


class Product(ProductIn):
    id: str


class Customer(BaseModel):
    name: Name
    phone: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^0\d{9}$")]
    email: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
    address: Name


class Line(BaseModel):
    product_id: Name
    quantity: Quantity


class Cart(BaseModel):
    lines: Annotated[list[Line], Field(min_length=1)]


class Checkout(Cart):
    customer: Customer


class StatusChange(BaseModel):
    status: Status


class OrderLine(Line):
    name: str
    unit_price: int


class QuotedLine(OrderLine):
    line_total: int
    stock: int


class Totals(BaseModel):
    subtotal: int
    shipping: int
    total: int


class Quote(Totals):
    lines: list[QuotedLine]


class Order(Totals):
    code: str
    customer: Customer
    lines: list[OrderLine]
    status: Status
    created_at: str


class Overview(BaseModel):
    revenue: int
    order_count: int
    low_stock: list[Product]


FIELD_ERRORS = {
    "body": "Nội dung yêu cầu không hợp lệ",
    "customer": "Vui lòng nhập thông tin khách hàng",
    "name": "Vui lòng nhập tên sản phẩm",
    "phone": "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0",
    "email": "Vui lòng nhập địa chỉ email hợp lệ",
    "address": "Vui lòng nhập địa chỉ",
    "category": "Danh mục không hợp lệ",
    "grade": "Hạng sản phẩm không hợp lệ",
    "battery": "Pin phải là số nguyên từ 0 đến 100 và để trống cho phụ kiện",
    "price": "Giá phải là số nguyên không âm",
    "stock": "Tồn kho phải là số nguyên không âm",
    "description": "Vui lòng nhập mô tả",
    "image": "Vui lòng chọn ảnh trong danh sách",
    "lines": "Vui lòng chọn ít nhất một sản phẩm",
    "product_id": "Vui lòng chọn sản phẩm",
    "quantity": "Số lượng phải là số nguyên từ 1 trở lên",
    "status": "Trạng thái đơn hàng không hợp lệ",
    "sort": "Cách sắp xếp không hợp lệ",
}


async def validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = {}
    for error in exc.errors():
        fields = [key for key in error["loc"] if isinstance(key, str)]
        field = next((key for key in reversed(fields) if key in FIELD_ERRORS), "body")
        if field == "name" and "customer" in fields:
            errors[field] = "Vui lòng nhập họ tên"
        else:
            errors[field] = FIELD_ERRORS.get(field, "Giá trị không hợp lệ")
    return JSONResponse(status_code=422, content={"detail": {"errors": errors}})
