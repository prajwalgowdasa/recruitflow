from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import auth, candidates


@asynccontextmanager
async def lifespan(app: FastAPI):  # noqa: ARG001
    """Create database tables on startup (idempotent)."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="RecruitFlow API",
    description="AI-assisted candidate screening platform.",
    version="1.0.0",
    lifespan=lifespan,
    # Disable docs in production by setting DOCS_URL=None via env if needed
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(candidates.router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Liveness probe endpoint."""
    return {"status": "ok"}
