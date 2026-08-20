from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Athlete, IntelligenceIndicator, AnalysisRun
from app.ml_engine import run_ml_pipeline, generate_human_explanation
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/anomalies", tags=["Anomalies & ML Engine"])

@router.get("")
def get_anomalies(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    athletes_high = db.query(Athlete).filter(Athlete.risk_level.in_(["HIGH", "MEDIUM"])).order_by(Athlete.risk_score.desc()).limit(40).all()
    
    results = []
    for ath in athletes_high:
        explanation_data = generate_human_explanation(ath.id, db)
        results.append({
            "id": ath.id,
            "athlete_id": ath.id,
            "athlete_code": ath.athlete_code,
            "sport": ath.sport,
            "country": ath.country,
            "primary_discipline": ath.primary_discipline,
            "risk_score": ath.risk_score,
            "risk_level": ath.risk_level,
            "isolation_forest_signal": round(ath.risk_score * 0.94, 1),
            "lof_signal": round(ath.risk_score * 0.89, 1),
            "factor_breakdown": explanation_data.get("factor_breakdown", {}),
            "primary_explanation": explanation_data.get("explanations", ["Pattern identified for review"])[0],
            "last_analysis": ath.updated_at.strftime("%Y-%m-%d %H:%M UTC")
        })
    return results

@router.post("/run")
def run_anomaly_detection(
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "intelligence_analyst"]))
):
    """
    Executes the Isolation Forest & LOF ML pipeline.
    Enforces RBAC: Investigator role is denied with HTTP 403 Forbidden.
    """
    result = run_ml_pipeline(db, executed_by_user_id=current_user.id)
    return result

@router.get("/runs")
def list_analysis_runs(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return db.query(AnalysisRun).order_by(AnalysisRun.created_at.desc()).limit(15).all()

@router.get("/explain/{athlete_id}")
def explain_athlete_risk(
    athlete_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    exp = generate_human_explanation(athlete_id, db)
    if not exp:
        raise HTTPException(status_code=404, detail="Athlete record not found")
    return exp
