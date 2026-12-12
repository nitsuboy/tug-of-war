using GameKit.Domain;

namespace GameKit.Server.Rooms;

/// <summary>
/// One occupied seat in a room: identity, connection, rating snapshot and the
/// per-match rematch vote. Bots are seats without a connection.
/// </summary>
public sealed class RoomSeat
{
    public required Seat Seat { get; init; }

    public required string PlayerId { get; init; }

    public required string Token { get; init; }

    public required string Ip { get; init; }

    /// <summary>Set for registered players; null for guests.</summary>
    public string? AccountId { get; init; }

    public string? Username { get; init; }

    /// <summary>Server-driven seat. Bots never own a connection.</summary>
    public bool IsBot { get; init; }

    /// <summary>Snapshot used for display; refreshed when a ranked match ends.</summary>
    public int? Rating { get; set; }

    public string? ConnectionId { get; set; }

    public bool RematchVote { get; set; }

    public long? DisconnectedAtUnix { get; set; }

    /// <summary>Bots count as present so their rounds never pause.</summary>
    public bool Connected => IsBot || ConnectionId is not null;
}

/// <summary>
/// One match room. All mutation happens under <see cref="Gate"/>; reads for
/// broadcasts also happen under it so a client never sees a half-applied step.
/// The room owns seating, clocks, pauses and bots; the game module owns the
/// rules engine behind <see cref="Engine"/>.
/// </summary>
public sealed class Room
{
    private readonly int _turnSeconds;
    private readonly IGameModule _module;

    public Room(string code, RoomSeat host, int turnSeconds, IGameModule module)
    {
        Code = code;
        Host = host;
        _turnSeconds = turnSeconds;
        _module = module;
        Engine = module.NewEngine();
        CreatedAtUnix = NowMs;
        Touch();
    }

    public string Code { get; }

    public int TurnSeconds => _turnSeconds;

    public RoomSeat Host { get; }

    public RoomSeat? Guest { get; private set; }

    public IGameEngine Engine { get; private set; }

    public GamePhase Phase { get; private set; } = GamePhase.Waiting;

    public int RoundNumber { get; private set; }

    public long RoundDeadlineUnixMs { get; private set; }

    /// <summary>When the bot seat should act. Zero when the room has no bot.</summary>
    public long BotPickAtUnixMs { get; private set; }

    public long RemainingMsAtPause { get; private set; }

    public bool Paused { get; private set; }

    public long CreatedAtUnix { get; }

    public long LastActivityUnix { get; private set; }

    public string? EndReason { get; private set; }

    /// <summary>True when both seats are registered and the room came from the quick-match queue.</summary>
    public bool Ranked { get; private set; }

    /// <summary>Guards the Elo write so a match can never be rated twice.</summary>
    public bool ResultRecorded { get; private set; }

    public SemaphoreSlim Gate { get; } = new(1, 1);

    public IEnumerable<RoomSeat> Seats
    {
        get
        {
            yield return Host;
            if (Guest is not null)
            {
                yield return Guest;
            }
        }
    }

    public bool IsFull => Guest is not null;

    public bool HasBot => Host.IsBot || Guest is { IsBot: true };

    public RoomSeat? BotSeat => Host.IsBot ? Host : Guest is { IsBot: true } ? Guest : null;

    public static long NowMs => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    public RoomSeat? SeatOf(Seat seat) => seat == Seat.A ? Host : Guest;

    public RoomSeat? SeatByPlayerId(string playerId) =>
        Seats.FirstOrDefault(s => string.Equals(s.PlayerId, playerId, StringComparison.Ordinal));

    public RoomSeat? SeatByConnection(string connectionId) =>
        Seats.FirstOrDefault(s => string.Equals(s.ConnectionId, connectionId, StringComparison.Ordinal));

    public RoomSeat? OpponentOf(RoomSeat seat) => Seats.FirstOrDefault(s => !ReferenceEquals(s, seat));

    public void Touch() => LastActivityUnix = NowMs;

    public void MarkRanked() => Ranked = true;

    public bool TryMarkResultRecorded()
    {
        if (ResultRecorded)
        {
            return false;
        }

        ResultRecorded = true;
        return true;
    }

    public void AddGuest(RoomSeat guest)
    {
        if (Guest is not null)
        {
            throw new InvalidOperationException("The room is already full.");
        }

        Guest = guest;
        StartMatch();
    }

    public void StartMatch()
    {
        Engine = _module.NewEngine();
        Host.RematchVote = false;
        if (Guest is not null)
        {
            Guest.RematchVote = false;
        }

        RoundNumber = 1;
        Phase = GamePhase.Active;
        Paused = false;
        EndReason = null;
        ResultRecorded = false;
        RoundDeadlineUnixMs = NowMs + _turnSeconds * 1000L;
        BotPickAtUnixMs = HasBot ? NowMs + _module.BotDelayMs(_turnSeconds) : 0;
        Touch();
    }

    public void StartNextRound()
    {
        RoundNumber++;
        Paused = false;
        RoundDeadlineUnixMs = NowMs + _turnSeconds * 1000L;
        BotPickAtUnixMs = HasBot ? NowMs + _module.BotDelayMs(_turnSeconds) : 0;
        Touch();
    }

    public void PauseRound()
    {
        if (Phase != GamePhase.Active || Paused)
        {
            return;
        }

        RemainingMsAtPause = Math.Max(0, RoundDeadlineUnixMs - NowMs);
        Paused = true;
        Touch();
    }

    public void ResumeRound()
    {
        if (!Paused)
        {
            return;
        }

        RoundDeadlineUnixMs = NowMs + RemainingMsAtPause;
        Paused = false;
        Touch();
    }

    public void End(string reason)
    {
        Phase = GamePhase.Over;
        EndReason = reason;
        Paused = false;
        Touch();
    }

    public bool IsTurnExpired() => Phase == GamePhase.Active && !Paused && NowMs >= RoundDeadlineUnixMs;

    public int DeadlineInMs() =>
        Phase != GamePhase.Active
            ? 0
            : (int)Math.Max(0, (Paused ? RemainingMsAtPause : RoundDeadlineUnixMs - NowMs));
}
