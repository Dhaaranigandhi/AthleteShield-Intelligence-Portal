from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import datetime

from app.config import settings
from app.database import engine, Base, get_db

# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AthleteShield Intelligence Portal API - Anti-Doping & Investigation Decision Support Platform"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routes import auth, dashboard, athletes, investigations, anomalies, network, reports, datasets, audit, users, settings as settings_router

# Register API routers under /api
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(athletes.router, prefix=settings.API_V1_STR)
app.include_router(investigations.router, prefix=settings.API_V1_STR)
app.include_router(anomalies.router, prefix=settings.API_V1_STR)
app.include_router(network.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(datasets.router, prefix=settings.API_V1_STR)
app.include_router(audit.router, prefix=settings.API_V1_STR)
app.include_router(users.router, prefix=settings.API_V1_STR)
app.include_router(settings_router.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "status": "OPERATIONAL",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "ethical_disclaimer": "Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."
    }

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    return {
        "status": "SYSTEM OPERATIONAL",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "database": "CONNECTED",
        "version": settings.VERSION
    }
