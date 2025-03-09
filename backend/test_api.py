#!/usr/bin/env python3
"""
Test script to verify ASX API connections and data fetching
"""

import asyncio
import sys
from app.data_service import data_service
from app.utils.constants import ASX_TOP_10
from app.utils.logging import setup_logging, get_logger

# Setup logging
setup_logging()
logger = get_logger("test_api")

async def test_single_stock(symbol: str):
    """Test fetching a single stock"""
    logger.info(f"Testing single stock fetch: {symbol}")
    try:
        data = await data_service.get_stock_data(symbol)
        if data:
            logger.info(f"✓ {symbol}: {data.company_name} - ${data.current_price}")
            return True
        else:
            logger.warning(f"✗ {symbol}: No data returned")
            return False
    except Exception as e:
        logger.error(f"✗ {symbol}: Error - {e}")
        return False

async def test_multiple_stocks():
    """Test fetching multiple stocks"""
    logger.info("Testing multiple stock fetch")
    test_symbols = ASX_TOP_10[:3]  # Test with first 3 stocks
    
    try:
        results = await data_service.get_multiple_stocks(test_symbols)
        successful = 0
        for symbol, data in results.items():
            if data:
                logger.info(f"✓ {symbol}: {data.company_name}")
                successful += 1
            else:
                logger.warning(f"✗ {symbol}: No data")
        
        logger.info(f"Multiple stock test: {successful}/{len(test_symbols)} successful")
        return successful > 0
    except Exception as e:
        logger.error(f"Multiple stock test failed: {e}")
        return False

async def test_service_availability():
    """Test service availability"""
    logger.info("Testing service availability")
    
    # Test primary service
    try:
        is_available = await data_service.primary_service.is_available()
        logger.info(f"Primary service (yfinance): {'✓ Available' if is_available else '✗ Unavailable'}")
    except Exception as e:
        logger.error(f"Primary service test failed: {e}")
    
    # Test backup services
    for i, service in enumerate(data_service.backup_services):
        try:
            is_available = await service.is_available()
            logger.info(f"Backup service {i+1}: {'✓ Available' if is_available else '✗ Unavailable'}")
        except Exception as e:
            logger.error(f"Backup service {i+1} test failed: {e}")

async def main():
    """Run all tests"""
    logger.info("Starting ASX API connection tests")
    logger.info("=" * 50)
    
    # Test service availability
    await test_service_availability()
    logger.info("-" * 30)
    
    # Test single stock fetch
    test_result = await test_single_stock("CBA.AX")
    logger.info("-" * 30)
    
    # Test multiple stocks
    multi_result = await test_multiple_stocks()
    logger.info("-" * 30)
    
    if test_result and multi_result:
        logger.info("🎉 All tests passed! API connections are working.")
        return 0
    else:
        logger.error("❌ Some tests failed. Check the logs above.")
        return 1

if __name__ == "__main__":
    exit_code = asyncio.run(main())