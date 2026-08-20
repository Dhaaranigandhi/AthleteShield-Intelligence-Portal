from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Relationship, Athlete, Investigation
from app.schemas.schemas import NetworkDataRead
from app.auth.jwt import get_current_user

router = APIRouter(prefix="/network", tags=["Network Intelligence"])

@router.get("", response_model=NetworkDataRead)
def get_network_graph(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    rels = db.query(Relationship).limit(60).all()
    
    nodes_dict = {}
    edges = []

    for r in rels:
        # Source node
        if r.source_id not in nodes_dict:
            # Check risk level if athlete
            ath = db.query(Athlete).filter(Athlete.athlete_code == r.source_id).first()
            nodes_dict[r.source_id] = {
                "id": r.source_id,
                "label": r.source_name,
                "type": r.source_type,
                "risk_level": ath.risk_level if ath else "LOW",
                "sport": ath.sport if ath else None
            }

        # Target node
        if r.target_id not in nodes_dict:
            ath2 = db.query(Athlete).filter(Athlete.athlete_code == r.target_id).first()
            nodes_dict[r.target_id] = {
                "id": r.target_id,
                "label": r.target_name,
                "type": r.target_type,
                "risk_level": ath2.risk_level if ath2 else "LOW",
                "sport": ath2.sport if ath2 else None
            }

        edges.append({
            "id": f"edge-{r.id}",
            "source": r.source_id,
            "target": r.target_id,
            "label": r.relationship_type.replace("_", " ").title(),
            "strength": r.strength
        })

    return {
        "nodes": list(nodes_dict.values()),
        "edges": edges
    }
