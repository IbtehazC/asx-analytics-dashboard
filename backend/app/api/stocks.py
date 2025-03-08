from fastapi import APIRouter, HTTPException, Depends
from app.models.stock import StockData, StockRequest
from app.utils.exceptions import InvalidSymbolException, DataFetchException
from app.utils.helpers import validate_asx_symbol
from app.data_service import data_service
from app.utils.logging import get_logger
from typing import List

router = APIRouter(prefix="/api/stocks", tags=["stocks"])
logger = get_logger("stocks_api")

# ASX top stocks for initial implementation
ASX_TOP_STOCKS = ["CBA.AX", "BHP.AX", "CSL.AX", "WBC.AX", "ANZ.AX", "NAB.AX"]

@router.get("/top", response_model=List[StockData])
async def get_top_stocks():
    """Get data for top ASX stocks"""
    try:
        logger.info("Fetching top ASX stocks")
        stocks_data = await data_service.get_multiple_stocks(ASX_TOP_STOCKS)
        
        # Filter out None results and return valid stock data
        valid_stocks = [stock for stock in stocks_data.values() if stock is not None]
        
        if not valid_stocks:
            raise HTTPException(status_code=503, detail="Unable to fetch stock data at this time")
        
        logger.info(f"Successfully fetched {len(valid_stocks)} stocks")
        return valid_stocks
        
    except Exception as e:
        logger.error(f"Error fetching top stocks: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{symbol}", response_model=StockData)
async def get_stock(symbol: str):
    """Get data for a specific ASX stock"""
    # Validate symbol format
    if not validate_asx_symbol(symbol):
        raise HTTPException(status_code=400, detail=f"Invalid ASX symbol format: {symbol}")
    
    try:
        logger.info(f"Fetching data for stock: {symbol}")
        stock_data = await data_service.get_stock_data(symbol)
        
        if stock_data is None:
            raise HTTPException(status_code=404, detail=f"Stock data not found for {symbol}")
        
        logger.info(f"Successfully fetched data for {symbol}")
        return stock_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching stock {symbol}: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")