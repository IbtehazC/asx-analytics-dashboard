import redis.asyncio as redis
import json
import pickle
from typing import Optional, Any, Dict
from datetime import datetime, timedelta
from app.config import settings
from app.utils.logging import get_logger

logger = get_logger("cache_service")

class CacheService:
    """Redis-based caching service for API responses and stock data"""
    
    def __init__(self):
        self.redis_client = None
        self.is_connected = False
    
    async def connect(self):
        """Initialize Redis connection"""
        try:
            self.redis_client = redis.from_url(
                settings.REDIS_URL,
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5
            )
            
            # Test connection
            await self.redis_client.ping()
            self.is_connected = True
            logger.info("Redis connection established")
            
        except Exception as e:
            logger.warning(f"Redis connection failed: {e}")
            self.is_connected = False
    
    async def disconnect(self):
        """Close Redis connection"""
        if self.redis_client:
            await self.redis_client.close()
            self.is_connected = False
            logger.info("Redis connection closed")
    
    async def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        if not self.is_connected:
            return None
        
        try:
            value = await self.redis_client.get(key)
            if value:
                # Try to parse as JSON first, fallback to string
                try:
                    return json.loads(value)
                except json.JSONDecodeError:
                    return value
            return None
            
        except Exception as e:
            logger.error(f"Cache get error for key {key}: {e}")
            return None
    
    async def set(self, key: str, value: Any, ttl: int = 300) -> bool:
        """Set value in cache with TTL (default 5 minutes)"""
        if not self.is_connected:
            return False
        
        try:
            # Serialize value as JSON
            if isinstance(value, (dict, list)):
                serialized_value = json.dumps(value)
            else:
                serialized_value = str(value)
            
            await self.redis_client.setex(key, ttl, serialized_value)
            return True
            
        except Exception as e:
            logger.error(f"Cache set error for key {key}: {e}")
            return False
    
    async def delete(self, key: str) -> bool:
        """Delete key from cache"""
        if not self.is_connected:
            return False
        
        try:
            result = await self.redis_client.delete(key)
            return bool(result)
            
        except Exception as e:
            logger.error(f"Cache delete error for key {key}: {e}")
            return False
    
    async def exists(self, key: str) -> bool:
        """Check if key exists in cache"""
        if not self.is_connected:
            return False
        
        try:
            result = await self.redis_client.exists(key)
            return bool(result)
            
        except Exception as e:
            logger.error(f"Cache exists error for key {key}: {e}")
            return False
    
    async def set_stock_data(self, symbol: str, data: Dict, ttl: int = 60) -> bool:
        """Cache stock data with specific key format"""
        key = f"stock:{symbol}"
        
        # Add cache timestamp
        cache_data = {
            **data,
            "cached_at": datetime.now().isoformat()
        }
        
        return await self.set(key, cache_data, ttl)
    
    async def get_stock_data(self, symbol: str) -> Optional[Dict]:
        """Get cached stock data"""
        key = f"stock:{symbol}"
        return await self.get(key)
    
    async def set_multiple_stocks(self, stocks_data: Dict[str, Dict], ttl: int = 60) -> bool:
        """Cache multiple stocks data"""
        try:
            pipeline = self.redis_client.pipeline()
            
            for symbol, data in stocks_data.items():
                if data:
                    key = f"stock:{symbol}"
                    cache_data = {
                        **data,
                        "cached_at": datetime.now().isoformat()
                    }
                    pipeline.setex(key, ttl, json.dumps(cache_data))
            
            await pipeline.execute()
            return True
            
        except Exception as e:
            logger.error(f"Error caching multiple stocks: {e}")
            return False
    
    async def get_cache_stats(self) -> Optional[Dict]:
        """Get Redis cache statistics"""
        if not self.is_connected:
            return None
        
        try:
            info = await self.redis_client.info()
            return {
                "connected_clients": info.get("connected_clients", 0),
                "used_memory": info.get("used_memory", 0),
                "used_memory_human": info.get("used_memory_human", "0B"),
                "total_commands_processed": info.get("total_commands_processed", 0),
                "keyspace_hits": info.get("keyspace_hits", 0),
                "keyspace_misses": info.get("keyspace_misses", 0)
            }
        except Exception as e:
            logger.error(f"Error getting cache stats: {e}")
            return None

# Global cache service instance
cache_service = CacheService()