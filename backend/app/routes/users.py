from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import User
from app.schemas.schemas import UserRead
from app.auth.jwt import get_current_user, require_roles

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("", response_model=List[UserRead])
def list_users(
    db: Session = Depends(get_db),
    current_user = Depends(require_roles(["administrator", "investigator"]))
):
    return db.query(User).filter(User.is_active == True).all()
