import pytest
from congelo.db import Store


@pytest.fixture
def store(tmp_path):
    return Store(str(tmp_path / "t.db"))


def test_same_name_makes_separate_batches(store):
    a = store.add("Pain", 1, "2026-12-02")
    b = store.add("Pain", 2, "2026-12-27")
    assert a["id"] != b["id"]
    assert [i["quantity"] for i in store.list()] == [1, 2]


def test_adjust_never_goes_below_zero(store):
    item = store.add("Pain", 1, "2026-12-02")
    assert store.adjust(item["id"], -1)["quantity"] == 0
    assert store.adjust(item["id"], -1)["quantity"] == 0
    assert store.adjust(999, 1) is None


def test_delete_only_when_empty(store):
    item = store.add("Pain", 1, "2026-12-02")
    assert store.delete(item["id"]) == "not_empty"
    store.adjust(item["id"], -1)
    assert store.delete(item["id"]) == "deleted"
    assert store.delete(item["id"]) == "not_found"


def test_data_survives_reopening(tmp_path):
    path = str(tmp_path / "t.db")
    Store(path).add("Petits pois", 2, "2026-06-03")
    assert Store(path).list()[0]["name"] == "Petits pois"


def test_repeated_request_id_adds_once(store):
    first = store.add("Pain", 1, "2026-12-02", "abc")
    again = store.add("Pain", 1, "2026-12-02", "abc")
    assert again == first
    assert len(store.list()) == 1
