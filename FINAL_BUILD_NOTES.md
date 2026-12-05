# Project GTA X v0.9.4 — final source package notes

This package contains the complete current source tree for the Project GTA X Windows desktop game and its online presence server.

## Pause menu
- Press Esc during exploration to open the full-screen pause interface.
- MAP shows an illustrated city layout and a marker that follows the player's world position.
- BRIEF shows suggested places to explore.
- STATS shows session time, area, online player count, and the local NPC population.
- ONLINE shows the current room status and allows room-code copying.
- SETTINGS opens the existing settings panel.
- GAME contains Resume, Settings, and Return to Title.
- Left/Right Arrow changes tabs; Esc resumes.

## First run on Windows
1. Install Node.js 22.12 or newer.
2. Extract the entire ZIP into a normal writable folder.
3. Double-click `START_GAME.bat`. The first run installs dependencies, starts the local WebSocket server, and opens the Electron app.
4. For an installer, double-click `BUILD_WINDOWS_EXE.bat`. The NSIS installer output is written to `release/` and is configured to create a desktop shortcut and Start Menu shortcut.

## Online multiplayer
The included `server/` application must be deployed to a public WebSocket host before friends outside your home network can connect. Follow `MULTIPLAYER_SETUP.md` and use the resulting public `wss://` URL in the game lobby.

## Updating after release
Automatic updates use the configured GitHub repository `wateresports67-arch/Project-Casino`. Publish the app using a version tag (for example `v0.9.4`), and keep the same repository and Electron app ID for future updates. See `UPDATE_SETUP.md`.

## City traffic and performance update
The current build has six moving boulevard vehicles using shared sedan geometry. Window resizing now applies the same capped render-scale calculation as startup, preventing accidental pixel-ratio spikes when the window changes size.

## Verification status
Verification status is tracked in the latest GitHub Actions run. The workflow runs Node syntax checks, the structural verifier, the Vite production build, and Windows NSIS packaging. Live in-game play, on-device FPS, and real internet multiplayer still require a runtime test. This repository contains the source project; only a successful workflow artifact is a compiled `.exe` installer.
