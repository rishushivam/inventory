from datetime import datetime

from pydantic import BaseModel, Field


class WarehouseBase(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    code: str = Field(min_length=1, max_length=50)
    location: str | None = Field(default=None, max_length=255)


class WarehouseCreate(WarehouseBase):
    pass


class WarehouseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    code: str | None = Field(default=None, min_length=1, max_length=50)
    location: str | None = Field(default=None, max_length=255)


class WarehouseResponse(WarehouseBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}
