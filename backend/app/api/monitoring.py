from fastapi import APIRouter
from app.utils.rate_limiter import rate_limiter
from app.services.cache_service import cache_service
from app.websocket_manager import ws_manager
from app.utils.logging import get_logger
from typing import Dict

router = APIRouter(prefix="/api/monitoring", tags=["monitoring"])
logger = get_logger("monitoring_api")

@router.get("/stats", response_model=Dict)
async def get_system_stats():
    """Get system monitoring statistics"""
    
    # Rate limiter stats
    rate_limit_stats = rate_limiter.get_stats()
    
    # Cache stats
    cache_stats = await cache_service.get_cache_stats()
    if not cache_stats:
        cache_stats = {"status": "unavailable"}
    
    # WebSocket stats
    ws_stats = {
        "active_connections": len(ws_manager.active_connections),
        "total_subscriptions": sum(len(subs) for subs in ws_manager.subscriptions.values()),
        "subscribed_symbols": len(ws_manager.symbol_subscribers),
        "is_running": ws_manager.is_running
    }
    
    return {
        "rate_limiting": rate_limit_stats,
        "cache": cache_stats,
        "websockets": ws_stats,
        "status": "operational"
    }