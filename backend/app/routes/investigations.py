from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
import datetime

from app.database import get_db
from app.models.models import Investigation, InvestigationNote, EvidenceMetadata, Athlete, User, AuditLog
from app.schemas.schemas import InvestigationRead, InvestigationDetailRead, InvestigationCreate, InvestigationStatusUpdate, InvestigationNoteCreate
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/investigations", tags=["Investigations"])

@router.get("/summary")
def get_investigations_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_active = db.query(Investigation).filter(Investigation.status != "closed").count()
    high_priority = db.query(Investigation).filter(Investigation.priority == "high", Investigation.status != "closed").count()
    assigned_to_me = db.query(Investigation).filter(Investigation.assigned_investigator_id == current_user.id, Investigation.status != "closed").count()
    closed_this_month = db.query(Investigation).filter(Investigation.status == "closed").count()
    total_evidence = db.query(EvidenceMetadata).count()

    return {
        "active_investigations": total_active,
        "high_priority_reviews": high_priority,
        "assigned_to_me": assigned_to_me,
        "closed_cases": closed_this_month,
        "evidence_files": total_evidence
    }

@router.get("", response_model=List[InvestigationRead])
def get_investigations(
    search: Optional[str] = None,
    status_filter: Optional[str] = None,
    priority_filter: Optional[str] = None,
    sport_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = db.query(Investigation)

    if status_filter and status_filter != "all":
        query = query.filter(Investigation.status == status_filter)
    if priority_filter and priority_filter != "all":
        query = query.filter(Investigation.priority == priority_filter)

    invs = query.order_by(Investigation.updated_at.desc()).all()
    results = []
    for inv in invs:
        ath = db.query(Athlete).filter(Athlete.id == inv.athlete_id).first()
        if sport_filter and sport_filter != "all" and (not ath or ath.sport != sport_filter):
            continue

        if search:
            s = search.lower()
            code_match = ath and s in ath.athlete_code.lower()
            case_match = s in inv.case_number.lower()
            summary_match = s in inv.summary.lower()
            if not (code_match or case_match or summary_match):
                continue

        investigator = db.query(User).filter(User.id == inv.assigned_investigator_id).first() if inv.assigned_investigator_id else None
        results.append({
            "id": inv.id,
            "case_number": inv.case_number,
            "athlete_id": inv.athlete_id,
            "athlete_code": ath.athlete_code if ath else "ATH-00000",
            "athlete_sport": ath.sport if ath else "N/A",
            "athlete_country": ath.country if ath else "N/A",
            "priority": inv.priority,
            "status": inv.status,
            "summary": inv.summary,
            "assigned_investigator_id": inv.assigned_investigator_id,
            "assigned_investigator_name": investigator.full_name if investigator else "Unassigned",
            "risk_indicator_score": inv.risk_indicator_score,
            "created_at": inv.created_at,
            "updated_at": inv.updated_at
        })
    return results

@router.get("/{investigation_id}", response_model=InvestigationDetailRead)
def get_investigation_by_id(
    investigation_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    ath = db.query(Athlete).filter(Athlete.id == inv.athlete_id).first()
    investigator = db.query(User).filter(User.id == inv.assigned_investigator_id).first() if inv.assigned_investigator_id else None

    notes = db.query(InvestigationNote).filter(InvestigationNote.investigation_id == inv.id).order_by(InvestigationNote.created_at.desc()).all()
    notes_list = []
    for n in notes:
        author = db.query(User).filter(User.id == n.author_id).first()
        notes_list.append({
            "id": n.id,
            "investigation_id": n.investigation_id,
            "author_id": n.author_id,
            "author_name": author.full_name if author else "System User",
            "note_text": n.note_text,
            "is_confidential": n.is_confidential,
            "created_at": n.created_at
        })

    evidence = db.query(EvidenceMetadata).filter(EvidenceMetadata.investigation_id == inv.id).order_by(EvidenceMetadata.uploaded_at.desc()).all()
    evidence_list = []
    for ev in evidence:
        uploader = db.query(User).filter(User.id == ev.uploader_id).first()
        evidence_list.append({
            "id": ev.id,
            "investigation_id": ev.investigation_id,
            "uploader_id": ev.uploader_id,
            "uploader_name": uploader.full_name if uploader else "System Uploader",
            "filename": ev.filename,
            "file_type": ev.file_type,
            "file_size_bytes": ev.file_size_bytes,
            "description": ev.description,
            "uploaded_at": ev.uploaded_at
        })

    return {
        "id": inv.id,
        "case_number": inv.case_number,
        "athlete_id": inv.athlete_id,
        "athlete_code": ath.athlete_code if ath else "ATH-00000",
        "athlete_sport": ath.sport if ath else "N/A",
        "athlete_country": ath.country if ath else "N/A",
        "priority": inv.priority,
        "status": inv.status,
        "summary": inv.summary,
        "assigned_investigator_id": inv.assigned_investigator_id,
        "assigned_investigator_name": investigator.full_name if investigator else "Unassigned",
        "risk_indicator_score": inv.risk_indicator_score,
        "created_at": inv.created_at,
        "updated_at": inv.updated_at,
        "notes": notes_list,
        "evidence": evidence_list,
        "athlete": ath
    }

@router.post("", response_model=InvestigationRead)
def create_investigation(
    payload: InvestigationCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "investigator"]))
):
    ath = db.query(Athlete).filter(Athlete.id == payload.athlete_id).first()
    if not ath:
        raise HTTPException(status_code=404, detail="Athlete record not found")

    count = db.query(Investigation).count()
    case_no = f"INV-2026-{(count+1):04d}"

    inv = Investigation(
        case_number=case_no,
        athlete_id=ath.id,
        priority=payload.priority,
        status="new",
        summary=payload.summary,
        assigned_investigator_id=payload.assigned_investigator_id or current_user.id,
        risk_indicator_score=ath.risk_score
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="CREATE_INVESTIGATION",
        resource=f"Investigation {case_no}",
        result="SUCCESS",
        details=f"Created investigation case for athlete {ath.athlete_code}"
    ))
    db.commit()

    return {
        "id": inv.id,
        "case_number": inv.case_number,
        "athlete_id": inv.athlete_id,
        "athlete_code": ath.athlete_code,
        "athlete_sport": ath.sport,
        "athlete_country": ath.country,
        "priority": inv.priority,
        "status": inv.status,
        "summary": inv.summary,
        "assigned_investigator_id": inv.assigned_investigator_id,
        "assigned_investigator_name": current_user.full_name,
        "risk_indicator_score": inv.risk_indicator_score,
        "created_at": inv.created_at,
        "updated_at": inv.updated_at
    }

