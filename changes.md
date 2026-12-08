# changes.md

Running log of what has changed in the riddle event project, what is left, and where we are in the development plan from `AGENTS.md`.

Last updated: 2026-12-04 (hint countdowns, tie-break, scoring service and the Clues screen built)

---

## 1. Where we are in the dev plan

| Phase (from AGENTS.md) | Status |
|---|---|
| 1. Scaffolding and config | Done |
| 2. Entities, repositories, seed data | Done (still to do: real prepared teams and QR codes, see section 4) |
| 3. Security, game engine, WebSockets | Done (QR joining, leader-only answers, hint countdowns, tie-break and scoring service added; public leaderboard feed still to do) |
| 4. Figma-to-React UI | **In progress** (QR landing, Registration, Joining, Team Info, Map, Riddle and Clues built, see section 5) |
| 5. Packaging and load testing | Not started |

Rule we agreed on: **Figma is the source of truth, except where you tell me otherwise** (section 3 lists the places where the design is changed on purpose). Where the backend does not match the design, the backend is changed to fit it.

Build method: one screen at a time. After each screen we stop and check it works before starting the next one.

---

## 2. Backend changes made (done)

### First round (typed code and Create Team, now partly replaced)

- `Team` got `avatar` (1 to 8, default 1). `Player` got `fullName` and `cicId`.
- `POST /api/auth/join` body is `{joinCode, nickname, fullName, cicId}`. `nickname` is the Registration username.
- Rules in place: one CIC ID can belong to only one team (409), a username can only be used once inside a team (409), joining again with the same CIC ID and team gives back the same player, limits of 30/60/30 characters for username/name/CIC ID.
- `JoinResponse.TeamInfo` carries `avatar` and `joinCode`.

### Second round (QR joining and leader)

- **Create Team removed.** The `create-team` endpoint and its public access are gone (teams are prepared in advance).
- **First person to join a team becomes its leader.** Decided inside the join call while the team row is locked, so two people scanning at the same second cannot both become leader. Stored in `Team.leaderId` (replaces `creatorId`).
- `JoinResponse.PlayerInfo` now has `leader` (true or false) so the app knows who can answer.
- **Only the leader can submit answers.** Other team members get a 403 "Only your team leader can submit answers."
- Files changed: `Team`, `JoinResponse`, `AuthService`, `AuthController`, `SecurityConfig`, `GameService`.

### Third round (Team Info)

- New endpoint `GET /api/team` (needs a login): the player's own team name, avatar, team code and the member list, leader first and then in the order people joined.
- Files added: `TeamDetailsDTO`, `TeamService`, `TeamController`.

### Fourth round (Map)

- The sample data now has **4 riddles** (a new one, "Hands That Cannot Clap", answer CLOCK, with 3 hints), to match the 4 nodes on the Figma map. The clue texts say "of 4" instead of "of 3". Changed file: `data.sql`.

### Fifth round (hint countdowns, tie-break, scoring, Search Zone pictures)

