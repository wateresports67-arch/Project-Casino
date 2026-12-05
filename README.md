# Project GTA X

A downloadable Windows desktop **third-person open-world city roleplay game** built with Electron and Three.js. It uses original fictional city scenery and character assets, with a luxury resort as one location inside the wider city.

## Current features (v0.10.18)

- Third-person over-the-shoulder camera by default; press **V** to toggle first person
- Detailed traffic cars with taxi, delivery, sport, and utility variants; the player GT3 RS includes cabin fittings and aero details
- Drivable GT3 RS-inspired sports car: approach and press **E** to enter or exit; use **W/S** to drive/reverse, **A/D** to steer, and **Space** to brake; a compact live MPH/gear display appears while driving
- Remappable keyboard actions for movement, sprint, jump, camera switching, and pause
- Press **H** during gameplay to switch between Joe Frumple and the alternate Trevor character; selection is saved locally
- Four walkable pocket parks with instanced grass, flowers, benches, shrubs, and small fountains
- Vehicle-only collision damage with visible body marks, engine wear, reduced grip, a saved condition meter, and subtle camera feedback
- Instanced tyre skid marks, Shift handbrake drift, live engine RPM, and a seven-speed automatic gear readout
- **Z** left indicator, **X** right indicator, **C** hazard lights, plus reverse lamps that illuminate automatically
- Procedural engine revs, tyre squeal during slides, and short impact thumps, all mixed through the master and SFX settings
- Independent spring-damper suspension at all four wheels; braking, acceleration, and cornering load each wheel separately
- **G** cycles clear, overcast, and rainy weather; rain creates visible drops and puddles, darkens wet roads, and slightly reduces tyre grip
- Rain ambience fades in outdoors and fades out indoors or when the weather clears; it follows the master/SFX sliders
- Four-checkpoint city sprint time trial from Sierra; press **E** near her to start, race the gates before time runs out, and beat your saved personal best
- Live city minimap shows roads, buildings, parks, traffic, pedestrians, the player, repair shop, and active delivery point; press **M** to hide/show it
- Traffic cars visibly jolt and lose a little speed when struck by the player's vehicle
- Drive to AUTO SERVICE, stop on the repair pad, and press **R** to restore the car
- Six additional sidewalk pedestrians with their own walking routes and dialogue
- Three glass bus shelters with route signs, benches, and street furniture
- A timed two-way traffic-light cycle; cars slow and stop for red signals
- Apartment-building details: window ledges, air-conditioning units, occasional balconies, and fire escapes
- Subtle wind movement in street trees and day/night-responsive car lights
- More city detail: manhole covers, drains, hydrants, bollards, utility lines, rooftop HVAC equipment, and storefront signs
- Controller movement and right-stick camera look, with remappable action buttons and adjustable stick deadzone
- Camera-relative movement, mouse look, remappable keyboard defaults (WASD, Shift, Space, V, Esc), and mouse-wheel camera zoom
- Camera spring follow, zoom, and three-probe obstruction checks
- Fixed-step movement/traffic/ambient simulation substeps to reduce frame-rate-dependent physics
- Buffered jumping, coyote-time forgiveness, stronger gravity response, and smoother acceleration/deceleration
- Blended procedural joint motion for smoother idle/walk/run/jump transitions
- Lightweight tire-slip and traction response, speed-sensitive steering, braking grip, suspension travel, and chassis roll
- Smooth 15-minute day/night lighting cycle with animated sun direction, sky/fog color, hemisphere fill, and night emissive lighting
- Joe Frumple: original articulated 3D character in a fitted dark suit, white shirt, dark tie, and dress shoes
  - Built from locally generated 3D geometry; not a 2D sprite and does not require external model downloads
- Coordinated idle, walk, sprint, and jump animations with moving shoulders, elbows, hips, knees, ankles, hands, torso, and head
- Online player avatars use the same Joe Frumple 3D model and animate walking, sprinting, and jumping from synchronized movement state
- Indoor resort district, decorative table props, four arcade-style slot cabinets that open a score-only timing challenge with E (no wagers or payouts)
- Grand atrium, skyline lounge, garden dining hall, gallery walk, and entrance hall
- A populated casino floor with three staffed dealer stations and 12 seated table guests
- Six additional walking guests/staff in the resort's public areas
- Six animated city pedestrians following original sidewalk routes and pausing safely when the drivable sedan approaches
- Six moving boulevard traffic cars with simple yielding and shared vehicle geometry to keep the extra traffic lightweight
- Expanded 500 × 440 m walkable/drivable city grid with Northside, Midtown, Westside, and Eastside districts
- Three additional east–west avenues, four north–south streets, and 18 additional original mid-rise buildings
- Idle breathing, head turns, seated conversation gestures, dealer presentation gestures, and walking cycles
- Nearby NPC interaction: approach a dealer or guest and press **E** for a voiced line and subtitle
- NPC voice lines use the computer's built-in English speech voice when available; voice/master volume and subtitle settings apply, with subtitles as fallback
- Cinematic full-screen title menu over the live 3D scene, with a clean story-mode entry point, compact online room panel, settings shortcut, and the supplied GTA X Roleplay logo
- **Online room multiplayer:** create a private six-character room code or join a friend's code
- Up to 12 players per room; remote avatars interpolate smoothly and show player names
- Performance-first defaults: 240 FPS cap, medium render scale, dynamic shadows off, and antialiasing off; repeated city windows are batched with instanced meshes to reduce draw calls
- No accounts, chat, credits, wagers, payouts, or real-money features
- Full-screen classic open-world-inspired pause menu with MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME sections
- City directory map with a live position marker, session timer, local/online player count, and room-code copy
- Keyboard navigation between pause tabs, Escape-to-resume, Settings access, and Return to Title action
- Windows desktop shell and NSIS installer configuration

