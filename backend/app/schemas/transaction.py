from datetime import datetime

from pydantic import BaseModel, Field


class StockAdjustmentRequest(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)
    note: str | None = None


class InventoryTransactionResponse(BaseModel):
    id: int
    product_id: int
    transaction_type: str
    quantity: int
    before_quantity: int
    after_quantity: int
    note: str | None
    performed_by: int | None
    created_at: datetime

    model_config = {"from_attributes": True}
