from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api import get_db
from app.auth import get_current_user
from app.database import Base
from app.main import app


@pytest.fixture()
def client_and_user():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)
    current_user = {"id": 501, "first_name": "Leader User", "username": "leader_user"}

    def override_user():
        return current_user

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_current_user] = override_user
    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as client:
        yield client, current_user
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def make_event(client):
    response = client.post("/api/events", json={
        "title": "Test Santa Group",
        "budget": 100000,
        "currency": "UZS",
        # Legacy clients may still send opens_at; it must not bypass the leader's Start button.
        "opens_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
        "age": 20,
        "interests": "books",
    })
    assert response.status_code == 200, response.text
    assert response.json()["phase"] == "upcoming"
    assert "opens_at" not in response.json()
    return response.json()["code"]


def test_profile_payload_and_leader_transfer_when_leaving_before_draw(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    own_view = client.get(f"/api/events/{code}")
    assert own_view.status_code == 200
    assert own_view.json()["me"] == {"first_name": "Leader User", "username": "leader_user"}
    assert own_view.json()["participants"][0]["is_leader"] is True

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    joined = client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"})
    assert joined.status_code == 200

    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    left = client.post(f"/api/events/{code}/leave")
    assert left.status_code == 200
    assert left.json()["leadership_transferred"] is True
    assert client.get(f"/api/events/{code}").status_code == 403
    assert client.get("/api/my/events").json()["events"] == []

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    view = client.get(f"/api/events/{code}")
    assert view.status_code == 200
    assert view.json()["is_leader"] is True
    assert view.json()["participant_count"] == 1


def test_leave_is_blocked_mid_pick_and_allowed_after_draw(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    assert client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"}).status_code == 200
    user.update({"id": 503, "first_name": "Third User", "username": "third_user"})
    assert client.post(f"/api/invites/{code}/join", json={"age": 24, "interests": "art"}).status_code == 200

    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    started = client.post(f"/api/events/{code}/start")
    assert started.status_code == 200, started.text
    assert started.json()["phase"] == "picking"
    first_pick = client.post(f"/api/events/{code}/pick", json={"number": 1})
    assert first_pick.status_code == 200

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    blocked = client.post(f"/api/events/{code}/leave")
    assert blocked.status_code == 409
    assert "chiqib bo'lmaydi" in blocked.json()["detail"]

    second_pick = client.post(f"/api/events/{code}/pick", json={"number": 2})
    assert second_pick.status_code == 200
    user.update({"id": 503, "first_name": "Third User", "username": "third_user"})
    third_pick = client.post(f"/api/events/{code}/pick", json={"number": 3})
    assert third_pick.status_code == 200
    assert third_pick.json()["draw_completed"] is True

    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    left_after_draw = client.post(f"/api/events/{code}/leave")
    assert left_after_draw.status_code == 200
    assert left_after_draw.json()["leadership_transferred"] is True

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    remaining_view = client.get(f"/api/events/{code}")
    assert remaining_view.status_code == 200
    assert remaining_view.json()["is_leader"] is True
    assert remaining_view.json()["recipient"] is not None

    deleted = client.post(f"/api/events/{code}/leave")
    assert deleted.status_code == 200
    assert deleted.json()["event_deleted"] is False

    user.update({"id": 503, "first_name": "Third User", "username": "third_user"})
    final_exit = client.post(f"/api/events/{code}/leave")
    assert final_exit.status_code == 200
    assert final_exit.json()["event_deleted"] is True
    assert client.get(f"/api/invites/{code}").status_code == 404


def test_left_participant_can_rejoin_before_selection_starts(client_and_user):
    client, user = client_and_user
    code = make_event(client)
    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    assert client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"}).status_code == 200

    first_leave = client.post(f"/api/events/{code}/leave")
    assert first_leave.status_code == 200

    rejoin = client.post(f"/api/invites/{code}/join", json={"age": 19, "interests": "coding"})
    assert rejoin.status_code == 200
    assert rejoin.json().get("rejoined") is True
    event = client.get(f"/api/events/{code}")
    assert event.status_code == 200
    assert event.json()["participant_count"] == 2



def test_active_groups_are_restored_and_only_leader_can_start(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    # This endpoint is called every time Mini App is opened again.
    mine = client.get("/api/my/events")
    assert mine.status_code == 200
    assert len(mine.json()["events"]) == 1
    assert mine.json()["events"][0]["code"] == code
    assert mine.json()["events"][0]["is_leader"] is True
    assert mine.json()["events"][0]["phase"] == "upcoming"

    # The leader cannot start until there are at least two active participants.
    not_enough = client.post(f"/api/events/{code}/start")
    assert not_enough.status_code == 409

    # A second participant joins, but cannot start the selection.
    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    joined = client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"})
    assert joined.status_code == 200
    denied = client.post(f"/api/events/{code}/start")
    assert denied.status_code == 403

    # Only leader starts; after that, the event is restored in the started phase.
    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    started = client.post(f"/api/events/{code}/start")
    assert started.status_code == 200
    assert started.json()["started"] is True
    assert client.get(f"/api/events/{code}").json()["phase"] == "picking"
    mine_after = client.get("/api/my/events").json()["events"]
    assert mine_after[0]["phase"] == "picking"


def test_new_participants_cannot_join_after_leader_starts(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    assert client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"}).status_code == 200

    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    assert client.post(f"/api/events/{code}/start").status_code == 200

    user.update({"id": 503, "first_name": "Third User", "username": "third_user"})
    refused = client.post(f"/api/invites/{code}/join", json={"age": 21, "interests": "art"})
    assert refused.status_code == 409

    # Once explicitly started, a member cannot leave and change the participant set.
    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    left = client.post(f"/api/events/{code}/leave")
    assert left.status_code == 409


def test_opening_existing_member_event_restores_membership_after_reopening(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    # Reopening the old /?join=CODE invite should work by loading the member route.
    reopened = client.get(f"/api/events/{code}")
    assert reopened.status_code == 200
    assert reopened.json()["code"] == code
    assert reopened.json()["is_leader"] is True

    groups = client.get("/api/my/events").json()["events"]
    assert len(groups) == 1
    assert groups[0]["code"] == code
    assert groups[0]["last_active"] is True


def test_home_navigation_does_not_change_membership_and_only_leave_endpoint_exits(client_and_user):
    client, user = client_and_user
    code = make_event(client)

    # App reload/home navigation is represented by re-reading the active groups.
    before = client.get("/api/my/events").json()["events"]
    assert len(before) == 1 and before[0]["code"] == code

    # Nothing changes server-side unless the explicit profile leave endpoint is called.
    after = client.get("/api/my/events").json()["events"]
    assert len(after) == 1 and after[0]["code"] == code
    assert client.get(f"/api/events/{code}").status_code == 200


def test_final_number_pick_does_not_call_gemini_and_gift_endpoint_falls_back(client_and_user, monkeypatch):
    import asyncio
    import app.api as api_module

    client, user = client_and_user
    code = make_event(client)
    calls = []

    async def fake_gift_ideas(**kwargs):
        calls.append(kwargs)
        return "Zaxira sovg'a tavsiyalari", False

    monkeypatch.setattr(api_module, "generate_gift_ideas", fake_gift_ideas)

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    assert client.post(f"/api/invites/{code}/join", json={"age": 22, "interests": "music"}).status_code == 200

    user.update({"id": 501, "first_name": "Leader User", "username": "leader_user"})
    assert client.post(f"/api/events/{code}/start").status_code == 200
    first_pick = client.post(f"/api/events/{code}/pick", json={"number": 1})
    assert first_pick.status_code == 200
    assert calls == []  # Picking a number is independent from Gemini.

    user.update({"id": 502, "first_name": "Second User", "username": "second_user"})
    second_pick = client.post(f"/api/events/{code}/pick", json={"number": 2})
    assert second_pick.status_code == 200
    assert second_pick.json()["draw_completed"] is True
    assert calls == []

    gift_response = client.post(f"/api/events/{code}/gift-ideas", json={"extra_notes": "compact"})
    assert gift_response.status_code == 200, gift_response.text
    assert gift_response.json()["ai_enabled"] is False
    assert gift_response.json()["ai_provider"] == "built_in"
    assert "Zaxira" in gift_response.json()["ideas"]
    assert len(calls) == 1


def test_health_reports_manual_draw_release():
    from app.main import app

    with TestClient(app) as client:
        response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["version"] == "1.3.0"
    assert response.json()["draw_mode"] == "leader_manual"
    assert response.json()["storage"]["dialect"] == "sqlite"
    assert "database_path_in_railway_volume" in response.json()["storage"]
