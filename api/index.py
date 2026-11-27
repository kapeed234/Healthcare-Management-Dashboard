"""Legacy serverless entrypoint.

Kept for compatibility with older Vercel deployments.  Vercel now uses the
root-level ``main.py`` as the FastAPI entrypoint, which routes every request
to the app without rewriting paths.
"""

from main import app

__all__ = ["app"]
