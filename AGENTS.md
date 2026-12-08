# AGENTS.md — University Team Riddle Event Platform

Single source of truth for all developers and AI agents on this repo.

## 1. Overview
- **What:** Real-time, team-based riddle and clue-unlocking web game.
- **Scale/hosting:** ~100 concurrent players, hosted on a university machine (localhost / LAN IP), single-day event.
- **Design source:** Frontend must follow the **Figma designs** exactly (layout, spacing, typography, color tokens). Do not invent UI that conflicts with the frames.

## 2. Tech Stack
| Layer | Choice |
|---|---|
| Frontend | React 19 + TypeScript, Vite, Tailwind CSS v4, Lucide Icons |
| State | Zustand (auth token, team state, clues/hints, leaderboard) |
| Real-time client | `@stomp/stompjs` over WebSocket (SockJS fallback) |
| Backend | Java 21 + Spring Boot (Web, WebSocket/STOMP, Data JPA, Security) |
| Auth | Team join code + nickname → signed JWT (no email/password) |
| Database | PostgreSQL, or file-backed H2 if Postgres isn't available on the host |
| Schema/seed | JPA (`ddl-auto=update`) + `data.sql` seed |
| Packaging | One Spring Boot `.jar` serving API, WebSocket, and the built React app |

## 3. Repo Structure
```text
riddle-event/
├── AGENTS.md
├── build-event.sh              # builds React, copies dist/ into backend static/, runs mvn package
├── frontend/
│   ├── src/
│   │   ├── components/         # Figma-matched UI (RiddleCard, ClueVault, Leaderboard, HintDrawer)
│   │   ├── pages/              # JoinScreen, GameDashboard, FinalPrizeScreen
│   │   ├── store/              # Zustand: authStore, gameStore, leaderboardStore
│   │   ├── services/           # REST client + STOMP manager (all network code lives here)
│   │   ├── types/              # TS interfaces mirroring backend DTOs
│   │   ├── App.tsx / main.tsx
│   └── vite.config.ts          # dev proxy: /api and /ws → http://localhost:8080
└── backend/
    ├── src/main/java/com/uni/riddle/
    │   ├── config/             # SecurityConfig, WebSocketConfig, JwtAuthFilter
    │   ├── controller/         # Auth, Game, Leaderboard controllers
    │   ├── dto/                # Request/response records (never expose entity secrets)
    │   ├── model/              # JPA entities
    │   ├── repository/         # Spring Data JPA
    │   ├── service/            # GameService, AuthService, BroadcastService
    │   └── RiddleApplication.java
    ├── src/main/resources/
    │   ├── static/             # React build output (filled by build-event.sh)
    │   ├── application.yml     # port, DB, JWT secret
    │   └── data.sql            # seed: teams, riddles, hints
    └── pom.xml
```

**Why:** `dto/` vs `model/` keeps secret answers out of network responses. `services/` isolates network code so UI can be built against mocks. `static/` lets Spring serve the whole site from one URL on event day.

## 4. Database Schema
Six tables. Relationships: `teams 1:N players`, `teams 1:N team_progress N:1 riddles`, `teams 1:N unlocked_hints N:1 hints`, `riddles 1:N hints`.

| Table | Columns |
|---|---|
| `teams` | id PK, name UQ, join_code UQ, score INT default 0, created_at |
| `players` | id PK, team_id FK, nickname, session_token UQ, joined_at |
| `riddles` | id PK, order_index UQ, title, prompt_text, answer_normalized, points default 100, reward_clue |
| `hints` | id PK, riddle_id FK, hint_order, hint_text, point_cost default 20, **UQ(riddle_id, hint_order)** |
| `team_progress` | id PK, team_id FK, riddle_id FK, status (`LOCKED`/`ACTIVE`/`SOLVED`), solved_at, solved_by FK→players, **UQ(team_id, riddle_id)** |
| `unlocked_hints` | id PK, team_id FK, hint_id FK, unlocked_at, **UQ(team_id, hint_id)** |

All FKs use `ON DELETE CASCADE` except `solved_by`.