## Requirements

- Node.js 22.12 or newer (Node 24 LTS is also suitable)
- Internet access for the first dependency install

## Run locally on Windows

1. Extract the project folder.
2. Double-click `START_GAME.bat`.
3. The script installs desktop and multiplayer dependencies, starts the local WebSocket server, then opens the desktop game.
4. To test two players on the same computer, launch a second copy of the game and use the same local server URL and room code.

You can also run the commands manually in PowerShell:

```powershell
npm install
npm --prefix server install
npm run dev
```

The local server URL in the lobby is `ws://127.0.0.1:3001/ws`. It is only reachable from the same computer. It is not an internet address.

## Let friends join from anywhere

The multiplayer server must be deployed to a public host with WebSocket support. The included `render.yaml` is a deployment blueprint for a small Node Web Service.

1. Put the full project in a Git repository you control.
2. In Render, create a new Blueprint from that repository and let it read `render.yaml` (or create a Node Web Service with root directory `server`, build command `npm install`, and start command `npm start`).
3. Wait for the service to deploy. Its public address will look like `https://YOUR-SERVICE.onrender.com`.
4. Open Project GTA X and paste that address into **MULTIPLAYER SERVER**. The game converts an `https://` address to `wss://` and adds `/ws` automatically.
5. Click **CREATE ROOM**, then use **COPY** to copy the room code. Send your friends both the server address and the room code.
6. Your friends enter the same server address and room code, then click **JOIN ROOM**.

Use the secure `wss://` connection for internet servers. Do not share your room code publicly; anyone who has it can join while the room is open. The server currently supports up to 12 players per room. There is no built-in text chat.

### Hosting notes

- The server keeps room/player state in memory. Rooms disappear if the server restarts or all players leave.
- Render free web services may spin down after 15 minutes without incoming traffic. An idle server can take around a minute to wake up; players actively connected to a room send regular movement/keepalive updates.
- This is an early multiplayer prototype. It has basic server-side bounds and rate checks, not accounts, moderation tools, persistent profiles, or protection against every form of cheating.

## Get a normal Windows installer

This source project does not include a compiled installer. The easiest route is to use the included GitHub Actions Windows build. Follow [GET_INSTALLER.md](GET_INSTALLER.md): open the existing GitHub repository, run **Build Project GTA X Windows Installer** from the Actions tab, then download the installer artifact. The resulting `Project GTA X Setup 0.9.4.exe` installs like a normal Windows app and creates desktop and Start Menu shortcuts. Players do not need Node.js.

For developers building directly on Windows, run `npm install` and then `npm run dist:win`; the `.exe` is written to `release/`.

## Controls

- **W / A / S / D** — move
- **Mouse** — look / rotate camera
- **Mouse wheel** — third-person camera zoom
- **V** — switch third-/first-person view
- **Shift** — sprint
- **Space** — jump
- **E** — talk to nearby city characters
- **Esc** — pause / release mouse

## Project layout

```text
project-gta-x/
  assets/                 # 256px Project GTA X Windows icon and bundled artwork
  electron/               # Desktop shell
  references/             # User-provided visual references
  server/                 # Public WebSocket multiplayer server
  src/                    # Three.js game, Joe Frumple model/animation, NPC crowd and styles
  index.html
  package.json
  render.yaml             # Multiplayer server deployment blueprint
  START_GAME.bat
  BUILD_WINDOWS_EXE.bat
  MULTIPLAYER_SETUP.md
```

## Important scope

This is a shared exploration prototype. Tables, roulette wheels, chips, and casino-style furnishings are decorative environmental props only. Do not add betting, wagering, odds, gambling currency, payments, payouts, cash-out, or real-money features.


## Pause menu
Press **Esc** during play to open the full-screen pause menu. Use the top tabs to view the city map, exploration brief, session statistics, online room details, settings, and game actions. Use **Left/Right Arrow** to change sections and **Esc** to resume. The pause menu is a custom Project GTA X design inspired by classic open-world pause layouts; it is not a copy of the original GTA interface.

Settings and updates
Open **Settings** from the title screen or pause menu for display, graphics, FPS, FOV, audio preferences, remappable keyboard controls, controller help, accessibility, and update controls. Preferences are saved locally. The mute-when-background option is connected to the Electron window audio mute control. Separate audio mix levels and subtitle preferences are saved. NPC dialogue is spoken using the operating system speech voice when available and displayed through configurable subtitles. Keyboard actions and main gamepad buttons can be remapped; controller stick deadzone is adjustable. See [UPDATE_SETUP.md](UPDATE_SETUP.md) for the one-time GitHub Releases setup needed for automatic updates. The Windows installer creates desktop and Start Menu shortcuts. See [TEST_CHECKLIST.md](TEST_CHECKLIST.md) for verified source checks and remaining Windows tests.


## Final build notes
See [FINAL_BUILD_NOTES.md](FINAL_BUILD_NOTES.md) for the Windows first-run steps, installer build instructions, multiplayer hosting requirements, update publishing steps, and exact verification status for v0.9.4.
