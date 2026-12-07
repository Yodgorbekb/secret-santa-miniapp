from __future__ import annotations

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from pathlib import Path

from app.config import DATABASE_URL


connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
normalized_database_url = DATABASE_URL
if normalized_database_url.startswith("postgresql://"):
    normalized_database_url = normalized_database_url.replace("postgresql://", "postgresql+psycopg://", 1)
engine = create_engine(normalized_database_url, connect_args=connect_args, pool_pre_ping=True)
if engine.dialect.name == "sqlite":
    print(f"SQLite database path: {Path(engine.url.database).resolve()}")
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def init_db() -> None:
    # Import models so SQLAlchemy knows all tables before create_all.
    from app import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    # Lightweight migrations for an existing SQLite/PostgreSQL database.
    participant_columns = {column["name"] for column in inspect(engine).get_columns("participants")}
    event_columns = {column["name"] for column in inspect(engine).get_columns("santa_events")}
    with engine.begin() as connection:
        if "is_active" not in participant_columns:
            connection.execute(text(
                "ALTER TABLE participants ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE"
            ))
        if "last_seen_at" not in participant_columns:
            connection.execute(text(
                "ALTER TABLE participants ADD COLUMN last_seen_at TIMESTAMP WITH TIME ZONE NULL"
            ))
        if "started_at" not in event_columns:
            # SQLite and PostgreSQL both accept TIMESTAMP WITH TIME ZONE here.
            connection.execute(text(
                "ALTER TABLE santa_events ADD COLUMN started_at TIMESTAMP WITH TIME ZONE NULL"
            ))
        # Preserve old events where someone had already picked a number.
        # Old events with no picks become pending and now wait for the leader.
        connection.execute(text(
            "UPDATE santa_events SET started_at = COALESCE(drawn_at, CURRENT_TIMESTAMP) "
            "WHERE started_at IS NULL AND EXISTS ("
            "SELECT 1 FROM participants "
            "WHERE participants.event_id = santa_events.id "
            "AND participants.is_active = TRUE "
            "AND participants.picked_number IS NOT NULL)"
        ))
