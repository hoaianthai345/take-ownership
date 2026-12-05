from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .catalog import IMAGE_DIR
from .routes import admin, meta, orders, products
from .schemas import validation_error

app = FastAPI(title="Take Ownership")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(RequestValidationError, validation_error)
app.include_router(meta.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(admin.router)
app.mount("/images", StaticFiles(directory=IMAGE_DIR), name="images")
