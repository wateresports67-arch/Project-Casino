# Project Casino v0.9.0 — final source package notes

This package contains the complete current source tree for the Project Casino Windows desktop game and its online presence server.

## Pause menu
- Press Esc during exploration to open the full-screen pause interface.
- MAP shows an illustrated resort layout and a marker that follows the player's world position.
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
Automatic updates require a GitHub repository. Replace `YOUR_GITHUB_USERNAME` in `package.json` with the actual repository owner, publish the app using a version tag (for example `v0.9.0`), and keep the same repository and Electron app ID for future updates. See `UPDATE_SETUP.md`.

## Verification status
`npm test` was run successfully in the authoring environment. This runs Node syntax checks and the project's structural verifier. The authoring environment could not complete `npm install` because the npm registry connection timed out, so a Vite production build, live Electron launch, Windows installer, runtime FPS test, and real internet multiplayer session have not been verified here. This ZIP is the full source package, not a prebuilt `.exe` installer.
