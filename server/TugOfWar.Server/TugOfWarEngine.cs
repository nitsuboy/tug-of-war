using System.Text.Json;
using GameKit.Domain;
using TugOfWar.Domain;
using TugOfWar.Server.Actions;

namespace TugOfWar.Server;

/// <summary>
/// Adapts the pure <see cref="MatchEngine"/> to the framework's
/// <see cref="IGameEngine"/> seam. All Tug of War rules stay in the domain
/// project; this type only translates actions, steps and timeouts.
/// </summary>
public sealed class TugOfWarEngine : IGameEngine
{
    public TugOfWarEngine(MatchEngine engine) => Match = engine;

    public MatchEngine Match { get; }

    public GamePhase Phase => Match.State.IsOver ? GamePhase.Over : GamePhase.Active;

    public TurnMode Mode => TurnMode.Simultaneous;

    public Seat? ActiveSeat => null;

    public Seat? Winner => Match.State.Winner;

    public bool IsOver => Match.State.IsOver;

    public bool CanAdvance => Match.CanResolve;

    public bool HasActed(Seat seat) => Match.State.HasPicked(seat);

    public bool TryAct(Seat seat, JsonElement action, out string? error)
    {
        if (!TugOfWarActions.TryReadPick(action, out var handIndex)
            || !Match.TrySubmitPick(seat, handIndex))
        {
            error = "invalid_pick";
            return false;
        }

        error = null;
        return true;
    }

    public GameStep Advance()
    {
        var result = Match.TryResolveRound()
            ?? throw new InvalidOperationException("The round is not ready to resolve.");
        return FromResult(StepReason.Action, result);
    }

    public GameStep AdvanceTimeout()
    {
        var aPicked = Match.State.HasPicked(Seat.A);
        var bPicked = Match.State.HasPicked(Seat.B);

        var result = aPicked && bPicked
            ? Match.TryResolveRound()!
            : aPicked
                ? Match.ApplyTimeout(Seat.B)
                : bPicked
                    ? Match.ApplyTimeout(Seat.A)
                    : Match.ApplyDoubleTimeout();

        return FromResult(StepReason.Timeout, result);
    }

    public bool TryBotAction(Seat seat, out JsonElement action)
    {
        var state = Match.State;
        if (state.IsOver || state.HasPicked(seat))
        {
            action = default;
            return false;
        }

        var capturing = (seat == Seat.A ? state.Track : -state.Track) == MatchState.TrackASide;
        var index = BotStrategy.ChooseCardIndex(state.Hand(seat), capturing);
        action = TugOfWarActions.Pick(index);
        return true;
    }

    private static GameStep FromResult(StepReason reason, RoundResult result) =>
        new(reason, result.RoundWinner, result.MatchWinner is not null, result);
}
