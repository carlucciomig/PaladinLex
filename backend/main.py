"""
PALADIN LEX — Backend API
FastAPI application entry point
"""
import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from routers import analysis

load_dotenv()

# Logging
logging.basicConfig(
    level=getattr(logging, os.getenv("LOG_LEVEL", "INFO")),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("paladin_lex")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🛡️  Paladin Lex backend avviato")
    logger.info(f"   Anthropic API: {'✅ configurata' if os.getenv('ANTHROPIC_API_KEY') else '❌ MANCANTE'}")
    yield
    logger.info("Paladin Lex backend in chiusura")


app = FastAPI(
    title="Paladin Lex API",
    description="Backend per la consulenza legale AI",
    version="0.1.0-beta",
    lifespan=lifespan,
)

# CORS
cors_origins = ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Routers
app.include_router(analysis.router, prefix="/api/v1", tags=["analysis"])


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "paladin-lex-backend",
        "version": "0.1.0-beta",
        "ai_configured": bool(os.getenv("ANTHROPIC_API_KEY")),
    }
