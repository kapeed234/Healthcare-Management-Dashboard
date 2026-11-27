import logging
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from backend.config import MYSQL_ENABLED, MYSQL_URL, SQLITE_URL

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

engine = None
ACTIVE_DB_TYPE = "SQLite"

# Only try MySQL when credentials were actually configured. Previously the app
# always attempted root@localhost and logged an "Access denied" SQL error even
# though SQLite fallback was going to be used anyway.
if MYSQL_ENABLED:
    try:
        mysql_engine = create_engine(
            MYSQL_URL,
            pool_pre_ping=True,
            connect_args={"connect_timeout": 3},
        )
        with mysql_engine.connect():
            logger.info("Successfully connected to MySQL database!")
        engine = mysql_engine
        ACTIVE_DB_TYPE = "MySQL"
    except Exception as e:
        logger.warning(
            f"Could not connect to MySQL ({e}). Falling back to SQLite."
        )
        mysql_engine.dispose()

if engine is None:
    # Make sure the parent directory exists before SQLAlchemy opens the file.
    db_path = SQLITE_URL.removeprefix("sqlite:///")
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        SQLITE_URL,
        connect_args={"check_same_thread": False},
    )
    logger.info("SQLite is active.")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
