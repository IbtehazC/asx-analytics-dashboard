from pydantic import BaseModel
from typing import Optional, List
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
    sector: Optional[str] = None
    industry: Optional[str] = None

class StockRequest(BaseModel):
    symbol: str

class StockPriceHistory(BaseModel):
    symbol: str
    prices: List[dict]  # Will contain timestamp and price data
    interval: str  # 1m, 5m, 1h, 1d etc

class WatchlistItem(BaseModel):
    symbol: str
    added_at: datetime