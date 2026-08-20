from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
import datetime

from app.database import get_db
from app.models.models import AuditLog, User
from app.schemas.schemas import AuditLogRead
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/audit", tags=["Security Audit Logs"])

@router.get("/summary")
def get_audit_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["administrator"]))
):
    total = db.query(AuditLog).count()
    auth_events = db.query(AuditLog).filter(AuditLog.action.in_(["LOGIN", "LOGIN_FAILED", "LOGOUT"])).count()
    data_changes = db.query(AuditLog).filter(AuditLog.action.in_(["CREATE_INVESTIGATION", "UPDATE_INVESTIGATION_STATUS", "ADD_INVESTIGATION_NOTE", "UPLOAD_EVIDENCE", "UPLOAD_DATASET"])).count()
    ml_events = db.query(AuditLog).filter(AuditLog.action.in_(["RUN_ML_ANALYSIS", "GENERATE_REPORT"])).count()

    return {
        "total_events": total,
        "auth_events": auth_events,
        "data_changes": data_changes,
        "security_events": ml_events,
    }

@router.get("", response_model=List[AuditLogRead])
def get_audit_logs(
    role_filter: Optional[str] = None,
    action_filter: Optional[str] = None,
    severity_filter: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["administrator"]))
):
    query = db.query(AuditLog)

    if role_filter and role_filter != "all":
        query = query.filter(AuditLog.user_role == role_filter)
    if action_filter and action_filter != "all":
        query = query.filter(AuditLog.action == action_filter)
    if severity_filter and severity_filter != "all":
        query = query.filter(AuditLog.severity == severity_filter)

    logs = query.order_by(AuditLog.timestamp.desc()).all()
    results = []
    for log in logs:
        if search:
            s = search.lower()
            u_match = s in log.username.lower()
            a_match = s in log.action.lower()
            r_match = s in log.resource.lower()
            if not (u_match or a_match or r_match):
                continue

        results.append(log)

    return results[:limit]
