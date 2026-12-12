namespace GameKit.Server.Contracts;

public sealed record AccountViewDto(
    string Username,
    int Rating,
    int Games,
    int Wins,
    int Losses,
    int Draws);

public sealed record HelloResult(
    string PlayerId,
    string SessionToken,
    AccountViewDto? Account = null);

public sealed record AuthResult(
    bool Ok,
    string? Error,
    string? PlayerId,
    string? SessionToken,
    AccountViewDto? Account);

public sealed record JoinResult(
    bool Ok,
    string? Error,
    string? RoomCode,
    bool Queued = false,
    bool Reattached = false);

public sealed record LeaderboardRowDto(
    int Rank,
    string Username,
    int Rating,
    int Games,
    int Wins);

public sealed record MatchOverDto(
    string Winner,
    string Reason,
    int? RatingDelta = null,
    int? NewRating = null);
