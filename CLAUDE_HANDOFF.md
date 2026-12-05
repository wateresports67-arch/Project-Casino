# Claude handoff — Project Casino

You are continuing an existing project. Do not start from scratch. Read every project file first, inspect all supplied images in `references/`, then improve the existing game in-place.

## Current implementation status

The existing source now includes the following work; preserve it and improve in-place rather than recreating it:

- Third-person view by default and V-key first-person toggle
- Mouse wheel camera distance adjustment
- Raycast obstruction handling against registered solid meshes
- Sprint-responsive FOV and smooth avatar turning
- A dedicated casino-floor zone with three decorative roulette tables, green felt layouts, wood/brass frames, and slowly rotating display wheels
- Six ambient guest NPCs with simple looping walk animations
- Procedural hoodie/backpack detail on the player avatar
- Online room lobby: create/join with six-character room codes
- WebSocket multiplayer server in `server/index.cjs`, up to 12 players per room
- Remote player name tags, avatar movement sync, and interpolation
- Render Blueprint in `render.yaml`; setup steps in `MULTIPLAYER_SETUP.md`

`npm install` could not complete in the previous authoring environment due to a network timeout, so the current work has source-level syntax checks only. Do not describe the app as runtime-tested until dependencies are installed and it launches.

## Project goal

Create a polished, downloadable **Windows desktop 3D exploration game** called **Project Casino**. It is a fictional, luxury casino-resort environment inspired by the user's screenshots. It should feel like a modern third-person open-world game: a visible player character walks around a detailed resort, with a camera that can switch into first person.

## Important camera and character requirements

- The game must start in **third-person over-the-shoulder view** with the player visible.
- Press **V** to toggle between third person and first person; V must work repeatedly while exploring.
- Keep mouse-look in both views. In third person, mouse movement should orbit/aim the follow camera smoothly.
- Keep camera-relative WASD movement. The character should smoothly turn toward their travel direction, not moonwalk.
- Keep Shift sprint, Space jump, and Esc pause / mouse release.
- Improve the current procedural humanoid placeholder. Prefer a polished, properly licensed character model with idle, walk, and run animations, but do not introduce unlicensed copyrighted game characters or proprietary GTA assets. If no redistributable model is available, improve the current procedural avatar rather than leaving a broken character.
- Add camera collision/obstruction handling so the third-person camera does not pass through walls, columns, furniture, or the player model. A subtle shoulder offset is welcome, but do not obscure the avatar.
- Keep the first-person camera at a natural eye height and hide the avatar mesh in first person to prevent clipping.
- Keep the HUD camera label accurate and the crosshair hidden in third person.

## Non-negotiable boundaries

- Keep this as a downloadable Windows desktop app built with Electron + Three.js. Do not turn it into a website-only deliverable.
- Casino-inspired props, roulette wheels, and tables are environmental scenery only. Do not add betting, wagering, odds, payouts, cash-out, gambling currency, functional gambling activities, or real-money mechanics.
- Keep multiplayer limited to shared walking/exploration and player presence. Do not implement interactive roulette, betting, wagering, odds, chips-as-currency, payouts, cash-out, gambling currency, or real-money features.
- Do not add payments, account systems, text chat, or monetization.
- Do not remove the existing first-person controls, third-person toggle, collision, entrance flow, or resort locations while expanding the environment.
- Do not replace the code with a static image, video, or non-playable mockup.
- Do not introduce remote asset URLs as runtime dependencies. The finished installer should work offline.
- Use original procedural geometry or assets with clear redistribution rights. Record the source and license for each downloaded asset.

## Visual references supplied by the user

- `references/reference-01-table-gameplay.jpg`: green casino table surface and game-interface framing; use only as visual atmosphere for a decorative, non-playable table display.
- `references/reference-02-roulette-wheel.jpg`: close-up roulette wheel material, colors, and construction reference.
- `references/reference-03-third-person-casino-floor.jpg`: third-person player framing and crowded casino-floor atmosphere. This is the primary camera/gameplay reference.

Do not copy the screenshots literally. Use them to understand the desired composition, atmosphere, table styling, and third-person camera distance.

## First: inspect and stabilize

