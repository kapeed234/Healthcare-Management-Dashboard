import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.config import MYSQL_URL, SQLITE_URL

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

engine = None
ACTIVE_DB_TYPE = "SQLite"

# Attempt MySQL connection first
try:
    mysql_engine = create_engine(MYSQL_URL, pool_pre_ping=True, connect_args={"connect_timeout": 3})
    with mysql_engine.connect() as conn:
        logger.info("Successfully connected to MySQL database!")
        engine = mysql_engine
        ACTIVE_DB_TYPE = "MySQL"
except Exception as e:
    logger.warning(f"Could not connect to MySQL ({e}). Seamlessly activating SQLite fallback.")
    engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
    ACTIVE_DB_TYPE = "SQLite"

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
