import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from contextlib import asynccontextmanager

from app.api.routes import router
from app.services.queue_service import task_queue

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start queue system
    await task_queue.start()
    yield
    # Shutdown: Stop queue system
    await task_queue.stop()

app = FastAPI(
    title="Docera AI API",
    description="Document Intelligence & AI-Powered Analysis Platform with Queue System",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "PLEXI API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "PLEXI - The Knowledge Network"}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )