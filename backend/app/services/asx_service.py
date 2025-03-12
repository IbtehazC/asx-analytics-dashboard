import yfinance as yf
from typing import Optional, Dict, List
from datetime import datetime
from app.services.base_service import BaseDataService
from app.models.stock import StockData
from app.utils.exceptions import DataFetchException
from app.utils.helpers import format_asx_symbol
from app.utils.logging import get_logger

logger = get_logger("asx_service")

class YFinanceASXService(BaseDataService):
    """ASX data service using yfinance"""
    
    def __init__(self):
        self.source_name = "yfinance"
    
    async def get_stock_data(self, symbol: str) -> Optional[StockData]:
        """Get current stock data for a given ASX symbol"""
        try:
            symbol = format_asx_symbol(symbol)
            logger.info(f"Fetching data for {symbol} from {self.source_name}")
            
            ticker = yf.Ticker(symbol)
            info = ticker.info
            
            # Get basic stock information
            if not info:
                logger.warning(f"No data found for {symbol}")
                return None
            
            # Handle missing or invalid data more gracefully
            current_price = float(info.get("currentPrice", info.get("regularMarketPrice", 0)))
            if current_price == 0:
                # Try alternative price fields
                current_price = float(info.get("previousClose", info.get("open", 0)))
            
            if current_price == 0:
                logger.warning(f"No valid price found for {symbol}")
                return None
            
            return StockData(
                symbol=symbol,
                company_name=info.get("shortName", info.get("longName", "Unknown")),
                current_price=current_price,
                change=float(info.get("regularMarketChange", info.get("change", 0))),
                change_percent=float(info.get("regularMarketChangePercent", info.get("changePercent", 0))),
                volume=int(info.get("volume", info.get("regularMarketVolume", 0))),
                market_cap=info.get("marketCap"),
                market_status=self._get_market_status(info),
                timestamp=datetime.now(),
                sector=info.get("sector", "Unknown"),
                industry=info.get("industry", "Unknown")
            )
            
        except Exception as e:
            logger.error(f"Error fetching data for {symbol}: {str(e)}")
            raise DataFetchException(symbol, self.source_name, str(e))
    
    async def get_multiple_stocks(self, symbols: List[str]) -> Dict[str, Optional[StockData]]:
        """Get data for multiple stocks"""
        results = {}
        for symbol in symbols:
            try:
                data = await self.get_stock_data(symbol)
                results[symbol] = data
            except Exception as e:
                logger.error(f"Failed to fetch {symbol}: {e}")
                results[symbol] = None
        return results
    
    async def is_available(self) -> bool:
        """Check if yfinance service is available"""
        try:
            # Test with a known ASX stock
            test_ticker = yf.Ticker("CBA.AX")
            info = test_ticker.info
            return bool(info)
        except Exception as e:
            logger.error(f"yfinance service unavailable: {e}")
            return False
    
    def _get_market_status(self, info: dict) -> str:
        """Determine market status from stock info"""
        market_state = info.get("marketState", "UNKNOWN")
        if market_state == "REGULAR":
            return "open"
        elif market_state == "CLOSED":
            return "closed"
        else:
            return "unknown"