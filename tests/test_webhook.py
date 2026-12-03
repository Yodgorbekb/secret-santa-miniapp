from fastapi.testclient import TestClient

from app import main as main_module
from app.main import app


def test_webhook_rejects_wrong_secret(monkeypatch):
    monkeypatch.setattr(main_module, "BOT_MODE", "webhook")
    monkeypatch.setattr(main_module, "BOT_WEBHOOK_SECRET", "correct_secret_123")

    with TestClient(app) as client:
        app.state.bot = object()
        app.state.dispatcher = object()
        response = client.post(
            "/telegram/webhook",
            headers={"X-Telegram-Bot-Api-Secret-Token": "wrong_secret"},
            json={"update_id": 123},
        )

    assert response.status_code == 403
    assert response.json()["detail"] == "Invalid Telegram webhook secret."
