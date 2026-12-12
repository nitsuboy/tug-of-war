# Adding a game to GameKit

GameKit is the reusable half of the game: one deployment runs **one** game; the
framework owns everything that is the same between turn-based games, and the
game module owns only its rules and its views.

GameKit lives in [nitsuboy/gamekit](https://github.com/nitsuboy/gamekit). In
this repo it is checked out as the `web/vendor/gamekit` submodule, so the
framework paths in this guide are relative to that submodule.

This guide uses `TugOfWar` as the reference implementation. The pieces map 1:1,
so a second game is mostly a copy of the shape with different rules.

## What the framework owns

| Project | Responsibility |
| ------- | -------------- |
| `server/GameKit.Domain` | `IGameEngine`, `GamePhase`, `TurnMode`, `GameStep`, `Seat`, `Elo` |
| `server/GameKit.Server` | Rooms, clocks, pauses, reconnects, bots, matchmaking, accounts, auth, leaderboard, `GameHubBase<THub>`, EF Core |
| `server/<Game>.Domain` | The pure rules engine (no clocks, no I/O) |
| `server/<Game>.Server` | Engine adapter, wire DTOs, `IGameModule`, the game's hub |
| `server/<Game>.Api` | Composition root: DI, config, migrations, picks the deployed game |
| `web/src/kit` | Connection hook, identity, i18n, account UI, countdown |
| `web/src/games/<game>` | Table components, strings, game hook, module descriptor |

## The two server contracts

### `IGameEngine`

`server/GameKit.Domain/Engine/IGameEngine.cs` is the rules seam. Actions are
opaque `JsonElement`s, so the framework never knows the game's action shape.

```csharp
public interface IGameEngine
{
    GamePhase Phase { get; }
    TurnMode Mode { get; }
    Seat? ActiveSeat { get; }          // alternating games only
    Seat? Winner { get; }
    bool IsOver { get; }
    bool CanAdvance { get; }           // ready to resolve this step?
    bool HasActed(Seat seat);
    bool TryAct(Seat seat, JsonElement action, out string? error);
    GameStep Advance();
    GameStep AdvanceTimeout();
    bool TryBotAction(Seat seat, out JsonElement action);
}
```

`GameStep` carries the game's own detail object in `Payload`, plus
`Reason`, `Winner` and `GameOver`. The game module turns that payload into the
wire DTO.

#### Simultaneous vs. alternating

- **Simultaneous** (`TurnMode.Simultaneous`) — both seats act in a round;
  `ActiveSeat` is `null`; `CanAdvance` becomes true once every required seat has
  acted. Tug of War works this way.
- **Alternating** (`TurnMode.Alternating`) — one seat acts at a time.
  `ActiveSeat` returns the owner, `CanAdvance` is true after that seat acts, and
  `AdvanceTimeout` forfeits the active seat's turn. Set `ActiveSeat` to the next
  seat after each `Advance`.

The framework calls `AdvanceTimeout` when the room clock expires, so an
alternating engine should never assume both seats have acted.

### `IGameModule`

`server/GameKit.Server/Rooms/IGameModule.cs` describes the game to the generic
server:

```csharp
public interface IGameModule
{
    string GameId { get; }
    string WinReason { get; }                       // e.g. "captures"
    IGameEngine NewEngine();
    int BotDelayMs(int turnSeconds);
    object StateView(Room room, Seat viewer);       // RoomState event
    object StepView(GameStep step, Seat viewer);    // RoundResult event
}
```

`StateView` and `StepView` are per-seat projections, which is where hidden
information stays hidden. Tug of War exposes the opponent's hand as a count and
never sends their unplayed card.

## Server: add a game

1. **Create the rules project** `server/MyGame.Domain/MyGame.Domain.csproj`
   targeting `net10.0` and referencing `GameKit.Domain`. Keep it pure.
2. **Create the module project** `server/MyGame.Server/MyGame.Server.csproj`
   referencing `GameKit.Domain`, `GameKit.Server` and `MyGame.Domain`. Add
   `global using Microsoft.Extensions.Logging;` if you need logging.
3. **Write the adapter.** Implement `IGameEngine` over your pure engine. Decode
   actions with a small JSON codec, mirroring
   `TugOfWar.Server/Actions/TugOfWarActions.cs`.
4. **Write the module.** Implement `IGameModule`, returning your adapter from
   `NewEngine` and building DTOs in `StateView`/`StepView`.
5. **Write the hub.** Derive from `GameHubBase<THub>` and add one method per
   game action. The base owns `Hello`, accounts, matchmaking, `Leave`, `Rematch`
   and room lifecycle:

   ```csharp
   public sealed class MyGameHub : GameHubBase<MyGameHub>
   {
       public MyGameHub(
           RoomService<MyGameHub> rooms,
           IdentityStore identity,
           AccountService accounts,
           AuthThrottle throttle,
           ConnectionGuard guard,
           ILogger<MyGameHub> log)
           : base(rooms, identity, accounts, throttle, guard, log) { }

       public Task SubmitMove(int index)
       {
           AllowMessage();
           return SubmitActionAsync(MyGameActions.Move(index));
       }
   }
   ```

   `RoomService` and `GameHubBase` are generic over the hub type on purpose:
   broadcasts must use the deployed hub's lifetime manager. Registering
   `RoomService<MyGameHub>` is what makes `RoomState` reach clients.
6. **Wire the host** (`server/MyGame.Api/Program.cs`, or reuse the existing host)
   by replacing the game registrations:

   ```csharp
   builder.Services.AddSingleton<IGameModule, MyGameModule>();
   builder.Services.AddSingleton<RoomService<MyGameHub>>();
   builder.Services.AddHostedService<RoomSweeper<MyGameHub>>();
   ...
   app.MapHub<MyGameHub>("/hub").RequireRateLimiting("http");
   ```

   Everything else (SignalR options, CORS, forwarded headers, rate limiting,
   migrations, `/health`) is framework code and stays put.

### Wire contract

Keep the event and method names stable; the framework and client rely on them:

- Client → server: `Hello`, `Register`, `Login`, `Logout`, `CreateRoom`,
  `JoinRoom`, `QuickMatch`, `PlayBot`, `Rematch`, `Leave`, `CancelQueue`,
  `Profile`, `Leaderboard`, plus your action method(s).
- Server → client: `RoomState` (per-seat module DTO),
  `RoundResult` (per-seat step DTO), `MatchOver` (generic).

## Web: add a game

The web side is a **source-folder split**, not npm workspaces. The kit is
imported through `@kit/*`; the deployed game through `@game/*`.

1. **Create** `web/src/games/my-game/`:
   - `game/types.ts` — the `RoomState`/`RoundResult` payload types.
   - `components/` — table, lobby bits, result screen.
   - `i18n/` — `en.ts`, `pt.ts`, `zh.ts` containing **only** the game keys.
     Export `gameEn` as `const`, derive `GameTranslationKey`, and add a typed
     `useGameI18n()` that widens the kit hook to `BaseTranslationKey |
     GameTranslationKey`. See `games/tug-of-war/i18n/index.ts`.
   - `useMyGame.ts` — build on the kit connection hook:

     ```ts
     const connection = useGameConnection({
       onRoomState: (payload) => setRoom(payload as RoomState),
       onRoundResult: (payload) => setRound(payload as RoundResult),
       onMatchOver: setOver,
       onReset: reset,
     });

     const move = (index: number) => void connection.call('SubmitMove', index);
     ```

   - `index.ts` — the deployment descriptor with `id`, `title` and the merged
     game dictionaries.

2. **Point the aliases** at the new folder:
   - `web/tsconfig.app.json`: `"@game/*": ["./src/games/my-game/*"]`
   - `web/vite.config.ts`: `'@game/'` → `./src/games/my-game/`
3. **Swap the composition root** in `web/src/main.tsx` and `web/src/App.tsx`:
   pass `myGameModule.i18n` to `I18nProvider`, `myGameModule.title` to
   `BootScreen`, and use the new game hook/components.
4. **Reuse the kit components** (`AccountPanel`, `LanguageSwitcher`,
   `BootScreen`, `ConnectionBanner`, `ErrorToast`, `useCountdown`) and keep the
   generic account/leaderboard/error strings in `web/src/kit/i18n/base.*.ts`.

New framework-level error codes go in the kit's `ERROR_KEYS` and base
dictionaries; new game strings never need to touch the kit.

## Tests

- Put rules tests in `server/MyGame.Domain.Tests` (pure, fast). Tug of War also
  shares `shared/rules-matrix.json` between the C# tests and the client preview.
- Put account/room/bot tests in the host's test project; construct a `Room`
  with `new Room(code, seat, turnSeconds, new MyGameModule())`.
- Web gates are `npm run lint` and `npm run build`.
- End-to-end: run the host with `Guard__TurnSeconds=2` and drive real SignalR
  clients; `web/scripts/smoke.mjs` is the reference.

## Checklist for a second deployment

- [ ] `GameKit.*` untouched (or changed generically).
- [ ] Rules live in a pure domain project.
- [ ] `IGameModule` implements per-seat views with no hidden information leaks.
- [ ] Hub derives from `GameHubBase<THub>`; `RoomService<THub>` registered.
- [ ] Game strings live only in the game's i18n folder.
- [ ] `@game` points at the new game and the composition root selects it.
- [ ] `dotnet test`, `npm run lint`, `npm run build` are green.
