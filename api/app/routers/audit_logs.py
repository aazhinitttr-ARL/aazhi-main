from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.audit_log import AuditLogCreate, AuditLogOut, PurgeRequest

router = APIRouter(prefix="/api/audit-logs", tags=["audit-logs"])

admin_only = require_role("super_admin")


@router.post("")
def create_audit_log(
    body: AuditLogCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    log = AuditLog(
        operator_email=user.email,
        action=body.action,
        entity_type=body.entity_type,
        entity_id=body.entity_id,
        details=body.details,
    )
    db.add(log)
    db.commit()
    return {"message": "Logged"}


@router.get("", response_model=list[AuditLogOut])
def list_audit_logs(
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    return db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(500).all()


@router.post("/purge")
def purge_audit_logs(
    body: PurgeRequest,
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    cutoff = datetime.fromisoformat(body.before)
    count = db.query(AuditLog).filter(AuditLog.timestamp < cutoff).delete()
    db.commit()
    return {"message": f"Purged {count} logs"}
