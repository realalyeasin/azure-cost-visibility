
from datetime import date
from pydantic import BaseModel, Field


class CostRecord(BaseModel):
    date: date
    service_name: str
    resource_group: str
    resource_name: str
    cost: float = Field(ge=0)
    currency: str = "EUR"


class CostSummary(BaseModel):
    total_cost: float
    currency: str = "EUR"
    record_count: int
