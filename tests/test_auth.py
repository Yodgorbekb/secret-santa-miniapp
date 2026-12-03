import hashlib
import hmac
import json
import time
from urllib.parse import urlencode

import pytest
from fastapi import HTTPException

import app.auth as auth


def _signed_init_data(bot_token: str) -> str:
    fields = {
        "auth_date": str(int(time.time())),
        "query_id": "AAExampleQueryId",
        "user": json.dumps({"id": 123456, "first_name": "Santa Tester", "username": "santa_test"}, separators=(",", ":")),
    }
    check_string = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()))
    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    fields["hash"] = hmac.new(secret_key, check_string.encode(), hashlib.sha256).hexdigest()
    return urlencode(fields)


def test_valid_telegram_init_data(monkeypatch):
    monkeypatch.setattr(auth, "BOT_TOKEN", "123456:TEST_TOKEN")
    result = auth.validate_telegram_init_data(_signed_init_data("123456:TEST_TOKEN"))
    assert result["id"] == 123456
    assert result["first_name"] == "Santa Tester"
    assert result["username"] == "santa_test"


def test_invalid_telegram_init_data_is_rejected(monkeypatch):
    monkeypatch.setattr(auth, "BOT_TOKEN", "123456:TEST_TOKEN")
    with pytest.raises(HTTPException) as error:
        auth.validate_telegram_init_data("auth_date=1&user=%7B%7D&hash=bad")
    assert error.value.status_code == 401
