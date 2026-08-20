# AthleteShield Intelligence Portal — Phase 7 UI/UX Audit & Hardening Roadmap

## 1. Current Architecture Assessment
- **Frontend Stack:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Axios, Recharts, Framer Motion, Lucide Icons.
- **Backend Stack:** Python 3.14, FastAPI, SQLAlchemy 2.0 ORM, SQLite database (`athleteshield.db`), direct bcrypt password verification, OAuth2 JWT bearer tokens, Scikit-Learn ML engine (`IsolationForest`, `LocalOutlierFactor`).
- **Database & Data Population:** 15 SQLAlchemy ORM models populated with synthetic data:
  - 120 Athletes (`ATH-00001` .. `ATH-00120`)
  - 1,180 Testing records
  - 748 Performance records
  - 103 Intelligence indicators
  - 25 Investigation cases (`INV-2026-0001` .. `INV-2026-0025`)
  - 3 Reports (`RPT-2026-0001` .. `RPT-2026-0003`)
  - 2 Datasets (`DS-2026-0001` & `DS-2026-0002`)
  - 8 System Settings
  - 3 Security Audit Log entries
- **Verified Code Integrity:** All 13 Pytest backend unit tests pass (`13 passed in 6.67s`). Frontend production build compiles with zero errors (`✓ built in 48.21s`).

---

## 2. Existing Reusable Component System
- `HeroSection.tsx` — Reusable banner component integrating dark green gradient, visual artwork overlay, title, subtitle, and badges.
- `StatusBadge.tsx` — Non-accusatory risk indicator level badges (`LOW`, `MEDIUM`, `HIGH`).
- `EthicalDisclaimerBanner.tsx` — Top ethical notice banner: `"INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION"`.
- `AppLayout.tsx`, `Sidebar.tsx`, `Navbar.tsx` — Application shell with role badges, live clock, system health indicator, search, and navigation controls.

---

## 3. UI Inconsistencies & Gaps Identified
1. **Command Palette (`Ctrl + K`):** Global search exists in Navbar, but quick command keyboard navigation modal (`Ctrl + K`) needs dedicated component integration.
2. **Skeleton Loading States:** Replace generic text spinners with skeleton placeholders (`SkeletonCard`, `SkeletonTable`, `SkeletonChart`, `SkeletonProfile`, `SkeletonTimeline`, `SkeletonHero`).
3. **Empty States & Error Boundaries:** Standardize empty state views with contextual illustrations and "RETRY" actions for failed network requests.
4. **Visual Imagery Integration:** Ensure cinematic SVG/webp assets are used consistently across empty states, hero sections, and workspace panels.

---

## 4. Security & Hardening Gaps
1. **Upload File Validation:** Strengthen MIME type, extension, size (10MB max), and SHA-256 checksum verification in dataset and evidence upload handlers.
2. **Security Headers & CORS:** Add strict security headers (Content Security Policy, X-Frame-Options, X-Content-Type-Options) in FastAPI middleware and Nginx.
3. **Rate Limiting & Input Sanitization:** Prevent path traversal in file parameters and sanitize search text.

---

## 5. Deployment & Containerization Gaps
1. `Dockerfile`: Multi-stage build for FastAPI backend and Vite frontend static compilation.
2. `docker-compose.yml` & `docker-compose.prod.yml`: Multi-container production setup with Nginx reverse proxy.
3. `nginx/nginx.conf`: SPA fallback, `/api` proxying, gzip compression, security headers, and static caching.
4. `.env.example` & `.env.production.example`: Environment variable templates.

---

## 6. Complete Documentation Roadmap
1. `README.md` (Updated master project documentation)
2. `docs/ARCHITECTURE.md` (System architecture diagram & data flow)
3. `docs/SECURITY.md` (Security architecture, RBAC rules, ethical safeguards)
4. `docs/DEPLOYMENT.md` (Production deployment guide with Docker & Nginx)
5. `docs/API.md` (REST API documentation)
6. `docs/UI_SYSTEM.md` (Design system tokens & component guide)

---

## 7. Implementation Priority Plan

```mermaid
graph TD
    A[Step 1: Global UI Design System & Skeletons] --> B[Step 2: Command Palette Ctrl+K & Navbar Shell]
    B --> C[Step 3: Backend Security Hardening]
    C --> D[Step 4: Docker & Nginx Production Packaging]
    D --> E[Step 5: Enterprise Documentation Suite]
    E --> F[Step 6: Automated Pytest & Build Verification]
```