### Schema rules
- **Denormalized `teams.score`:** updated atomically on solve/hint purchase so the leaderboard is a simple `ORDER BY score DESC`.
- **Composite unique constraints:** stop double-crediting or double-charging when two teammates act at the same instant.
- **Transactions:** `submitAnswer` and `unlockHint` must be `@Transactional` with pessimistic or constraint-based locking.
- **Initial state:** each team starts with riddle #1 `ACTIVE` and the rest `LOCKED`.

## 5. API Contracts
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/join` | Public | `{joinCode, nickname}` → creates/fetches player, initializes progress on first join, returns `{token, player, team}` |
| GET | `/api/game/state` | JWT | Team's riddles (masked if locked), unlocked hints, collected clues, score |
| POST | `/api/game/riddles/{id}/submit` | JWT | `{answer}` → validate, mark SOLVED, award points, unlock next, broadcast |
| POST | `/api/game/hints/{id}/unlock` | JWT | Deduct `point_cost`, insert `unlocked_hints`, return hint text, broadcast |
| GET | `/api/leaderboard` | JWT | Sorted `{teamId, teamName, score, solvedCount}` |

### WebSocket (STOMP at `/ws`)
- `/topic/leaderboard` → `{ rankings: TeamScoreDTO[] }` on any score change.
- `/topic/team/{teamId}` → `{ eventType: "RIDDLE_SOLVED" | "HINT_UNLOCKED", gameState, triggeredBy }` for that team only.

## 6. Non-Negotiable Guardrails
1. **Anti-cheat:** controllers return DTOs only, never JPA entities. Never send `answer_normalized`, `reward_clue` (unsolved), or `hint_text` (locked).
2. **Answer normalization:** `trim()` + `toUpperCase(Locale.ROOT)` before comparing with `answer_normalized`.
3. **Figma fidelity:** inspect Figma frames/tokens before building any component; map tokens into Tailwind config.
4. **Decoupled frontend:** HTTP and STOMP only in `services/`, state only in `store/`, so UI works against mock data before the backend is ready.

## 7. Development Phases
**Phase 1 — Scaffolding & config**
- Spring Boot project with web, websocket, data-jpa, security, postgresql (+ h2 fallback), jjwt.
- React + TS + Vite + Tailwind v4 + Zustand + `@stomp/stompjs`.
- Vite proxy for `/api` and `/ws`; `application.yml` with DB, JWT secret, port 8080.

**Phase 2 — Entities, repositories, seed data**
- Entities: Team, Player, Riddle, Hint, TeamProgress, UnlockedHint (with all unique constraints).
- Repositories with custom queries for progress and sorted leaderboard.
- Sample `data.sql` with teams, join codes, ordered riddles, reward clues, tiered hints.

**Phase 3 — Security, game engine, WebSockets**
- `JwtService`, `JwtAuthFilter`, `SecurityConfig` (permit `/`, `/index.html`, `/assets/**`, `/api/auth/join`, `/ws/**`).
- `GameService` with transactional `submitAnswer` / `unlockHint`.
- `WebSocketConfig` + `BroadcastService`; Auth, Game, Leaderboard controllers returning safe DTOs.

**Phase 4 — Figma-to-React UI**
- Figma tokens → Tailwind config.
- Screens: Join, Game Dashboard (riddle, answer box, progress), Hint panel/modal (with cost confirmation), Clue Vault, Live Leaderboard.
- Wire `services/api.ts` and `services/socket.ts` into the Zustand stores.

**Phase 5 — Packaging & load verification**
- `build-event.sh`: `npm run build` → copy `dist/*` to `backend/src/main/resources/static/` → `mvn clean package`.
- Run `java -jar target/riddle-event-0.0.1-SNAPSHOT.jar` standalone on port 8080.
- Concurrency script: ~100 WebSocket clients plus simultaneous submissions; confirm no race conditions or lag.
- Replace sample `data.sql` with the real riddles, clues, and team codes.

## 8. Using This With Figma
For frontend work, give the agent the Figma screenshots, tokens, or file link and prompt:
> "Follow `AGENTS.md` Phase 4 and build the [Screen Name] component matching this Figma design."
