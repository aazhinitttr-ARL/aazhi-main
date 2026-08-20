from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from sqlalchemy.pool import NullPool

from app.config import get_settings

database_url = get_settings().database_url

if "sqlite" in database_url.lower():
    engine = create_engine(database_url, connect_args={"check_same_thread": False})
else:
    # Postgres (Supabase) on Vercel serverless. Use NullPool so each function
    # invocation opens and closes its own connection instead of reusing one from
    # a long-lived pool that Supabase's PgBouncer transaction pooler (port 6543)
    # may have already rotated — which otherwise surfaces as intermittent
    # "server closed the connection unexpectedly" errors. pool_pre_ping
    # revalidates a connection before it is used.
    engine = create_engine(database_url, poolclass=NullPool, pool_pre_ping=True)

SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
