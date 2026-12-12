namespace GameKit.Domain;

public enum StepReason
{
    /// <summary>The step resolved because the required actions arrived.</summary>
    Action = 0,

    /// <summary>The step resolved because a seat did not act in time.</summary>
    Timeout = 1,
}

/// <summary>
/// One resolved round or turn. <see cref="Payload"/> carries the game's own
/// detail object (for Tug of War, a <c>RoundResult</c>) so the game module can
/// project a wire DTO without the framework knowing the rules.
/// </summary>
public sealed record GameStep(
    StepReason Reason,
    Seat? Winner,
    bool GameOver,
    object? Payload = null);
