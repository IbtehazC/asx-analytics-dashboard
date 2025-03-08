import logging
import sys
from app.config import settings

def setup_logging():
    """Configure logging for the application"""
    level = logging.DEBUG if settings.DEBUG else logging.INFO
    
    logging.basicConfig(
        level=level,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.StreamHandler(sys.stdout),
            logging.FileHandler('asx_analytics.log')
        ]
    )
    
    # Set specific loggers
    logging.getLogger("fastapi").setLevel(level)
    logging.getLogger("uvicorn").setLevel(level)
    logging.getLogger("asx_analytics").setLevel(level)

def get_logger(name: str) -> logging.Logger:
    """Get a logger instance"""
    return logging.getLogger(f"asx_analytics.{name}")