import datetime
import random
import bcrypt
from sqlalchemy.orm import Session

from app.database import engine, Base, SessionLocal
from app.models.models import (
    User, Team, Competition, Athlete, Test, PerformanceRecord, 
    IntelligenceIndicator, Investigation, InvestigationNote, 
    EvidenceMetadata, Relationship, Dataset, AuditLog, SystemSetting, Report, DatasetVersion
)

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Check if users exist
        if db.query(User).count() > 0:
            print("Database already contains data. Skipping full re-seeding.")
            return

        print("Seeding synthetic Athletes, Tests, Cases, Reports, Datasets, Audit Logs, and Settings...")

        # 1. Users
        admin_user = User(
            username="admin",
            email="admin@athleteshield.org",
            hashed_password=hash_password("admin123"),
            role="administrator",
            full_name="Chief Executive Director",
            avatar_url="/images/avatars/admin.png"
        )
        investigator_user = User(
            username="investigator",
            email="investigator@athleteshield.org",
            hashed_password=hash_password("investigator123"),
            role="investigator",
            full_name="Lead Intelligence Investigator",
            avatar_url="/images/avatars/investigator.png"
        )
        analyst_user = User(
            username="analyst",
            email="analyst@athleteshield.org",
            hashed_password=hash_password("analyst123"),
            role="intelligence_analyst",
            full_name="Senior Data Scientist & Analyst",
            avatar_url="/images/avatars/analyst.png"
        )
        db.add_all([admin_user, investigator_user, analyst_user])
        db.commit()

        # 2. Teams
        sports = ["Athletics", "Swimming", "Cycling", "Weightlifting", "Boxing", "Football", "Tennis", "Rowing"]
        countries = ["USA", "GBR", "GER", "FRA", "AUS", "JPN", "KEN", "ETH", "JAM", "ITA", "CAN", "ESP"]
        
        teams = []
        for s in sports:
            for c in countries[:4]:
                t = Team(
                    name=f"{c} National {s} Elite Team",
                    sport=s,
                    country=c,
                    coach_name=f"Coach {c}-{s[:3]}",
                    medical_advisor=f"Dr. {c} Medical Advisor"
                )
                teams.append(t)
        db.add_all(teams)
        db.commit()

        # 3. Competitions
        competitions = [
            Competition(name="World Athletics Championships 2025", sport="Athletics", location="Tokyo, JPN", start_date=datetime.datetime(2025, 8, 15), end_date=datetime.datetime(2025, 8, 25), tier="International"),
            Competition(name="World Aquatics Championship 2025", sport="Swimming", location="Fukuoka, JPN", start_date=datetime.datetime(2025, 7, 10), end_date=datetime.datetime(2025, 7, 20), tier="International"),
            Competition(name="Grand Tour Velodrome Stage 2025", sport="Cycling", location="Paris, FRA", start_date=datetime.datetime(2025, 6, 1), end_date=datetime.datetime(2025, 6, 21), tier="International"),
            Competition(name="International Weightlifting Championship", sport="Weightlifting", location="Tashkent, UZB", start_date=datetime.datetime(2025, 9, 5), end_date=datetime.datetime(2025, 9, 12), tier="International"),
        ]
        db.add_all(competitions)
        db.commit()

        # 4. Athletes (120 Synthetic Athletes)
        disciplines = {
            "Athletics": ["100m Sprint", "400m Hurdles", "Marathon", "800m Run", "Long Jump"],
            "Swimming": ["100m Freestyle", "200m Butterfly", "400m IM"],
            "Cycling": ["Individual Pursuit", "Road Stage", "Sprint"],
            "Weightlifting": ["81kg Snatch & Jerk", "102kg Division"],
            "Boxing": ["Middleweight", "Heavyweight"],
            "Football": ["Midfield", "Forward"],
            "Tennis": ["Singles", "Doubles"],
            "Rowing": ["Single Sculls", "Coxless Four"]
        }

        athletes = []
        for i in range(1, 121):
            s = random.choice(sports)
            c = random.choice(countries)
            team_match = [t for t in teams if t.sport == s and t.country == c]
            team_id = team_match[0].id if team_match else None
            
            risk_score = round(random.uniform(5.0, 95.0), 1)
            risk_level = "HIGH" if risk_score >= 70.0 else ("MEDIUM" if risk_score >= 40.0 else "LOW")

            a = Athlete(
                athlete_code=f"ATH-{(i):05d}",
                sport=s,
                country=c,
                age=random.randint(19, 36),
                gender=random.choice(["Male", "Female"]),
                team_id=team_id,
                primary_discipline=random.choice(disciplines[s]),
                status="Active",
                risk_score=risk_score,
                risk_level=risk_level
            )
            athletes.append(a)
        db.add_all(athletes)
        db.commit()

        # 5. Tests (1180 Records)
        tests = []
        for a in athletes:
            num_tests = random.randint(5, 15)
            base_date = datetime.datetime(2024, 1, 1)
            for t_idx in range(num_tests):
                days_ahead = t_idx * random.randint(14, 45)
                test_date = base_date + datetime.timedelta(days=days_ahead)
                bio_score = round(random.uniform(0.1, 4.5), 2)
                if a.risk_score > 65.0:
                    bio_score = round(random.uniform(2.5, 8.5), 2)

                t = Test(
                    test_code=f"TST-{a.id:04d}-{(t_idx+1):03d}",
                    athlete_id=a.id,
                    competition_id=random.choice(competitions).id if random.random() > 0.4 else None,
                    test_type=random.choice(["in_competition", "out_of_competition"]),
                    test_date=test_date,
                    testing_authority=f"WADA-Accredited Lab {a.country}",
                    biological_variance_score=bio_score,
                    interval_days=random.randint(10, 60),
                    status="Completed"
                )
                tests.append(t)
        db.add_all(tests)
        db.commit()

        # 6. Performance Records (748 Records)
        perf_records = []
        for a in athletes:
            for p_idx in range(random.randint(4, 9)):
                var_pct = round(random.uniform(-2.5, 12.5), 1)
                if a.risk_score > 70.0:
                    var_pct = round(random.uniform(8.0, 24.0), 1)

                pr = PerformanceRecord(
                    athlete_id=a.id,
                    competition_id=random.choice(competitions).id,
                    event_name=a.primary_discipline,
                    performance_value=round(random.uniform(9.8, 120.0), 2),
                    performance_unit="seconds" if "Sprint" in a.primary_discipline or "Run" in a.primary_discipline else "points",
                    baseline_variance_pct=var_pct,
                    event_date=datetime.datetime(2025, random.randint(1, 12), random.randint(1, 28))
                )
                perf_records.append(pr)
        db.add_all(perf_records)
        db.commit()

        # 7. Intelligence Indicators (103 Records)
        high_risk_athletes = [a for a in athletes if a.risk_level == "HIGH"]
        indicators = []
        for a in high_risk_athletes:
            ind1 = IntelligenceIndicator(
                athlete_id=a.id,
                indicator_type="biological",
                score=round(random.uniform(2.5, 5.0), 2),
                title="Haematological Variance Deviation",
                description="Haemoglobin baseline deviation exceeding normal longitudinal parameters across 3 consecutive out-of-competition tests.",
                severity="high"
            )
            ind2 = IntelligenceIndicator(
                athlete_id=a.id,
                indicator_type="performance",
                score=round(random.uniform(2.0, 4.5), 2),
                title="Unseasonable Performance Surge",
                description="Sudden 14.2% improvement in peak power output compared to established multi-year seasonal baseline.",
                severity="medium"
            )
            indicators.extend([ind1, ind2])
        db.add_all(indicators)
        db.commit()

        # 8. Investigation Cases (25 Cases)
        investigations = []
        for idx, a in enumerate(high_risk_athletes[:25]):
            inv = Investigation(
                case_number=f"INV-2026-{(idx+1):04d}",
                athlete_id=a.id,
                priority="high" if a.risk_score > 80.0 else "medium",
                status=random.choice(["new", "under_review", "investigation", "additional_analysis", "closed"]),
                summary=f"Analytical risk priority review initiated for athlete {a.athlete_code} following detected biological longitudinal marker variance and out-of-competition testing interval gap.",
                assigned_investigator_id=investigator_user.id,
                risk_indicator_score=a.risk_score
            )
            investigations.append(inv)
        db.add_all(investigations)
        db.commit()

        # 9. Investigation Notes & Evidence
        notes = []
        evidence = []
        for inv in investigations:
            note = InvestigationNote(
                investigation_id=inv.id,
                author_id=investigator_user.id,
                note_text="Initial analytical review complete. Requested secondary laboratory re-analysis of longitudinal serum markers.",
                is_confidential=False
            )
            notes.append(note)

            ev = EvidenceMetadata(
                investigation_id=inv.id,
                uploader_id=investigator_user.id,
                filename=f"wada_lab_dossier_{inv.case_number}.pdf",
                file_type="document",
                file_size_bytes=random.randint(120000, 450000),
                description="WADA Accredited Laboratory analytical dossier attachment.",
                checksum=f"sha256_hash_mock_{(inv.id):04d}"
            )
            evidence.append(ev)
        db.add_all(notes)
        db.add_all(evidence)
        db.commit()

        # 10. Reports (Phase 6)
        reports = [
            Report(
                report_code="RPT-2026-0001",
                title="Executive Intelligence Summary — Q1 2026",
                report_type="executive_summary",
                status="APPROVED",
                confidentiality="RESTRICTED",
                content_json='{"summary":"Quarterly intelligence summary of high-priority analytical indicators across international federations."}',
                created_by_id=admin_user.id
            ),
            Report(
                report_code="RPT-2026-0002",
                title="Biological Marker Variance Analysis — Track & Field",
                report_type="biological_trend",
                status="GENERATED",
                confidentiality="CONFIDENTIAL",
                content_json='{"summary":"Longitudinal haematological profile analysis of endurance track athletes."}',
                created_by_id=analyst_user.id
            ),
            Report(
                report_code="RPT-2026-0003",
                title="Investigation Case Brief — INV-2026-0001",
                report_type="investigation_brief",
                status="GENERATED",
                confidentiality="CONFIDENTIAL",
                content_json='{"summary":"Official investigation case briefing for authorized analytical review."}',
                created_by_id=investigator_user.id
            )
        ]
        db.add_all(reports)
        db.commit()

        # 11. Datasets (Phase 6)
        datasets = [
            Dataset(
                name="WADA International Testing Master Catalog 2025",
                filename="wada_testing_master_2025.csv",
                row_count=1240,
                column_count=14,
                valid_records=1235,
                invalid_records=5,
                status="processed",
                uploaded_by_id=admin_user.id
            ),
            Dataset(
                name="Global Biological Passport Serum Baseline Dataset",
                filename="global_biological_passport_2025.csv",
                row_count=850,
                column_count=18,
                valid_records=850,
                invalid_records=0,
                status="processed",
                uploaded_by_id=analyst_user.id
            )
        ]
        db.add_all(datasets)
        db.commit()

        # 12. System Settings (Phase 6)
        settings = [
            SystemSetting(key="platform_name", value="AthleteShield Intelligence Portal", category="general", description="Official enterprise application name"),
            SystemSetting(key="weight_biological", value="0.30", category="intelligence_engine", description="Biological pattern weight in risk score"),
            SystemSetting(key="weight_performance", value="0.20", category="intelligence_engine", description="Performance pattern weight in risk score"),
            SystemSetting(key="weight_testing", value="0.15", category="intelligence_engine", description="Testing pattern gap weight in risk score"),
            SystemSetting(key="weight_historical", value="0.15", category="intelligence_engine", description="Historical case indicator weight in risk score"),
            SystemSetting(key="weight_network", value="0.20", category="intelligence_engine", description="Network relationship weight in risk score"),
            SystemSetting(key="risk_threshold_high", value="70.0", category="intelligence_engine", description="Minimum composite score for HIGH risk level"),
            SystemSetting(key="risk_threshold_medium", value="40.0", category="intelligence_engine", description="Minimum composite score for MEDIUM risk level"),
        ]
        db.add_all(settings)
        db.commit()

        # 13. Audit Logs (Phase 6)
        audit_logs = [
            AuditLog(user_id=admin_user.id, username="admin", user_role="administrator", action="SYSTEM_INITIALIZATION", resource="Database Engine", result="SUCCESS", severity="INFO", details="Seeded database with synthetic intelligence records."),
            AuditLog(user_id=analyst_user.id, username="analyst", user_role="intelligence_analyst", action="RUN_ML_ANALYSIS", resource="Scikit-Learn ML Engine", result="SUCCESS", severity="INFO", details="Executed Isolation Forest and Local Outlier Factor pipeline."),
            AuditLog(user_id=investigator_user.id, username="investigator", user_role="investigator", action="CREATE_INVESTIGATION", resource="Case INV-2026-0001", result="SUCCESS", severity="INFO", details="Created investigation review case for ATH-00001."),
        ]
        db.add_all(audit_logs)
        db.commit()

        print("Database seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
