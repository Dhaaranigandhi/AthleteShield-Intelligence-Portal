from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_reports_api():
    # Login Admin
    token = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # List reports
    res_list = client.get("/api/reports", headers=headers)
    assert res_list.status_code == 200
    reports = res_list.json()
    assert len(reports) > 0

    # Create report
    res_create = client.post(
        "/api/reports",
        json={"title": "Pytest Automated Intelligence Report", "report_type": "executive_summary", "confidentiality": "RESTRICTED"},
        headers=headers
    )
    assert res_create.status_code == 200
    assert res_create.json()["title"] == "Pytest Automated Intelligence Report"

def test_datasets_api():
    token = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # List datasets
    res_list = client.get("/api/datasets", headers=headers)
    assert res_list.status_code == 200
    datasets = res_list.json()
    assert len(datasets) > 0

    # Upload dataset
    res_upload = client.post(
        "/api/datasets/upload",
        params={"name": "Pytest Dataset Ingest", "filename": "pytest_testing_data.csv"},
        headers=headers
    )
    assert res_upload.status_code == 200
    assert res_upload.json()["status"] == "SUCCESS"

    # Preview rows
    ds_id = datasets[0]["id"]
    res_preview = client.get(f"/api/datasets/{ds_id}/preview", headers=headers)
    assert res_preview.status_code == 200
    assert "rows" in res_preview.json()

def test_audit_and_settings_api():
    token = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Audit summary
    res_audit_sum = client.get("/api/audit/summary", headers=headers)
    assert res_audit_sum.status_code == 200
    assert "total_events" in res_audit_sum.json()

    # Settings list
    res_settings = client.get("/api/settings", headers=headers)
    assert res_settings.status_code == 200

    # Settings update
    res_update = client.patch(
        "/api/settings",
        json={"weight_biological": "0.30", "weight_performance": "0.20"},
        headers=headers
    )
    assert res_update.status_code == 200
    assert res_update.json()["status"] == "SUCCESS"

    # System info
    res_sys = client.get("/api/settings/system-info", headers=headers)
    assert res_sys.status_code == 200
    assert res_sys.json()["platform_name"] == "AthleteShield Intelligence Portal"
