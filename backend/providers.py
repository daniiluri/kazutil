"""Server-side profiles. The browser cannot choose an endpoint, key, or model."""
from dataclasses import dataclass, field
import os
from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv

GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai"
GEMINI_MODEL = "gemini-3.5-flash-lite"


@dataclass(frozen=True)
class Settings:
    mode: Literal["demo", "ai"]
    base: str = ""
    model: str = ""
    key: str = field(default="", repr=False)
    profile: Literal["generic", "gemini"] = "generic"

    @property
    def provider(self):
        if self.mode == "demo":
            return "demo"
        return "gemini" if self.profile == "gemini" else "hosted"

    @property
    def headers(self):
        return {"Authorization": f"Bearer {self.key}"} if self.key else {}


def settings():
    load_dotenv(Path(__file__).with_name(".env"), override=False)
    mode = os.getenv("KAZUTIL_MODE", "demo").strip().lower()
    if mode == "demo":
        return Settings("demo")
    if mode == "gemini":
        # Fixed endpoint and model. Never send a Google key to a generic API
        # endpoint, fall back to another model, or change the project's tier.
        return Settings("ai", GEMINI_BASE, GEMINI_MODEL,
                        os.getenv("GEMINI_API_KEY", "").strip(), "gemini")
    if mode not in {"hosted", "ai"}:
        raise ValueError("KAZUTIL_MODE must be demo, gemini or ai.")
    base = os.getenv("KAZUTIL_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
    model = os.getenv("KAZUTIL_MODEL", "").strip()
    key = os.getenv("KAZUTIL_API_KEY", "").strip()
    try:
        u = httpx.URL(base)
    except httpx.InvalidURL:
        raise ValueError("Invalid KAZUTIL_BASE_URL.") from None
    loopback = u.host in {"localhost", "127.0.0.1", "::1"}
    if (not u.host or u.userinfo or u.query or u.fragment or
        u.scheme not in ({"http", "https"} if loopback else {"https"})):
        raise ValueError("Use HTTPS (or loopback HTTP); omit embedded credentials, queries, and fragments.")
    if not model or (not loopback and not key):
        raise ValueError("Set the model and a server-side key for remote providers.")
    return Settings("ai", str(u).rstrip("/"), model, key)
