from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_role
from app.models.dataset import Dataset
from app.models.user import User
from app.schemas.dataset import DatasetSave

router = APIRouter(prefix="/api/datasets", tags=["datasets"])

editor_or_admin = require_role("super_admin", "editor")

ALLOWED_KEYS = {
    "research-projects",
    "research-equipment",
    "research-facilities",
    "research-activities",
    "research-discussions",
    "people-members",
    "people-internships",
    "collaborations-mous",
    "collaborations-institutions",
    "collaborations-activities",
    "gallery-records",
    "gallery-sections",
    "media-library",
    "home-research-focus",
    "home-highlights",
    "home-quick-access",
    "home-facts",
    "publication-carousel-groups",
    "publication-carousel-items",
    "training-presentations",
    "training-participated",
    "training-img-coord",
    "training-img-pdp",
    "training-img-itec",
    "training-img-host",
    "training-img-internship",
    "research-carousel",
    "research-carousel-left-top",
    "research-carousel-left-bottom",
    "research-carousel-right-top",
    "research-carousel-right-bottom",
    "academic-carousel",
    "academic-responsibilities",
    "repo-carousels",
    "repo-pagetext",
}


def ensure_allowed_key(dataset_key: str) -> None:
    if dataset_key not in ALLOWED_KEYS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported dataset key: {dataset_key}",
        )


@router.get("")
def list_datasets(db: Session = Depends(get_db)):
    rows = db.query(Dataset).all()
    return {row.key: row.data for row in rows}


@router.post("/{dataset_key}")
def save_dataset(
    dataset_key: str,
    body: DatasetSave,
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    ensure_allowed_key(dataset_key)
    existing = db.query(Dataset).filter(Dataset.key == dataset_key).first()
    if existing:
        existing.data = body.data
    else:
        db.add(Dataset(key=dataset_key, data=body.data))
    db.commit()
    return {"message": f"Dataset '{dataset_key}' saved"}


@router.get("/{dataset_key}")
def get_dataset(
    dataset_key: str,
    db: Session = Depends(get_db),
):
    ensure_allowed_key(dataset_key)
    ds = db.query(Dataset).filter(Dataset.key == dataset_key).first()
    if not ds:
        return {"data": None}
    return {"data": ds.data}
