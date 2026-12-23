import os
import sys

# On Vercel the function is invoked with the project root as the module search
# path, so the `app` package (which lives next to this file, under /api) is not
# importable and every request crashes with FUNCTION_INVOCATION_FAILED. Adding
# this file's own directory to sys.path makes `import app...` resolve the same
# way both locally and on Vercel.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import engine, Base, SessionLocal
from app.dependencies import hash_password
from app.models import User
from app.routers import auth, users, records, datasets, assets, settings, audit_logs, doc_import


def seed_admin():
    try:
        db = SessionLocal()
        try:
            if db.query(User).filter(User.role == "super_admin").first():
                return
            admin = User(
                email="adminaazhi@gmail.com",
                full_name="Super Admin",
                role="super_admin",
                status="active",
                hashed_password=hash_password("adminaazhi123"),
            )
            db.add(admin)
            db.commit()
            print("[SEED] Created default admin — email: adminaazhi@gmail.com  password: adminaazhi123")
        finally:
            db.close()
    except Exception as e:
        print(f"[SEED WARNING] Could not seed admin user: {e}")
        # Don't fail the app startup if seeding fails


try:
    Base.metadata.create_all(bind=engine)
    seed_admin()
except Exception as e:
    print(f"Startup warning: {e}")

app = FastAPI(title="UWARL CMS API", version="1.0.0")

origins = get_settings().cors_origins.split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(records.router)
app.include_router(datasets.router)
app.include_router(assets.router)
app.include_router(settings.router)
app.include_router(audit_logs.router)
app.include_router(doc_import.router)
app.include_router(doc_import.router, prefix="/api")


@app.get("/")
def root():
    return {"status": "ok", "api": "UWARL CMS Backend"}
