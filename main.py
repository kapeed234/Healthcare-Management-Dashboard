"""Vercel/FastAPI entrypoint.

Vercel looks for a top-level ``app`` in files such as ``main.py``, ``app.py``,
``index.py`` or ``server.py``.  Keeping this at the repository root lets Vercel
detect the FastAPI framework preset and route every request (including
``/api/*``) to the application instead of collapsing paths with rewrites.
"""

from backend.main import app

__all__ = ["app"]
