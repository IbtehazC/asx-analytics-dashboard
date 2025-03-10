from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from app.api import stocks, economic
from app.websocket_manager import ws_manager
from app.utils.logging import setup_logging, get_logger
from datetime import datetime
import uuid
import json

# Initialize logging
setup_logging()
logger = get_logger("main")

app = FastAPI(
    title="ASX Real-Time Analytics Dashboard",
    description="Australian Stock Exchange real-time data analytics platform",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(stocks.router)
app.include_router(economic.router)

@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    from app.services.cache_service import cache_service
    await cache_service.connect()
    logger.info("Application startup complete")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    from app.services.cache_service import cache_service
    await cache_service.disconnect()
    logger.info("Application shutdown complete")

@app.get("/")
async def root():
    logger.info("Root endpoint accessed")
    return {"message": "ASX Analytics Dashboard API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time stock data"""
    client_id = str(uuid.uuid4())
    logger.info(f"New WebSocket connection attempt: {client_id}")
    
    await ws_manager.connect(websocket, client_id)
    
    try:
        while True:
            # Receive messages from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            message_type = message.get("type")
            
            if message_type == "subscribe":
                symbols = message.get("symbols", [])
                await ws_manager.subscribe(client_id, symbols)
                
                # Send confirmation
                response = {"type": "subscription_confirmed", "symbols": symbols}
                await ws_manager.send_to_client(client_id, response)
            
            elif message_type == "unsubscribe":
                symbols = message.get("symbols", [])
                await ws_manager.unsubscribe(client_id, symbols)
                
                # Send confirmation
                response = {"type": "unsubscription_confirmed", "symbols": symbols}
                await ws_manager.send_to_client(client_id, response)
            
            elif message_type == "ping":
                # Handle ping for connection keep-alive
                response = {"type": "pong", "timestamp": datetime.now().isoformat()}
                await ws_manager.send_to_client(client_id, response)
            
    except WebSocketDisconnect:
        logger.info(f"WebSocket client {client_id} disconnected")
    except Exception as e:
        logger.error(f"WebSocket error for client {client_id}: {e}")
    finally:
        ws_manager.disconnect(client_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)