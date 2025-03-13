from fastapi import APIRouter, HTTPException
from app.models.economic import RBACashRate, EconomicIndicator, MarketStatus
from app.utils.helpers import is_asx_market_open
from app.utils.logging import get_logger
from datetime import datetime
from typing import List

router = APIRouter(prefix="/api/economic", tags=["economic"])
logger = get_logger("economic_api")

@router.get("/rba-cash-rate", response_model=RBACashRate)
async def get_rba_cash_rate():
    """Get current RBA cash rate (placeholder with mock data)"""
    try:
        logger.info("Fetching RBA cash rate")
        
        # Mock RBA cash rate data - in real implementation, this would fetch from RBA API
        return RBACashRate(
            rate=4.35,  # Current mock rate
            date=datetime.now(),
            change_from_previous=0.0
        )
        
    except Exception as e:
        logger.error(f"Error fetching RBA cash rate: {e}")
        raise HTTPException(status_code=500, detail="Unable to fetch RBA cash rate")

@router.get("/indicators", response_model=List[EconomicIndicator])
async def get_economic_indicators():
    """Get economic indicators (placeholder with mock data)"""
    try:
        logger.info("Fetching economic indicators")
        
        # Mock economic indicators - in real implementation, this would fetch from various sources
        indicators = [
            EconomicIndicator(
                indicator_type="Unemployment Rate",
                value=3.7,
                unit="%",
                date=datetime.now(),
                source="ABS"
            ),
            EconomicIndicator(
                indicator_type="GDP Growth",
                value=2.1,
                unit="%",
                date=datetime.now(),
                source="ABS"
            )
        ]
        
        return indicators
        
    except Exception as e:
        logger.error(f"Error fetching economic indicators: {e}")
        raise HTTPException(status_code=500, detail="Unable to fetch economic indicators")

@router.get("/market-status", response_model=MarketStatus)
async def get_market_status():
    """Get current ASX market status"""
    try:
        logger.info("Checking ASX market status")
        
        is_open = is_asx_market_open()
        
        # Calculate next open/close times (simplified)
        now = datetime.now()
        
        if is_open:
            # Market is open - next event is close at 4 PM
            next_close = now.replace(hour=16, minute=0, second=0, microsecond=0)
            if next_close <= now:
                # Already past close time, next close is tomorrow
                next_close = next_close.replace(day=now.day + 1)
            
            return MarketStatus(
                is_open=True,
                next_close=next_close,
                timezone="Australia/Sydney"
            )
        else:
            # Market is closed - next event is open at 10 AM
            next_open = now.replace(hour=10, minute=0, second=0, microsecond=0)
            if next_open <= now or now.weekday() >= 5:  # Past open time or weekend
                # Next open is tomorrow (or Monday if weekend)
                days_to_add = 1
                if now.weekday() == 4 and now.hour >= 16:  # Friday after close
                    days_to_add = 3  # Monday
                elif now.weekday() == 5:  # Saturday
                    days_to_add = 2  # Monday
                elif now.weekday() == 6:  # Sunday
                    days_to_add = 1  # Monday
                    
                next_open = next_open.replace(day=now.day + days_to_add)
            
            return MarketStatus(
                is_open=False,
                next_open=next_open,
                timezone="Australia/Sydney"
            )
            
    except Exception as e:
        logger.error(f"Error checking market status: {e}")
        raise HTTPException(status_code=500, detail="Unable to check market status")