from __future__ import annotations

from pydantic import BaseModel


class AssetUploadResponse(BaseModel):
    url: str
    public_url: str | None = None


class AssetOut(BaseModel):
    id: str
    url: str
    file_type: str
    file_name: str
    alt_text: str
    category: str
    uploaded_at: str

    model_config = {"from_attributes": True}
