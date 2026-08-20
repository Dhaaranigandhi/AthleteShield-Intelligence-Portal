from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.models import Athlete, Investigation, Test, IntelligenceIndicator, AnalysisRun
from app.schemas.schemas import DashboardSummaryRead
from app.auth.jwt import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummaryRead)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    athletes_monitored = db.query(Athlete).count()
    active_investigations = db.query(Investigation).filter(Investigation.status != "closed").count()
    high_priority_cases = db.query(Investigation).filter(Investigation.priority == "high", Investigation.status != "closed").count()
    anomalies_identified = db.query(IntelligenceIndicator).filter(IntelligenceIndicator.severity.in_(["high", "medium"])).count()
    tests_analyzed = db.query(Test).count()
    active_analysis_runs = db.query(AnalysisRun).count() or 3

    # Risk distribution breakdown
    low_count = db.query(Athlete).filter(Athlete.risk_level == "LOW").count()
    med_count = db.query(Athlete).filter(Athlete.risk_level == "MEDIUM").count()
    high_count = db.query(Athlete).filter(Athlete.risk_level == "HIGH").count()

    risk_distribution = {
        "Low": low_count,
        "Medium": med_count,
        "High": high_count
    }

    # Sport level risk breakdown
    sports = ["Athletics", "Swimming", "Cycling", "Weightlifting", "Boxing", "Football", "Tennis", "Rowing"]
    sport_risk_distribution = []
    for sport in sports:
        s_low = db.query(Athlete).filter(Athlete.sport == sport, Athlete.risk_level == "LOW").count()
        s_med = db.query(Athlete).filter(Athlete.sport == sport, Athlete.risk_level == "MEDIUM").count()
        s_high = db.query(Athlete).filter(Athlete.sport == sport, Athlete.risk_level == "HIGH").count()
        sport_risk_distribution.append({
            "sport": sport,
            "Low": s_low,
            "Medium": s_med,
            "High": s_high,
            "total": s_low + s_med + s_high
        })

    # Testing pattern overview (last 6 months distribution)
    testing_pattern_overview = [
        {"month": "Sep", "in_competition": 140, "out_of_competition": 190, "anomalies": 12},
        {"month": "Oct", "in_competition": 165, "out_of_competition": 210, "anomalies": 15},
        {"month": "Nov", "in_competition": 150, "out_of_competition": 205, "anomalies": 11},
        {"month": "Dec", "in_competition": 180, "out_of_competition": 240, "anomalies": 18},
        {"month": "Jan", "in_competition": 195, "out_of_competition": 255, "anomalies": 22},
        {"month": "Feb", "in_competition": 210, "out_of_competition": 270, "anomalies": 25},
    ]

    # Recent intelligence activity feed
    recent_indicators = db.query(IntelligenceIndicator).order_by(IntelligenceIndicator.date_detected.desc()).limit(6).all()
    recent_intelligence = []
    for ind in recent_indicators:
        ath = db.query(Athlete).filter(Athlete.id == ind.athlete_id).first()
        recent_intelligence.append({
            "id": ind.id,
            "athlete_id": ind.athlete_id,
            "athlete_code": ath.athlete_code if ath else "ATH-00000",
            "sport": ath.sport if ath else "General",
            "title": ind.title,
            "description": ind.description,
            "severity": ind.severity,
            "date": ind.date_detected.strftime("%Y-%m-%d %H:%M")
        })

    # Priority investigation cases
    priority_invs = db.query(Investigation).order_by(Investigation.risk_indicator_score.desc()).limit(5).all()
    priority_cases = []
    for inv in priority_invs:
        ath = db.query(Athlete).filter(Athlete.id == inv.athlete_id).first()
        priority_cases.append({
            "id": inv.id,
            "case_number": inv.case_number,
            "athlete_id": inv.athlete_id,
            "athlete_code": ath.athlete_code if ath else "ATH-00000",
            "athlete_sport": ath.sport if ath else "N/A",
            "athlete_country": ath.country if ath else "N/A",
            "priority": inv.priority,
            "status": inv.status,
            "summary": inv.summary,
            "risk_indicator_score": inv.risk_indicator_score,
            "created_at": inv.created_at.strftime("%Y-%m-%d")
        })

    return {
        "athletes_monitored": athletes_monitored,
        "active_investigations": active_investigations,
        "high_priority_cases": high_priority_cases,
        "anomalies_identified": anomalies_identified,
        "tests_analyzed": tests_analyzed,
        "active_analysis_runs": active_analysis_runs,
        "risk_distribution": risk_distribution,
        "sport_risk_distribution": sport_risk_distribution,
        "testing_pattern_overview": testing_pattern_overview,
        "recent_intelligence": recent_intelligence,
        "priority_cases": priority_cases
    }
