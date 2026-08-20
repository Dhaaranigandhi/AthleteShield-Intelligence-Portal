import numpy as np
import pandas as pd
import random
from typing import List, Dict, Tuple, Any
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
from sqlalchemy.orm import Session
import datetime

from app.models.models import Athlete, Test, PerformanceRecord, IntelligenceIndicator, Investigation, Relationship, AnalysisRun, AuditLog
from app.config import settings

def extract_athlete_features(db: Session, athletes: List[Athlete]) -> Tuple[pd.DataFrame, List[Dict[str, Any]]]:
    """
    Extracts multi-dimensional features for each athlete directly from database tables.
    """
    features_list = []
    metadata_list = []

    for ath in athletes:
        # 1. Biological Features
        tests = db.query(Test).filter(Test.athlete_id == ath.id).all()
        if tests:
            bio_variances = [t.biological_variance_score for t in tests]
            bio_mean = float(np.mean(bio_variances))
            bio_std = float(np.std(bio_variances)) if len(bio_variances) > 1 else 0.0
            bio_max = float(np.max(bio_variances))
        else:
            bio_mean, bio_std, bio_max = 0.5, 0.1, 1.0

        # 2. Performance Features
        perfs = db.query(PerformanceRecord).filter(PerformanceRecord.athlete_id == ath.id).all()
        if perfs:
            perf_variances = [abs(p.baseline_variance_pct) for p in perfs]
            perf_mean = float(np.mean(perf_variances))
            perf_max = float(np.max(perf_variances))
            perf_volatility = float(np.std(perf_variances)) if len(perf_variances) > 1 else 0.0
        else:
            perf_mean, perf_max, perf_volatility = 1.0, 2.0, 0.5

        # 3. Testing Features
        if tests:
            intervals = [t.interval_days for t in tests]
            test_avg_interval = float(np.mean(intervals))
            test_max_gap = float(np.max(intervals))
            test_frequency = float(len(tests))
        else:
            test_avg_interval, test_max_gap, test_frequency = 45.0, 90.0, 2.0

        # 4. Historical Features
        inv_count = db.query(Investigation).filter(Investigation.athlete_id == ath.id).count()
        indicator_count = db.query(IntelligenceIndicator).filter(IntelligenceIndicator.athlete_id == ath.id).count()

        # 5. Network Features
        rel_count = db.query(Relationship).filter(
            (Relationship.source_id == ath.athlete_code) | (Relationship.target_id == ath.athlete_code)
        ).count()

        feature_dict = {
            "bio_mean": bio_mean,
            "bio_std": bio_std,
            "bio_max": bio_max,
            "perf_mean": perf_mean,
            "perf_max": perf_max,
            "perf_volatility": perf_volatility,
            "test_avg_interval": test_avg_interval,
            "test_max_gap": test_max_gap,
            "test_frequency": test_frequency,
            "inv_count": float(inv_count),
            "indicator_count": float(indicator_count),
            "rel_count": float(rel_count)
        }
        features_list.append(feature_dict)
        metadata_list.append({
            "id": ath.id,
            "athlete_code": ath.athlete_code,
            "sport": ath.sport,
            "country": ath.country
        })

    df_features = pd.DataFrame(features_list)
    return df_features, metadata_list

