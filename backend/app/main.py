"""
FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from .db import init_db

# Initialize database on startup
init_db()

app = FastAPI(title="Take Ownership API")

# CORS middleware for frontend (localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for seed images
seed_images_path = Path("seed/images")
if seed_images_path.exists():
    app.mount("/seed/images", StaticFiles(directory=str(seed_images_path)), name="seed_images")


@app.get("/")
def root():
    """Root endpoint"""
    return {"message": "Take Ownership API", "status": "running"}


@app.get("/health")
def health():
    """Health check endpoint"""
    return {"status": "ok"}


# Routers will be included here in later steps
# from .routes import products, cart, orders, admin
# app.include_router(products.router, prefix="/api", tags=["products"])
# app.include_router(cart.router, prefix="/api", tags=["cart"])
# app.include_router(orders.router, prefix="/api", tags=["orders"])
# app.include_router(admin.router, prefix="/api", tags=["admin"])
