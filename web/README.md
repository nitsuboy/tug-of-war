# Tug of War — web client

The React client for **Tug of War**, a real-time online card duel. It talks to
the ASP.NET Core SignalR hub in `../server`, renders the table, and stays
optimistic while the server stays authoritative.

See the [root README](../README.md) for the game rules and full setup.

## Develop

```bash
npm install
npm run dev
```

Vite serves the client at `http://localhost:5173` and proxies `/hub` to the
game server at `http://127.0.0.1:5000`.

To target a deployed server instead:

```bash
VITE_HUB_URL=https://your-host.example/hub npm run dev
```

## Build and check

```bash
npm run lint    # oxlint
npm run build   # type-check + production build
npm run smoke   # end-to-end test against a running server
npm run ui-shot # capture UI screenshots with Puppeteer
```

The production build uses relative asset paths so it can be dropped into the
GitHub Pages workflow or packed as an itch.io HTML game.
