from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.models import Athlete, Test, PerformanceRecord, IntelligenceIndicator, Investigation, Team
from app.schemas.schemas import AthleteRead, AthleteDetailRead, TestRecordRead, PerformanceRecordRead, IntelligenceIndicatorRead, InvestigationRead
from app.auth.jwt import get_current_user

router = APIRouter(prefix="/athletes", tags=["Athletes"])

@router.get("", response_model=dict)
def get_athletes(
    search: Optional[str] = None,
    sport: Optional[str] = None,
    risk_level: Optional[str] = None,
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = db.query(Athlete)

    if search:
        s = f"%{search}%"
        query = query.filter(
            or_(
                Athlete.athlete_code.ilike(s),
                Athlete.country.ilike(s),
                Athlete.primary_discipline.ilike(s)
            )
        )

    if sport and sport != "all":
        query = query.filter(Athlete.sport == sport)

    if risk_level and risk_level != "all":
        query = query.filter(Athlete.risk_level == risk_level)

    if status and status != "all":
        query = query.filter(Athlete.status == status)

    total = query.count()
    athletes = query.order_by(Athlete.risk_score.desc()).offset((page - 1) * limit).limit(limit).all()

    result = []
    for ath in athletes:
        team_name = ath.team.name if ath.team else None
        ath_dict = {
            "id": ath.id,
            "athlete_code": ath.athlete_code,
            "sport": ath.sport,
            "country": ath.country,
            "age": ath.age,
            "gender": ath.gender,
            "team_id": ath.team_id,
            "team_name": team_name,
            "primary_discipline": ath.primary_discipline,
            "status": ath.status,
            "risk_score": ath.risk_score,
            "risk_level": ath.risk_level,
            "created_at": ath.created_at,
            "updated_at": ath.updated_at
        }
        result.append(ath_dict)

    return {
        "items": result,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit
    }

@router.get("/{athlete_id}", response_model=AthleteDetailRead)
def get_athlete_by_id(
    athlete_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ath = db.query(Athlete).filter(Athlete.id == athlete_id).first()
    if not ath:
        raise HTTPException(status_code=404, detail="Athlete record not found")

    tests = db.query(Test).filter(Test.athlete_id == ath.id).order_by(Test.test_date.desc()).all()
    perfs = db.query(PerformanceRecord).filter(PerformanceRecord.athlete_id == ath.id).order_by(PerformanceRecord.event_date.desc()).all()
    indicators = db.query(IntelligenceIndicator).filter(IntelligenceIndicator.athlete_id == ath.id).order_by(IntelligenceIndicator.date_detected.desc()).all()
    inv_count = db.query(Investigation).filter(Investigation.athlete_id == ath.id).count()

    return {
        "id": ath.id,
        "athlete_code": ath.athlete_code,
        "sport": ath.sport,
        "country": ath.country,
        "age": ath.age,
        "gender": ath.gender,
        "team_id": ath.team_id,
        "team": ath.team,
        "primary_discipline": ath.primary_discipline,
        "status": ath.status,
        "risk_score": ath.risk_score,
        "risk_level": ath.risk_level,
        "created_at": ath.created_at,
        "updated_at": ath.updated_at,
        "tests": tests,
        "performance_records": perfs,
        "intelligence_indicators": indicators,
        "investigations_count": inv_count
    }

@router.get("/{athlete_id}/tests", response_model=List[TestRecordRead])
def get_athlete_tests(athlete_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    return db.query(Test).filter(Test.athlete_id == athlete_id).order_by(Test.test_date.desc()).all()

@router.get("/{athlete_id}/performance", response_model=List[PerformanceRecordRead])
def get_athlete_performance(athlete_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    return db.query(PerformanceRecord).filter(PerformanceRecord.athlete_id == athlete_id).order_by(PerformanceRecord.event_date.desc()).all()

@router.get("/{athlete_id}/intelligence", response_model=List[IntelligenceIndicatorRead])
def get_athlete_intelligence(athlete_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    return db.query(IntelligenceIndicator).filter(IntelligenceIndicator.athlete_id == athlete_id).order_by(IntelligenceIndicator.date_detected.desc()).all()
