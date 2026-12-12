namespace GameKit.Domain;

/// <summary>How a game advances from one step to the next.</summary>
public enum TurnMode
{
    /// <summary>
    /// Both seats act in a round; it resolves once both have acted (Tug of War).
    /// </summary>
    Simultaneous = 0,

    /// <summary>
    /// One seat acts at a time; <see cref="IGameEngine.ActiveSeat"/> owns the turn.
    /// </summary>
    Alternating = 1,
}
