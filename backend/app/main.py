from contextlib import asynccontextmanager
import os
from pathlib import Path
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.routers import audit, chat, tickets
from database.db import init_db


def _get_cors_origins() -> list[str]:
    """Build allowed CORS origins from CORS_ORIGINS env var or local dev default."""
    raw = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    origins: list[str] = []
    for entry in raw.split(","):
        cleaned = entry.strip().rstrip("/")
        if not cleaned:
            continue
        if cleaned != "*" and not cleaned.startswith(("http://", "https://")):
            cleaned = f"https://{cleaned}"
        origins.append(cleaned)
    return origins or ["http://localhost:5173"]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Safely initialize SQLite schema and seeded departments on startup."""
    init_db()
    yield


app = FastAPI(
    title="ResolveX API",
    description=(
        "Backend API for ResolveX (Understand. Resolve. Connect.) — "
        "an AI-powered multilingual service resolution agent."
    ),
    version="0.1.0",
    lifespan=lifespan,
)

_cors_origins = _get_cors_origins()
_cors_origin_regex = os.getenv("CORS_ORIGIN_REGEX") or None

# Allow requests from the local React + Vite dev server and configured Render origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_origin_regex=_cors_origin_regex,
    allow_credentials="*" not in _cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(tickets.router)
app.include_router(audit.router)


@app.get("/", tags=["Health"])
def root() -> dict[str, str]:
    """Return basic service metadata for the ResolveX backend."""
    return {
        "service": "ResolveX API",
        "status": "running",
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return the current health status of the ResolveX backend service."""
    return {
        "status": "healthy",
        "message": "ResolveX backend is running",
    }
