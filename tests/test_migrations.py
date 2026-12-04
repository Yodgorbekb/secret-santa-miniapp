from datetime import datetime, timezone

from sqlalchemy import create_engine, inspect, select, text
from sqlalchemy.orm import Session

import app.database as database
from app.database import Base
from app.models import Participant, SantaEvent


def test_old_database_gets_started_at_without_losing_started_event(tmp_path, monkeypatch):
    engine = create_engine(f"sqlite:///{tmp_path / 'legacy.db'}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)

    with Session(engine) as session:
        event = SantaEvent(
            code="LEGACY1",
            title="Legacy group",
            leader_tg_id=701,
            budget=50000,
            currency="UZS",
            opens_at=datetime.now(timezone.utc),
        )
        session.add(event)
        session.flush()
        session.add(Participant(
            event_id=event.id,
            telegram_id=701,
            first_name="Old Leader",
            picked_number=1,
        ))
        session.commit()

    # Emulate the schema deployed by the earlier MVP, before started_at existed.
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE santa_events DROP COLUMN started_at"))

    monkeypatch.setattr(database, "engine", engine)
    database.init_db()

    columns = {column["name"] for column in inspect(engine).get_columns("santa_events")}
    assert "started_at" in columns
    with Session(engine) as session:
        event = session.scalar(select(SantaEvent).where(SantaEvent.code == "LEGACY1"))
        assert event is not None
        assert event.started_at is not None
        participant = session.scalar(select(Participant).where(Participant.event_id == event.id))
        assert participant is not None
        assert participant.picked_number == 1

    engine.dispose()
