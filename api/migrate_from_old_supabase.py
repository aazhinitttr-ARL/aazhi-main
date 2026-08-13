"""One-off migration: copy ALL data from the OLD Supabase project into the
CURRENT project configured in backend/.env.

Source (old) project is read over the public PostgREST + Storage APIs using the
publishable/anon key. Destination is written straight into the new Postgres
(via the app's SQLAlchemy models) and the new Supabase Storage bucket (via the
service-role key already configured in backend/.env).

Run from the backend/ directory with the venv:  ./venv/bin/python migrate_from_old_supabase.py
"""

import mimetypes
import os
import sys
from datetime import datetime, timezone
from pathlib import PurePosixPath
from urllib.parse import quote, urlparse

import requests

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.models.asset import Asset
from app.models.dataset import Dataset
from app.models.record import Record
from app.models.site_settings import SiteSettings

# --- Source (OLD) project — from the "full datas" file ---------------------
OLD_URL = os.environ.get("OLD_SUPABASE_URL", "https://uztmiinvcsrmdheqneen.supabase.co").rstrip("/")
OLD_KEY = os.environ.get("OLD_SUPABASE_KEY", "sb_publishable_98UX1Vt-UrgAB-ACmT_VRg_sWuCOAXR")
OLD_HEADERS = {"apikey": OLD_KEY, "Authorization": f"Bearer {OLD_KEY}"}

PAGE = 1000


def rest_get_all(table: str) -> list[dict]:
    rows: list[dict] = []
    offset = 0
    while True:
        resp = requests.get(
            f"{OLD_URL}/rest/v1/{table}",
            headers={**OLD_HEADERS, "Range-Unit": "items", "Range": f"{offset}-{offset + PAGE - 1}"},
            params={"select": "*"},
            timeout=60,
        )
        resp.raise_for_status()
        batch = resp.json()
        rows.extend(batch)
        if len(batch) < PAGE:
            break
        offset += PAGE
    return rows


def parse_dt(value, default=None):
    if not value:
        return default or datetime.now(timezone.utc)
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return default or datetime.now(timezone.utc)


def ensure_new_bucket(settings) -> None:
    base = settings.supabase_url.rstrip("/")
    headers = {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "Content-Type": "application/json",
    }
    resp = requests.post(
        f"{base}/storage/v1/bucket",
        headers=headers,
        json={"id": settings.supabase_bucket, "name": settings.supabase_bucket, "public": True},
        timeout=30,
    )
    if resp.status_code < 400:
        print(f"[bucket] created '{settings.supabase_bucket}'")
        return
    body = resp.text.lower()
    if resp.status_code == 409 or "exist" in body or "duplicate" in body:
        print(f"[bucket] '{settings.supabase_bucket}' already exists")
        return
    raise SystemExit(f"[bucket] failed to ensure bucket: {resp.text}")


def new_public_url(settings, object_path: str) -> str:
    base = settings.supabase_url.rstrip("/")
    return f"{base}/storage/v1/object/public/{settings.supabase_bucket}/{quote(object_path, safe='/')}"


def migrate_site_settings(db) -> int:
    rows = rest_get_all("site_settings")
    target = None
    for row in rows:
        if row.get("key") == "site_settings":
            target = row.get("value")
            break
    if target is None and rows:
        target = rows[0].get("value")
    if target is None:
        print("[settings] nothing to migrate")
        return 0
    existing = db.query(SiteSettings).filter(SiteSettings.id == 1).first()
    if existing:
        existing.data = target
    else:
        db.add(SiteSettings(id=1, data=target))
    db.commit()
    print("[settings] migrated 1 row")
    return 1


def migrate_records(db) -> int:
    rows = rest_get_all("records")
    count = 0
    for row in rows:
        data = row.get("data") or {}
        if not isinstance(data, dict):
            continue
        rid = str(data.get("id") or row.get("record_key") or "").strip()
        rtype = data.get("type")
        if not rid or not rtype:
            print(f"[records] SKIP row missing id/type: {row.get('id')}")
            continue
        payload = {k: v for k, v in data.items() if k not in ("id", "type")}
        rec = db.query(Record).filter(Record.id == rid).first()
        if rec:
            rec.type = rtype
            rec.data = payload
        else:
            rec = Record(id=rid, type=rtype, data=payload)
            db.add(rec)
        rec.created_at = parse_dt(row.get("created_at"))
        rec.updated_at = parse_dt(row.get("updated_at"))
        count += 1
    db.commit()
    print(f"[records] migrated {count}/{len(rows)}")
    return count


