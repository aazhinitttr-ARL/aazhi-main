from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class AttachmentSchema(BaseModel):
    id: str
    name: str
    size: str
    kind: str
    url: str


class RecordSchema(BaseModel):
    id: str
    type: str
    title: str = ""
    date: str = ""
    organization: str = ""
    summary: str = ""
    tags: list[str] = []
    authors: str | None = None
    place: str | None = None
    code: str | None = None
    duration: str | None = None
    mode: str | None = None
    role: str | None = None
    doi: str | None = None
    subtype: str | None = None
    recipient: str | None = None
    subtitle: str | None = None
    attachments: list[AttachmentSchema] = []
    showcaseImage: str | None = None
    showInGallery: bool | None = None
    featured: bool | None = None
    showcaseCategory: str | None = None
    showcasePriority: int | None = None
    awardAudience: str | None = None
    awardCategory: str | None = None

    model_config = {"extra": "allow"}
