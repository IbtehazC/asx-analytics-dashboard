import asyncio
import json
from typing import Dict, Set, List
from datetime import datetime
from fastapi import WebSocket, WebSocketDisconnect
from app.data_service import data_service
from app.utils.logging import get_logger
from app.utils.constants import ASX_TOP_10

logger = get_logger("websocket_manager")

class WebSocketManager:
    """Manages WebSocket connections and real-time data broadcasting"""
    
    def __init__(self):
        # Active connections: client_id -> WebSocket
        self.active_connections: Dict[str, WebSocket] = {}
        
        # Client subscriptions: client_id -> set of symbols
        self.subscriptions: Dict[str, Set[str]] = {}
        
        # Symbol subscribers: symbol -> set of client_ids
        self.symbol_subscribers: Dict[str, Set[str]] = {}
        
        # Background task for data updates
        self.update_task = None
        self.is_running = False
    
    async def connect(self, websocket: WebSocket, client_id: str):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        self.active_connections[client_id] = websocket
        self.subscriptions[client_id] = set()
        
        logger.info(f"Client {client_id} connected. Total connections: {len(self.active_connections)}")
        
        # Start background update task if not already running
        if not self.is_running and len(self.active_connections) > 0:
            self.start_data_updates()
    
    def disconnect(self, client_id: str):
        """Handle client disconnection"""
        if client_id in self.active_connections:
            # Remove from active connections
            del self.active_connections[client_id]
            
            # Clean up subscriptions
            if client_id in self.subscriptions:
                for symbol in self.subscriptions[client_id]:
                    if symbol in self.symbol_subscribers:
                        self.symbol_subscribers[symbol].discard(client_id)
                        if not self.symbol_subscribers[symbol]:
                            del self.symbol_subscribers[symbol]
                
                del self.subscriptions[client_id]
            
            logger.info(f"Client {client_id} disconnected. Total connections: {len(self.active_connections)}")
            
            # Stop background task if no connections
            if len(self.active_connections) == 0:
                self.stop_data_updates()
    
    async def subscribe(self, client_id: str, symbols: List[str]):
        """Subscribe client to stock symbols"""
        if client_id not in self.subscriptions:
            return
        
        for symbol in symbols:
            # Add to client subscriptions
            self.subscriptions[client_id].add(symbol)
            
            # Add to symbol subscribers
            if symbol not in self.symbol_subscribers:
                self.symbol_subscribers[symbol] = set()
            self.symbol_subscribers[symbol].add(client_id)
        
        logger.info(f"Client {client_id} subscribed to {symbols}")
        
        # Send initial data for subscribed symbols
        await self.send_initial_data(client_id, symbols)
    
    async def unsubscribe(self, client_id: str, symbols: List[str]):
        """Unsubscribe client from stock symbols"""
        if client_id not in self.subscriptions:
            return
        
        for symbol in symbols:
            # Remove from client subscriptions
            self.subscriptions[client_id].discard(symbol)
            
            # Remove from symbol subscribers
            if symbol in self.symbol_subscribers:
                self.symbol_subscribers[symbol].discard(client_id)
                if not self.symbol_subscribers[symbol]:
                    del self.symbol_subscribers[symbol]
        
        logger.info(f"Client {client_id} unsubscribed from {symbols}")
    
    async def send_initial_data(self, client_id: str, symbols: List[str]):
        """Send initial data for symbols to a specific client"""
        try:
            stocks_data = await data_service.get_multiple_stocks(symbols)
            
            for symbol, data in stocks_data.items():
                if data:
                    message = {
                        "type": "stock_update",
                        "symbol": symbol,
                        "data": {
                            "symbol": data.symbol,
                            "company_name": data.company_name,
                            "current_price": data.current_price,
                            "change": data.change,
                            "change_percent": data.change_percent,
                            "volume": data.volume,
                            "market_cap": data.market_cap,
                            "market_status": data.market_status,
                            "timestamp": data.timestamp.isoformat(),
                            "sector": data.sector,
                            "industry": data.industry
                        }
                    }
                    await self.send_to_client(client_id, message)
        
        except Exception as e:
            logger.error(f"Error sending initial data to {client_id}: {e}")
    
    async def send_to_client(self, client_id: str, message: dict):
        """Send message to a specific client"""
        if client_id in self.active_connections:
            try:
                websocket = self.active_connections[client_id]
                await websocket.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error sending message to {client_id}: {e}")
                self.disconnect(client_id)
    
    async def broadcast_to_symbol_subscribers(self, symbol: str, message: dict):
        """Broadcast message to all clients subscribed to a symbol"""
        if symbol in self.symbol_subscribers:
            disconnected_clients = []
            
            for client_id in self.symbol_subscribers[symbol]:
                try:
                    await self.send_to_client(client_id, message)
                except Exception as e:
                    logger.error(f"Error broadcasting to {client_id}: {e}")
                    disconnected_clients.append(client_id)
            
            # Clean up disconnected clients
            for client_id in disconnected_clients:
                self.disconnect(client_id)
    
    def start_data_updates(self):
        """Start background task for data updates"""
        if not self.is_running:
            self.is_running = True
            self.update_task = asyncio.create_task(self.data_update_loop())
            logger.info("Started real-time data update loop")
    
    def stop_data_updates(self):
        """Stop background task for data updates"""
        if self.is_running and self.update_task:
            self.is_running = False
            self.update_task.cancel()
            logger.info("Stopped real-time data update loop")
    
    async def data_update_loop(self):
        """Background loop to fetch and broadcast stock updates"""
        while self.is_running:
            try:
                # Get all subscribed symbols
                subscribed_symbols = set()
                for symbols in self.subscriptions.values():
                    subscribed_symbols.update(symbols)
                
                if subscribed_symbols:
                    # Fetch updated data
                    stocks_data = await data_service.get_multiple_stocks(list(subscribed_symbols))
                    
                    # Broadcast updates
                    for symbol, data in stocks_data.items():
                        if data:
                            message = {
                                "type": "stock_update",
                                "symbol": symbol,
                                "data": {
                                    "symbol": data.symbol,
                                    "company_name": data.company_name,
                                    "current_price": data.current_price,
                                    "change": data.change,
                                    "change_percent": data.change_percent,
                                    "volume": data.volume,
                                    "market_cap": data.market_cap,
                                    "market_status": data.market_status,
                                    "timestamp": data.timestamp.isoformat(),
                                    "sector": data.sector,
                                    "industry": data.industry
                                }
                            }
                            await self.broadcast_to_symbol_subscribers(symbol, message)
                
                # Wait 30 seconds before next update
                await asyncio.sleep(30)
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in data update loop: {e}")
                await asyncio.sleep(10)  # Wait before retrying

# Global WebSocket manager instance
ws_manager = WebSocketManager()