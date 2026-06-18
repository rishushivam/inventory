from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.product import Product
from app.models.transaction import InventoryTransaction
from app.models.user import User
from app.schemas.product import ProductResponse
from app.schemas.transaction import InventoryTransactionResponse, StockAdjustmentRequest
from app.services.auth_service import get_current_user
from app.services.stock_service import stock_in, stock_out

router = APIRouter(prefix="/stock", tags=["Stock"])


@router.post("/in", response_model=InventoryTransactionResponse)
def create_stock_in(
    payload: StockAdjustmentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InventoryTransaction:
    return stock_in(
        db,
        product_id=payload.product_id,
        quantity=payload.quantity,
        note=payload.note,
        performed_by=current_user.id,
    )


@router.post("/out", response_model=InventoryTransactionResponse)
def create_stock_out(
    payload: StockAdjustmentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InventoryTransaction:
    return stock_out(
        db,
        product_id=payload.product_id,
        quantity=payload.quantity,
        note=payload.note,
        performed_by=current_user.id,
    )


@router.get("/transactions", response_model=list[InventoryTransactionResponse])
def list_transactions(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[InventoryTransaction]:
    return (
        db.query(InventoryTransaction)
        .order_by(InventoryTransaction.created_at.desc(), InventoryTransaction.id.desc())
        .all()
    )


@router.get("/low-stock", response_model=list[ProductResponse])
def list_low_stock_products(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Product]:
    return (
        db.query(Product)
        .filter(
            Product.is_active.is_(True),
            Product.quantity <= Product.reorder_level,
        )
        .order_by(Product.id)
        .all()
    )
