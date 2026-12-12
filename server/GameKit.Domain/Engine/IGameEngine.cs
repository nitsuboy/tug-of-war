using System.Text.Json;

namespace GameKit.Domain;

/// <summary>
/// Rules-engine contract for a turn-based game. The framework owns rooms,
/// seating, clocks, reconnects and matchmaking; the engine owns what an action
/// means and when a step resolves.
///
/// Actions are opaque JSON so the framework never needs to know the game's
/// action shape. Each game module decodes them.
/// </summary>
public interface IGameEngine
{
    GamePhase Phase { get; }

    TurnMode Mode { get; }

    /// <summary>The seat whose turn it is, or null in <see cref="TurnMode.Simultaneous"/>.</summary>
    Seat? ActiveSeat { get; }

    Seat? Winner { get; }

    bool IsOver { get; }

    /// <summary>True when the engine has everything it needs to resolve a step.</summary>
    bool CanAdvance { get; }

    bool HasActed(Seat seat);

    /// <summary>Records one seat's action. Returns false with an error code when invalid.</summary>
    bool TryAct(Seat seat, JsonElement action, out string? error);

    /// <summary>Resolves the ready step. Call only when <see cref="CanAdvance"/> is true.</summary>
    GameStep Advance();

    /// <summary>
    /// Resolves the current step because the clock ran out. In
    /// <see cref="TurnMode.Simultaneous"/> this applies the game's timeout rules
    /// for one or both missing actions; in <see cref="TurnMode.Alternating"/> it
    /// times out the active seat.
    /// </summary>
    GameStep AdvanceTimeout();

    /// <summary>Picks an action for a bot seat, if the engine supports bots.</summary>
    bool TryBotAction(Seat seat, out JsonElement action);
}
