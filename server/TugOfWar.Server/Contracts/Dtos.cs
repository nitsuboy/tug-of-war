namespace TugOfWar.Server.Contracts;

public sealed record SeatViewDto(
    string Seat,
    string[] Hand,
    bool Picked,
    bool Connected,
    int Captures,
    bool RematchVote,
    string? Username = null,
    int? Rating = null,
    bool Bot = false);

public sealed record OpponentViewDto(
    string Seat,
    int HandCount,
    bool Picked,
    bool Connected,
    int Captures,
    bool RematchVote,
    string? Username = null,
    int? Rating = null,
    bool Bot = false);

public sealed record RoomStateDto(
    string Phase,
    string Code,
    int Track,
    int TargetCaptures,
    int TurnSeconds,
    int RoundNumber,
    int DeadlineMs,
    bool Paused,
    string YourSeat,
    SeatViewDto You,
    OpponentViewDto Opponent,
    string? WinnerSeat,
    string? EndReason,
    bool Rated = false);

public sealed record RoundResultDto(
    string? YourCard,
    string? OpponentCard,
    string Outcome,
    bool Captured,
    bool OpponentCaptured,
    int Track,
    int YourCaptures,
    int OpponentCaptures,
    string Reason,
    string? MatchWinner);
