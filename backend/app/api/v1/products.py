from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductResponse, ProductUpdate
from app.services.auth_service import get_current_user
from app.services.product_service import (
    ensure_sku_available,
    get_active_product_or_404,
    validate_product_references,
)

router = APIRouter(
    prefix="/products",
    tags=["Products"],
    dependencies=[Depends(get_current_user)],
)


@router.get("", response_model=list[ProductResponse])
def list_products(db: Session = Depends(get_db)) -> list[Product]:
    return (
        db.query(Product)
        .filter(Product.is_active.is_(True))
        .order_by(Product.id)
        .all()
    )


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)) -> Product:
    validate_product_references(
        db,
        category_id=payload.category_id,
        supplier_id=payload.supplier_id,
        warehouse_id=payload.warehouse_id,
    )
    ensure_sku_available(db, payload.sku)

    product = Product(**payload.model_dump(), is_active=True)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)) -> Product:
    return get_active_product_or_404(db, product_id)


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
) -> Product:
    product = get_active_product_or_404(db, product_id)
    update_data = payload.model_dump(exclude_unset=True)

    if "sku" in update_data:
        ensure_sku_available(db, update_data["sku"], product_id=product_id)

    validate_product_references(
        db,
        category_id=update_data.get("category_id"),
        supplier_id=update_data.get("supplier_id"),
        warehouse_id=update_data.get("warehouse_id"),
    )

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)) -> Response:
    product = get_active_product_or_404(db, product_id)
    product.is_active = False
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
