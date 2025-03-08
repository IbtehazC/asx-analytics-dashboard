from datetime import datetime, time
import pytz
from typing import Optional

def is_asx_market_open() -> bool:
    """Check if ASX market is currently open"""
    sydney_tz = pytz.timezone('Australia/Sydney')
    now = datetime.now(sydney_tz)
    
    # ASX trading hours: 10:00 AM - 4:00 PM Monday to Friday
    if now.weekday() >= 5:  # Weekend
        return False
    
    market_open = time(10, 0)  # 10:00 AM
    market_close = time(16, 0)  # 4:00 PM
    current_time = now.time()
    
    return market_open <= current_time <= market_close

def format_asx_symbol(symbol: str) -> str:
    """Ensure ASX symbol has proper .AX suffix"""
    if not symbol.endswith('.AX'):
        return f"{symbol}.AX"
    return symbol

def validate_asx_symbol(symbol: str) -> bool:
    """Validate if symbol is a valid ASX format"""
    # Basic validation - 3-4 letter code + .AX
    if not symbol.endswith('.AX'):
        return False
    
    code = symbol[:-3]  # Remove .AX
    return 2 <= len(code) <= 4 and code.isalpha()

def format_currency_aud(amount: float) -> str:
    """Format amount as AUD currency"""
    return f"${amount:,.2f} AUD"