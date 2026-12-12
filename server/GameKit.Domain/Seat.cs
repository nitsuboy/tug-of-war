namespace GameKit.Domain;

/// <summary>Seat in a two-player match. A is the host, B is the guest.</summary>
public enum Seat
{
    A = 0,
    B = 1,
}

public static class SeatExtensions
{
    public static Seat Opponent(this Seat seat) =>
        seat == Seat.A ? Seat.B : Seat.A;
}
