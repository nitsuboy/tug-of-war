# Tug of War

### Nine cards. Three steps of rope. One rival on the other end.

**Tug of War** is a real-time online card duel about nerve, reads, and the tiny
pause before two cards hit the table. Every round both players reveal at the
same time. Win the pull, drag the knot toward your line, and capture four flags
to take the field.

The rules are simple enough to learn in a minute — and crooked enough that the
obvious play is usually the wrong one.

[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![ASP.NET Core SignalR](https://img.shields.io/badge/ASP.NET%20Core-SignalR-512BD4?logo=dotnet&logoColor=white)](https://learn.microsoft.com/aspnet/core/signalr/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)](https://sqlite.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

---

## Why it hits

- **Simultaneous reveals.** No turn order to hide behind. You commit, they
  commit, then the table tells the truth.
- **A hand full of traps.** `X` draws everything. `0` beats `6`. `4` beats `5`
  and `6` but loses to everything below it. Every card is a threat and a bluff.
- **A 20-second clock.** Stall and the round goes to your opponent. Disappear
  for 30 seconds and the match is gone.
- **Real stakes.** Accounts, Elo ratings, a live leaderboard, and ranked quick
  matches. Private rooms, bots, and guests stay casual.
- **Play anywhere.** Quick match, a six-character room code for a friend, or a
  bot when the queue is quiet. English, Portuguese, and Chinese out of the box.
- **Server-authoritative.** The rules engine owns every reveal. The client only
  ever sees what it has earned.

## How to play

1. Both players reveal one card from their hand at the same time.
2. The winning card pulls the knot one step toward its player's line.
3. Win a round while the knot is already on your line to **capture a flag**.
4. First side to **4 captured flags** wins the match.

Each hand holds nine cards: `X`, `0`, `1`, `2`, `3`, `4`, `5`, `6`, and a
second `6`. Spent cards go to the discard pile and recycle when your hand runs
dry — so counting what's left matters.

### The cheat sheet

| Matchup              | Winner        |
| -------------------- | ------------- |
| `X` against anything | Draw          |
| Equal cards          | Draw          |
| `0` vs `6`           | `0`           |
| `4` vs `5` or `6`    | `4`           |
| Everything else      | Higher card   |

`X` is the get-out-of-jail card: it never wins, but it never loses either.
Spend it to survive a read, or hold it to bait one.

## Under the hood

| Layer   | Stack                                                           |
| ------- | --------------------------------------------------------------- |
| Client  | React 19, TypeScript, Vite, SignalR client                       |
| Server  | ASP.NET Core 10, SignalR hub, rate limiting, forwarded headers   |
| Framework | `GameKit.Domain` + `GameKit.Server`: engine contract, rooms, accounts, Elo, SignalR |
| Rules   | Pure C# game rules (`TugOfWar.Domain`) with no clocks or I/O     |
| Storage | SQLite via EF Core — accounts, ratings, match history            |
| Infra   | Docker Compose, Caddy TLS reverse proxy, GitHub Pages, itch.io   |

The domain layer is deliberately boring: a pure, deterministic rules engine
that can be tested without a server, a clock, or a database. `GameKit.Server`
handles rooms, reconnects, timers, matchmaking, accounts and per-player views;
the game module plugs its rules into that. The client is a thin, optimistic shell
over a SignalR connection.

## One framework, one game

This repo is the reference implementation of **GameKit**, the reusable
turn-based game framework the client and server are built on. GameKit lives in
its own repository ([nitsuboy/gamekit](https://github.com/nitsuboy/gamekit)) and
is checked out here as the `gamekit` submodule at the repo root. Rooms,
matchmaking, accounts, Elo, reconnects, the SignalR transport and the React
shell are shared; the game supplies only its rules and views.

- `GameKit.Domain` defines the `IGameEngine` contract for both simultaneous
  (both seats act each round) and alternating (one seat at a time) games.
- `GameKit.Server` owns rooms, clocks, bots, matchmaking, accounts and the base
  SignalR hub.
- A game module (`TugOfWar.Domain` + `TugOfWar.Server`) supplies rules, wire
  DTOs and the game's hub method.
- `TugOfWar.Api` is the composition root that picks the one deployed game.

See [`docs/adding-a-game.md`](docs/adding-a-game.md) to build another game.

## Project layout

```
server/
  TugOfWar.Domain/        Pure rules: cards, rounds, match engine, bot AI
  TugOfWar.Server/        Rules adapter, per-seat DTOs, Tug of War hub
  TugOfWar.Api/           Deployment host: DI, config, migrations, one game
  TugOfWar.Domain.Tests/  Rules and engine unit tests
  TugOfWar.Api.Tests/     Account, auth, throttle, and room tests
gamekit/                  GameKit submodule: server framework + React kit
web/
  src/games/tug-of-war/   Tug of War table, components, strings, game hook
  src/App.tsx, main.tsx   Composition root (one game per deployment)
  scripts/                Smoke test and UI screenshot helpers
shared/
  rules-matrix.json       The full card-vs-card truth table
deploy/                   Caddy, systemd unit, deploy script
scripts/                  itch.io packaging
docs/                     Framework and adding-a-game guides
```

## Run it locally

**Prerequisites:** .NET 10 SDK, Node.js 20+.

Clone with submodules so the framework is present:

```bash
git clone --recurse-submodules git@github.com:nitsuboy/tug-of-war.git
# already cloned? run:
git submodule update --init --recursive
```

```bash
# Terminal 1 — game server (http://localhost:5000)
dotnet run --project server/TugOfWar.Api

# Terminal 2 — web client (http://localhost:5173)
cd web
npm install
npm run dev
```

Vite proxies `/hub` to `http://127.0.0.1:5000` in development. To point the
client at a deployed server, set `VITE_HUB_URL`:

```bash
VITE_HUB_URL=https://your-host.example/hub npm run build
```

### Tests and checks

```bash
dotnet test server/TugOfWar.slnx     # rules, rooms, accounts, auth
cd web && npm run lint          # oxlint
cd web && npm run build         # type-check + production build
cd web && npm run smoke         # end-to-end test (server: Guard__TurnSeconds=2 Guard__MaxMessagesPerSecond=1000)
```

## Deploy

The server ships as a container and expects Caddy in front for TLS:

```bash
cd server
docker compose up --build -d
```

Point `deploy/Caddyfile` at your domain (`TUG_OF_WAR_DOMAIN`), reload Caddy, and
the WebSocket upgrade and SignalR negotiate calls are proxied to Kestrel on
loopback. `deploy/tug-of-war-api.service` runs the published server under
systemd when you are not using Compose. The client can be published to GitHub
Pages via the included workflow, or packed for itch.io:

```bash
VITE_HUB_URL=https://your-host.example/hub ./scripts/package-itch.sh
```

> **Upgrading an existing deployment?** The service, database, and environment
> names now match the game. Rename `duo-api.service` to
> `tug-of-war-api.service`, move `data/duo.db` to `data/tug-of-war.db`, and
> update `DUO_DOMAIN` / `ConnectionStrings__Duo` to `TUG_OF_WAR_DOMAIN` /
> `ConnectionStrings__TugOfWar` before restarting.

## Topics

`multiplayer` · `card-game` · `real-time` · `signalr` · `aspnet-core` ·
`react` · `typescript` · `vite` · `sqlite` · `elo` · `websockets` · `docker` ·
`game` · `browser-game`

---

<p align="center"><em>Hold the line. Pull the rope.</em></p>
