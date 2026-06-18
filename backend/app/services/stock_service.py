from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.transaction import InventoryTransaction

STOCK_IN = "STOCK_IN"
STOCK_OUT = "STOCK_OUT"


def _get_product_for_stock_update(db: Session, product_id: int) -> Product:
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.is_active.is_(True))
        .with_for_update()
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


def _create_transaction(
    db: Session,
    product: Product,
    transaction_type: str,
    quantity: int,
    before_quantity: int,
    after_quantity: int,
    note: str | None,
    performed_by: int | None,
) -> InventoryTransaction:
    transaction = InventoryTransaction(
        product_id=product.id,
        transaction_type=transaction_type,
        quantity=quantity,
        before_quantity=before_quantity,
        after_quantity=after_quantity,
        note=note,
        performed_by=performed_by,
    )
    db.add(transaction)
    return transaction


def stock_in(
    db: Session,
    product_id: int,
    quantity: int,
    note: str | None,
    performed_by: int | None,
) -> InventoryTransaction:
    product = _get_product_for_stock_update(db, product_id)
    before_quantity = product.quantity
    after_quantity = before_quantity + quantity
    product.quantity = after_quantity

    transaction = _create_transaction(
        db=db,
        product=product,
        transaction_type=STOCK_IN,
        quantity=quantity,
        before_quantity=before_quantity,
        after_quantity=after_quantity,
        note=note,
        performed_by=performed_by,
    )
    db.commit()
    db.refresh(transaction)
    return transaction


def stock_out(
    db: Session,
    product_id: int,
    quantity: int,
    note: str | None,
    performed_by: int | None,
) -> InventoryTransaction:
    product = _get_product_for_stock_update(db, product_id)
    before_quantity = product.quantity
    if quantity > before_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stock out quantity cannot exceed available stock",
        )

    after_quantity = before_quantity - quantity
    product.quantity = after_quantity

    transaction = _create_transaction(
        db=db,
        product=product,
        transaction_type=STOCK_OUT,
        quantity=quantity,
        before_quantity=before_quantity,
        after_quantity=after_quantity,
        note=note,
        performed_by=performed_by,
    )
    db.commit()
    db.refresh(transaction)
    return transaction
