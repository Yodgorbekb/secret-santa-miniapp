from __future__ import annotations

import secrets
import os
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import timedelta
from pathlib import Path

from app.auth import get_current_user
from app.config import APP_VERSION, BOT_TOKEN, BOT_USERNAME, DEV_AUTH_ENABLED, GEMINI_MODEL, GEMINI_API_KEY, WEBAPP_URL
from app.database import SessionLocal, engine
from app.models import Participant, SantaEvent
from app.schemas import CreateEventIn, GiftIdeasIn, JoinEventIn, PickNumberIn
from app.services import (
    as_aware,
    complete_draw_if_ready,
    event_phase,
    find_participant,
    generate_gift_ideas,
    utc_now,
)

router = APIRouter(prefix="/api", tags=["Secret Santa"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _make_code() -> str:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return "".join(secrets.choice(alphabet) for _ in range(7))


def _get_event(db: Session, code: str) -> SantaEvent:
    event = db.scalar(select(SantaEvent).where(SantaEvent.code == code.upper()))
    if not event:
        raise HTTPException(status_code=404, detail="Secret Santa guruhi topilmadi.")
    return event


def _invite_url(code: str) -> str:
    if BOT_USERNAME:
        return f"https://t.me/{BOT_USERNAME}?start=join_{code}"
    return f"{WEBAPP_URL}/?join={code}"


def _participant_count(db: Session, event_id: int) -> int:
    return len(db.scalars(select(Participant).where(
        Participant.event_id == event_id,
        Participant.is_active.is_(True),
    )).all())


@router.get("/config")
def get_config():
    return {
        "dev_mode": DEV_AUTH_ENABLED,
        "bot_configured": bool(BOT_USERNAME and BOT_TOKEN),
        "webapp_url": WEBAPP_URL,
        "app_version": APP_VERSION,
        "gemini_configured": bool(GEMINI_API_KEY),
        "gemini_model": GEMINI_MODEL,
        "draw_mode": "leader_manual",
    }


@router.get("/health")
def health():
    storage = {"dialect": engine.dialect.name}
    if engine.dialect.name == "sqlite":
        db_path = Path(engine.url.database).resolve()
        railway_volume = Path("/app/data").resolve()
        try:
            db_path_in_volume = db_path.is_relative_to(railway_volume)
        except AttributeError:
            db_path_in_volume = str(db_path).startswith(str(railway_volume) + "/")
        storage.update({
            "database_file_exists": db_path.exists(),
            "database_file_size_bytes": db_path.stat().st_size if db_path.exists() else 0,
            "database_path_in_railway_volume": db_path_in_volume,
            "railway_volume_path_exists": railway_volume.exists(),
            "railway_volume_mount_detected": os.path.ismount(str(railway_volume)),
        })
    return {
        "status": "ok",
        "service": "secret-santa-miniapp",
        "version": APP_VERSION,
        "draw_mode": "leader_manual",
        "storage": storage,
    }


@router.get("/my/events")
def get_my_events(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return every group the current Telegram user has not explicitly left."""
    rows = db.execute(
        select(SantaEvent, Participant)
        .join(Participant, Participant.event_id == SantaEvent.id)
        .where(
            Participant.telegram_id == user["id"],
            Participant.is_active.is_(True),
        )
        .order_by(Participant.last_seen_at.desc().nullslast(), SantaEvent.created_at.desc(), SantaEvent.id.desc())
    ).all()

    items = []
    for event, membership in rows:
        items.append({
            "code": event.code,
            "title": event.title,
            "budget": event.budget,
            "currency": event.currency,
            "phase": event_phase(event),
            "is_leader": event.leader_tg_id == user["id"],
            "participant_count": _participant_count(db, event.id),
            "created_at": as_aware(event.created_at).isoformat(),
            "last_active": membership.last_seen_at is not None,
        })
    return {"events": items}


@router.post("/events")
def create_event(
    payload: CreateEventIn,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    code = _make_code()
    while db.scalar(select(SantaEvent.id).where(SantaEvent.code == code)) is not None:
        code = _make_code()

    event = SantaEvent(
        code=code,
        title=payload.title,
        leader_tg_id=user["id"],
        budget=payload.budget,
        currency=payload.currency,
        # Kept for backward compatibility with old clients; it no longer opens the draw.
        opens_at=utc_now(),
        started_at=None,
    )
    db.add(event)
    db.flush()
    leader = Participant(
        event_id=event.id,
        telegram_id=user["id"],
        first_name=user["first_name"],
        username=user.get("username"),
        age=payload.age,
        interests=payload.interests.strip(),
        last_seen_at=utc_now(),
    )
    db.add(leader)
    db.commit()
    return {
        "code": code,
        "title": event.title,
        "invite_url": _invite_url(code),
        "started_at": None,
        "phase": event_phase(event),
    }


@router.get("/invites/{code}")
def preview_invite(code: str, db: Session = Depends(get_db)):
    event = _get_event(db, code)
    count = _participant_count(db, event.id)
    phase = event_phase(event)
    return {
        "code": event.code,
        "title": event.title,
        "budget": event.budget,
        "currency": event.currency,
        "participant_count": count,
        "phase": phase,
        "joinable": phase == "upcoming",
    }


@router.post("/invites/{code}/join")
def join_event(
    code: str,
    payload: JoinEventIn,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    phase = event_phase(event)
    if phase == "completed":
        raise HTTPException(status_code=409, detail="Bu Secret Santa allaqachon yakunlangan.")
    if phase != "upcoming":
        raise HTTPException(status_code=409, detail="Raqam tanlash boshlangan. Endi yangi ishtirokchi qo'shib bo'lmaydi.")

    existing = db.scalar(select(Participant).where(
        Participant.event_id == event.id,
        Participant.telegram_id == user["id"],
    ))
    if existing and existing.is_active:
        existing.age = payload.age
        existing.interests = payload.interests.strip()
        existing.first_name = user["first_name"]
        existing.username = user.get("username")
        existing.last_seen_at = utc_now()
        db.commit()
        return {"joined": True, "already_joined": True, "code": event.code}
    if existing and not existing.is_active:
        existing.is_active = True
        existing.age = payload.age
        existing.interests = payload.interests.strip()
        existing.first_name = user["first_name"]
        existing.username = user.get("username")
        existing.last_seen_at = utc_now()
        db.commit()
        return {"joined": True, "already_joined": False, "rejoined": True, "code": event.code}

    person = Participant(
        event_id=event.id,
        telegram_id=user["id"],
        first_name=user["first_name"],
        username=user.get("username"),
        age=payload.age,
        interests=payload.interests.strip(),
        last_seen_at=utc_now(),
    )
    db.add(person)
    db.commit()
    return {"joined": True, "already_joined": False, "code": event.code}


@router.get("/events/{code}")
def get_event(
    code: str,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    me = find_participant(db, event.id, user["id"])
    if not me:
        raise HTTPException(status_code=403, detail="Bu guruh a'zosi emassiz. Avval taklif orqali qo'shiling.")

    now = utc_now()
    if me.last_seen_at is None or as_aware(me.last_seen_at) < now - timedelta(seconds=30):
        me.last_seen_at = now
        db.commit()

    participants = db.scalars(
        select(Participant).where(
            Participant.event_id == event.id,
            Participant.is_active.is_(True),
        ).order_by(Participant.joined_at, Participant.id)
    ).all()
    count = len(participants)
    phase = event_phase(event)
    remaining = sorted(
        set(range(1, count + 1)) - {p.picked_number for p in participants if p.picked_number is not None}
    )

    recipient = None
    if event.drawn_at and me.recipient_id:
        target = db.get(Participant, me.recipient_id)
        if target:
            recipient = {
                "first_name": target.first_name,
                "username": target.username,
                "age": target.age,
                "interests": target.interests,
            }

    return {
        "code": event.code,
        "title": event.title,
        "budget": event.budget,
        "currency": event.currency,
        "started_at": as_aware(event.started_at).isoformat() if event.started_at else None,
        "created_at": as_aware(event.created_at).isoformat(),
        "phase": phase,
        "is_leader": event.leader_tg_id == user["id"],
        "can_start": event.leader_tg_id == user["id"] and phase == "upcoming" and count >= 2,
        "me": {
            "first_name": me.first_name,
            "username": me.username,
        },
        "participant_count": count,
        "participants": [
            {
                "first_name": p.first_name,
                "username": p.username,
                "has_picked": p.picked_number is not None,
                "is_leader": p.telegram_id == event.leader_tg_id,
            }
            for p in participants
        ],
        "my_number": me.picked_number,
        "remaining_numbers": remaining,
        "all_picked": all(p.picked_number is not None for p in participants) and count >= 2,
        "recipient": recipient,
        "invite_url": _invite_url(event.code),
    }


@router.post("/events/{code}/leave")
def leave_event(
    code: str,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    me = find_participant(db, event.id, user["id"])
    if not me:
        raise HTTPException(status_code=404, detail="Siz bu guruh a'zosi emassiz.")

    if event.drawn_at is None:
        if event.started_at is not None:
            raise HTTPException(
                status_code=409,
                detail="Raqam tanlash boshlangan. Maxfiy taqsimot buzilmasligi uchun hozir guruhdan chiqib bo'lmaydi.",
            )

    was_leader = event.leader_tg_id == user["id"]
    me.is_active = False
    db.flush()
    remaining = db.scalars(select(Participant).where(
        Participant.event_id == event.id,
        Participant.is_active.is_(True),
    ).order_by(Participant.joined_at, Participant.id)).all()

    if not remaining:
        # Clear cross-participant references before deleting the now-empty event.
        db.execute(update(Participant).where(Participant.event_id == event.id).values(recipient_id=None))
        db.execute(delete(Participant).where(Participant.event_id == event.id))
        db.delete(event)
        db.commit()
        return {"left": True, "event_deleted": True, "leadership_transferred": False}

    leadership_transferred = False
    if was_leader:
        event.leader_tg_id = remaining[0].telegram_id
        leadership_transferred = True

    db.commit()
    return {
        "left": True,
        "event_deleted": False,
        "leadership_transferred": leadership_transferred,
    }


@router.post("/events/{code}/start")
def start_number_selection(
    code: str,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    if event.leader_tg_id != user["id"]:
        raise HTTPException(status_code=403, detail="Raqam tanlashni faqat leader boshlashi mumkin.")
    if event.drawn_at is not None:
        raise HTTPException(status_code=409, detail="Bu Secret Santa allaqachon yakunlangan.")
    if event.started_at is not None:
        return {"started": False, "already_started": True, "phase": event_phase(event)}

    count = _participant_count(db, event.id)
    if count < 2:
        raise HTTPException(status_code=409, detail="Raqam tanlashni boshlash uchun kamida 2 ishtirokchi kerak.")

    event.started_at = utc_now()
    db.commit()
    return {"started": True, "phase": event_phase(event), "started_at": as_aware(event.started_at).isoformat()}


@router.post("/events/{code}/pick")
async def pick_number(
    code: str,
    payload: PickNumberIn,
    request: Request,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    if event_phase(event) != "picking":
        raise HTTPException(status_code=409, detail="Raqam tanlash hali ochilmagan yoki allaqachon yakunlangan.")

    participants = db.scalars(select(Participant).where(
        Participant.event_id == event.id,
        Participant.is_active.is_(True),
    )).all()
    if len(participants) < 2:
        raise HTTPException(status_code=409, detail="Raqam tanlash uchun kamida 2 ishtirokchi kerak.")
    me = find_participant(db, event.id, user["id"])
    if not me:
        raise HTTPException(status_code=403, detail="Bu guruh a'zosi emassiz.")
    if me.picked_number is not None:
        raise HTTPException(status_code=409, detail="Siz raqamni tanlab bo'lgansiz.")
    if payload.number > len(participants):
        raise HTTPException(status_code=400, detail="Bu raqam mavjud emas.")
    if any(p.picked_number == payload.number for p in participants):
        raise HTTPException(status_code=409, detail="Bu raqamni boshqa ishtirokchi tanlab bo'lgan.")

    me.picked_number = payload.number
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Raqam ayni vaqtda boshqa ishtirokchi tomonidan tanlandi. Yangilang.")

    participants = db.scalars(select(Participant).where(
        Participant.event_id == event.id,
        Participant.is_active.is_(True),
    )).all()
    completed_now = complete_draw_if_ready(db, event, participants)

    if completed_now:
        # Notify participants, but never include anyone's assigned recipient in the message.
        bot = getattr(request.app.state, "bot", None)
        if bot:
            for person in participants:
                try:
                    await bot.send_message(
                        person.telegram_id,
                        "🎁 Secret Santa taqsimoti tayyor! Mini App'ni ochib, o'zingizga tushgan odamni ko'ring.",
                    )
                except Exception:
                    pass

    return {
        "picked": True,
        "number": me.picked_number,
        "draw_completed": event.drawn_at is not None,
        "message": "Barcha ishtirokchilar tanladi! Natijangizni ochishingiz mumkin." if event.drawn_at else "Raqam saqlandi. Boshqalar ham tanlashini kuting.",
    }


@router.post("/events/{code}/gift-ideas")
async def gift_ideas(
    code: str,
    payload: GiftIdeasIn,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = _get_event(db, code)
    me = find_participant(db, event.id, user["id"])
    if not me:
        raise HTTPException(status_code=403, detail="Bu guruh a'zosi emassiz.")
    if not event.drawn_at or not me.recipient_id:
        raise HTTPException(status_code=409, detail="Sovg'a g'oyalari taqsimot tugagach ochiladi.")
    recipient = db.get(Participant, me.recipient_id)
    if not recipient:
        raise HTTPException(status_code=404, detail="Sovg'a oluvchi topilmadi.")
    ideas, ai_enabled = await generate_gift_ideas(
        age=recipient.age,
        budget=event.budget,
        currency=event.currency,
        interests=recipient.interests,
        extra_notes=payload.extra_notes.strip(),
    )
    return {"ideas": ideas, "ai_enabled": ai_enabled, "ai_provider": "gemini" if ai_enabled else "built_in"}
