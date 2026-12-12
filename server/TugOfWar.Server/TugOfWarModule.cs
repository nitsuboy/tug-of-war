using GameKit.Domain;
using GameKit.Server.Rooms;
using TugOfWar.Domain;
using TugOfWar.Server.Contracts;

namespace TugOfWar.Server;

/// <summary>
/// Tug of War's implementation of the framework module contract: creates the
/// rules engine and projects its state and steps into the existing wire DTOs.
/// </summary>
public sealed class TugOfWarModule : IGameModule
{
    public string GameId => "tug-of-war";

    public string WinReason => "captures";

    public IGameEngine NewEngine() => new TugOfWarEngine(MatchEngine.NewMatch());

    /// <summary>
    /// Mirrors the browser bot: about half the turn budget, jittered, so the
    /// server bot feels like a person rather than an instant oracle.
    /// </summary>
    public int BotDelayMs(int turnSeconds)
    {
        var budget = Math.Clamp(turnSeconds * 1000.0 * 0.45, 200, 1400);
        return (int)(budget * (0.4 + Random.Shared.NextDouble() * 0.8));
    }

    public object StateView(Room room, Seat viewer) => DtoMapper.State(room, viewer);

    public object StepView(GameStep step, Seat viewer) =>
        DtoMapper.Round((RoundResult)step.Payload!, viewer);
}
