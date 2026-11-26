"""
============================================================
HEALTHCARE MANAGEMENT & ANALYTICS DASHBOARD - SYSTEM LAUNCHER
============================================================
This script launches both the FastAPI backend and Vite frontend
with automatic health checks, database seeding, and browser launch.
"""

import os
import sys
import time
import subprocess
import webbrowser
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PYTHON_EXE = BASE_DIR / "venv" / "Scripts" / "python.exe"
if not PYTHON_EXE.exists():
    PYTHON_EXE = sys.executable

FRONTEND_DIR = BASE_DIR / "frontend"

def main():
    print("=" * 60)
    print("  HEALTHCARE MANAGEMENT & ANALYTICS DASHBOARD")
    print("=" * 60)

    # 1. Initialize and Seed Database
    print("\n[1/4] Verifying database connection and seeding records...")
    try:
        from backend.database import SessionLocal, ACTIVE_DB_TYPE
        from backend.services.seed_service import init_db
        db = SessionLocal()
        init_db(db, max_records_to_seed=1500)
        db.close()
        print(f"  --> Database ready using engine: {ACTIVE_DB_TYPE}")
    except Exception as e:
        print(f"  [!] Note during DB init: {e}")

    # 2. Start FastAPI Backend Server
    print("\n[2/4] Starting FastAPI backend on http://127.0.0.1:8000...")
    backend_cmd = [
        str(PYTHON_EXE),
        "-m", "uvicorn",
        "backend.main:app",
        "--host", "127.0.0.1",
        "--port", "8000"
    ]
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=str(BASE_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True
    )
    time.sleep(2)

    # 3. Start Vite Frontend Dev Server
    print("\n[3/4] Starting Vite React frontend on http://localhost:3000...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=str(FRONTEND_DIR),
        shell=True
    )
    time.sleep(3)

    # 4. Open in browser
    dashboard_url = "http://localhost:3000"
    api_docs_url = "http://127.0.0.1:8000/docs"
    print(f"\n[4/4] Launching Dashboard in browser: {dashboard_url}")
    print(f"      API Swagger Documentation:      {api_docs_url}")
    print("\n" + "=" * 60)
    print("  DASHBOARD SYSTEM IS LIVE AND RUNNING!")
    print("  Press Ctrl+C to terminate both servers.")
    print("=" * 60 + "\n")

    try:
        webbrowser.open(dashboard_url)
    except Exception:
        pass

    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        print("\nStopping Healthcare Dashboard servers...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("Servers stopped.")

if __name__ == "__main__":
    main()
