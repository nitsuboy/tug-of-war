FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY server/ server/
COPY gamekit/ gamekit/
RUN dotnet restore "server/TugOfWar.slnx"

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
ENV Storage__DataDirectory=/data

EXPOSE 8080

ENTRYPOINT ["dotnet", "TugOfWar.Api.dll"]