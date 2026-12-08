
from pydantic import BaseModel, Field


class AlertConfig(BaseModel):
    monthly_threshold: float = Field(gt=0)
    currency: str = "EUR"


class CostAlert(BaseModel):
    alert_type: str
    message: str
    current_cost: float
    threshold: float
    currency: str = "EUR"
    severity: str = "warning"
    status: str = "active"
