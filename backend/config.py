import os
from pathlib import Path
from urllib.parse import quote_plus

BASE_DIR = Path(__file__).resolve().parent.parent
IS_VERCEL = bool(os.getenv("VERCEL"))

DATASET_DIR = BASE_DIR / "Dataset"
CLEANED_DATASET_PATH = DATASET_DIR / "healthcare_cleaned.csv"

# In Vercel serverless environment, write operations must use /tmp
if IS_VERCEL:
    SCREENSHOTS_DIR = Path("/tmp/Screenshots")
    SQLITE_URL = "sqlite:////tmp/healthcare.db"
else:
    SCREENSHOTS_DIR = BASE_DIR / "Screenshots"
    SQLITE_URL = f"sqlite:///{BASE_DIR / 'healthcare.db'}"

# Database Configuration
# Direct DATABASE_URL or component variables
DATABASE_URL = os.getenv("DATABASE_URL")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "healthcare_db")

# MySQL is opt-in. Without any DB_* variables (or DATABASE_URL), skip the
# connection attempt entirely and use SQLite instead of logging a misleading
# "Access denied for user 'root'@'localhost'" SQL error on every startup.
MYSQL_ENABLED = bool(DATABASE_URL) or any(
    os.getenv(name)
    for name in ("DB_HOST", "DB_USER", "DB_PASSWORD", "DB_PORT", "DB_NAME")
)

if DATABASE_URL:
    MYSQL_URL = DATABASE_URL
else:
    # quote_plus keeps passwords containing @, :, / or # from breaking the URL.
    MYSQL_URL = (
        f"mysql+pymysql://{quote_plus(DB_USER)}:{quote_plus(DB_PASSWORD)}"
        f"@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
    )

# API Settings
API_V1_PREFIX = "/api"
PROJECT_NAME = "Healthcare Management & Analytics Dashboard"
