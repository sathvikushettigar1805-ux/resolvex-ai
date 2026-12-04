from contextlib import asynccontextmanager
from pathlib import Path
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.routers import audit, chat, tickets
from database.db import init_db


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

# Allow requests from the local React + Vite frontend dev server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(tickets.router)
app.include_router(audit.router)


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return the current health status of the ResolveX backend service."""
    return {
        "status": "healthy",
        "message": "ResolveX backend is running",
    }
