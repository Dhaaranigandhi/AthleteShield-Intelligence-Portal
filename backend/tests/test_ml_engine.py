from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.ml_engine import extract_athlete_features, run_ml_pipeline, generate_human_explanation
from app.models.models import Athlete

client = TestClient(app)

def test_ml_pipeline_execution():
    db = SessionLocal()
    try:
        athletes = db.query(Athlete).limit(10).all()
        assert len(athletes) > 0

        # Feature Extraction Test
        df_features, metadata = extract_athlete_features(db, athletes)
        assert not df_features.empty
        assert "bio_mean" in df_features.columns
        assert "perf_mean" in df_features.columns
        assert len(metadata) == len(athletes)

        # Full ML Pipeline Test
        res = run_ml_pipeline(db, executed_by_user_id=1)
        assert res["status"] == "SUCCESS"
        assert res["items_analyzed"] >= 100
        assert "run_code" in res

        # Explainability Test
        exp = generate_human_explanation(athletes[0].id, db)
        assert "investigation_risk_indicator" in exp
        assert "factor_breakdown" in exp
        assert "explanations" in exp
        assert "doping" not in " ".join(exp["explanations"]).lower()

    finally:
        db.close()

def test_anomalies_run_rbac():
    # 1. Analyst login (Allowed)
    analyst_token = client.post("/api/auth/login", json={"username": "analyst", "password": "analyst123"}).json()["access_token"]
    res_analyst = client.post("/api/anomalies/run", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res_analyst.status_code == 200
    assert res_analyst.json()["status"] == "SUCCESS"

    # 2. Investigator login (Forbidden 403)
    inv_token = client.post("/api/auth/login", json={"username": "investigator", "password": "investigator123"}).json()["access_token"]
    res_inv = client.post("/api/anomalies/run", headers={"Authorization": f"Bearer {inv_token}"})
    assert res_inv.status_code == 403
