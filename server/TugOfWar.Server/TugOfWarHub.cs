using GameKit.Server;
using GameKit.Server.Accounts;
using GameKit.Server.Rooms;
using TugOfWar.Server.Actions;

namespace TugOfWar.Server;

/// <summary>
/// Tug of War's SignalR surface. The framework base owns identity, accounts,
/// matchmaking and rooms; this hub only adds the game's own action method so the
/// existing wire protocol (and its clients) keep working unchanged.
/// </summary>
public sealed class TugOfWarHub : GameHubBase<TugOfWarHub>
{
    public TugOfWarHub(
        RoomService<TugOfWarHub> rooms,
        IdentityStore identity,
        AccountService accounts,
        AuthThrottle throttle,
        ConnectionGuard guard,
        ILogger<TugOfWarHub> log)
        : base(rooms, identity, accounts, throttle, guard, log)
    {
    }

    public Task SubmitPick(int handIndex)
    {
        AllowMessage();
        return SubmitActionAsync(TugOfWarActions.Pick(handIndex));
    }
}
