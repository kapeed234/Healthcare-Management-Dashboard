import sys
import os
from pathlib import Path

# Add root directory to sys.path so 'backend' is discoverable on Vercel
ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

os.environ["VERCEL"] = "1"

from backend.main import app
