import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserRead"

class LoginRequest(BaseModel):
    username: str
    password: str

class UserRead(BaseModel):
    id: int
    username: str
    email: str
    role: str
    full_name: str
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Team & Competition Schemas
class TeamRead(BaseModel):
    id: int
    name: str
    sport: str
    country: str
    coach_name: Optional[str] = None
    medical_advisor: Optional[str] = None

    class Config:
        from_attributes = True

class CompetitionRead(BaseModel):
    id: int
    name: str
    sport: str
    location: str
    tier: str

    class Config:
        from_attributes = True

# Test & Performance Schemas
class TestRecordRead(BaseModel):
    id: int
    test_code: str
    athlete_id: int
    test_type: str
    test_date: datetime.datetime
    testing_authority: str
    biological_variance_score: float
    interval_days: int
    status: str

    class Config:
        from_attributes = True

class PerformanceRecordRead(BaseModel):
    id: int
    athlete_id: int
    event_name: str
    performance_value: float
    performance_unit: str
    baseline_variance_pct: float
    event_date: datetime.datetime

    class Config:
        from_attributes = True

# Intelligence Indicator Schema
class IntelligenceIndicatorRead(BaseModel):
    id: int
    athlete_id: int
    indicator_type: str
    score: float
    title: str
    description: str
    severity: str
    date_detected: datetime.datetime

    class Config:
        from_attributes = True

# Athlete Schemas
class AthleteRead(BaseModel):
    id: int
    athlete_code: str
    sport: str
    country: str
    age: int
    gender: str
    team_id: Optional[int] = None
    team_name: Optional[str] = None
    primary_discipline: str
    status: str
    risk_score: float
    risk_level: str
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class AthleteDetailRead(AthleteRead):
    team: Optional[TeamRead] = None
    tests: List[TestRecordRead] = []
    performance_records: List[PerformanceRecordRead] = []
    intelligence_indicators: List[IntelligenceIndicatorRead] = []
    investigations_count: int = 0

# Investigation Schemas
class InvestigationNoteRead(BaseModel):
    id: int
    investigation_id: int
    author_id: int
    author_name: str
    note_text: str
    is_confidential: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class EvidenceMetadataRead(BaseModel):
    id: int
    investigation_id: int
    uploader_id: int
    uploader_name: str
    filename: str
    file_type: str
    file_size_bytes: int
    description: Optional[str] = None
    uploaded_at: datetime.datetime

    class Config:
        from_attributes = True

class InvestigationRead(BaseModel):
    id: int
    case_number: str
    athlete_id: int
    athlete_code: str
    athlete_sport: str
    athlete_country: str
    priority: str
    status: str
    summary: str
    assigned_investigator_id: Optional[int] = None
    assigned_investigator_name: Optional[str] = None
    risk_indicator_score: float
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class InvestigationDetailRead(InvestigationRead):
    notes: List[InvestigationNoteRead] = []
    evidence: List[EvidenceMetadataRead] = []
    athlete: AthleteRead

class InvestigationCreate(BaseModel):
    athlete_id: int
    priority: str = "medium"
    summary: str
    assigned_investigator_id: Optional[int] = None

class InvestigationStatusUpdate(BaseModel):
    status: str
    assigned_investigator_id: Optional[int] = None

class InvestigationNoteCreate(BaseModel):
    note_text: str
    is_confidential: bool = False

# Network Graph Schemas
class NetworkNodeSchema(BaseModel):
    id: str
    label: str
    type: str
    risk_level: Optional[str] = None
    sport: Optional[str] = None

class NetworkEdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    label: str
    strength: float

class NetworkDataRead(BaseModel):
    nodes: List[NetworkNodeSchema]
    edges: List[NetworkEdgeSchema]

# Dashboard Summary Schema
class DashboardSummaryRead(BaseModel):
    athletes_monitored: int
    active_investigations: int
    high_priority_cases: int
    anomalies_identified: int
    tests_analyzed: int
    active_analysis_runs: int
    risk_distribution: dict
    sport_risk_distribution: list
    testing_pattern_overview: list
    recent_intelligence: list
    priority_cases: list

# Audit & Dataset Schemas
class AuditLogRead(BaseModel):
    id: int
    username: str
    user_role: str
    action: str
    resource: str
    result: str
    ip_address: str
    details: Optional[str] = None
    timestamp: datetime.datetime

    class Config:
        from_attributes = True

class DatasetRead(BaseModel):
    id: int
    name: str
    filename: str
    row_count: int
    column_count: int
    valid_records: int
    invalid_records: int
    status: str
    uploaded_at: datetime.datetime

    class Config:
        from_attributes = True

class DatasetVersionRead(BaseModel):
    id: int
    dataset_id: int
    version_number: int
    filename: str
    row_count: int
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class ReportRead(BaseModel):
    id: int
    report_code: str
    title: str
    report_type: str
    status: str
    confidentiality: str
    content_json: Optional[str] = None
    created_by_id: int
    created_by_name: Optional[str] = "System User"
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class ReportCreate(BaseModel):
    title: str
    report_type: str
    confidentiality: Optional[str] = "CONFIDENTIAL"
    subject_id: Optional[int] = None

class SystemSettingRead(BaseModel):
    id: int
    key: str
    value: str
    description: Optional[str] = None
    category: str

    class Config:
        from_attributes = True
