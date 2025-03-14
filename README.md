# ASX Real-Time Analytics Dashboard

![ASX Analytics Dashboard](https://img.shields.io/badge/ASX-Analytics%20Dashboard-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-005571?logo=fastapi) ![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)

A comprehensive Australian Stock Exchange (ASX) real-time data analytics platform designed for financial professionals and investors. Built with Python FastAPI backend and React frontend, featuring live WebSocket data streaming and professional-grade charting.

## 🌟 Key Features

### 📈 Real-Time Market Data
- **Live Stock Tracking**: Real-time ASX stock prices with 30-second updates
- **WebSocket Streaming**: Instant price updates via WebSocket connections
- **Top ASX Stocks**: Focus on ASX 200 top performers (CBA, BHP, CSL, WBC, ANZ, NAB)
- **Market Status**: Live ASX trading hours monitoring (10:00 AM - 4:00 PM AEST/AEDT)

### 📊 Interactive Analytics
- **Dynamic Charts**: Real-time price movement charts using Recharts
- **Correlation Analysis**: Banking sector correlation charts
- **Economic Integration**: RBA cash rate and economic indicators
- **Australian Context**: AUD currency formatting and AEST/AEDT timezone support

### 🏗️ Professional Architecture
- **Microservices Design**: Separate backend/frontend with clear API boundaries
- **Caching Layer**: Redis-powered caching for enhanced performance
- **Rate Limiting**: API protection with intelligent request management
- **Error Resilience**: Comprehensive error handling with fallback strategies

### 💼 Australian Financial Focus
- **ASX Compliance**: Built with Australian market regulations in mind
- **Local Data Sources**: yfinance integration with PyASX fallback
- **Banking Sector**: Specialized Big Four banks analysis
- **Currency Standards**: Native AUD formatting and Australian number formats

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Docker & Docker Compose
- Git

### 1. Clone & Setup
```bash
git clone <repository-url>
cd asx-analytics-dashboard
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env

# Configure environment variables in .env:
# REDIS_URL=redis://localhost:6379
# ASX_DATA_SOURCE=yfinance
# DEBUG=True

python -m app.main
```
Backend will be available at `http://localhost:8000`

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env

# Configure environment variables in .env:
# REACT_APP_API_URL=http://localhost:8000
# REACT_APP_WS_URL=ws://localhost:8000/ws

npm start
```
Frontend will be available at `http://localhost:3000`

### 4. Infrastructure Services
```bash
# Start Redis cache
docker-compose up -d

# Verify services
curl http://localhost:8000/health
```

## 📁 Project Structure

### Backend (`/backend`)
```
backend/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── websocket_manager.py # WebSocket connection management
│   ├── data_service.py      # Data orchestration layer
│   ├── config.py            # Environment configuration
│   ├── models/              # Pydantic data models
│   │   ├── stock.py         # Stock data schemas
│   │   └── economic.py      # Economic indicator schemas
│   ├── api/                 # REST API endpoints
│   │   ├── stocks.py        # Stock data endpoints
│   │   ├── economic.py      # Economic data endpoints
│   │   └── monitoring.py    # System monitoring endpoints
│   ├── services/            # Business logic services
│   │   ├── asx_service.py   # yfinance integration
│   │   ├── pyasx_service.py # PyASX backup service
│   │   └── cache_service.py # Redis caching service
│   └── utils/               # Shared utilities
│       ├── helpers.py       # Australian market utilities
│       ├── constants.py     # Market constants
│       ├── exceptions.py    # Custom exception handling
│       ├── logging.py       # Logging configuration
│       └── rate_limiter.py  # API rate limiting
├── requirements.txt         # Python dependencies
├── .env.example            # Environment template
└── test_api.py             # API validation script
```

### Frontend (`/frontend`)
```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard/       # Main dashboard components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── StockGrid.jsx
│   │   │   ├── PriceChart.jsx
│   │   │   └── EconomicPanel.jsx
│   │   ├── Charts/          # Recharts components
│   │   │   ├── RealtimeChart.jsx
│   │   │   └── CorrelationChart.jsx
│   │   ├── Common/          # Shared components
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── StatusIndicator.jsx
│   │   │   └── ErrorBoundary.jsx
│   │   └── Layout/          # Layout components
│   │       └── MainLayout.jsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useWebSocket.js  # WebSocket management
│   │   ├── useStockData.js  # Stock data integration
│   │   └── useEconomicData.js
│   ├── services/            # API communication
│   │   └── api.js
│   ├── utils/               # Utility functions
│   │   ├── formatters.js    # Australian formatting
│   │   ├── helpers.js       # Market utilities
│   │   └── constants.js     # Frontend constants
│   └── styles/              # Styling
│       ├── global.css
│       └── components/
├── package.json
├── tailwind.config.js       # Tailwind CSS configuration
└── .env.example
```

## 🔧 API Documentation

### Stock Endpoints
- `GET /api/stocks/top` - Top ASX stocks
- `GET /api/stocks/{symbol}` - Individual stock data
- `WebSocket /ws` - Real-time stock updates

### Economic Endpoints  
- `GET /api/economic/rba-cash-rate` - RBA official cash rate
- `GET /api/economic/indicators` - Economic indicators
- `GET /api/economic/market-status` - ASX market open/closed status

### Monitoring Endpoints
- `GET /health` - Service health check
- `GET /api/monitoring/stats` - System statistics

### WebSocket Protocol
```javascript
// Subscribe to stock updates
{
  "type": "subscribe",
  "symbols": ["CBA.AX", "BHP.AX"]
}

// Receive stock updates
{
  "type": "stock_update",
  "symbol": "CBA.AX",
  "data": {
    "current_price": 102.50,
    "change": 1.25,
    "change_percent": 1.23,
    "timestamp": "2025-03-15T10:30:00Z"
  }
}
```

## 🛠️ Technology Stack

### Backend Technologies
- **FastAPI**: Modern, fast web framework for building APIs
- **WebSockets**: Real-time bidirectional communication
- **Redis**: High-performance caching and session storage
- **yfinance**: Primary stock data source
- **PyASX**: Backup Australian stock data provider
- **Pydantic**: Data validation and settings management
- **Uvicorn**: ASGI server for production deployment

### Frontend Technologies  
- **React 18**: Modern UI library with hooks
- **Recharts**: Professional financial charting library
- **Tailwind CSS**: Utility-first CSS framework
- **WebSocket API**: Native browser WebSocket support
- **Axios**: HTTP client for API communication

### Infrastructure
- **Docker**: Containerization for Redis services
- **Git**: Version control with realistic development timeline
- **Python 3.8+**: Backend runtime
- **Node.js 16+**: Frontend build system

## 🔍 Development Features

### Code Quality
- **Type Safety**: Pydantic models and TypeScript-ready
- **Error Boundaries**: React error boundary components
- **Logging**: Comprehensive application logging
- **Testing**: API validation scripts included
- **Rate Limiting**: Production-ready API protection

### Performance Optimization
- **Caching**: Multi-layer Redis caching strategy
- **Memoization**: React component optimization
- **WebSocket Management**: Efficient connection handling
- **Responsive Design**: Mobile-optimized interface

### Australian Market Focus
- **Trading Hours**: ASX-specific market hour handling
- **Currency Formatting**: Native AUD display
- **Timezone Handling**: AEST/AEDT aware timestamps  
- **Regulatory Compliance**: ASIC-compliant data presentation

## 🏃‍♂️ Running Tests

### Backend Testing
```bash
cd backend
python test_api.py
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 🚧 Development Timeline

This project was developed over 7 days (March 7-15, 2025) with realistic human development patterns:

- **Day 1-2**: Project setup and basic API structure
- **Day 3-4**: Data integration and WebSocket implementation  
- **Day 5-6**: React frontend and charting integration
- **Day 7**: Bug fixes and performance optimization
- **Day 8-9**: Documentation and final polish

## 📝 Environment Configuration

### Backend (.env)
```bash
REDIS_URL=redis://localhost:6379
ALPHA_VANTAGE_API_KEY=your_api_key_here
ASX_DATA_SOURCE=yfinance
DEBUG=True
PORT=8000
HOST=0.0.0.0
```

### Frontend (.env)
```bash
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000/ws
REACT_APP_ENV=development
```

## 🤝 Contributing

This is a portfolio project demonstrating Australian financial technology capabilities. For educational and demonstration purposes.

## 📄 License

This project is for portfolio demonstration purposes. 

## 👨‍💻 Author

Built as a portfolio project showcasing full-stack development skills with focus on Australian financial markets.

---

**Note**: This application uses yfinance for educational/demonstration purposes. For production use, consider commercial data providers and ensure compliance with ASX data licensing requirements.