- **Hints unlock by countdown instead of being bought.** Each hint has `unlock_after_seconds` (300, 600 and 900 in the sample data = 5, 10 and 15 minutes). The countdown runs from the moment the team starts that riddle, separately for every riddle and team (`team_progress.activated_at`). The first riddle's clock starts when the team's first member joins; the next riddle's clock starts the moment the previous one is solved.
- **The hint text stays hidden on the server** until its countdown has finished. A solved riddle shows all its hints.
- **The game data sent to the app now includes** each hint's unlock time (`unlocksAt`), the server's current time (`serverTime`, so countdowns are right even if a phone's clock is wrong), and each riddle's Search Zone picture name (`zoneImage`).
- **Removed:** paying for hints (the `POST /api/game/hints/{id}/unlock` endpoint, the point cost, "not enough points").
- **Tie-break:** teams remember when they last scored (`Team.lastScoredAt`). The ranking is points (high first), then the team that reached the score first.
- **Scoring in one place:** new `ScoringService` with one function, `pointsForSolve(riddle, hintsUnlocked)`. For now it returns the riddle's points. The future "fewer points the more hints you waited for" formula (and Elo) goes only there.
- `Riddle` got `zone_image` (`zone-1.png` to `zone-4.png` in the sample data).
- Files changed: `Hint`, `Riddle`, `TeamProgress`, `Team`, `TeamRepository`, `HintDTO`, `RiddleDTO`, `GameStateDTO`, `GameService`, `GameController`, `AuthService`, `data.sql`. File added: `ScoringService`.
- **Fix after testing:** all three hints opened together at 5 minutes because the old database kept the old hint rows (the seed script only adds rows that do not exist). `data.sql` now also updates existing rows on every start: hint timing (300/600/900 seconds by hint number), each riddle's Search Zone picture name, and the start time of riddles that were already active. No database reset is needed for this.

### Sixth round (testing tool)

- **TESTING ONLY: restart-progress tool.** New endpoint `POST /api/dev/reset-progress` puts the caller's team back at the start: riddle 1 active with a fresh hint clock, the other riddles locked, score 0. Teammates' screens update live, and the rankings are pushed. It only works while `app.dev-tools.enabled` is true in `application.yml` (default true, can also be switched with the `DEV_TOOLS` environment variable). When it is false the endpoint answers "not found" as if it did not exist.
- Files added/changed: `DevController` (new), `GameService` (new `resetProgress`), `TeamEventMessage` (new `PROGRESS_RESET` type), `application.yml`.
- The matching button on the Map screen ("Restart my team's progress (for testing)") is only shown while running `npm run dev`, so it can never appear in the built app.
- **BEFORE THE REAL EVENT:** set `app.dev-tools.enabled` to `false` (or start the backend with `DEV_TOOLS=false`).

### Seventh round (public leaderboard)

- `GET /api/leaderboard` is now **public** (no login), so the leaderboard page and any phone can read it. The live feed (`/ws`) was already open. Changed file: `SecurityConfig`.
- Each leaderboard row now also carries the team's **avatar** number (`TeamScoreDTO` got `avatar`).
- The three sample teams get avatars 1, 2 and 3 from `data.sql`.

### Ninth round (hosting everything on Vercel)

- **Goal:** host the whole app on Vercel for a demo to the instructor. Vercel can run the Java backend as a Docker image (its Container runtime, which is in beta), but its containers have no permanent disk and can run as several copies at once. That forced two changes:
  - **Database:** the backend reads its database from settings. On your computer it still uses the file-based H2 database. When hosted, it uses a Postgres database from Vercel's Marketplace (settings `JDBC_DATABASE_URL`, `DB_USER`, `DB_PASSWORD`). The Postgres driver was already in the project. The connection pool is kept small (`DB_POOL_SIZE`, default 3).
  - **Live updates:** several backend copies cannot share the in-memory live message hub, so hosted builds use **polling**: the app asks for fresh game data and rankings every 3 seconds. `npm run dev` still uses the live WebSocket connection. The mode is chosen by `VITE_LIVE_UPDATES` (file `frontend/.env.production` sets `polling`; `src/config.ts` reads it).
- **Port:** the backend now uses the `PORT` setting the host provides (default 8080).
- **New files:** `vercel.json` in the project root (one Vercel project with two services, see below), `backend/Dockerfile.vercel` (builds and runs the backend), `backend/.dockerignore`, `frontend/.env.production`, `frontend/src/config.ts`. `frontend/vercel.two-projects.example.json` is an unused backup for the two-separate-projects approach (it needs the backend address filled in); it can be ignored or deleted.
- **Changed files:** `application.yml`, `App.tsx` and `LeaderboardPage.tsx` (polling mode), `.gitignore` (so `.env.production` is not hidden from GitHub).
- **One Vercel project with two services** (root `vercel.json`, suggested by Vercel itself): the `backend` service (folder `backend`, container runtime, `Dockerfile.vercel`) is public only under `/api/...`; the `frontend` service (folder `frontend`, Vite) serves everything else, including `/leaderboard.html` and `/qr-codes.html`. One web address for everything. No service-to-service bindings are needed, because the frontend never calls the backend from server code (the browser calls `/api/...` directly). The live WebSocket path `/ws` is not routed, which is fine because hosted builds use polling.
- Not tested yet. The Container runtime is a beta feature, and the first request after a quiet period can be slow while the Java app starts.
- If you package the app for a local network event with `build-event.ps1`, edit `frontend/.env.production` and set `VITE_LIVE_UPDATES=websocket` to get instant updates back.

### Database note

The H2 database file lives in `data/` **inside the folder you start the backend from**. Start it from `backend` with `mvn spring-boot:run` so it always uses `backend\data`. If the database misbehaves after a model change, stop the backend, delete the `riddle.*.db` files in that folder and start again. Seed teams, riddles and hints are recreated on startup. **The fifth round changed the hints table. You do not have to reset the database for it, because `data.sql` now updates old rows by itself.**

---

## 3. Decisions made on 2026-12-04 (these change the Figma design)

1. **Joining is by QR code.** Teams (name, avatar, QR code) are prepared in advance. Every member scans the **same** team QR code. The first person to scan becomes the **leader**.
   - Dropped from Figma: Elect Leader button, the two voting frames, Create Team / Join Team choice, the typed-code Join screen, and the Team Creation screen.
   - Opening the site **without** a QR code shows a message asking to scan the team's QR code.
2. **Only the leader submits answers.** Other members can see the game but not answer.
3. **The "#25" in the header is the team's rank.**
4. **The leaderboard is a separate site** that the organizers open and show on a large screen. Players do not get a leaderboard screen. It is public: no password or secret link, so anyone who knows the address (for example a student on their phone) can open it.
5. **Hints are not bought with points.** They unlock after a countdown so game time stays controlled. Hint 1 unlocks 5 minutes after the team starts a riddle, hint 2 at 10 minutes and hint 3 at 15 minutes. The countdown is **per riddle and per team**, not for the whole event: it starts when that team gets the riddle, so a team that solves a riddle early starts fresh on the next one and never waits for hints they did not need.
6. **Rank and ties:** rank is by points. If two teams have the same points, the team that reached that score first ranks higher.
7. **Scoring will be replaced later.** Planned: points depend on which hint the team waited for (more points if they solved earlier, fewer after waiting for hint 1, fewer again after hint 2, and so on), and eventually an Elo system. Until then points are simply each riddle's points. The scoring code is kept in one place (`ScoringService`) so it is easy to swap.
8. **Riddle screen** has no Figma frame. I designed it from scratch in the same style.
9. **Search Zone is a picture**, one per riddle, uploaded by you. The red circle is part of the picture.
10. **Four riddles**, as in the Figma map.

---

## 4. Backend changes still to do

**Teams and QR codes**
1. Seed the prepared teams in `data.sql` (name, avatar, join code). Real join codes should be long and random, not guessable like `ALPHA-7K3Q`.
2. A small tool that produces one printable QR code per team. Each QR contains a link like `http://<event-machine-ip>:8080/?team=<code>`. Needs the address of the machine that hosts the event.

**Team Info**
3. Tell teammates live when someone new joins (for now the Members list refreshes each time the Team screen opens).

**Leaderboard**
4. Not needed any more: teams are prepared in advance and always appear on the leaderboard (a new team never has to show up live).
5. Done: the rankings are public (see the seventh round).

**Event start (later)**
6. An event admin will start each team's first riddle clock. Not built; for now it starts when a team's first member joins.

---

## 5. Frontend work

### Done

- Design tokens in `frontend/src/index.css` (Tailwind v4 `@theme`): colors, Nunito and JetBrains Mono fonts, radii, shadows, text sizes.
- `types/game.ts`, `services/api.ts`, `services/socket.ts`, the stores (`authStore`, `gameStore`, `leaderboardStore`, `teamStore`) and `hooks/useServerNow.ts` (the server-synced clock used by the countdowns).
- Reusable pieces: `PageHeader`, `GameHeader`, `BottomNav`, `Avatar`, `BannerButton`, `TextField`, `MessageBanner`, `PathNode`, `MascotSpot`, `HintRow`.
- **Registration, QR landing and Joining, Team Info, Map, Riddle**: built and confirmed working.
- **Clues screen** (built in this round, needs your check): open it with the **Hints** button on the Riddle screen. Shows the three "Hint N" rows from Figma. A locked hint shows a live countdown (such as 4:32) and cannot be opened. When the countdown ends the text appears by itself and the row shows "Unlocked"; tap it to open or close the text. Below it is the Search Zone card with the riddle's picture (a grey box saying "Picture coming soon" until you add the pictures). A "Back to riddle" link returns to the riddle.
- **Live connection wired in `App.tsx`**: once logged in, the app loads the rankings and game state, opens the live connection, and closes it on logout. A saved login survives a page refresh. If the server says the login is invalid (401), everything is cleared and the player is sent back to the start.
- **Leaderboard site** (built in this round, needs your check): a separate page, `leaderboard.html`, with its own entry file (`leaderboard-main.tsx`) and page (`LeaderboardPage.tsx`). Open it at `http://localhost:5173/leaderboard.html` while testing and at `http://<event-machine-ip>:8080/leaderboard.html` at the event. No login. Shows a grey header with the logo and "Leaderboard", then one red row per team: rank in a white circle, team avatar, team name, a trophy for first place, how many riddles were solved, and the points. It updates live when a team scores, and also reloads by itself every 30 seconds as a safety net. The text size follows the screen width, so it works on a phone and on a big screen; with more than 8 teams it uses two columns on wide screens. The build now creates both pages (`vite.config.ts`).

### Screens still to build (proposed order)

1. **Final screen** after the last riddle (not in Figma, shown only if you want it).
2. **Final check**: `npm run build` with zero errors.

### Clean-up you need to do by hand (I cannot delete files)

- Delete `backend/src/main/java/com/uni/riddle/dto/CreateTeamRequest.java` (no longer used).
- Delete `frontend/src/pages/TeamChoicePage.tsx` (no longer used).
- Delete these three together (no longer used, they belong to buying hints): `backend/src/main/java/com/uni/riddle/dto/UnlockHintResponse.java`, `backend/src/main/java/com/uni/riddle/model/UnlockedHint.java` and `backend/src/main/java/com/uni/riddle/repository/UnlockedHintRepository.java`. Delete all three or none, otherwise the backend will not compile.
- Before the event, remove the temporary "Log out and forget my details (for testing)" link at the bottom of the Map screen (it is the `onLogout` part of `MapPage.tsx` and `App.tsx`).

### Still needed from you (not code)

- The CIC logo from Figma as `frontend/public/cic-logo.png`.
- Team avatars as `frontend/public/avatars/1.png` to `8.png` (until then a grey circle is shown).
- The mascot as `frontend/public/mascot.png` (until then the dashed "Mascot" box from Figma is shown).
- The Search Zone pictures as `frontend/public/zones/zone-1.png` to `zone-4.png` (the red circle is part of each picture; the picture is shown in a 324 by 280 area, so use roughly that shape).

---

## 6. Open questions

None at the moment. Settled on 2026-12-04:
- **Event start:** the first riddle's hint clock will later be started by an event admin. Not built yet and not needed now, so for the moment it starts when a team's first member joins (decided: keep it as is).
- Hint timing is 5, 10 and 15 minutes per riddle (decision 5). Nothing happens after the last hint: the team keeps trying until they solve it.
- The leaderboard site is public (decision 4).
- Team size has no fixed limit and must stay changeable so groups of friends can fit. Nothing is capped. If you later want a limit, it will be a single setting you can change without touching the code.

---

## 7. Small choices made that you may want to change

- Registration Username placeholder is "Enter username" (Figma says "Enter real name", which looks like a copy-paste slip).
- Typed text in fields is black. Figma only shows the placeholder color.
- The Welcome, Joining, "scan QR" and Riddle screens are not in Figma, so they use the standard header and a dark-red banner.
- On the Clues screen, the timer text shows the time left (such as 4:32) instead of the word "Timer", and "Unlocked" once it is open.
- The Hints button on the Riddle screen and the "Back to riddle" link are not in Figma.

---

## 8. Documents to update later

`AGENTS.md` still describes the old flow (join with code and nickname, original tables, buying hints with points, a leaderboard inside the player app). Update its schema table, API table and Phase 4 screen list to match this file when the screens are done.

---

## 9. How to run and test (reminder)

- Backend: open PowerShell, `cd C:\Users\HP\Desktop\game\backend`, then `mvn spring-boot:run`. Leave it running. `Ctrl + C` stops it.
- Frontend: second PowerShell window, `cd C:\Users\HP\Desktop\game\frontend`, then `npm install` (needed once after this round, it adds a font), then `npm run dev`. Open the link it prints.
- Test a team QR link by opening `http://localhost:5173/?team=ALPHA-7K3Q` (sample team code from the seed data).
- Build check: `npm run build` in the frontend folder.
