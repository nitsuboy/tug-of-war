using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace TugOfWar.Api.Data;

/// <summary>
/// Used by `dotnet ef` so migration scaffolding never boots the web host.
/// </summary>
public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<TugOfWarDbContext>
{
    public TugOfWarDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__TugOfWar")
            ?? "Data Source=tug-of-war-design.db";

        var options = new DbContextOptionsBuilder<TugOfWarDbContext>()
            .UseSqlite(connectionString)
            .Options;

        return new TugOfWarDbContext(options);
    }
}
