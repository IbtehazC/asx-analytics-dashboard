from app.services.asx_service import YFinanceASXService
from app.services.pyasx_service import PyASXService
from app.services.cache_service import cache_service
from app.services.base_service import BaseDataService
from app.utils.logging import get_logger

logger = get_logger("data_service")

class DataServiceManager:
    """Manages data services with fallback logic"""
    
    def __init__(self):
        self.primary_service = YFinanceASXService()
        # Add backup services
        self.backup_services = [PyASXService()]
    
    async def get_stock_data(self, symbol: str):
        """Get stock data with caching and fallback logic"""
        # Try cache first
        cached_data = await cache_service.get_stock_data(symbol)
        if cached_data:
            logger.debug(f"Cache hit for {symbol}")
            # Convert cached dict back to StockData model
            from app.models.stock import StockData
            from datetime import datetime
            
            try:
                return StockData(
                    symbol=cached_data["symbol"],
                    company_name=cached_data["company_name"],
                    current_price=cached_data["current_price"],
                    change=cached_data["change"],
                    change_percent=cached_data["change_percent"],
                    volume=cached_data["volume"],
                    market_cap=cached_data.get("market_cap"),
                    market_status=cached_data["market_status"],
                    timestamp=datetime.fromisoformat(cached_data["timestamp"].replace('Z', '+00:00')),
                    sector=cached_data.get("sector"),
                    industry=cached_data.get("industry")
                )
            except Exception as e:
                logger.warning(f"Error parsing cached data for {symbol}: {e}")
        
        # Cache miss - fetch from services
        logger.debug(f"Cache miss for {symbol}, fetching from services")
        
        # Try primary service first
        try:
            if await self.primary_service.is_available():
                stock_data = await self.primary_service.get_stock_data(symbol)
                if stock_data:
                    # Cache the result
                    cache_data = {
                        "symbol": stock_data.symbol,
                        "company_name": stock_data.company_name,
                        "current_price": stock_data.current_price,
                        "change": stock_data.change,
                        "change_percent": stock_data.change_percent,
                        "volume": stock_data.volume,
                        "market_cap": stock_data.market_cap,
                        "market_status": stock_data.market_status,
                        "timestamp": stock_data.timestamp.isoformat(),
                        "sector": stock_data.sector,
                        "industry": stock_data.industry
                    }
                    await cache_service.set_stock_data(symbol, cache_data)
                    return stock_data
        except Exception as e:
            logger.warning(f"Primary service failed for {symbol}: {e}")
        
        # Try backup services
        for service in self.backup_services:
            try:
                if await service.is_available():
                    logger.info(f"Using backup service for {symbol}")
                    stock_data = await service.get_stock_data(symbol)
                    if stock_data:
                        # Cache the result (with shorter TTL for backup data)
                        cache_data = {
                            "symbol": stock_data.symbol,
                            "company_name": stock_data.company_name,
                            "current_price": stock_data.current_price,
                            "change": stock_data.change,
                            "change_percent": stock_data.change_percent,
                            "volume": stock_data.volume,
                            "market_cap": stock_data.market_cap,
                            "market_status": stock_data.market_status,
                            "timestamp": stock_data.timestamp.isoformat(),
                            "sector": stock_data.sector,
                            "industry": stock_data.industry
                        }
                        await cache_service.set_stock_data(symbol, cache_data, ttl=30)  # Shorter TTL
                        return stock_data
            except Exception as e:
                logger.warning(f"Backup service failed for {symbol}: {e}")
        
        # All services failed
        logger.error(f"All data services failed for {symbol}")
        return None
    
    async def get_multiple_stocks(self, symbols: list):
        """Get multiple stocks with fallback logic"""
        try:
            if await self.primary_service.is_available():
                return await self.primary_service.get_multiple_stocks(symbols)
        except Exception as e:
            logger.warning(f"Primary service failed for multiple stocks: {e}")
        
        # Fallback to individual requests
        results = {}
        for symbol in symbols:
            results[symbol] = await self.get_stock_data(symbol)
        
        return results

# Global data service instance
data_service = DataServiceManager()