class ASXAPIException(Exception):
    """Base exception for ASX API related errors"""
    pass

class DataFetchException(ASXAPIException):
    """Exception raised when data fetching fails"""
    def __init__(self, symbol: str, source: str, message: str = ""):
        self.symbol = symbol
        self.source = source
        self.message = message
        super().__init__(f"Failed to fetch data for {symbol} from {source}: {message}")

class InvalidSymbolException(ASXAPIException):
    """Exception raised for invalid stock symbols"""
    def __init__(self, symbol: str):
        self.symbol = symbol
        super().__init__(f"Invalid ASX symbol: {symbol}")

class MarketClosedException(ASXAPIException):
    """Exception raised when trying to fetch data outside market hours"""
    pass

class RateLimitException(ASXAPIException):
    """Exception raised when API rate limits are exceeded"""
    def __init__(self, retry_after: int = None):
        self.retry_after = retry_after
        super().__init__("API rate limit exceeded")