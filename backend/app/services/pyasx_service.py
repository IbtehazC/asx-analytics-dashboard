try:
    import pyasx.data.companies as pyasx_companies
    PYASX_AVAILABLE = True
except ImportError:
    PYASX_AVAILABLE = False

from typing import Optional, Dict, List
from datetime import datetime
from app.services.base_service import BaseDataService
from app.models.stock import StockData
from app.utils.exceptions import DataFetchException
from app.utils.logging import get_logger

logger = get_logger("pyasx_service")

class PyASXService(BaseDataService):
    """ASX data service using PyASX as backup"""
    
    def __init__(self):
        self.source_name = "pyasx"
        self.available = PYASX_AVAILABLE
    
    async def get_stock_data(self, symbol: str) -> Optional[StockData]:
        """Get current stock data using PyASX"""
        if not self.available:
            raise DataFetchException(symbol, self.source_name, "PyASX not installed")
        
        try:
            # Remove .AX suffix for PyASX
            symbol_clean = symbol.replace(".AX", "")
            logger.info(f"Fetching {symbol_clean} from PyASX")
            
            company_info = pyasx_companies.get_company_info(symbol_clean)
            if not company_info:
                logger.warning(f"No company info found for {symbol_clean}")
                return None
            
            # PyASX provides limited real-time data
            return StockData(
                symbol=symbol,
                company_name=company_info.get("name", "Unknown"),
                current_price=0.0,  # PyASX doesn't provide real-time prices
                change=0.0,
                change_percent=0.0,
                volume=0,
                market_cap=None,
                market_status="unknown",
                timestamp=datetime.now(),
                sector=company_info.get("gics_sector"),
                industry=company_info.get("gics_industry")
            )
            
        except Exception as e:
            logger.error(f"PyASX error for {symbol}: {e}")
            raise DataFetchException(symbol, self.source_name, str(e))
    
    async def get_multiple_stocks(self, symbols: List[str]) -> Dict[str, Optional[StockData]]:
        """Get data for multiple stocks"""
        results = {}
        for symbol in symbols:
            try:
                data = await self.get_stock_data(symbol)
                results[symbol] = data
            except Exception as e:
                logger.error(f"Failed to fetch {symbol} via PyASX: {e}")
                results[symbol] = None
        return results
    
    async def is_available(self) -> bool:
        """Check if PyASX service is available"""
        return self.available