# AthleteShield Intelligence Portal — Security Architecture & Ethical Safeguards

## 1. Security Architecture & Controls

### Authentication
- **Mechanism:** OAuth2 JWT Bearer Tokens with HS256 signature validation.
- **Expiration:** 60 minutes default access token lifetime.
- **Password Hashing:** Direct `bcrypt` password hashing with salt rounds.

### Role-Based Access Control (RBAC)
FastAPI dependencies enforce strict endpoint role restrictions:

| Role | Dashboard | Athletes | Cases | ML Execution | Reports | Datasets | Audit Logs | Settings Update |
|---|---|---|---|---|---|---|---|---|
| `administrator` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `investigator` | ✓ | ✓ | ✓ | ✗ (403) | ✓ | ✓ | ✗ (403) | ✗ (403) |
| `intelligence_analyst` | ✓ | ✓ | Read Only | ✓ | ✓ | ✓ | ✗ (403) | ✗ (403) |

### Audit Logging
- Every sensitive operation (`LOGIN`, `CREATE_INVESTIGATION`, `UPDATE_INVESTIGATION_STATUS`, `ADD_INVESTIGATION_NOTE`, `UPLOAD_EVIDENCE`, `UPLOAD_DATASET`, `RUN_ML_ANALYSIS`, `GENERATE_REPORT`, `CHANGE_SETTING`) generates an append-only `AuditLog` record.

---

## 2. Non-Negotiable Ethical Compliance Policy

The platform operates strictly as an analytical decision-support tool. It **NEVER** accuses an athlete of doping or determines an anti-doping rule violation.

### Mandatory Banner Policy
`"INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION"`

### Mandatory Disclaimer Policy
`"Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."`

### Terminology Rules
- **APPROVED:** Investigation Risk Indicator, Analytical Anomaly, Elevated Investigation Priority, Pattern Requiring Review, Intelligence Signal.
- **PROHIBITED:** Guilty, Doping Confirmed, Doping Detected, Offender, Violation Confirmed.
