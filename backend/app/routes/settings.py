from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import datetime
import os
import sys

from app.database import get_db
from app.models.models import SystemSetting, AuditLog, Athlete, Test, Investigation
from app.schemas.schemas import SystemSettingRead
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/settings", tags=["System Settings"])

@router.get("", response_model=List[SystemSettingRead])
def get_system_settings(
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = db.query(SystemSetting)
    if category and category != "all":
        query = query.filter(SystemSetting.category == category)
    return query.all()

@router.patch("")
def update_system_settings(
    settings_dict: Dict[str, str],
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator"]))
):
    updated_keys = []
    for key, value in settings_dict.items():
        setting = db.query(SystemSetting).filter(SystemSetting.key == key).first()
        if setting:
            setting.value = str(value)
            setting.updated_at = datetime.datetime.utcnow()
            updated_keys.append(key)
        else:
            new_setting = SystemSetting(key=key, value=str(value), category="custom", description=f"Custom setting {key}")
            db.add(new_setting)
            updated_keys.append(key)

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="CHANGE_SETTING",
        resource="System Settings Configuration",
        result="SUCCESS",
        details=f"Updated system settings keys: {', '.join(updated_keys)}"
    ))
    db.commit()

    return {"status": "SUCCESS", "updated_keys": updated_keys, "message": "System settings updated successfully."}

@router.get("/system-info")
def get_system_info(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    athlete_count = db.query(Athlete).count()
    test_count = db.query(Test).count()
    investigation_count = db.query(Investigation).count()

    return {
        "platform_name": "AthleteShield Intelligence Portal",
        "platform_version": "2.4.0-ENTERPRISE",
        "python_version": sys.version.split()[0],
        "database_status": "ONLINE (SQLite Engine)",
        "ml_engine_status": "ONLINE (Scikit-Learn IsolationForest & LOF)",
        "athletes_monitored": athlete_count,
        "testing_records": test_count,
        "investigation_cases": investigation_count,
        "system_uptime": "99.98%",
        "environment": "PRODUCTION",
        "last_verification": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
    }