@router.put("/{investigation_id}/status")
@router.patch("/{investigation_id}/status")
def update_investigation_status(
    investigation_id: int,
    payload: InvestigationStatusUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "investigator"]))
):
    inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    inv.status = payload.status
    if payload.assigned_investigator_id:
        inv.assigned_investigator_id = payload.assigned_investigator_id
    inv.updated_at = datetime.datetime.utcnow()

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="UPDATE_INVESTIGATION_STATUS",
        resource=f"Investigation {inv.case_number}",
        result="SUCCESS",
        details=f"Status updated to '{payload.status}'"
    ))
    db.commit()
    return {"status": "SUCCESS", "message": f"Case {inv.case_number} status updated to {payload.status}"}

@router.post("/{investigation_id}/notes")
def add_investigation_note(
    investigation_id: int,
    payload: InvestigationNoteCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "investigator"]))
):
    inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    note = InvestigationNote(
        investigation_id=inv.id,
        author_id=current_user.id,
        note_text=payload.note_text,
        is_confidential=payload.is_confidential
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="ADD_INVESTIGATION_NOTE",
        resource=f"Investigation {inv.case_number}",
        result="SUCCESS",
        details=f"Added investigation note to case {inv.case_number}"
    ))
    db.commit()

    return {
        "id": note.id,
        "investigation_id": note.investigation_id,
        "author_id": note.author_id,
        "author_name": current_user.full_name,
        "note_text": note.note_text,
        "is_confidential": note.is_confidential,
        "created_at": note.created_at
    }

@router.post("/{investigation_id}/evidence")
def add_evidence_metadata(
    investigation_id: int,
    filename: str,
    file_type: str = "document",
    file_size_bytes: int = 150000,
    description: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "investigator"]))
):
    inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    ev = EvidenceMetadata(
        investigation_id=inv.id,
        uploader_id=current_user.id,
        filename=filename,
        file_type=file_type,
        file_size_bytes=file_size_bytes,
        description=description or "Evidence metadata uploaded for investigative review.",
        checksum=f"sha256_hash_{datetime.datetime.utcnow().timestamp()}"
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)

    db.add(AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        user_role=current_user.role,
        action="UPLOAD_EVIDENCE",
        resource=f"Investigation {inv.case_number}",
        result="SUCCESS",
        details=f"Uploaded evidence metadata {filename} to case {inv.case_number}"
    ))
    db.commit()

    return {
        "id": ev.id,
        "investigation_id": ev.investigation_id,
        "uploader_id": ev.uploader_id,
        "uploader_name": current_user.full_name,
        "filename": ev.filename,
        "file_type": ev.file_type,
        "file_size_bytes": ev.file_size_bytes,
        "description": ev.description,
        "uploaded_at": ev.uploaded_at
    }
