from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ResolveX API",
    description=(
        "Backend API for ResolveX (Understand. Resolve. Connect.) — "
        "an AI-powered multilingual service resolution agent."
    ),
    version="0.1.0",
)

# Allow requests from the local React + Vite frontend dev server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return the current health status of the ResolveX backend service."""
    return {
        "status": "healthy",
        "message": "ResolveX backend is running",
    }