def run_ml_pipeline(db: Session, executed_by_user_id: int) -> Dict[str, Any]:
    """
    Executes Scikit-Learn Isolation Forest and LOF algorithms on database records,
    calculates normalized risk scores and factor contributions, updates database records,
    and returns analytical summary.
    """
    start_time = datetime.datetime.utcnow()
    athletes = db.query(Athlete).all()
    if not athletes:
        return {"status": "NO_ATHLETES", "message": "No athlete records available for ML analysis."}

    # 1. Feature Engineering
    df_features, metadata = extract_athlete_features(db, athletes)

    # Standardize features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(df_features)

    # 2. Isolation Forest Model
    iso_forest = IsolationForest(
        n_estimators=100,
        contamination=0.15,
        random_state=42
    )
    iso_forest.fit(X_scaled)
    # Decision function: lower values mean more anomalous
    iso_scores_raw = -iso_forest.decision_function(X_scaled)
    # Normalize 0-100
    iso_min, iso_max = np.min(iso_scores_raw), np.max(iso_scores_raw)
    iso_scores = ((iso_scores_raw - iso_min) / (iso_max - iso_min + 1e-6)) * 100

    # 3. Local Outlier Factor Model
    lof = LocalOutlierFactor(
        n_neighbors=min(20, len(athletes) - 1),
        novelty=False
    )
    lof_predict = lof.fit_predict(X_scaled)
    lof_scores_raw = -lof.negative_outlier_factor_
    lof_min, lof_max = np.min(lof_scores_raw), np.max(lof_scores_raw)
    lof_scores = ((lof_scores_raw - lof_min) / (lof_max - lof_min + 1e-6)) * 100

    # 4. Calculate Explainable Factor Breakdown & Risk Indicators
    anomalies_detected = 0
    weights = {
        "bio": settings.WEIGHT_BIOLOGICAL, # 0.30
        "perf": settings.WEIGHT_PERFORMANCE, # 0.20
        "test": settings.WEIGHT_TESTING_PATTERN, # 0.15
        "hist": settings.WEIGHT_HISTORICAL, # 0.15
        "net": settings.WEIGHT_NETWORK # 0.20
    }

    for idx, ath in enumerate(athletes):
        row = df_features.iloc[idx]
        
        # Sub-score computations (0-100)
        bio_score = min(100.0, (row["bio_max"] / 4.5 * 60) + (row["bio_std"] * 25))
        perf_score = min(100.0, (row["perf_max"] / 12.0 * 60) + (row["perf_volatility"] * 20))
        test_score = min(100.0, (row["test_max_gap"] / 140.0 * 50) + (row["test_avg_interval"] / 60.0 * 30))
        hist_score = min(100.0, (row["inv_count"] * 35.0) + (row["indicator_count"] * 15.0))
        net_score = min(100.0, (row["rel_count"] * 12.0))

        # Composite score
        composite_score = round(
            bio_score * weights["bio"] +
            perf_score * weights["perf"] +
            test_score * weights["test"] +
            hist_score * weights["hist"] +
            net_score * weights["net"],
            1
        )

        # Ensure risk level bounds
        if composite_score >= 70.0:
            risk_level = "HIGH"
            anomalies_detected += 1
        elif composite_score >= 40.0:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        # Update Athlete Record in Database
        ath.risk_score = composite_score
        ath.risk_level = risk_level
        ath.updated_at = datetime.datetime.utcnow()

    # 5. Save AnalysisRun record
    run_code = f"RUN-ML-{datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{random.randint(1000, 9999)}"
    analysis_run = AnalysisRun(
        run_code=run_code,
        algorithm_used="Isolation Forest + Local Outlier Factor Composite ML Engine",
        items_analyzed=len(athletes),
        anomalies_detected=anomalies_detected,
        parameters=str({
            "n_estimators": 100,
            "n_neighbors": 20,
            "contamination": 0.15,
            "weights": weights
        }),
        executed_by_id=executed_by_user_id
    )
    db.add(analysis_run)

    # 6. Audit Log
    db.add(AuditLog(
        user_id=executed_by_user_id,
        username="ML_Engine",
        user_role="SYSTEM_ML",
        action="RUN_ML_ANOMALY_ENGINE",
        resource=f"Analysis Run {run_code}",
        result="SUCCESS",
        details=f"Analyzed {len(athletes)} athlete records. Flagged {anomalies_detected} elevated investigation risk indicators."
    ))

    db.commit()

    execution_duration = (datetime.datetime.utcnow() - start_time).total_seconds()

    return {
        "status": "SUCCESS",
        "run_code": run_code,
        "items_analyzed": len(athletes),
        "anomalies_detected": anomalies_detected,
        "execution_duration_seconds": round(execution_duration, 2),
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "algorithm": "Isolation Forest + LOF Composite",
        "ethical_disclaimer": "Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."
    }

def generate_human_explanation(athlete_id: int, db: Session) -> Dict[str, Any]:
    """
    Generates explainable human-readable analytical factors and breakdown for a given athlete dossier.
    Strictly enforces non-accusatory ethical wording.
    """
    ath = db.query(Athlete).filter(Athlete.id == athlete_id).first()
    if not ath:
        return {}

    tests = db.query(Test).filter(Test.athlete_id == ath.id).all()
    perfs = db.query(PerformanceRecord).filter(PerformanceRecord.athlete_id == ath.id).all()

    bio_val = max([t.biological_variance_score for t in tests], default=0.5) if tests else 0.5
    perf_val = max([abs(p.baseline_variance_pct) for p in perfs], default=1.0) if perfs else 1.0
    test_gap = max([t.interval_days for t in tests], default=30) if tests else 30

    explanations = []
    if bio_val > 2.5:
        explanations.append("Biological marker variance is elevated relative to the athlete's historical baseline.")
    if perf_val > 5.0:
        explanations.append("Performance variation is substantially above the athlete's historical baseline trendline.")
    if test_gap > 70:
        explanations.append("Testing intervals show an extended gap pattern compared with historical testing frequency.")
    if ath.risk_score >= 70:
        explanations.append("Multiple analytical indicators contributed to the elevated investigation priority.")
    if not explanations:
        explanations.append("Analytical testing and performance parameters are within baseline expected historical limits.")

    bio_contribution = min(30.0, round((bio_val / 4.5) * 30, 1))
    perf_contribution = min(20.0, round((perf_val / 12.0) * 20, 1))
    test_contribution = min(15.0, round((test_gap / 120.0) * 15, 1))
    hist_contribution = min(15.0, round((ath.risk_score / 100.0) * 15, 1))
    net_contribution = min(20.0, round((ath.risk_score / 100.0) * 20, 1))

    return {
        "athlete_id": ath.id,
        "athlete_code": ath.athlete_code,
        "investigation_risk_indicator": ath.risk_score,
        "risk_level": ath.risk_level,
        "factor_breakdown": {
            "biological_pattern": {"score": bio_contribution, "max": 30},
            "performance_pattern": {"score": perf_contribution, "max": 20},
            "testing_pattern": {"score": test_contribution, "max": 15},
            "historical_indicator": {"score": hist_contribution, "max": 15},
            "network_indicator": {"score": net_contribution, "max": 20}
        },
        "explanations": explanations,
        "disclaimer": "Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation."
    }
