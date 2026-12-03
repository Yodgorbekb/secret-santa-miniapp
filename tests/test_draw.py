from types import SimpleNamespace

from app.services import create_derangement


def test_derangement_never_assigns_self_and_uses_everyone_once():
    for count in range(2, 30):
        people = [SimpleNamespace(id=index) for index in range(1, count + 1)]
        result = create_derangement(people)
        assert set(result) == set(range(1, count + 1))
        assert set(result.values()) == set(range(1, count + 1))
        assert all(giver != recipient for giver, recipient in result.items())


def test_two_people_swap():
    people = [SimpleNamespace(id=10), SimpleNamespace(id=20)]
    result = create_derangement(people)
    assert result == {10: 20, 20: 10}
