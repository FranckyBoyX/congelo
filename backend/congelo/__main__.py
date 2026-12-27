import os

from waitress import serve

from .app import create_app

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main() -> None:
    app = create_app(
        os.environ.get("CONGELO_DB", os.path.join(REPO, "backend", "congelo.db")),
        os.environ.get("CONGELO_STATIC", os.path.join(REPO, "frontend", "dist")),
    )
    host = os.environ.get("CONGELO_HOST", "127.0.0.1")
    port = int(os.environ.get("CONGELO_PORT", "5000"))
    print(f"Congélo on http://{host}:{port}", flush=True)
    serve(app, host=host, port=port)


if __name__ == "__main__":
    main()