1. Read `package.json`, `electron/main.cjs`, `index.html`, `src/main.js`, and `src/style.css`.
2. Run `npm install` and `npm run dev`.
3. Verify the V key toggles camera modes in both directions and survives pause/resume.
4. Fix startup, rendering, camera, collision, console, and performance bugs before adding major features.
5. Keep the Electron security settings in `electron/main.cjs`: `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
6. Keep development and packaged paths working. Verify both `npm run dev` and `npm run dist:win`.

## Visual direction

Aim for a cinematic, high-end casino resort at night: warm amber/gold lighting, deep wood, dark leather, polished brass, rich green felt on decorative tables, marble, glass, and restrained neon accents. Build believable architecture with high ceilings, strong sightlines, layered lighting, realistic shadows, reflections where performant, and subtle atmospheric depth. Avoid an empty room full of repeated boxes, oversaturated neon, and generic AI-looking props.

## Areas to build out

1. **Main Casino Floor** — the current project has three decorative roulette tables, a patterned carpet, overhead fixtures, and six ambient guest NPCs. Improve the room composition, add varied seating/props, and keep clear walking lanes without making any table playable. No betting interface or gameplay.
2. **Grand Atrium** — improve the existing fountain, chandelier, reception desk, marble floor, columns, ceiling, and surrounding balconies.
3. **Main Resort Promenade** — add a wide walkway with storefront-style windows, indoor landscaping, seating, and high-end decorative display installations.
4. **Skyline Lounge** — improve couches, low tables, plants, wall details, ambient lighting, and city windows.
5. **Garden Dining Hall** — add tables, comfortable seating, greenery, service counters, and tasteful lighting.
6. **Gallery Walk** — add varied framed art, sculpture plinths, wall washers, and readable signs.
7. **Rooftop Terrace** — add a clearly accessible stair/elevator route to an outdoor terrace with a decorative pool, cabanas, planters, glass rails, and a wide city view.
8. **Upper Floor / Balcony** — add an upper-level overlook around the atrium and connect it with visible stairs or an elevator.

Every area must be reachable by walking. Do not create fake doors that look openable but lead nowhere; either make doors work or clearly present them as decorative.

## Gameplay and usability

- Preserve the current room-code multiplayer system in `src/main.js` and `server/index.cjs`. Keep the 12-player room cap, `wss://` for public internet, position validation, rate limiting, and remote-avatar interpolation.
- Keep the hosted-server deployment instructions in `MULTIPLAYER_SETUP.md` accurate.

- Preserve V camera toggle and both camera modes.
- Keep third-person movement smooth and grounded, with acceleration/deceleration, readable foot placement, and natural turning.
- Keep first-person movement and collision working.
- Improve collision so the player cannot pass through walls, large furniture, tables, planters, or railings.
- Add harmless exploration interactions only, such as opening a door, reading a plaque, viewing artwork, or calling an elevator.
- Add a small pause/settings menu with mouse sensitivity, graphics quality, resolution scale, and volume controls.
- Add optional exploration objectives such as “Visit the lounge”, “Find the gallery”, and “Reach the rooftop”.
- If NPCs are added, use non-hostile resort visitors and staff. They should walk naturally, avoid obstacles, and not block doors or narrow paths.
- Provide optional ambient audio and a mute setting.

## Engineering requirements

- Keep code modular. Split the large `src/main.js` into modules when useful: `world/`, `systems/`, `ui/`, and `entities/`.
- Use reusable helpers for materials, architecture, lighting, furniture, plants, signage, character parts, and camera control.
- Avoid hundreds of real-time shadow-casting lights. Use a sensible mix of emissive materials, a few important real lights, and selective shadows.
- Use instancing for repeated objects where appropriate.
- Add quality presets (Low / Medium / High) that change shadow quality, pixel ratio, draw distance, and optional effects.
- Maintain a comfortable frame rate on a mid-range gaming laptop; prioritize stable performance over unnecessary effects.
- Add graceful fallbacks if WebGL is unavailable.
- Keep all assets local and package them in the Windows installer.

## Deliverables

