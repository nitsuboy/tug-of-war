using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace GameKit.Server.Data;

/// <summary>
/// Used by `dotnet ef` so migration scaffolding never boots the web host.
/// </summary>
public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<GameKitDbContext>
{
    public GameKitDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__GameKit")
            ?? Environment.GetEnvironmentVariable("ConnectionStrings__TugOfWar")
            ?? "Data Source=gamekit-design.db";

        var options = new DbContextOptionsBuilder<GameKitDbContext>()
            .UseSqlite(connectionString)
            .Options;

        return new GameKitDbContext(options);
    }
}
