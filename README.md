<p align="center">
  <a href="https://fpl.tomerchermesh.com"><img src="docs/banner.svg" alt="FPL Admin: gameweek insights for your FPL mini-leagues" width="100%"></a>
</p>

<p align="center">
  <a href="https://fpl.tomerchermesh.com"><img src="https://img.shields.io/badge/live-fpl.tomerchermesh.com-33b0b6?style=flat-square&labelColor=00313a" alt="Live site"></a>
  <img src="https://img.shields.io/badge/React_18-TypeScript-33b0b6?style=flat-square&labelColor=00313a" alt="React 18 and TypeScript">
  <img src="https://img.shields.io/badge/FastAPI-Python_3.11-33b0b6?style=flat-square&labelColor=00313a" alt="FastAPI and Python 3.11">
  <img src="https://img.shields.io/badge/data-official_FPL_API-33b0b6?style=flat-square&labelColor=00313a" alt="Official FPL API">
</p>

**FPL Admin** turns your Fantasy Premier League mini-league into a gameweek report. Enter your team ID, pick a league and a gameweek, and see who everyone captained, which chips were played, how the transfer market moved, what the league's "template" team looks like, and how interesting the week was overall. Each section can be exported as an image to share in the group chat.

**[→ Open FPL Admin](https://fpl.tomerchermesh.com)**

## Screenshots

<p align="center">
  <img src="docs/screenshots/insights.jpg" alt="Gameweek insights: captains table, Interest Score and League Template XI on a pitch" width="100%">
  <br><sub><b>Gameweek insights.</b> Captaincy splits, the week's Interest Score and the League Template XI, the most-owned team in the league.</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.jpg" alt="Landing page with team ID sign-in and feature cards"></td>
    <td width="50%"><img src="docs/screenshots/insights-dark.jpg" alt="The insights page in dark mode"></td>
  </tr>
  <tr>
    <td><sub><b>Start with your team ID.</b> No account and no password: your public FPL team ID is all it needs.</sub></td>
    <td><sub><b>Dark mode.</b> One toggle in the header.</sub></td>
  </tr>
</table>

## Features

- **🔑 Sign in with a team ID:** pick any of your classic mini-leagues and any gameweek of the season.
- **©️ Captains:** how many managers captained each player, with percentages and triple captains. Expand a row for that player's gameweek and season stats.
- **🃏 Chips:** Bench Boost, Free Hit, Triple Captain and Wildcard usage across the league.
- **🔁 Transfers:** the busiest managers, who rolled a transfer, the most-bought and most-sold players, and who took points hits.
- **🔥 Interest Score:** a 0–100 score for how eventful the gameweek was, built from captain diversity, differentials, chip activity and transfer activity, with a short written summary.
- **⚽ League Template XI:** the league's most-started players drawn on a pitch, with how many managers started each one and how similar the league's teams are to each other.
- **🧹 Filters:** exclude specific teams or players to focus the numbers.
- **🖼️ Export:** download any section as an image for the group chat.
- **⚡ Fast repeat visits:** results are cached in the browser per league and gameweek, and there's a one-click "Clear cached data" button.
- **👥 Leagues up to 50 managers:** bigger leagues use the current top 50 in the standings.

## How it works

```text
React app (Cloudflare)            FastAPI (Heroku)                       Upstream
├─ Team ID sign-in      ──HTTP──▶ /fpl/entry/{team_id}            ──▶  fantasy.premierleague.com/api
├─ League & GW pickers            /fpl/league-entries/{league_id}
├─ Insight sections               /fpl/all/{league_id}/{gw}       ──▶  OpenAI (Interest Score summary)
└─ Image export                   /fpl/summary/{league_id}/{gw}   ──▶  MongoDB (optional cache)
```

- The **backend is a proxy and aggregator** over the official FPL API. It fetches every manager's picks, chips and transfers for the selected gameweek and computes the league-wide statistics in one request.
- The **Interest Score summary** is written by OpenAI (`gpt-4o-mini`) when `OPENAI_API_KEY` is set. Without it, a built-in heuristic computes the score and writes the summary, so the feature always works.
- **MongoDB is optional.** When `MONGO_URI` is set it caches team lookups and powers search by team name. Without it, everything else still works.

## Tech stack

| Layer | Tools |
| :- | :- |
| Frontend | React 18, TypeScript, Material UI 5, MUI X Data Grid, Redux Toolkit, React Router, axios, modern-screenshot / html2canvas |
| Backend | Python 3.11, FastAPI, Uvicorn, requests |
| Data | Official FPL API; MongoDB (optional cache) |
| AI | OpenAI `gpt-4o-mini`, with a heuristic fallback |
| Hosting | Frontend on Cloudflare, backend on Heroku |

## Run locally

**Backend** (Python 3.11):

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

**Frontend** (Node.js 18+):

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
```

| Variable | Where | Needed for |
| :- | :- | :- |
| `REACT_APP_API_URL` | frontend | The backend's base URL |
| `OPENAI_API_KEY` | backend, optional | AI-written Interest Score summaries |
| `MONGO_URI` | backend, optional | The team lookup cache and search by team name |

## Project structure

```text
backend/
  src/main.py            FastAPI app, CORS and request logging
  src/routes/fpl.py      /fpl/* endpoints
  src/services/          FPL aggregation and the Interest Score (AI + fallback)
  src/db.py              Optional MongoDB connection
frontend/
  src/components/screens/      Sign-in and Home screens
  src/components/structure/    Captains, chips, transfers, template XI, Interest Score and more
  src/components/export/       Image export templates
  src/api/                     Calls to the backend
Procfile                 Heroku entry point (runs the backend)
```

---

<p align="center"><sub>Built by <a href="https://tomerchermesh.com">Tomer Chermesh</a> · Data from the official Fantasy Premier League API · Not affiliated with the Premier League · <a href="https://buymeacoffee.com/tomerchermesh">Buy me a coffee</a></sub></p>

## License

Copyright © 2026 Tomer Chermesh. All rights reserved. The code is published so you can read it and see how the project is built. It may not be copied, reused or deployed without permission. See [LICENSE](LICENSE).
