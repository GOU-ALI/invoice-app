from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from sqlalchemy.ext.declarative import declarative_base

SQLALCH_DATABASE_URL = "sqlite:///./data/invoice_app.db"

Base = declarative_base()

# connect_args={"check_same_thread": False} is needed only for SQLite
engine = create_engine(
    SQLALCH_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
