# ASX Analytics Dashboard - Development Makefile
# Provides convenient commands for common development tasks

.PHONY: help install setup start-backend start-frontend start-services stop-services test clean

# Default target
help:
	@echo "ASX Analytics Dashboard - Available Commands"
	@echo "==========================================="
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make install    - Run complete setup process"
	@echo "  make setup      - Alternative setup command"
	@echo ""
	@echo "Development:"
	@echo "  make start-backend   - Start FastAPI backend server"
	@echo "  make start-frontend  - Start React development server"
	@echo "  make start-services  - Start Docker services (Redis)"
	@echo "  make stop-services   - Stop Docker services"
	@echo ""
	@echo "Testing & Maintenance:"
	@echo "  make test       - Run API tests"
	@echo "  make clean      - Clean build artifacts"
	@echo ""
	@echo "Quick Start:"
	@echo "  make install && make start-services"
	@echo "  Then run 'make start-backend' and 'make start-frontend' in separate terminals"

# Complete installation
install:
	@echo "🚀 Installing ASX Analytics Dashboard..."
	python setup.py

setup: install

# Start backend server
start-backend:
	@echo "🐍 Starting FastAPI backend..."
	@cd backend && python -m app.main

# Start frontend development server  
start-frontend:
	@echo "⚛️ Starting React frontend..."
	@cd frontend && npm start

# Start Docker services
start-services:
	@echo "🐳 Starting Docker services..."
	docker-compose up -d
	@echo "✓ Redis is now running"

# Stop Docker services
stop-services:
	@echo "🛑 Stopping Docker services..."
	docker-compose down
	@echo "✓ Services stopped"

# Run tests
test:
	@echo "🧪 Running API tests..."
	@cd backend && python test_api.py

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	@echo "Removing Python cache files..."
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@echo "Removing Node.js artifacts..."
	@cd frontend && rm -rf node_modules/.cache 2>/dev/null || true
	@echo "Removing log files..."
	@rm -f backend/*.log 2>/dev/null || true
	@echo "✓ Cleanup complete"

# Development helpers
dev-backend:
	@echo "🔧 Starting backend in development mode..."
	@cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

dev-frontend:
	@echo "🔧 Starting frontend in development mode..."
	@cd frontend && npm run start

# Docker operations
docker-build:
	@echo "🏗️ Building Docker images..."
	docker-compose build

docker-logs:
	@echo "📋 Showing Docker logs..."
	docker-compose logs -f

# Status check
status:
	@echo "📊 System Status Check"
	@echo "====================="
	@echo ""
	@echo "Backend Health:"
	@curl -s http://localhost:8000/health 2>/dev/null || echo "❌ Backend not responding"
	@echo ""
	@echo "Frontend Status:"
	@curl -s http://localhost:3000 >/dev/null 2>&1 && echo "✓ Frontend accessible" || echo "❌ Frontend not accessible"
	@echo ""
	@echo "Docker Services:"
	@docker-compose ps 2>/dev/null || echo "❌ Docker services not running"

# Quick development setup
dev: start-services
	@echo "🏃‍♂️ Quick development setup complete!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Run 'make start-backend' in one terminal"
	@echo "2. Run 'make start-frontend' in another terminal"
	@echo "3. Open http://localhost:3000 in your browser"