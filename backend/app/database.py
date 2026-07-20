import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Make SQL usage optional. If `DATABASE_URL` is empty or points to MongoDB,
# SQL engine will be disabled and the app will rely on MongoDB only.
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "")

# If the DATABASE_URL is set and does not look like a Mongo URL, enable SQL.
_use_sql = bool(SQLALCHEMY_DATABASE_URL) and "mongo" not in SQLALCHEMY_DATABASE_URL.lower()

if _use_sql:
    connect_args = {"check_same_thread": False} if "sqlite" in SQLALCHEMY_DATABASE_URL else {}
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args=connect_args)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
else:
    engine = None
    SessionLocal = None

Base = declarative_base()

def get_db():
    if SessionLocal is None:
        raise RuntimeError("SQL database is disabled. Set `DATABASE_URL` to an SQL connection string to enable it.")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