1. A playable improved project with no placeholder TODO blockers.
2. Updated `README.md` with exact setup, run, controls, and build instructions.
3. A `CHANGELOG.md` listing changes.
4. A working Windows installer generated by `npm run dist:win`, or a precise explanation of any environment limitation.
5. A short test checklist confirming launch, mouse lock/unlock, movement in both modes, V toggle, sprint, jump, collisions, all areas reachable, settings persistence, offline launch, and Windows packaging.

## Work style

Make changes directly in the supplied project files. Do not only give advice. After each major feature, run the project and fix errors before moving on. Preserve working features. If a feature cannot be implemented reliably, explain the limitation and leave the project in a working state rather than faking it.


## Settings and release updates (0.4.0)
The in-game Settings screen is in `index.html` and wired in `src/main.js`. Electron display mode and updater IPC are in `electron/main.cjs` and `electron/preload.cjs`. Review `UPDATE_SETUP.md` before publishing: replace the placeholder GitHub owner in `package.json` and publish version tags. Keep `appId` and repository stable across releases. Audio mixer, subtitle and a few accessibility values are persisted as groundwork; fully connect them when actual audio/dialogue systems are added.

## Settings / controls update (0.5.0)
The Controls settings page now includes remappable keyboard bindings for forward/back/left/right, sprint, jump, camera toggle, and pause. Settings are stored in localStorage. It also includes standard Gamepad API support: left stick movement, right stick look, configurable jump/sprint/camera/pause buttons, and an adjustable analog deadzone. The connected-controller status is visible in Settings. Preserve these controls and their persistent settings.

The desktop shell exposes `setMuteWhenBackground` through the preload bridge. The Electron main process mutes the app's webContents on window blur when enabled and unmutes on focus. Audio mixer sliders remain preference-only until actual audio sources are added. Subtitles are likewise preference groundwork; there is no current dialogue track.

For v0.5.0, `package.json` is versioned 0.5.0, the NSIS desktop/Start Menu shortcut configuration remains enabled, and the release workflow no longer relies on npm caching that assumes a lockfile exists. The GitHub publish owner remains a placeholder and must be configured by the project owner before releasing updates. See `TEST_CHECKLIST.md` for exact verified source checks and remaining Windows runtime tests.


## Joe Frumple protagonist update (0.6.0)
The player character is named **Joe Frumple**. The existing hoodie placeholder has been replaced by `src/joe-frumple.js`, a self-contained original 3D articulated character built from Three.js geometry. Its look follows the supplied `references/joe-frumple-reference-*.png` images: neat short dark hair, dark fitted suit, white shirt, dark tie, waistcoat details, formal shoes. It has separate shoulder/elbow/hip/knee/ankle pivots and coordinated idle/walk/sprint/jump animation. Both local and remote players use this character. Multiplayer state now includes `sprinting`, `grounded`, and `verticalVelocity` so remote characters animate consistently. Preserve this model and improve its proportions/animations rather than replacing it with a 2D sprite or flat image. A premium rigged GLB model may be added later only with clear redistribution rights and a local bundled copy.


## v0.8.0 — NPC and cinematic work already added
- Five supplied Joe Frumple reference images are used for the RyZe Studios splash/loading carousel and illustrated title screen.
- The title and loading screens contain RyZe Studios branding rather than Rockstar marks.
- Scene contains three named dealer NPCs, twelve seated patrons across all three table displays, and six wandering resort guests/staff.
- Nearby NPCs show an E interaction prompt; pressing E plays a contextual voice line through the OS speech synthesis engine and displays a subtitle.
- Voice/master volume and subtitle size/background opacity settings apply to NPC dialogue.
- Continue polishing the 3D NPC silhouettes, animation, chair alignment, and performance; do not replace these with 2D sprites. Casino table interactions remain decorative/exploration only.


## Current state — v0.9.0
The current source includes a custom full-screen classic open-world-inspired pause menu: MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME. The resort plan has a live position marker. Pause controls include Escape-to-resume, left/right keyboard tab navigation, map resume, Settings, room-code copy, and Return to Title. Keep this as original Project Casino / RyZe Studios presentation; do not copy Rockstar logos or exact GTA assets. Run `npm test` for dependency-free syntax and structure checks, then `npm install`, `npm run build`, and `npm run dist:win` on Windows before calling the app runtime-tested.
