from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import stocks, economic
from app.utils.logging import setup_logging, get_logger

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

@app.get("/")
async def root():
    logger.info("Root endpoint accessed")
    return {"message": "ASX Analytics Dashboard API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)