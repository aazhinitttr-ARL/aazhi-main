from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class AuditLogCreate(BaseModel):
    action: str
    entity_type: str | None = None
    entity_id: str | None = None
    details: str | None = None


class AuditLogOut(BaseModel):
    id: str
    timestamp: datetime
    operator_email: str
    action: str
    entity_type: str | None = None
    entity_id: str | None = None
    details: str | None = None

    model_config = {"from_attributes": True}


class PurgeRequest(BaseModel):
    before: str
