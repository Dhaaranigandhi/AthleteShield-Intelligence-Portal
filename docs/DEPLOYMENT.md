# AthleteShield Intelligence Portal — Production Deployment Guide

## 1. Local Development Setup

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

---

## 2. Docker & Nginx Production Deployment

### Quick Production Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### Container Services
1. **`backend`**: FastAPI ASGI server executing on Python 3.11 container.
2. **`nginx`**: Reverse proxy handling SSL termination, SPA route fallbacks, and static asset caching.
