import asyncio

from app import services


def test_gift_ideas_returns_builtin_fallback_without_api_key(monkeypatch):
    monkeypatch.setattr(services, "GEMINI_API_KEY", "")
    ideas, used_gemini = asyncio.run(services.generate_gift_ideas(
        age=22,
        budget=150000,
        currency="UZS",
        interests="kitob va texnologiya",
        extra_notes="ixcham sovg'a",
    ))
    assert used_gemini is False
    assert "zaxira" in ideas.lower()
    assert "150,000 UZS" in ideas


def test_gift_ideas_retries_current_stable_model_then_succeeds(monkeypatch):
    monkeypatch.setattr(services, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(services, "GEMINI_MODEL", "old-unavailable-model")
    attempted = []

    def fake_generate(model, age, budget, currency, interests, extra_notes):
        attempted.append(model)
        if model == "old-unavailable-model":
            raise RuntimeError("model not found")
        return "1. Kitob\n2. Stol o'yini"

    monkeypatch.setattr(services, "_generate_with_gemini", fake_generate)
    ideas, used_gemini = asyncio.run(services.generate_gift_ideas(
        age=18,
        budget=100000,
        currency="UZS",
        interests="kitob",
        extra_notes="",
    ))
    assert used_gemini is True
    assert "Kitob" in ideas
    assert attempted == ["old-unavailable-model", "gemini-4-hydrogen"]


def test_gift_ideas_falls_back_to_flash_if_hydrogen_is_unavailable(monkeypatch):
    monkeypatch.setattr(services, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(services, "GEMINI_MODEL", "legacy-model")
    attempted = []

    def fake_generate(model, age, budget, currency, interests, extra_notes):
        attempted.append(model)
        if model == "gemini-3.8-flash":
            return "1. Stol o'yini\n2. Kitob"
        raise RuntimeError("model unavailable")

    monkeypatch.setattr(services, "_generate_with_gemini", fake_generate)
    ideas, used_gemini = asyncio.run(services.generate_gift_ideas(
        age=25,
        budget=200000,
        currency="UZS",
        interests="board games",
        extra_notes="",
    ))
    assert used_gemini is True
    assert "Stol o'yini" in ideas
    assert attempted == ["legacy-model", "gemini-4-hydrogen", "gemini-3.8-flash"]
