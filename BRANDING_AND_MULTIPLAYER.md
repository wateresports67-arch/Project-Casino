# Project Casino branding and multiplayer

## Desktop identity
- Installed application / desktop shortcut name: **Project Casino**
- Window title: **Project Casino**
- Windows installer icon: `assets/project-casino.ico`
- PNG logo: `assets/project-casino-logo.png`
- SVG logo: `assets/project-casino-logo.svg`

## Multiplayer
- Online friend rooms use WebSockets.
- Create a room to receive a six-character invite code, or join with a code.
- Up to 12 players in a room.
- Remote player avatars show names and synchronize position, orientation, and movement.
- Public internet connections must use `wss://`; local development uses `ws://127.0.0.1:3001/ws`.
- Hosting blueprint: `render.yaml`; setup guide: `MULTIPLAYER_SETUP.md`.
- Room state is in memory and is lost when the server restarts.

## Scope
This project is a shared exploration experience. Casino tables and roulette wheels are visual set dressing only, not interactive gambling. Do not add wagers, betting, currency, payments, payouts, or cash-out features.