def migrate_datasets(db) -> int:
    rows = rest_get_all("datasets")
    count = 0
    for row in rows:
        key = row.get("dataset_key")
        if not key:
            continue
        ds = db.query(Dataset).filter(Dataset.key == key).first()
        if ds:
            ds.data = row.get("data")
        else:
            db.add(Dataset(key=key, data=row.get("data")))
        count += 1
    db.commit()
    print(f"[datasets] migrated {count}/{len(rows)}")
    return count


def migrate_assets(db, settings) -> tuple[int, list[str]]:
    rows = rest_get_all("assets")
    ok = 0
    failures: list[str] = []
    session = requests.Session()
    for i, row in enumerate(rows, 1):
        meta = row.get("metadata") or {}
        public_url = row.get("public_url")
        asset_id = str(meta.get("id") or "").strip()
        if not public_url:
            failures.append(f"{row.get('id')}: no public_url")
            continue
        object_name = PurePosixPath(urlparse(public_url).path).name
        if not asset_id:
            asset_id = PurePosixPath(object_name).stem
        try:
            dl = session.get(public_url, timeout=120)
            if dl.status_code >= 400:
                failures.append(f"{asset_id}: download {dl.status_code}")
                continue
            content = dl.content
            content_type = (
                dl.headers.get("Content-Type")
                or mimetypes.guess_type(object_name)[0]
                or "application/octet-stream"
            )
            upload_url = (
                f"{settings.supabase_url.rstrip('/')}/storage/v1/object/"
                f"{settings.supabase_bucket}/{quote(object_name, safe='/')}"
            )
            up = session.post(
                upload_url,
                headers={
                    "apikey": settings.supabase_service_role_key,
                    "Authorization": f"Bearer {settings.supabase_service_role_key}",
                    "Content-Type": content_type,
                    "x-upsert": "true",
                },
                data=content,
                timeout=180,
            )
            if up.status_code >= 400:
                failures.append(f"{asset_id}: upload {up.status_code} {up.text[:120]}")
                continue

            url = new_public_url(settings, object_name)
            asset = db.query(Asset).filter(Asset.id == asset_id).first()
            if asset:
                asset.url = url
                asset.file_type = row.get("asset_type") or "image"
                asset.file_name = row.get("file_name") or object_name
                asset.alt_text = meta.get("alt_text") or ""
                asset.category = meta.get("category") or ""
            else:
                db.add(
                    Asset(
                        id=asset_id,
                        url=url,
                        file_type=row.get("asset_type") or "image",
                        file_name=row.get("file_name") or object_name,
                        alt_text=meta.get("alt_text") or "",
                        category=meta.get("category") or "",
                        uploaded_at=parse_dt(meta.get("uploaded_at"), row.get("created_at")),
                    )
                )
            ok += 1
            if i % 25 == 0 or i == len(rows):
                db.commit()
                print(f"[assets] {i}/{len(rows)} processed (ok={ok}, failed={len(failures)})")
        except Exception as exc:  # noqa: BLE001
            failures.append(f"{asset_id}: {exc}")
    db.commit()
    print(f"[assets] migrated {ok}/{len(rows)} files")
    return ok, failures


def main() -> None:
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise SystemExit("New project SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not configured in backend/.env")

    print(f"Source (old): {OLD_URL}")
    print(f"Destination (new): {settings.supabase_url}")
    print(f"Destination DB: {settings.database_url.split('@')[-1]}")
    print("-" * 60)

    Base.metadata.create_all(bind=engine)
    ensure_new_bucket(settings)

    db = SessionLocal()
    try:
        s = migrate_site_settings(db)
        r = migrate_records(db)
        d = migrate_datasets(db)
        a, failures = migrate_assets(db, settings)
    finally:
        db.close()

    print("-" * 60)
    print(f"SUMMARY: settings={s}, records={r}, datasets={d}, asset_files={a}")
    if failures:
        print(f"ASSET FAILURES ({len(failures)}):")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("All done with no failures.")


if __name__ == "__main__":
    main()
