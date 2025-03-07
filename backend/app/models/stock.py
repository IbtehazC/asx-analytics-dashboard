from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class StockData(BaseModel):
    symbol: str
    company_name: str
    current_price: float
    change: float
    change_percent: float
    volume: int
    market_cap: Optional[int] = None
    market_status: str
    timestamp: datetime

class StockRequest(BaseModel):
    symbol: str