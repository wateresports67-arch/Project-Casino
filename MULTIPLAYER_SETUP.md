# Project Casino — online multiplayer setup

Project Casino uses a small WebSocket service for room codes and live player movement. The desktop client does not contain server credentials.

## Local smoke test

1. Run `START_GAME.bat` (it installs `server/` dependencies and launches the server at `ws://127.0.0.1:3001/ws`).
2. In the game lobby, leave the server URL at `ws://127.0.0.1:3001/ws`.
3. Click **CREATE ROOM** and copy the generated code.
4. Open a second instance of the game, enter the same server URL and room code, and click **JOIN ROOM**.
5. Enter the resort in both instances. Both avatars should appear in the same room and follow each player's movement.

The local address is for the same PC only. It does not let a friend across the internet connect.

## Public internet server

Deploy the `server/` directory as a Node Web Service. The repository includes `render.yaml` for a Render Blueprint deployment. If configuring manually, use:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`

After deployment, copy the public HTTPS service URL into Project Casino's **MULTIPLAYER SERVER** field. The lobby converts `https://` to `wss://` and appends `/ws` automatically. Share the same server URL and room code with invited friends.

Do not use a public internet server with `ws://`; public connections must use `wss://`.

## Protocol

- `create` — create a private room; server generates a six-character code.
- `join` — join an existing room using its code.
- `state` — send position, yaw, and movement state at approximately 10 updates per second.
- `players` — receive the other players' latest states.
- `player-joined` / `player-left` — presence notifications.
- WebSocket ping/pong — detect stale connections.

The server validates coordinates, caps payload size, rate-limits movement messages, and limits each room to 12 players. Player names are plain display names, max 18 characters. There is intentionally no text chat or account system in this prototype.

## Limitations

Room state is stored in memory. A server restart clears rooms; if a hosted server is idle, its hosting plan may suspend it. The client currently reports disconnects but does not yet implement automatic session restoration. Treat this as an early friends-only playtest, not a production-grade public service.
