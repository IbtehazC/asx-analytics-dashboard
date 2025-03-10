import time
from typing import Dict, Optional
from collections import defaultdict, deque
from app.utils.logging import get_logger

logger = get_logger("rate_limiter")

class RateLimiter:
    """Simple in-memory rate limiter for API requests"""
    
    def __init__(self):
        # Store request timestamps per client/service
        self.request_history: Dict[str, deque] = defaultdict(lambda: deque())
        
        # Rate limits per service (requests per minute)
        self.service_limits = {
            "yfinance": 60,      # 1 request per second average
            "pyasx": 30,         # More conservative for backup service
            "api_endpoint": 100  # API endpoint rate limit per client
        }
    
    def is_allowed(self, identifier: str, service: str = "api_endpoint") -> bool:
        """Check if request is allowed based on rate limits"""
        current_time = time.time()
        
        # Get rate limit for service
        limit = self.service_limits.get(service, 60)
        
        # Clean old requests (older than 60 seconds)
        request_times = self.request_history[identifier]
        
        # Remove timestamps older than 60 seconds
        while request_times and current_time - request_times[0] > 60:
            request_times.popleft()
        
        # Check if under rate limit
        if len(request_times) >= limit:
            logger.warning(f"Rate limit exceeded for {identifier} on {service}")
            return False
        
        # Add current request
        request_times.append(current_time)
        return True
    
    def get_retry_after(self, identifier: str, service: str = "api_endpoint") -> Optional[int]:
        """Get seconds to wait before next request is allowed"""
        current_time = time.time()
        request_times = self.request_history[identifier]
        
        if not request_times:
            return None
        
        # Get oldest request in current window
        oldest_request = request_times[0]
        
        # Calculate when the oldest request will be outside the window
        retry_after = 60 - (current_time - oldest_request)
        
        return max(0, int(retry_after))
    
    def get_remaining_requests(self, identifier: str, service: str = "api_endpoint") -> int:
        """Get number of remaining requests in current window"""
        limit = self.service_limits.get(service, 60)
        current_requests = len(self.request_history[identifier])
        return max(0, limit - current_requests)
    
    def clear_history(self, identifier: str):
        """Clear request history for an identifier"""
        if identifier in self.request_history:
            del self.request_history[identifier]
    
    def get_stats(self) -> Dict:
        """Get rate limiter statistics"""
        active_clients = len(self.request_history)
        total_requests = sum(len(requests) for requests in self.request_history.values())
        
        return {
            "active_clients": active_clients,
            "total_requests_in_window": total_requests,
            "service_limits": self.service_limits
        }

# Global rate limiter instance
rate_limiter = RateLimiter()