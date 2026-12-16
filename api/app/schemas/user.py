from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: Literal["super_admin", "editor", "viewer"]
    status: Literal["active", "inactive"]
    created_at: datetime | None = None

    model_config = {"from_attributes": True}


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    role: Literal["super_admin", "editor", "viewer"] = "viewer"
    status: Literal["active", "inactive"] = "active"


class UserUpdate(BaseModel):
    full_name: str | None = None
    role: Literal["super_admin", "editor", "viewer"] | None = None
    status: Literal["active", "inactive"] | None = None
