import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(30), nullable=False, default="intelligence_analyst") # administrator, investigator, intelligence_analyst
    full_name = Column(String(100), nullable=False)
    avatar_url = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    investigations_assigned = relationship("Investigation", back_populates="assigned_investigator")
    notes_authored = relationship("InvestigationNote", back_populates="author")
    evidence_uploaded = relationship("EvidenceMetadata", back_populates="uploader")
    audit_logs = relationship("AuditLog", back_populates="user")
    datasets_uploaded = relationship("Dataset", back_populates="uploaded_by")
    reports_created = relationship("Report", back_populates="created_by")


class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    sport = Column(String(50), nullable=False, index=True)
    country = Column(String(50), nullable=False)
    coach_name = Column(String(100), nullable=True)
    medical_advisor = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    athletes = relationship("Athlete", back_populates="team")


class Competition(Base):
    __tablename__ = "competitions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    sport = Column(String(50), nullable=False, index=True)
    location = Column(String(100), nullable=False)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    tier = Column(String(30), default="International") # Olympic, International, National
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    tests = relationship("Test", back_populates="competition")
    performance_records = relationship("PerformanceRecord", back_populates="competition")


class Athlete(Base):
    __tablename__ = "athletes"

    id = Column(Integer, primary_key=True, index=True)
    athlete_code = Column(String(20), unique=True, index=True, nullable=False) # e.g. ATH-00102
    sport = Column(String(50), nullable=False, index=True)
    country = Column(String(50), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(String(10), nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
    primary_discipline = Column(String(100), nullable=False)
    status = Column(String(30), default="Active")
    risk_score = Column(Float, default=15.0) # 0 to 100
    risk_level = Column(String(20), default="LOW") # LOW, MEDIUM, HIGH
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    team = relationship("Team", back_populates="athletes")
    tests = relationship("Test", back_populates="athlete", cascade="all, delete-orphan")
    performance_records = relationship("PerformanceRecord", back_populates="athlete", cascade="all, delete-orphan")
    intelligence_indicators = relationship("IntelligenceIndicator", back_populates="athlete", cascade="all, delete-orphan")
    investigations = relationship("Investigation", back_populates="athlete")


class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True, index=True)
    test_code = Column(String(30), unique=True, index=True, nullable=False)
    athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=True)
    test_type = Column(String(30), nullable=False) # in_competition, out_of_competition
    test_date = Column(DateTime, nullable=False)
    testing_authority = Column(String(100), nullable=False)
    biological_variance_score = Column(Float, default=0.0)
    interval_days = Column(Integer, default=30)
    status = Column(String(30), default="Completed")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    athlete = relationship("Athlete", back_populates="tests")
    competition = relationship("Competition", back_populates="tests")


class PerformanceRecord(Base):
    __tablename__ = "performance_records"

    id = Column(Integer, primary_key=True, index=True)
    athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=True)
    event_name = Column(String(100), nullable=False)
    performance_value = Column(Float, nullable=False)
    performance_unit = Column(String(20), nullable=False) # seconds, meters, points, kg
    baseline_variance_pct = Column(Float, default=0.0)
    event_date = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    athlete = relationship("Athlete", back_populates="performance_records")
    competition = relationship("Competition", back_populates="performance_records")


class IntelligenceIndicator(Base):
    __tablename__ = "intelligence_indicators"

    id = Column(Integer, primary_key=True, index=True)
    athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)
    indicator_type = Column(String(30), nullable=False) # biological, performance, testing_pattern, historical, network
    score = Column(Float, nullable=False)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String(20), default="medium") # low, medium, high
    date_detected = Column(DateTime, default=datetime.datetime.utcnow)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    athlete = relationship("Athlete", back_populates="intelligence_indicators")


