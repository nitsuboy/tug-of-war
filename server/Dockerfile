FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["server/TugOfWar.slnx", "server/"]
COPY ["gamekit/server/GameKit.Domain/GameKit.Domain.csproj", "gamekit/server/GameKit.Domain/"]
COPY ["gamekit/server/GameKit.Server/GameKit.Server.csproj", "gamekit/server/GameKit.Server/"]
COPY ["server/TugOfWar.Server/TugOfWar.Server.csproj", "server/TugOfWar.Server/"]
COPY ["server/TugOfWar.Api/TugOfWar.Api.csproj", "server/TugOfWar.Api/"]
COPY ["server/TugOfWar.Domain/TugOfWar.Domain.csproj", "server/TugOfWar.Domain/"]
COPY ["server/TugOfWar.Domain.Tests/TugOfWar.Domain.Tests.csproj", "server/TugOfWar.Domain.Tests/"]
COPY ["server/TugOfWar.Api.Tests/TugOfWar.Api.Tests.csproj", "server/TugOfWar.Api.Tests/"]

RUN dotnet restore "server/TugOfWar.slnx"

COPY server/ server/
COPY gamekit/ gamekit/
WORKDIR /src/server/TugOfWar.Api
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

RUN useradd -ms /bin/bash appuser \
    && chown -R appuser:appuser /app \
    && mkdir -p /data \
    && chown appuser:appuser /data
USER appuser

COPY --from=build --chown=appuser:appuser /app/publish .

ENV ASPNETCORE_URLS=http://0.0.0.0:8080
ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 8080

ENTRYPOINT ["dotnet", "TugOfWar.Api.dll"]