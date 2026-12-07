from __future__ import annotations

import asyncio
import logging
import random
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import GEMINI_API_KEY, GEMINI_MODEL
from app.models import Participant, SantaEvent

logger = logging.getLogger(__name__)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def as_aware(value: datetime) -> datetime:
    # SQLite may return naive datetimes even for timezone=True columns.
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value


def event_phase(event: SantaEvent) -> str:
    """The draw opens only after the leader explicitly starts it."""
    if event.drawn_at is not None:
        return "completed"
    if event.started_at is None:
        return "upcoming"
    return "picking"


def create_derangement(participants: list[Participant]) -> dict[int, int]:
    """Return giver participant_id -> recipient participant_id with no self-pairing."""
    if len(participants) < 2:
        raise ValueError("Kamida 2 ishtirokchi kerak.")
    giver_ids = [p.id for p in participants]
    receiver_ids = giver_ids[:]
    for _ in range(10_000):
        random.SystemRandom().shuffle(receiver_ids)
        if all(giver != receiver for giver, receiver in zip(giver_ids, receiver_ids)):
            return dict(zip(giver_ids, receiver_ids))
    # Deterministic fallback for a theoretically unlucky shuffle sequence.
    return {giver_ids[i]: giver_ids[(i + 1) % len(giver_ids)] for i in range(len(giver_ids))}


def complete_draw_if_ready(db: Session, event: SantaEvent, participants: list[Participant]) -> bool:
    if event.drawn_at is not None or not participants or any(p.picked_number is None for p in participants):
        return False
    mapping = create_derangement(participants)
    for person in participants:
        person.recipient_id = mapping[person.id]
    event.drawn_at = utc_now()
    db.commit()
    return True


def _fallback_gift_ideas(age: int | None, budget: float, currency: str, interests: str) -> str:
    age_note = f"Taxminiy yosh: {age}. " if age else "Yosh ko'rsatilmagan. "
    interest_note = f"Qiziqishlar: {interests}. " if interests else "Qiziqishlar ko'rsatilmagan. "
    return (
        "AI tavsiyalari hozir mavjud emas. Quyidagi zaxira g'oyalar budjet va qiziqishlarni hisobga oladi.\n\n"
        f"{age_note}{interest_note}Budjet: {budget:,.0f} {currency}.\n\n"
        "1. **Shaxsiylashtirilgan sovg'a** — ism yozilgan krujka, daftar yoki kalit osma.\n"
        "2. **Qiziqishiga mos to'plam** — kitob + xatcho'p, rasm chizish anjomlari yoki stol o'yini.\n"
        "3. **Kundalik foydali buyum** — sifatli termos, telefon stendi yoki stol chirog'i.\n"
        "4. **Tajriba sovg'asi** — birgalikdagi kino, muzey yoki qiziqarli mashg'ulot uchun chipta.\n\n"
        "Tanlashdan oldin oluvchining didi va sovg'a qoidalarini hisobga oling."
    )


def _generate_with_gemini(model: str, age: int | None, budget: float, currency: str, interests: str, extra_notes: str) -> str:
    from google import genai

    client = genai.Client(api_key=GEMINI_API_KEY)
    prompt = f"""
You are a thoughtful Secret Santa gift adviser. Reply in Uzbek (Latin script).
Suggest 6 specific, age-appropriate, safe and practical gift ideas.
Do not assume gender. Avoid dangerous, age-restricted, or adult products.
Respect the budget and explain briefly why each idea fits. Include low-cost options.
Recipient age: {age if age else 'not provided'}
Budget: {budget:,.0f} {currency}
Interests: {interests or 'not provided'}
Additional notes: {extra_notes or 'none'}
Use a numbered list and add one short tip for choosing the best item.
"""
    response = client.models.generate_content(model=model, contents=prompt)
    return (response.text or "").strip()


async def generate_gift_ideas(
    age: int | None,
    budget: float,
    currency: str,
    interests: str,
    extra_notes: str,
) -> tuple[str, bool]:
    """Return (ideas, used_gemini); Gemini failures never break the Secret Santa flow."""
    if not GEMINI_API_KEY:
        return _fallback_gift_ideas(age, budget, currency, interests), False

    # Use Gemini 4 Hydrogen by default. If Railway still has an old/invalid model
    # name, retry Gemini 4 Hydrogen and then the stable Gemini 3.8 Flash model.
    models_to_try = list(dict.fromkeys(
        model for model in [GEMINI_MODEL, "gemini-4-hydrogen", "gemini-3.8-flash"] if model
    ))
    for model in models_to_try:
        try:
            result = await asyncio.wait_for(
                asyncio.to_thread(
                    _generate_with_gemini, model, age, budget, currency, interests, extra_notes
                ),
                timeout=22,
            )
            if result:
                return result, True
            logger.warning("Gemini returned an empty response for model %s", model)
        except Exception as exc:  # API key, model access, quota, network or timeout.
            reason = str(exc).replace(GEMINI_API_KEY, "[REDACTED]")[:240]
            logger.warning(
                "Gemini request failed for model %s (%s): %s",
                model,
                type(exc).__name__,
                reason or "no diagnostic message",
            )

    return _fallback_gift_ideas(age, budget, currency, interests), False


def find_participant(db: Session, event_id: int, telegram_id: int) -> Participant | None:
    return db.scalar(
        select(Participant).where(
            Participant.event_id == event_id,
            Participant.telegram_id == telegram_id,
            Participant.is_active.is_(True),
        )
    )
