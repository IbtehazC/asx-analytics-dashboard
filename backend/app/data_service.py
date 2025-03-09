from app.services.asx_service import YFinanceASXService
from app.services.pyasx_service import PyASXService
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
        """Get stock data with fallback logic"""
        # Try primary service first
        try:
            if await self.primary_service.is_available():
                return await self.primary_service.get_stock_data(symbol)
        except Exception as e:
            logger.warning(f"Primary service failed for {symbol}: {e}")
        
        # Try backup services
        for service in self.backup_services:
            try:
                if await service.is_available():
                    logger.info(f"Using backup service for {symbol}")
                    return await service.get_stock_data(symbol)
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