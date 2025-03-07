from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class RBACashRate(BaseModel):
    rate: float
    date: datetime
    change_from_previous: Optional[float] = None

class EconomicIndicator(BaseModel):
    indicator_type: str
    value: float
    unit: str
    date: datetime
    source: str

class MarketStatus(BaseModel):
    is_open: bool
    next_open: Optional[datetime] = None
    next_close: Optional[datetime] = None
    timezone: str = "Australia/Sydney"