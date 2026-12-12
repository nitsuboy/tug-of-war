namespace GameKit.Domain;

/// <summary>Lifecycle of a match, independent of the game rules.</summary>
public enum GamePhase
{
    /// <summary>Seats are being filled; the match has not started.</summary>
    Waiting = 0,

    /// <summary>The match is running and accepts actions.</summary>
    Active = 1,

    /// <summary>The match finished and has a winner (or was abandoned).</summary>
    Over = 2,
}
