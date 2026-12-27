import sqlite3
from contextlib import closing
from typing import List, Optional

SCHEMA = """
CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    frozen_on TEXT NOT NULL,
    request_id TEXT UNIQUE
)
"""

SELECT = 'SELECT id, name, quantity, frozen_on AS "frozenOn" FROM items'


class Store:
    def __init__(self, path: str):
        self.path = path
        self._run(lambda db: db.execute(SCHEMA))

    def _run(self, work):
        """Run `work` in one transaction on a fresh connection, then close it."""
        with closing(sqlite3.connect(self.path)) as db:
            db.row_factory = sqlite3.Row
            with db:
                return work(db)

    def _get(self, db, item_id) -> Optional[dict]:
        row = db.execute(SELECT + " WHERE id = ?", (item_id,)).fetchone()
        return dict(row) if row else None

    def list(self) -> List[dict]:
        return self._run(
            lambda db: [dict(r) for r in db.execute(SELECT + " ORDER BY id")]
        )

    def add(
        self, name: str, quantity: int, frozen_on: str, request_id: Optional[str] = None
    ) -> dict:
        """Add a batch. Repeating a request_id returns the batch it already made."""
        def work(db):
            cursor = db.execute(
                "INSERT INTO items (name, quantity, frozen_on, request_id)"
                " VALUES (?, ?, ?, ?) ON CONFLICT (request_id) DO NOTHING",
                (name, quantity, frozen_on, request_id),
            )
            if cursor.rowcount:
                return self._get(db, cursor.lastrowid)
            row = db.execute(SELECT + " WHERE request_id = ?", (request_id,)).fetchone()
            return dict(row)

        return self._run(work)

    def adjust(self, item_id: int, delta: int) -> Optional[dict]:
        def work(db):
            db.execute(
                "UPDATE items SET quantity = MAX(quantity + ?, 0) WHERE id = ?",
                (delta, item_id),
            )
            return self._get(db, item_id)

        return self._run(work)

    def delete(self, item_id: int) -> str:
        def work(db):
            cursor = db.execute(
                "DELETE FROM items WHERE id = ? AND quantity = 0", (item_id,)
            )
            if cursor.rowcount:
                return "deleted"
            return "not_empty" if self._get(db, item_id) else "not_found"

        return self._run(work)
