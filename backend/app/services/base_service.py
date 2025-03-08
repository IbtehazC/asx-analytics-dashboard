from abc import ABC, abstractmethod
from typing import Any, Optional

class BaseDataService(ABC):
    """Base class for data service implementations"""
    
    @abstractmethod
    async def get_stock_data(self, symbol: str) -> Optional[dict]:
        """Get current stock data for a given symbol"""
        pass
    
    @abstractmethod
    async def get_multiple_stocks(self, symbols: list) -> dict:
        """Get data for multiple stocks"""
        pass
    
    @abstractmethod 
    async def is_available(self) -> bool:
        """Check if the service is available"""
        pass