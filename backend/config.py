import os
from pathlib import Path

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

if DATABASE_URL:
    MYSQL_URL = DATABASE_URL
else:
    MYSQL_URL = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# API Settings
API_V1_PREFIX = "/api"
PROJECT_NAME = "Healthcare Management & Analytics Dashboard"
