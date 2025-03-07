# ASX Real-Time Analytics Dashboard

Australian Stock Exchange (ASX) real-time data analytics platform with Python FastAPI backend and React frontend.

## Features

- Real-time ASX stock data monitoring
- WebSocket-based live updates
- Australian market-specific features
- Economic indicators integration
- Interactive charts and analytics

## Quick Start

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
python -m app.main
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

### Docker Services

```bash
docker-compose up -d  # Start Redis
```

## Tech Stack

- **Backend**: FastAPI, WebSockets, Redis
- **Frontend**: React, Recharts, Tailwind CSS
- **Data**: yfinance, PyASX
- **Infrastructure**: Docker, Redis

## Development Status

🚧 **In Development** - This project is being actively developed.