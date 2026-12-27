import os
import re
from datetime import date
from typing import Optional

from flask import Flask, jsonify, request, send_from_directory

from .db import Store


def create_app(db_path: str, static_dir: Optional[str] = None) -> Flask:
    static_dir = os.path.abspath(static_dir) if static_dir else None
    app = Flask(__name__, static_folder=static_dir, static_url_path="")
    store = Store(db_path)

    def error(code: str, status: int):
        return jsonify(error=code), status

    def body() -> dict:
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else {}

    @app.get("/api/items")
    def list_items():
        return jsonify(store.list())

    @app.post("/api/items")
    def add_item():
        data = body()
        name = data.get("name")
        name = name.strip() if isinstance(name, str) else ""
        quantity = data.get("quantity")
        frozen_on = data.get("frozenOn")
        if not 1 <= len(name) <= 60:
            return error("invalid_name", 400)
        # type() rather than isinstance(): True is an int in Python.
        if type(quantity) is not int or not 1 <= quantity <= 999:
            return error("invalid_quantity", 400)
        if not _is_date(frozen_on):
            return error("invalid_date", 400)
        request_id = data.get("requestId")
        if request_id is not None and not (
            isinstance(request_id, str) and 1 <= len(request_id) <= 64
        ):
            return error("invalid_request_id", 400)
        return jsonify(store.add(name, quantity, frozen_on, request_id)), 201

    @app.post("/api/items/<int:item_id>/adjust")
    def adjust_item(item_id):
        delta = body().get("delta")
        if type(delta) is not int or delta not in (1, -1):
            return error("invalid_delta", 400)
        item = store.adjust(item_id, delta)
        return jsonify(item) if item else error("not_found", 404)

    @app.delete("/api/items/<int:item_id>")
    def delete_item(item_id):
        result = store.delete(item_id)
        if result == "deleted":
            return "", 204
        return error(result, 404 if result == "not_found" else 409)

    if static_dir:
        @app.get("/")
        def index():
            return send_from_directory(static_dir, "index.html")

    return app


def _is_date(value) -> bool:
    # fromisoformat also accepts "20261202", so check the shape first.
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True