class Investigation(Base):
    __tablename__ = "investigations"

    id = Column(Integer, primary_key=True, index=True)
    case_number = Column(String(30), unique=True, index=True, nullable=False) # e.g. INV-0001
    athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)
    priority = Column(String(20), default="medium") # low, medium, high
    status = Column(String(30), default="new") # new, under_review, investigation, additional_analysis, closed
    summary = Column(Text, nullable=False)
    assigned_investigator_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    risk_indicator_score = Column(Float, default=50.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    athlete = relationship("Athlete", back_populates="investigations")
    assigned_investigator = relationship("User", back_populates="investigations_assigned")
    notes = relationship("InvestigationNote", back_populates="investigation", cascade="all, delete-orphan")
    evidence = relationship("EvidenceMetadata", back_populates="investigation", cascade="all, delete-orphan")


class InvestigationNote(Base):
    __tablename__ = "investigation_notes"

    id = Column(Integer, primary_key=True, index=True)
    investigation_id = Column(Integer, ForeignKey("investigations.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    note_text = Column(Text, nullable=False)
    is_confidential = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    investigation = relationship("Investigation", back_populates="notes")
    author = relationship("User", back_populates="notes_authored")


class EvidenceMetadata(Base):
    __tablename__ = "evidence_metadata"

    id = Column(Integer, primary_key=True, index=True)
    investigation_id = Column(Integer, ForeignKey("investigations.id"), nullable=False)
    uploader_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)
    checksum = Column(String(64), nullable=True)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

    investigation = relationship("Investigation", back_populates="evidence")
    uploader = relationship("User", back_populates="evidence_uploaded")


class Relationship(Base):
    __tablename__ = "relationships"

    id = Column(Integer, primary_key=True, index=True)
    source_type = Column(String(30), nullable=False) # athlete, coach, team, medical_advisor, investigation
    source_id = Column(String(50), nullable=False)
    source_name = Column(String(100), nullable=False)
    target_type = Column(String(30), nullable=False)
    target_id = Column(String(50), nullable=False)
    target_name = Column(String(100), nullable=False)
    relationship_type = Column(String(50), nullable=False) # teammate, coached_by, medical_advisor, subject_of_investigation
    strength = Column(Float, default=1.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    filename = Column(String(255), nullable=False)
    row_count = Column(Integer, default=0)
    column_count = Column(Integer, default=0)
    valid_records = Column(Integer, default=0)
    invalid_records = Column(Integer, default=0)
    status = Column(String(30), default="uploaded") # uploaded, validating, valid, invalid, processing, processed, failed, archived
    uploaded_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

    uploaded_by = relationship("User", back_populates="datasets_uploaded")
    versions = relationship("DatasetVersion", back_populates="dataset", cascade="all, delete-orphan")


class DatasetVersion(Base):
    __tablename__ = "dataset_versions"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)
    version_number = Column(Integer, default=1)
    filename = Column(String(255), nullable=False)
    row_count = Column(Integer, default=0)
    status = Column(String(30), default="valid")
    checksum = Column(String(64), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    dataset = relationship("Dataset", back_populates="versions")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_code = Column(String(50), unique=True, index=True, nullable=False) # e.g. RPT-2026-0001
    title = Column(String(255), nullable=False)
    report_type = Column(String(50), nullable=False) # executive_summary, athlete_dossier, investigation_brief, risk_summary, monthly_intelligence
    status = Column(String(30), default="GENERATED") # DRAFT, GENERATED, REVIEW, APPROVED, ARCHIVED
    confidentiality = Column(String(30), default="CONFIDENTIAL")
    content_json = Column(Text, nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    created_by = relationship("User", back_populates="reports_created")


class AnalysisRun(Base):
    __tablename__ = "analysis_runs"

    id = Column(Integer, primary_key=True, index=True)
    run_code = Column(String(50), unique=True, index=True, nullable=False)
    algorithm_used = Column(String(50), nullable=False) # isolation_forest, lof, composite
    items_analyzed = Column(Integer, default=0)
    anomalies_detected = Column(Integer, default=0)
    parameters = Column(Text, nullable=True)
    executed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    username = Column(String(50), nullable=False)
    user_role = Column(String(30), nullable=False)
    action = Column(String(100), nullable=False)
    resource = Column(String(100), nullable=False)
    result = Column(String(30), default="SUCCESS")
    severity = Column(String(20), default="INFO") # INFO, NOTICE, WARNING, CRITICAL
    ip_address = Column(String(45), default="127.0.0.1")
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="audit_logs")


class SystemSetting(Base):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True, nullable=False)
    value = Column(Text, nullable=False)
    description = Column(String(255), nullable=True)
    category = Column(String(50), default="general")
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
