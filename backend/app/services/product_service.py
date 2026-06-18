from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.product import Product
from app.models.supplier import Supplier
from app.models.warehouse import Warehouse


def get_active_product_or_404(db: Session, product_id: int) -> Product:
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.is_active.is_(True))
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


def validate_product_references(
    db: Session,
    category_id: int | None = None,
    supplier_id: int | None = None,
    warehouse_id: int | None = None,
) -> None:
    if category_id is not None and not db.get(Category, category_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category not found")

    if supplier_id is not None and not db.get(Supplier, supplier_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Supplier not found")

    if warehouse_id is not None and not db.get(Warehouse, warehouse_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Warehouse not found")


def ensure_sku_available(db: Session, sku: str, product_id: int | None = None) -> None:
    query = db.query(Product).filter(Product.sku == sku)
    if product_id is not None:
        query = query.filter(Product.id != product_id)
    if query.first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="SKU already exists")
