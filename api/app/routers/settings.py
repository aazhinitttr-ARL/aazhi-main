from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_role
from app.models.site_settings import SiteSettings
from app.models.user import User
from app.schemas.settings import SiteSettingsSchema

router = APIRouter(prefix="/api/settings", tags=["settings"])

editor_or_admin = require_role("super_admin", "editor")


@router.post("")
def save_settings(
    body: SiteSettingsSchema,
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    data = body.model_dump(exclude_none=True)
    existing = db.query(SiteSettings).filter(SiteSettings.id == 1).first()
    if existing:
        existing.data = data
    else:
        db.add(SiteSettings(id=1, data=data))
    db.commit()
    return {"message": "Settings saved"}


@router.get("")
def get_settings_endpoint(
    db: Session = Depends(get_db),
):
    existing = db.query(SiteSettings).filter(SiteSettings.id == 1).first()
    if not existing:
        return {}
    return existing.data
