from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "SYSTEM OPERATIONAL"

def test_login_demo_users():
    # Login Analyst
    res = client.post("/api/auth/login", json={"username": "analyst", "password": "analyst123"})
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["role"] == "intelligence_analyst"

    # Login Investigator
    res_inv = client.post("/api/auth/login", json={"username": "investigator", "password": "investigator123"})
    assert res_inv.status_code == 200
    assert res_inv.json()["user"]["role"] == "investigator"

    # Login Admin
    res_admin = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"})
    assert res_admin.status_code == 200
    assert res_admin.json()["user"]["role"] == "administrator"

def test_dashboard_summary():
    # Authenticate as Analyst
    token = client.post("/api/auth/login", json={"username": "analyst", "password": "analyst123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    res = client.get("/api/dashboard/summary", headers=headers)
    assert res.status_code == 200
    summary = res.json()
    assert summary["athletes_monitored"] >= 100
    assert summary["active_investigations"] > 0
    assert "risk_distribution" in summary
    assert "sport_risk_distribution" in summary

def test_athletes_list():
    token = client.post("/api/auth/login", json={"username": "analyst", "password": "analyst123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/athletes?limit=10", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert len(data["items"]) == 10
    assert data["total"] >= 100

def test_rbac_audit_logs():
    # Analyst trying to access audit logs should be forbidden (403)
    analyst_token = client.post("/api/auth/login", json={"username": "analyst", "password": "analyst123"}).json()["access_token"]
    res_forbidden = client.get("/api/audit", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res_forbidden.status_code == 403

    # Admin accessing audit logs should succeed (200)
    admin_token = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"}).json()["access_token"]
    res_ok = client.get("/api/audit", headers={"Authorization": f"Bearer {admin_token}"})
    assert res_ok.status_code == 200
    assert len(res_ok.json()) > 0
