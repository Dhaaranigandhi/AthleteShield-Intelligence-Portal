# AthleteShield Intelligence Portal — System Architecture Document

## 1. High-Level Architecture Overview

```mermaid
graph TD
    Client[React 19 SPA Frontend] -->|REST APIs + JWT Header| Gateway[Nginx Reverse Proxy]
    Gateway -->|/api/v1| FastAPI[FastAPI Backend Engine]
    FastAPI -->|ORM Data Access| DB[(SQLite / PostgreSQL DB)]
    FastAPI -->|ML Feature Pipelines| MLEngine[Scikit-Learn ML Engine]
    MLEngine -->|Isolation Forest & LOF Scores| DB
```

The AthleteShield Intelligence Portal is constructed as a decoupled, multi-tier enterprise web application architecture.

- **Frontend Tier:** React 19 single-page application built with TypeScript, Vite, Tailwind CSS, TanStack Query, Framer Motion, and Recharts.
- **API Tier:** FastAPI (Python) service routing asynchronous REST requests, handling OAuth2 JWT bearer authentication, enforcing RBAC authorization, and emitting structured operational audit trails.
- **Machine Learning Engine:** Built with Scikit-Learn. Derives feature matrices for all monitored athletes, executing Isolation Forest anomaly detection and Local Outlier Factor density checks to generate normalized composite **Investigation Risk Indicator** scores (0–100) and human-readable explainability breakdowns.
- **Database Layer:** SQLAlchemy 2.0 ORM interface connecting SQLite (development) or PostgreSQL (production).

---

## 2. Component Hierarchy & Module Mapping

```
/backend
├── app/
│   ├── auth/         # OAuth2 JWT authentication & direct bcrypt hashing
│   ├── models/       # 15 SQLAlchemy 2.0 ORM relational models
│   ├── routes/       # FastAPI REST routers (auth, dashboard, athletes, investigations, anomalies, network, reports, datasets, audit, settings)
│   ├── schemas/      # Pydantic V2 data validation schemas
│   ├── ml_engine.py  # Isolation Forest & LOF anomaly detector
│   └── seed.py       # Relational synthetic database seeder
```

```
/frontend
├── src/
│   ├── components/   # Application shell (Sidebar, Navbar, EthicalDisclaimerBanner, CommandPalette, Skeletons)
│   ├── context/      # AuthContext provider
│   ├── pages/        # 11 Enterprise Workspaces
│   ├── services/     # Axios API service handlers
│   └── types/        # TypeScript interfaces
```
