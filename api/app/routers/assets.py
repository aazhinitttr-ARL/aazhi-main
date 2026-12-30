from __future__ import annotations

import uuid
from pathlib import Path
from urllib.parse import quote, unquote

import requests
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.asset import Asset
from app.models.user import User
from app.schemas.asset import AssetUploadResponse

router = APIRouter(prefix="/api/assets", tags=["assets"])
editor_or_admin = require_role("super_admin", "editor")


def _storage_headers(service_role_key: str) -> dict[str, str]:
    return {
        "apikey": service_role_key,
        "Authorization": f"Bearer {service_role_key}",
    }


def _ensure_supabase_storage_config():
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        )
    return settings


def _ensure_bucket_exists() -> None:
    settings = _ensure_supabase_storage_config()
    headers = _storage_headers(settings.supabase_service_role_key)
    base = settings.supabase_url.rstrip("/")

    # Attempt to create the bucket. Supabase's Storage API is inconsistent about
    # the HTTP status it returns for "bucket not found" (often 400 with a 404 in
    # the JSON body), so instead of a fragile GET-then-create check we just
    # create it and treat an "already exists" response as success.
    create_response = requests.post(
        f"{base}/storage/v1/bucket",
        headers={**headers, "Content-Type": "application/json"},
        json={"id": settings.supabase_bucket, "name": settings.supabase_bucket, "public": True},
        timeout=15,
    )
    if create_response.status_code < 400:
        return

    body = create_response.text.lower()
    already_exists = create_response.status_code == 409 or "exist" in body or "duplicate" in body
    if already_exists:
        return

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"Failed to ensure Supabase bucket '{settings.supabase_bucket}': {create_response.text}",
    )


def _supabase_public_url(object_path: str) -> str:
    settings = _ensure_supabase_storage_config()
    base = settings.supabase_url.rstrip("/")
    encoded = quote(object_path, safe="/")
    return f"{base}/storage/v1/object/public/{settings.supabase_bucket}/{encoded}"


def _extract_object_path(public_url: str, bucket: str) -> str | None:
    marker = f"/storage/v1/object/public/{bucket}/"
    idx = public_url.find(marker)
    if idx == -1:
        return None
    raw = public_url[idx + len(marker) :]
    return unquote(raw) if raw else None


@router.post("/upload", response_model=AssetUploadResponse)
async def upload_asset(
    file: UploadFile = File(...),
    type: str = Form("image"),
    id: str = Form(""),
    category: str = Form(""),
    altText: str = Form(""),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    settings = get_settings()
    ext = Path(file.filename or "file").suffix
    asset_id = id or str(uuid.uuid4())
    object_path = f"{asset_id}{ext}"
    content_type = file.content_type or "application/octet-stream"
    content = await file.read()

    try:
        if settings.supabase_url and settings.supabase_service_role_key:
            _ensure_bucket_exists()
            upload_url = (
                f"{settings.supabase_url.rstrip('/')}/storage/v1/object/"
                f"{settings.supabase_bucket}/{quote(object_path, safe='/')}"
            )
            upload_response = requests.post(
                upload_url,
                headers={
                    **_storage_headers(settings.supabase_service_role_key),
                    "Content-Type": content_type,
                    "x-upsert": "true",
                },
                data=content,
                timeout=60,
            )
            if upload_response.status_code >= 400:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Supabase upload failed: {upload_response.text}",
                )
            public_url = _supabase_public_url(object_path)
        else:
            upload_dir = Path(settings.upload_dir)
            upload_dir.mkdir(parents=True, exist_ok=True)
            (upload_dir / object_path).write_bytes(content)
            public_url = f"/api/assets/files/{object_path}"

        asset = Asset(
            id=asset_id,
            url=public_url,
            file_type=type,
            file_name=file.filename or object_path,
            alt_text=altText,
            category=category,
        )
        db.merge(asset)
        db.commit()

        return {"url": public_url, "public_url": public_url}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Upload failed: {exc}",
        ) from exc


