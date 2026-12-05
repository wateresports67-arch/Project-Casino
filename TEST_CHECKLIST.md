# Project Casino v0.9.0 — verification checklist

## Checks completed in this authoring environment
- [x] JavaScript syntax: game, Joe Frumple model, Electron main/preload, and multiplayer server
- [x] Structural verifier: `npm run verify` (100 unique HTML IDs; all static selectors and required files present)
- [x] No duplicate HTML IDs
- [x] Five cinematic loading/title artwork files exist in the Vite public assets folder
- [x] Project Casino logo PNG/ICO and desktop/Start Menu installer shortcut configuration exist
- [x] Full-screen pause menu markup and styling exist for MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME
- [x] Pause menu controls are connected: tab selection, Escape-to-resume, map resume, settings, return to title, and room-code copy
- [x] Resort map player marker is updated from Joe's current world position
- [x] Package version is 0.9.0 and all package scripts parse

## Not verified here — must be tested on Windows after dependency installation
- [ ] `npm install` completes and `npm run build` creates `dist/`
- [ ] `START_GAME.bat` installs dependencies and launches the Electron desktop app
- [ ] Pause screen opens on Escape and the game returns with Escape / Resume
- [ ] MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME tabs all render and respond
- [ ] Map marker follows Joe in the casino, atrium, lounge, and dining hall
- [ ] Settings opens from the pause menu and DONE returns to the pause menu
- [ ] Return to Title returns to the title/lobby screen
- [ ] Keyboard and controller navigation work as expected
- [ ] Third-person and first-person movement/camera/collision remain correct
- [ ] NPC voices, subtitles, dealers, seated guests, and walking guests render and behave correctly
- [ ] Public WSS multiplayer connects from separate internet connections
- [ ] FPS and memory use are measured on the target gaming PC
- [ ] `npm run dist:win` creates a working NSIS installer and desktop/Start Menu shortcuts
- [ ] An installed build checks, downloads, and installs a GitHub Release update after repository setup

## Known release blockers / limitations
- npm dependency installation timed out in this environment; no production Vite build or live Electron launch could be completed here.
- The project ZIP is source code, not a built Windows installer. Build the `.exe` on Windows with `BUILD_WINDOWS_EXE.bat` after `npm install`.
- Automatic updates require replacing `YOUR_GITHUB_USERNAME` in `package.json` with the real repository owner and publishing matching version tags.
- Public multiplayer requires deploying the included WebSocket server blueprint and using its public `wss://` address.
- Joe Frumple and NPCs are procedural Three.js characters. NPC spoken lines use OS speech synthesis, not prerecorded actors.
- The pause menu is original Project Casino UI inspired by classic open-world pause menus; it is not a reproduction of GTA's copyrighted interface.
