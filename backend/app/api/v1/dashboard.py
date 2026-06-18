from decimal import Decimal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.category import Category
from app.models.product import Product
from app.models.supplier import Supplier
from app.models.user import User
from app.models.warehouse import Warehouse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


class DashboardSummary(BaseModel):
    total_products: int
    total_categories: int
    total_suppliers: int
    total_warehouses: int
    low_stock_products: int
    total_stock_value: Decimal


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> DashboardSummary:
    total_products = (
        db.query(func.count(Product.id))
        .filter(Product.is_active.is_(True))
        .scalar()
        or 0
    )
    low_stock_products = (
        db.query(func.count(Product.id))
        .filter(Product.is_active.is_(True), Product.quantity <= Product.reorder_level)
        .scalar()
        or 0
    )
    total_stock_value = (
        db.query(func.coalesce(func.sum(Product.quantity * Product.unit_price), 0))
        .filter(Product.is_active.is_(True))
        .scalar()
        or Decimal("0")
    )

    return DashboardSummary(
        total_products=total_products,
        total_categories=db.query(func.count(Category.id)).scalar() or 0,
        total_suppliers=db.query(func.count(Supplier.id)).scalar() or 0,
        total_warehouses=db.query(func.count(Warehouse.id)).scalar() or 0,
        low_stock_products=low_stock_products,
        total_stock_value=total_stock_value,
    )
