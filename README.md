# Congélo

Our freezer inventory. Design, plan and mockup are in `docs/`.

## Setup

Needs [mise](https://mise.jdx.dev) and [Bun](https://bun.sh). Commands are for Git Bash on Windows
(on Linux, use `.venv/bin/python`).

```bash
mise install
mise exec -- python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements-dev.txt
(cd frontend && bun install)
```

## Develop

In one terminal: `cd backend && .venv/Scripts/python -m congelo`
In another: `cd frontend && bun run dev`, then open http://localhost:3000

## Test

```bash
backend/.venv/Scripts/python -m pytest backend
(cd frontend && bun test && bun run typecheck)
```

## Build

`cd frontend && bun run build`, then start the backend and open http://localhost:5000

The database is `backend/congelo.db`. Settings: `CONGELO_DB`, `CONGELO_STATIC`, `CONGELO_HOST`, `CONGELO_PORT`.
