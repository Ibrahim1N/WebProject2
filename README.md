# CampusShare

A React application for lending, borrowing and renting university community resources.
ADA University · INFT 2302 Web & Mobile I · Project 2 (Scenario A: CampusShare).

## Team

| Member | Responsibilities |
|---|---|
| _Name_ | _to be filled in_ |
| _Name_ | _to be filled in_ |
| _Name_ | _to be filled in_ |

## Repository layout

| Folder | Contents |
|---|---|
| `backend/` | The supplied WM1 Project 2 backend, **unmodified** (`wm1-2026-fall-final-project-backend-fixed`) |
| `frontend/` | The React app (Vite + React Router) |

## Requirements

- Node.js 24 LTS
- npm

## Running locally

Open two terminals from the repository root.

**1. Backend** (API on http://127.0.0.1:3001)

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm start
```

`.env` must contain `SCENARIO=campus-share`, which is the default in `.env.example`.
Swagger UI: http://127.0.0.1:3001/api-docs/

To restore the demo data, stop the server and run `npm run reset`.

**2. Frontend** (app on http://localhost:5173)

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

`VITE_API_URL` in `frontend/.env` points the app at the backend. The default is `http://127.0.0.1:3001/api`.

## Commands

| Where | Command | Purpose |
|---|---|---|
| backend | `npm start` | Start the API |
| backend | `npm run reset` | Regenerate CampusShare demo data (server stopped) |
| backend | `npm test` | Backend tests |
| frontend | `npm run dev` | Start the dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm run lint` | Lint the source |

## Demonstration users

No passwords are needed. Pick a user in the app's user switcher.

| User ID | Name | Roles | Use in demo |
|---|---|---|---|
| `usr-001` | Aylin Mammadova | consumer, provider | Provider |
| `usr-002` | Murad Aliyev | consumer, provider | Second provider |
| `usr-021` | Aylin Karimov | consumer | Consumer |
| `usr-022` | Murad Ismayilova | consumer | Second consumer |

## Documentation

- [AI usage](AI_USAGE.md)
- Requirements report, testing report and team contributions: _to be added_
