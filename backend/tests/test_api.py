import pytest
from congelo.app import create_app

GOOD = {"name": "  Pain  ", "quantity": 1, "frozenOn": "2026-12-02"}


@pytest.fixture
def client(tmp_path):
    return create_app(str(tmp_path / "t.db")).test_client()


def test_add_then_list(client):
    res = client.post("/api/items", json=GOOD)
    assert res.status_code == 201
    assert res.json["name"] == "Pain"
    assert client.get("/api/items").json == [res.json]


@pytest.mark.parametrize("patch", [
    {"name": "   "}, {"name": "x" * 61}, {"quantity": 0}, {"quantity": 1000},
    {"quantity": True}, {"quantity": "2"}, {"frozenOn": "2026-02-30"}, {"frozenOn": "20261202"},
])
def test_rejects_bad_item(client, patch):
    assert client.post("/api/items", json={**GOOD, **patch}).status_code == 400


def test_rejects_non_json(client):
    assert client.post("/api/items", data="nope").status_code == 400


def test_adjust(client):
    item = client.post("/api/items", json=GOOD).json
    url = f"/api/items/{item['id']}/adjust"
    assert client.post(url, json={"delta": 1}).json["quantity"] == 2
    assert client.post(url, json={"delta": 5}).status_code == 400
    assert client.post("/api/items/999/adjust", json={"delta": 1}).status_code == 404


def test_delete_refuses_restocked_batch(client):
    item = client.post("/api/items", json=GOOD).json
    url = f"/api/items/{item['id']}"
    assert client.delete(url).status_code == 409
    client.post(url + "/adjust", json={"delta": -1})
    assert client.delete(url).status_code == 204
    assert client.delete(url).status_code == 404


def test_serves_built_front_end(tmp_path):
    (tmp_path / "index.html").write_text("<title>ok</title>")
    client = create_app(str(tmp_path / "t.db"), str(tmp_path)).test_client()
    assert b"ok" in client.get("/").data


def test_retried_add_creates_one_batch(client):
    payload = {**GOOD, "requestId": "abc123"}
    first = client.post("/api/items", json=payload)
    again = client.post("/api/items", json=payload)
    assert again.json == first.json
    assert len(client.get("/api/items").json) == 1


@pytest.mark.parametrize("request_id", ["", "x" * 65, 5])
def test_rejects_bad_request_id(client, request_id):
    assert client.post("/api/items", json={**GOOD, "requestId": request_id}).status_code == 400
