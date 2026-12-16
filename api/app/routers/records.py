from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.record import Record
from app.models.user import User
from app.schemas.record import RecordSchema

router = APIRouter(prefix="/api/records", tags=["records"])

editor_or_admin = require_role("super_admin", "editor")


def _to_record_payload(record: Record) -> dict:
    payload = record.data if isinstance(record.data, dict) else {}
    return {"id": record.id, "type": record.type, **payload}


@router.get("", response_model=list[RecordSchema])
def list_records(
    type: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Record)
    if type:
        query = query.filter(Record.type == type)
    records = query.order_by(Record.updated_at.desc()).all()
    return [_to_record_payload(record) for record in records]


@router.get("/{record_id}", response_model=RecordSchema)
def get_record(
    record_id: str,
    db: Session = Depends(get_db),
):
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")
    return _to_record_payload(record)


@router.post("")
def batch_upsert_records(
    records: list[RecordSchema],
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    for rec in records:
        data = rec.model_dump()
        record_id = data.pop("id")
        record_type = data.pop("type")
        existing = db.query(Record).filter(Record.id == record_id).first()
        if existing:
            existing.type = record_type
            existing.data = data
        else:
            db.add(Record(id=record_id, type=record_type, data=data))
    db.commit()
    return {"message": f"{len(records)} records saved"}


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_record(
    record_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")
    db.delete(record)
    db.commit()
