from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
import datetime
import json

from app.database import get_db
from app.models.models import Report, User, AuditLog, Investigation, Athlete, Test, IntelligenceIndicator
from app.schemas.schemas import ReportRead, ReportCreate
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/reports", tags=["Intelligence Reports"])

@router.get("", response_model=List[ReportRead])
def get_reports(
    report_type: Optional[str] = None,
    status_filter: Optional[str] = None,
    confidentiality: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = db.query(Report)

    if report_type and report_type != "all":
        query = query.filter(Report.report_type == report_type)
    if status_filter and status_filter != "all":
        query = query.filter(Report.status == status_filter)
    if confidentiality and confidentiality != "all":
        query = query.filter(Report.confidentiality == confidentiality)

    reports = query.order_by(Report.updated_at.desc()).all()
    results = []
    for r in reports:
        creator = db.query(User).filter(User.id == r.created_by_id).first()
        results.append({
            "id": r.id,
            "report_code": r.report_code,
            "title": r.title,
            "report_type": r.report_type,
            "status": r.status,
            "confidentiality": r.confidentiality,
            "content_json": r.content_json,
            "created_by_id": r.created_by_id,
            "created_by_name": creator.full_name if creator else "System User",
            "created_at": r.created_at,
            "updated_at": r.updated_at
        })
    return results

@router.get("/{report_id}", response_model=ReportRead)
def get_report_by_id(
    report_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    r = db.query(Report).filter(Report.id == report_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Intelligence report not found")

    creator = db.query(User).filter(User.id == r.created_by_id).first()
    return {
        "id": r.id,
        "report_code": r.report_code,
        "title": r.title,
        "report_type": r.report_type,
        "status": r.status,
        "confidentiality": r.confidentiality,
        "content_json": r.content_json,
        "created_by_id": r.created_by_id,
        "created_by_name": creator.full_name if creator else "System User",
        "created_at": r.created_at,
        "updated_at": r.updated_at
    }

@router.post("", response_model=ReportRead)
def create_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "intelligence_analyst", "investigator"]))
):
    count = db.query(Report).count()
    code = f"RPT-2026-{(count+1):04d}"

    content = {
        "summary": f"Analytical intelligence briefing document generated for {payload.title}.",
        "created_at": datetime.datetime.utcnow().isoformat(),
        "disclaimer": "INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION. Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."
    }

    report = Report(
        report_code=code,
        title=payload.title,
        report_type=payload.report_type,
        status="GENERATED",
        confidentiality=payload.confidentiality or "CONFIDENTIAL",
        content_json=json.dumps(content),
        created_by_id=current_user.id
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="GENERATE_REPORT",
        resource=f"Report {code}",
        result="SUCCESS",
        details=f"Generated report '{payload.title}' ({payload.report_type})"
    ))
    db.commit()

    return {
        "id": report.id,
        "report_code": report.report_code,
        "title": report.title,
        "report_type": report.report_type,
        "status": report.status,
        "confidentiality": report.confidentiality,
        "content_json": report.content_json,
        "created_by_id": report.created_by_id,
        "created_by_name": current_user.full_name,
        "created_at": report.created_at,
        "updated_at": report.updated_at
    }

@router.get("/investigation/{investigation_id}")
def get_investigation_brief_report(
    investigation_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    ath = db.query(Athlete).filter(Athlete.id == inv.athlete_id).first()
    indicators = db.query(IntelligenceIndicator).filter(IntelligenceIndicator.athlete_id == inv.athlete_id).all()

    return {
        "report_type": "investigation_brief",
        "title": f"Official Investigation Case Briefing — {inv.case_number}",
        "confidentiality": "CONFIDENTIAL / RESTRICTED",
        "generated_at": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "case_info": {
            "case_number": inv.case_number,
            "status": inv.status,
            "priority": inv.priority,
            "risk_indicator_score": inv.risk_indicator_score,
            "summary": inv.summary
        },
        "athlete_info": {
            "athlete_code": ath.athlete_code if ath else "N/A",
            "sport": ath.sport if ath else "N/A",
            "country": ath.country if ath else "N/A",
            "primary_discipline": ath.primary_discipline if ath else "N/A"
        },
        "analytical_indicators": [
            {
                "type": ind.indicator_type,
                "title": ind.title,
                "description": ind.description,
                "score": ind.score
            } for ind in indicators
        ],
        "mandatory_disclaimer": "INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION. Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."
    }
