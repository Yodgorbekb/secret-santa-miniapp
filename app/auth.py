from __future__ import annotations

import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl

from fastapi import Header, HTTPException

from app.config import BOT_TOKEN, DEV_AUTH_ENABLED, INIT_DATA_MAX_AGE_SECONDS


def validate_telegram_init_data(init_data: str) -> dict:
    """Validate Telegram Mini App initData using Telegram's HMAC-SHA-256 scheme."""
    if not BOT_TOKEN:
        raise HTTPException(status_code=503, detail="BOT_TOKEN serverda sozlanmagan.")
    try:
        data = dict(parse_qsl(init_data, keep_blank_values=True, strict_parsing=True))
        received_hash = data.pop("hash")
    except (ValueError, KeyError):
        raise HTTPException(status_code=401, detail="Telegram initData noto'g'ri.")

    check_string = "\n".join(f"{key}={value}" for key, value in sorted(data.items()))
    secret_key = hmac.new(b"WebAppData", BOT_TOKEN.encode(), hashlib.sha256).digest()
    calculated_hash = hmac.new(secret_key, check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(calculated_hash, received_hash):
        raise HTTPException(status_code=401, detail="Telegram imzosi tasdiqlanmadi.")

    try:
        auth_date = int(data.get("auth_date", "0"))
        if auth_date <= 0 or time.time() - auth_date > INIT_DATA_MAX_AGE_SECONDS:
            raise HTTPException(status_code=401, detail="Telegram sessiyasi eskirgan. Mini App'ni qayta oching.")
        user = json.loads(data["user"])
        user_id = int(user["id"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError):
        raise HTTPException(status_code=401, detail="Telegram foydalanuvchi ma'lumoti topilmadi.")

    return {
        "id": user_id,
        "first_name": str(user.get("first_name") or "Santa")[:80],
        "username": (str(user["username"])[:64] if user.get("username") else None),
    }


def get_current_user(
    x_telegram_init_data: str | None = Header(default=None),
    x_dev_user_id: str | None = Header(default=None),
    x_dev_user_name: str | None = Header(default=None),
) -> dict:
    if x_telegram_init_data:
        return validate_telegram_init_data(x_telegram_init_data)

    # Only for localhost/manual testing. Disable on every public deployment.
    if DEV_AUTH_ENABLED and x_dev_user_id:
        try:
            user_id = int(x_dev_user_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="DEV user ID raqam bo'lishi kerak.")
        return {"id": user_id, "first_name": (x_dev_user_name or "Local tester")[:80], "username": None}

    raise HTTPException(status_code=401, detail="Telegram Mini App orqali kiring.")
