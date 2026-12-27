# Congélo: design

## Intent
A very simple, mobile-first inventory of what's in our freezer, shared between me and my partner. French is our first language, so the app is in French.

## Goals
- See what's in the freezer and how long it has been there.
- Either of us can add items and change quantities.
- Eventually served from the home Raspberry Pi (`armv7l`, 32-bit).

## Non-goals (this version)
Offline mode, HTTPS, login, expiry dates, categories, search, editing a name or date, data backup, native app. Deployment to the Pi is discussed after the app works on the development computer.

## Approaches considered
| Approach | Trade-off | Decision |
|---|---|---|
| React + Flask + SQLite | Runs on the 32-bit Pi; backend is Python | **Chosen** |
| React + Bun server | Bun needs a 64-bit system | Rejected for the server; Bun still builds the front end |
| Go server | Single binary; less familiar language | Rejected |
| Android app (React Native) | Offline and sync; much more work | Deferred |

One repository holds front end and back end.

## Screens
The reference is `docs/mockup.html` (design A).

**Main list**
- Solid blue header: "Congélo" and a small sort link.
- One row per batch: the name on a strip of freezer tape, "Congelé le <date>", then − quantity +.
- Round **+** button, bottom right.

**Add form**
- Header "Ajouter" with "Annuler".
- Fields: "Nom", "Quantité" (starts at 1), "Date de congélation" (starts at today).
- Button "Mettre au congélo".

## Behaviour
- Every addition is its own batch, even if the name already exists.
- Sort: "↕ Plus anciens" (oldest freeze date first, the default) or "↕ Nom" (A to Z, French ordering, then oldest first). Tapping the link switches.
- At quantity 0 the row stays, − is disabled and a trash icon appears. Tapping the trash deletes the batch, with no confirmation.
- Changes are sent as +1 / -1, so both people's changes count.
- The list reloads when the app comes back to the foreground.
- A change is shown only once the server has saved it. If it fails, show a message in French.
- No login: anyone on the home Wi-Fi can edit.