@router.post("/signed-upload-url")
def create_signed_upload_url(
    body: dict,
    _: User = Depends(editor_or_admin),
):
    settings = get_settings()
    if not (settings.supabase_url and settings.supabase_service_role_key):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Direct large-file upload requires Supabase Storage configuration.",
        )
    _ensure_bucket_exists()
    filename = str(body.get("filename") or "file")
    ext = Path(filename).suffix
    asset_id = str(body.get("id") or uuid.uuid4())
    object_path = f"{asset_id}{ext}"

    sign_url = (
        f"{settings.supabase_url.rstrip('/')}/storage/v1/object/upload/sign/"
        f"{settings.supabase_bucket}/{quote(object_path, safe='/')}"
    )
    resp = requests.post(
        sign_url,
        headers={
            **_storage_headers(settings.supabase_service_role_key),
            "Content-Type": "application/json",
            "x-upsert": "true",
        },
        json={},
        timeout=30,
    )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to create signed upload URL: {resp.text}",
        )
    data = resp.json()
    signed_path = data.get("url") or ""
    if not signed_path:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Supabase did not return a signed upload URL.",
        )
    full_signed_url = (
        signed_path
        if signed_path.startswith("http")
        else f"{settings.supabase_url.rstrip('/')}/storage/v1{signed_path}"
    )
    return {
        "signed_url": full_signed_url,
        "public_url": _supabase_public_url(object_path),
        "asset_id": asset_id,
        "object_path": object_path,
    }


@router.post("/register-uploaded", response_model=AssetUploadResponse)
def register_uploaded_asset(
    body: dict,
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    asset_id = str(body.get("id") or uuid.uuid4())
    public_url = str(body.get("public_url") or "")
    if not public_url:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="public_url is required")
    asset = Asset(
        id=asset_id,
        url=public_url,
        file_type=str(body.get("type") or "video"),
        file_name=str(body.get("filename") or asset_id),
        alt_text=str(body.get("altText") or ""),
        category=str(body.get("category") or ""),
    )
    db.merge(asset)
    db.commit()
    return {"url": public_url, "public_url": public_url}


@router.get("/files/{file_name}")
def serve_file(file_name: str):
    # Legacy fallback for already-uploaded local files.
    # New uploads are stored in Supabase Storage.
    if Path(file_name).name != file_name or ".." in file_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file path")
    settings = get_settings()
    file_path = Path(settings.upload_dir) / file_name
    if not file_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    return FileResponse(file_path)


@router.get("/{asset_id}")
def get_asset(asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found")
    return {
        "public_url": asset.url,
        "metadata": {
            "asset_type": asset.file_type,
            "file_name": asset.file_name,
            "uploaded_at": asset.uploaded_at.isoformat() if asset.uploaded_at else None,
            "alt_text": asset.alt_text,
            "category": asset.category,
        },
    }


@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_asset(
    asset_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(editor_or_admin),
):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found")

    settings = get_settings()
    if settings.supabase_url and settings.supabase_service_role_key:
        object_path = _extract_object_path(asset.url, settings.supabase_bucket)
        if object_path:
            delete_url = (
                f"{settings.supabase_url.rstrip('/')}/storage/v1/object/"
                f"{settings.supabase_bucket}/{quote(object_path, safe='/')}"
            )
            delete_response = requests.delete(
                delete_url,
                headers=_storage_headers(settings.supabase_service_role_key),
                timeout=30,
            )
            if delete_response.status_code >= 400 and delete_response.status_code != 404:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Supabase delete failed: {delete_response.text}",
                )
    else:
        marker = "/api/assets/files/"
        if marker in asset.url:
            local_name = asset.url.split(marker, 1)[1]
            local_path = Path(settings.upload_dir) / local_name
            if local_path.exists():
                local_path.unlink()

    db.delete(asset)
    db.commit()
