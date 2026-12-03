from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class CreateEventIn(BaseModel):
    title: str = Field(min_length=3, max_length=80)
    budget: float = Field(ge=0, le=100_000_000_000)
    currency: str = Field(default="UZS", min_length=3, max_length=8)
    opens_at: datetime
    age: int | None = Field(default=None, ge=5, le=110)
    interests: str = Field(default="", max_length=300)

    @field_validator("currency")
    @classmethod
    def normalize_currency(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str) -> str:
        return value.strip()


class JoinEventIn(BaseModel):
    age: int | None = Field(default=None, ge=5, le=110)
    interests: str = Field(default="", max_length=300)


class PickNumberIn(BaseModel):
    number: int = Field(ge=1, le=1000)


class GiftIdeasIn(BaseModel):
    extra_notes: str = Field(default="", max_length=300)


class ScheduleUpdateIn(BaseModel):
    opens_at: datetime
