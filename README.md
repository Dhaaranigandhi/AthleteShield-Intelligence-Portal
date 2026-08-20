# ATHLETESHIELD INTELLIGENCE PORTAL
## Sports Integrity Intelligence & Investigation Platform

> **ETHICAL COMPLIANCE DIRECTIVE**
> **INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION**
> *Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation.*

---

## 1. Executive Summary

**AthleteShield Intelligence Portal** is a production-grade sports integrity intelligence, Investigation Case Management, and decision-support web application.

The platform processes longitudinal testing records, performance volatility indicators, biological marker variance, historical indicators, and entity relationships to prioritize athletes for authorized investigative review using machine learning anomaly detection (**Isolation Forest** and **Local Outlier Factor**).

---

## 2. Platform Architecture & Modules

### Application Workspaces
1. **Executive Command Center (`/dashboard`):** Real-time KPI telemetry, risk distribution charts, priority case queues, and activity timelines.
2. **Athlete Intelligence Directory (`/athletes`):** Searchable athlete registry with sport/country/risk filters, dossier links, and card/table views.
3. **Athlete Intelligence Dossier (`/athletes/:id`):** Multi-panel profile featuring explainability factor breakdown, biological variance trends, performance timelines, and event logs.
4. **ML Risk & Anomalies Engine (`/anomalies`):** 7-step Framer Motion animated pipeline, Isolation Forest & LOF comparison tables, and RBAC control.
5. **Relationship Network Intelligence (`/network`):** Multi-entity relationship graph mapping connections between athletes, coaches, teams, medical advisors, and cases.
6. **Investigation Command Center (`/investigations`):** 5-stage Kanban board (`NEW REVIEW`, `TRIAGE`, `ACTIVE INVESTIGATION`, `EVIDENCE REVIEW`, `CLOSED`) and table list views.
7. **Investigation Case Workspace (`/investigations/:id`):** 6-tab workspace for case overview, notes, evidence metadata uploads, timeline events, and status workflow transitions.
8. **Printable Official Investigation Brief (`/reports/investigation/:id`):** Confidential briefings with print CSS formatting.
9. **Intelligence Reports Suite (`/reports` & `/reports/:id`):** Report creation workspace and document viewer.
10. **Dataset Operations Management (`/datasets` & `/datasets/:id`):** CSV dataset ingest, validation, version tracking, and row previews.
11. **Security Audit Logs (`/audit`):** Immutable operational audit log command center with multi-filters and event inspection drawer.
12. **System Configuration Center (`/settings`):** ML factor weight tuning sliders with 100% total validation and system health telemetry.

---

## 3. Demo Credentials & RBAC Roles

| Username | Password | Role | Description |
|---|---|---|---|
| `admin` | `admin123` | `administrator` | Full system access, audit logs, settings updates, dataset ingest |
| `investigator` | `investigator123` | `investigator` | Case management, notes, evidence metadata upload, briefing export |
| `analyst` | `analyst123` | `intelligence_analyst` | Dossier analysis, ML anomaly execution, network graph analysis |

---

## 4. Quick Start & Startup Instructions

### Prerequisites
- Python 3.11+
- Node.js 20+

### Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python -c "from app.seed import seed_database; seed_database()"
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Docker Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```
Link : https://athleteshield-intelligence-frontend.onrender.com/
Prototype URL : https://drive.google.com/file/d/1trtMjdaDJ_eatTobyrLF6mpwM-rX9M10/view?usp=drive_link
