import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.config import PROJECT_NAME, API_V1_PREFIX, SCREENSHOTS_DIR, IS_VERCEL
from backend.database import SessionLocal, ACTIVE_DB_TYPE
from backend.services.seed_service import init_db
from backend.routers import (
    overview,
    patients,
    doctors,
    appointments,
    admissions,
    billing,
    analytics
)

logger = logging.getLogger("uvicorn.info")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database tables are created and seeded
    logger.info(f"Initializing database using {ACTIVE_DB_TYPE} engine...")
    db = SessionLocal()
    try:
        # On Vercel, seed a responsive lightweight set for rapid cold-starts
        seed_limit = 150 if IS_VERCEL else 1500
        init_db(db, max_records_to_seed=seed_limit)
        logger.info(f"Database initialized with {seed_limit} records and ready!")
    except Exception as e:
        logger.error(f"Error during database initialization: {e}")
    finally:
        db.close()
    yield
    logger.info("Healthcare API backend shutting down.")

app = FastAPI(
    title=PROJECT_NAME,
    description="Enterprise Healthcare Management and Analytics API",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend applications
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount screenshots directory for analytical static charts if available
try:
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)
    app.mount("/screenshots", StaticFiles(directory=str(SCREENSHOTS_DIR)), name="screenshots")
except Exception as e:
    logger.warning(f"Static screenshots directory could not be mounted: {e}")

# Register routers
app.include_router(overview.router, prefix=API_V1_PREFIX)
app.include_router(patients.router, prefix=API_V1_PREFIX)
app.include_router(doctors.router, prefix=API_V1_PREFIX)
app.include_router(appointments.router, prefix=API_V1_PREFIX)
app.include_router(admissions.router, prefix=API_V1_PREFIX)
app.include_router(billing.router, prefix=API_V1_PREFIX)
app.include_router(analytics.router, prefix=API_V1_PREFIX)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": PROJECT_NAME,
        "database_engine": ACTIVE_DB_TYPE,
        "environment": "Vercel" if IS_VERCEL else "Standard"
    }

@app.get("/")
def root():
    return {
        "message": f"Welcome to the {PROJECT_NAME} API",
        "documentation": "/docs",
        "health": "/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
