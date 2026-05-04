"""Product routes."""

from fastapi import APIRouter, Query
from app.sample_data import search_products, get_product_by_id, SAMPLE_PRODUCTS

router = APIRouter()


@router.get("/search")
async def search(q: str = Query("", description="Search query"), category: str = None):
    """Search products."""
    if not q:
        if category:
            filtered = [p for p in SAMPLE_PRODUCTS if p["category"].lower() == category.lower()]
            return {"results": filtered, "total": len(filtered)}
        return {"results": SAMPLE_PRODUCTS, "total": len(SAMPLE_PRODUCTS)}
    results = search_products(q, category)
    return {"results": results, "total": len(results)}


@router.get("/categories")
async def get_categories():
    """Get all product categories."""
    categories = list(set(p["category"] for p in SAMPLE_PRODUCTS))
    return {"categories": sorted(categories)}


@router.get("/{product_id}")
async def get_product(product_id: int):
    """Get product by ID."""
    product = get_product_by_id(product_id)
    if not product:
        return {"error": "Product not found"}
    return product
