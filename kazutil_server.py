"""Serve the built reader and the API together on localhost."""
from pathlib import Path
import sys

from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))
from app import app  # noqa: E402

# Mount last: the API owns /health and /explain first.
app.mount("/", StaticFiles(directory=str(ROOT / "frontend" / "dist"), html=True), name="reader")
