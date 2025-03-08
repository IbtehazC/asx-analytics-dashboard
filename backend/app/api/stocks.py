from fastapi import APIRouter, HTTPException, Depends
from app.models.stock import StockData, StockRequest
from app.utils.exceptions import InvalidSymbolException, DataFetchException
from app.utils.helpers import validate_asx_symbol
from typing import List

router = APIRouter(prefix="/api/stocks", tags=["stocks"])

# ASX top stocks for initial implementation
ASX_TOP_STOCKS = ["CBA.AX", "BHP.AX", "CSL.AX", "WBC.AX", "ANZ.AX", "NAB.AX"]

@router.get("/top", response_model=List[StockData])
async def get_top_stocks():
    # Placeholder - will implement actual data fetching later
    raise HTTPException(status_code=501, detail="Not implemented yet")

@router.get("/{symbol}", response_model=StockData)
async def get_stock(symbol: str):
    # Validate symbol format
    if not validate_asx_symbol(symbol):
        raise HTTPException(status_code=400, detail=f"Invalid ASX symbol format: {symbol}")
    
    # Placeholder - will implement actual data fetching later
    raise HTTPException(status_code=501, detail="Stock data fetching not implemented yet")