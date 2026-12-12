using GameKit.Domain;

namespace GameKit.Server.Rooms;

/// <summary>
/// Describes one game to the generic server: how to create its engine, how its
/// state and steps become wire DTOs, how long bots "think", and the reason code
/// used when a match ends by the game's normal win condition.
/// </summary>
public interface IGameModule
{
    /// <summary>Stable identifier for the game, useful for config and diagnostics.</summary>
    string GameId { get; }

    /// <summary>Reason string broadcast on a normal (rules) match end.</summary>
    string WinReason { get; }

    IGameEngine NewEngine();

    /// <summary>How long a bot waits before acting, in milliseconds.</summary>
    int BotDelayMs(int turnSeconds);

    /// <summary>Per-seat view of the room, sent as the <c>RoomState</c> event.</summary>
    object StateView(Room room, Seat viewer);

    /// <summary>Per-seat view of a resolved step, sent as the <c>RoundResult</c> event.</summary>
    object StepView(GameStep step, Seat viewer);
}
