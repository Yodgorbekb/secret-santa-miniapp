from __future__ import annotations

import os
import re
from pathlib import Path
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
BOT_USERNAME = os.getenv("BOT_USERNAME", "").strip().lstrip("@")
BOT_MODE = os.getenv("BOT_MODE", "polling").strip().lower()
BOT_WEBHOOK_SECRET = os.getenv("BOT_WEBHOOK_SECRET", "").strip()
if BOT_MODE not in {"polling", "webhook"}:
    raise ValueError("BOT_MODE faqat polling yoki webhook bo'lishi mumkin.")
if BOT_WEBHOOK_SECRET and not re.fullmatch(r"[A-Za-z0-9_-]{1,256}", BOT_WEBHOOK_SECRET):
    raise ValueError("BOT_WEBHOOK_SECRET faqat A-Z, a-z, 0-9, _ va - belgilaridan iborat bo'lsin.")
WEBAPP_URL = os.getenv("WEBAPP_URL", "http://127.0.0.1:8000").strip().rstrip("/")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data/secretsanta.db").strip()
DEV_AUTH_ENABLED = os.getenv("DEV_AUTH_ENABLED", "false").lower() in {"1", "true", "yes", "on"}
INIT_DATA_MAX_AGE_SECONDS = int(os.getenv("INIT_DATA_MAX_AGE_SECONDS", "86400"))

if DATABASE_URL.startswith("sqlite:///"):
    db_path = DATABASE_URL.removeprefix("sqlite:///")
    if db_path != ":memory:":
        Path(db_path).parent.mkdir(parents=True, exist_ok=True)
