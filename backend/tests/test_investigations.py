from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_investigations_list_and_summary():
    # Login as Investigator
    token = client.post("/api/auth/login", json={"username": "investigator", "password": "investigator123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Summary Stats Check
    res_summary = client.get("/api/investigations/summary", headers=headers)
    assert res_summary.status_code == 200
    stats = res_summary.json()
    assert "active_investigations" in stats
    assert "evidence_files" in stats

    # List Check
    res_list = client.get("/api/investigations", headers=headers)
    assert res_list.status_code == 200
    invs = res_list.json()
    assert len(invs) > 0
    assert "case_number" in invs[0]

def test_investigation_detail_notes_and_evidence():
    token = client.post("/api/auth/login", json={"username": "investigator", "password": "investigator123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Get first case
    invs = client.get("/api/investigations", headers=headers).json()
    case_id = invs[0]["id"]

    # Detail view check
    res_detail = client.get(f"/api/investigations/{case_id}", headers=headers)
    assert res_detail.status_code == 200
    detail = res_detail.json()
    assert detail["id"] == case_id
    assert "notes" in detail
    assert "evidence" in detail

    # Add Note
    res_note = client.post(
        f"/api/investigations/{case_id}/notes",
        json={"note_text": "Pytest automated investigation note test.", "is_confidential": False},
        headers=headers
    )
    assert res_note.status_code == 200
    assert res_note.json()["note_text"] == "Pytest automated investigation note test."

    # Add Evidence Metadata
    res_ev = client.post(
        f"/api/investigations/{case_id}/evidence",
        params={"filename": "lab_report_pytest.pdf", "file_type": "document", "file_size_bytes": 180000, "description": "Pytest evidence upload test."},
        headers=headers
    )
    assert res_ev.status_code == 200
    assert res_ev.json()["filename"] == "lab_report_pytest.pdf"

def test_investigation_status_update_and_rbac():
    # Login Investigator
    inv_token = client.post("/api/auth/login", json={"username": "investigator", "password": "investigator123"}).json()["access_token"]
    invs = client.get("/api/investigations", headers={"Authorization": f"Bearer {inv_token}"}).json()
    case_id = invs[0]["id"]

    # Update Status
    res_update = client.patch(
        f"/api/investigations/{case_id}/status",
        json={"status": "under_review"},
        headers={"Authorization": f"Bearer {inv_token}"}
    )
    assert res_update.status_code == 200
    assert res_update.json()["status"] == "SUCCESS"

    # Report Generation Test
    res_report = client.get(f"/api/reports/investigation/{case_id}", headers={"Authorization": f"Bearer {inv_token}"})
    assert res_report.status_code == 200
    assert "mandatory_disclaimer" in res_report.json()
