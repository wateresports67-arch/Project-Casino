## 0.10.18 — Time-trial route and verifier correction

- Corrected all four time-trial gates to use the city's horizontal X/Z coordinates, including minimap and distance checks.
- Reset the shared objective card labels when starting the parcel delivery mission after a sprint.
- Corrected the time-trial persistence verifier and added a versioned release.

## 0.10.17 — City sprint time trial

- Added Sierra, a new city character who offers a four-checkpoint driving time trial.
- The route uses the existing city streets and minimap; the next checkpoint is highlighted as the player progresses.
- Added a 135-second countdown, completion/failure feedback, and a locally saved personal-best time.
- The time trial cannot run at the same time as the parcel delivery job.

## 0.10.16 — Rain ambience

- Added a soft synthesized rainfall bed using a filtered, pre-generated noise buffer.
- Rain ambience fades in only while exploring outdoors in rain, fades down in overcast weather, and mutes indoors or in clear weather.
- Rain audio uses the existing master and SFX mix and does not create new audio nodes every frame.

## 0.10.15 — Minimap scope correction

- Moved the city minimap renderer to top-level scope so the main render loop can call it safely.
- Added a regression assertion to ensure the minimap function stays outside and before the location updater.
- No change to the minimap appearance, map contents, or **M** toggle.

## 0.10.14 — Live city minimap

- Added a compact top-down city radar with the street grid, building footprints, parks, traffic, pedestrians, player heading, repair shop, and active delivery marker.
- The minimap is shown outdoors while exploring and can be toggled with **M**; the preference is saved.
- Map drawing is throttled to about eight updates per second to keep the main render loop light.

## 0.10.13 — Dynamic weather and wet-road handling

- Added clear, overcast, and rainy weather modes, saved between sessions and cycled with **G**.
- Added a single-draw rain streak system and scattered road puddles; the effect only renders outdoors near the player.
- Wet weather darkens asphalt, adds a slick sheen, and slightly reduces tyre grip and braking response.
- Cloud cover and rain soften daylight and increase atmospheric haze.
- Weather particles use one line-segment draw call and a fixed particle count.

## 0.10.12 — Suspension and traffic impact response

- Replaced shared sine-wave wheel bounce with four independent spring-damper suspension targets.
- Each wheel now responds separately to braking, acceleration, cornering load, and small road-height variations; damage slightly weakens the suspension response.
- Traffic vehicles now lose some speed and visibly jolt sideways/roll briefly when struck by the player's car.
- Kept the suspension update allocation-free during gameplay and retained the shared traffic models.

## 0.10.11 — Vehicle audio

- Added a synthesized engine note that rises with RPM, filtered tyre noise while sliding, and short vehicle-only impact sounds.
- Routed all vehicle audio through the existing master and SFX volume sliders.
- Added steering-wheel animation that follows the player's steering input.
- Audio initializes from Story Mode entry; unsupported or blocked audio contexts safely leave the game playable and silent.

## 0.10.10 — Vehicle signals and collision polish

- Fixed corner-only vehicle collisions so the car no longer advances diagonally into blocked geometry.
- Fixed impact camera shake decay when leaving the car and prevented brake lights staying bright after exiting.
- Added front/rear left and right turn indicators (**Z/X**), hazard lights (**C**), and automatic reverse lamps.
- Updated in-car control hints and mobile wrapping.

## 0.10.9 — Driving feel, tachometer, and tyre feedback

- Added instanced tyre skid marks when braking hard or sliding; old marks cycle through a fixed-size buffer for predictable performance.
- Added a handbrake on **Shift** with reduced rear grip and a controllable drift response.
- Added live engine RPM and a seven-speed automatic gearbox readout alongside the speedometer and body-condition meter.
- Updated brake-light response and vehicle control hints.

## 0.10.8 — Detailed cars and crash response

- Added car-to-obstacle and car-to-traffic impact response, vehicle-only body damage, handling wear, visible scrape panels, and subtle camera feedback.
- Added a saved condition meter and AUTO SERVICE repair bay; stop in the marked area and press **R** to repair.
- Improved acceleration/braking load transfer, chassis roll, suspension travel, and damage-sensitive tire grip and engine power.
- Added cabin seats, headrests, dashboard, steering wheel, center console, and wiper details to the player sports car.
- Added traffic-car mirrors, handles, grille, plates, exhausts, wheel spokes, brake discs, and taxi/delivery/sport/utility variants.
- Fixed the stale pause-menu verification check and aligned version labels.

## 0.10.7 — Building facade detail and signal polish

- Added instanced window sills, apartment AC units, occasional balcony decks and rails, and fire escape ladders to selected city buildings.
- Refined the traffic signal timing to use clear green, amber, and opposing-direction phases.
- Updated the pause footer and installed-version display to match the current release.
- Repeated facade parts are batched into InstancedMeshes to protect frame rate.

## 0.10.6 — Livelier streets and ambient city behaviour

- Added six more pedestrians with their own routes and neighbourhood dialogue.
- Added three glass bus shelters, benches, route signs, newspaper boxes, and parking signs.
- Added a timed two-way traffic signal; cars ease to a stop at the boulevard crossing and move when their direction receives green.
- Added subtle tree-crown movement from a light breeze and day/night-responsive headlights and taillights.
- Kept grass instanced and street props low-cost.

## 0.10.5 — City detail, GT3 RS-style car, and character switching

### 0.10.5 polish

- Refined Joe's face, hairline, jacket seams, and shared character geometry.
- Lowered and widened the GT3 RS-inspired car, raised its rear aero wing, repositioned deck vents, and improved acceleration and top speed.
- Installer artifacts now include the exact package version in their name.

- Added a player-drivable, original GT3 RS-inspired sports car with a low track-focused body, front splitter, hood vents, side intakes, rear diffuser, wing, exhaust finishers, multi-spoke wheels, and brake details; ordinary traffic keeps its sedan body.
- Added a saved Joe Frumple / Trevor character toggle on **H**, with a distinct casual outfit, facial hair, and a selection confirmation.
- Added four walkable pocket parks with instanced grass, flowers, benches, shrubs, and small fountains.
- Added street manholes, drain grates, hydrants, bollards, utility poles and wires, rooftop HVAC props, and generated storefront signs.
- Kept repeated grass and street geometry batched for performance.

## 0.10.4 — GTA-style map composition and atmosphere

- Moved the expanded city map to the right side of the pause screen, with the live gameplay view and compact session details on the left.
- Reordered pause tabs to MAP, BRIEF, STATS, SETTINGS, GAME, ONLINE.
- Switched distance haze to exponential atmospheric fog while retaining the existing dynamic day/night lighting and performance-oriented rendering settings.
- Kept camera-relative weighted movement, momentum turning, smooth camera follow, character animation damping, and lightweight tire/suspension physics already in the project.

## 0.10.3 — Cinematic pause menu redesign

- Replaced the heavy boxed pause layout with a translucent, blurred gameplay backdrop and restrained GTA-style horizontal navigation.
- Made the city map the dominant view, with a compact location/session sidebar and lighter typography across the other pause pages.
- Preserved map markers, online status, room actions, settings navigation, and all existing menu controls.

## 0.10.2 — Cinematic story loading

- Added a 60-second story-mode loading presentation with five rotating user-supplied artwork references, progress animation, countdown, and rotating gameplay tips.
- The loading sequence appears after entering Story Mode while the scene and controls initialize; it does not block the title screen.

# Changelog

## v0.10.1 — Cinematic title screen redesign

- Rebuilt the title screen around the live Three.js scene with a cinematic dark gradient, compact studio branding, a bold Project GTA X title, a clear story-mode entry button, and a separate online room panel.
- Preserved the existing player name, room code, server address, create/join actions, settings button, and control hints.
- Added responsive layouts for smaller screens and short display heights.
- No game-world, multiplayer, or player progression logic was changed.

# Changelog

## v0.10.0 — Gameplay and rendering foundation overhaul

- Added fixed-step simulation substeps for player, traffic, ambient actors, and mission movement.
- Improved player acceleration/deceleration, jump buffering, coyote-time forgiveness, gravity, and landing response.
- Smoothed articulated character joint transitions for less abrupt idle/walk/run/jump changes.
- Reworked the sedan's steering response, lateral tire slip, traction recovery, braking grip, suspension travel, and chassis roll.
- Added a smooth day/night cycle with moving directional sunlight, changing sky and fog colors, hemisphere fill, and night emissive lighting.
- Improved shadow camera depth range and bias settings, plus adjusted indoor floor and vehicle material response.
- This is a systems foundation pass. The project still uses its original procedural player and vehicle meshes; licensed production character/vehicle assets, skeletal animation clips, full rigid-body physics, and a substantially larger authored world remain separate work.

# Changelog

## 0.9.4 — City traffic and performance refinement
- Increased moving boulevard traffic from three to six original vehicles, reusing the existing sedan geometry and materials.
- Added two more animated pedestrians on the Northside sidewalks, bringing the city pedestrian population to six.
- Made renderer pixel-ratio handling consistent between startup, graphics-setting changes, and window resizing, with a device-pixel-ratio cap to avoid unexpected resolution spikes.
- Kept the performance-first default profile and existing instanced city façade rendering.


## 0.9.3 — Living city and performance pass
- Added a drivable original city sedan with enter/exit, steering, acceleration, reverse, braking, collision checks, and a chase camera.
- Added three moving boulevard vehicles with basic yielding around the player and pedestrians.
- Added four animated city pedestrians and an optional parcel-delivery objective with a live checkpoint and city-map marker.
- Expanded the playable city to a 500 × 440 m street grid, adding Northside, Midtown, Westside, and Eastside districts, 18 mid-rise buildings, three avenues, and four north–south streets.
- Replaced the resort floor plan with a city map showing the player, vehicle, and active mission marker.
- Added a live MPH/gear display while driving.
- Batched repeated city windows with instanced meshes and cached repeated box geometry to reduce draw calls and allocations.
- Added four decorative slot-machine cabinets to the casino floor; they are static set dressing with no playable gambling.
- Set performance-first graphics defaults: 240 FPS cap, medium quality, shadows off, and antialiasing off.

## 0.9.2 — Project GTA X rebrand and arcade cleanup
- Renamed the game, desktop product, window title, and Windows installer to Project GTA X.
- Added the supplied GTA X Roleplay logo to the title screen, HUD, pause menu, and loading screen.
- Updated installer workflow metadata, app package metadata, and structural verification for the Project GTA X rebrand.
- Assigned the Project GTA X Electron application ID in v0.9.3 so future installs use the new product identity.
- Replaced the old credit-based chance-game panel with a timing challenge that records a personal-best score only.
- Added the first locally-built drivable city sedan with smooth throttle, steering, reverse, braking, camera follow, and obstacle collision checks.
- Added four animated original city pedestrians and vehicle yielding so the sedan slows when a pedestrian is in its path.
- Changed default graphics to a performance-first profile: medium resolution scale, 240 FPS cap, shadows off, and antialiasing off.
- Added a non-combat city delivery objective with a live distance marker and pause-map checkpoint.
- Added lightweight moving boulevard traffic using shared sedan geometry, with basic yielding around the player and pedestrians.
- Added an in-car speedometer with live MPH and drive/neutral/reverse status.
- Batched repeated city façade windows into instanced meshes and cached shared box geometry to reduce draw calls and geometry allocations.

## 0.9.1 — Classic pause menu
- Added a full-screen pause interface with MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME tabs.
- Added a custom resort directory map with a live player-position marker.
- Added live session time, current area, room status, room code copy, and online player count.
- Added keyboard navigation between pause tabs and Escape-to-resume behavior.
- Added functional resume, settings, and return-to-title actions.
- Kept the original Three.js world rendered behind the translucent pause overlay.
- Updated package and installed-version metadata to 0.9.0.


## 0.9.0 — Living casino floor and cinematic presentation
- Added a cinematic RyZe Studios splash, loading artwork rotation, and Project GTA X title screen using the five supplied Joe Frumple reference images.
- Added three staffed dealer positions and 12 seated guests around the decorative roulette displays.
- Retained six walking guests/staff and improved the shared NPC rig with seated poses, idle breathing, head turns, table-watching gestures, and dealer presentation motions.
- Added named NPC interactions: approach within range and press E to hear a contextual line.
- Added on-device speech-synthesis voice lines with configurable voice/master volume and subtitle size/background opacity; subtitles remain available if speech synthesis is unavailable.
- Cached NPC geometry/materials and limited crowd shadow casters to preserve performance on mid-range PCs.
- Updated project version and installed-version display to 0.8.0.

## 0.6.0 — Joe Frumple protagonist update
- Replaced the hoodie/backpack placeholder with Joe Frumple, an original articulated 3D character in a dark tailored suit, waistcoat, white shirt, dark tie, short dark hair, and formal shoes.
- Added suit lapels, collar, tie, pocket square, buttons, cuffs, wristwatch, facial features, and rear tailoring seams designed for the over-the-shoulder camera view.
- Added coordinated idle, walk, sprint, and jump animation across shoulders, elbows, hips, knees, ankles, hands, torso, and head.
- Reused the Joe Frumple model for online players and synchronized sprint, grounded, and vertical movement state for remote animation.
- Cached reusable character geometry/materials and fixed remote-player cleanup so shared character materials remain intact.
- Set the default player name to Joe Frumple and included the five supplied character reference images.

## 0.5.0 — Controls and accessibility pass
- Added remappable keyboard bindings for movement, sprint, jump, camera switching, and pause.
- Added standard gamepad movement and right-stick camera look.
- Added remappable controller buttons and an adjustable stick deadzone.
- Added connected-controller status to Settings and background mute integration.
- Fixed the release workflow so it does not require a lockfile for npm caching.

## 0.4.0 — Settings and update foundation
- Added in-game Settings accessible from title and pause screens.
- Added display mode, graphics quality, render scale, FPS cap, FOV, and shadow controls.
- Added saved audio mixer preferences, sensitivity, look inversion, subtitle, and accessibility preferences.
- Added update check/download/install UI for packaged desktop builds.
- Added electron-updater and a GitHub Actions Windows release workflow.
- Preserved NSIS desktop and Start Menu shortcut configuration.

## 0.3.0 — Project GTA X
- Renamed the desktop product, window title, installer, and shortcut to Project GTA X.
- Added Project GTA X logo assets in SVG, PNG, and ICO formats.
- Added an online multiplayer lobby with player names, room creation, room-code joining, and copy-code support.
- Added a room-based WebSocket server with up to 12 players per room, movement validation, packet-size limits, and rate limiting.
- Added remote player avatars, name tags, interpolation, and movement animations.
- Added a Render deployment blueprint and multiplayer setup guide.
- Kept casino props decorative; this is a shared exploration game, not a wagering game.

## 0.2.0 — Casino floor and camera update
- Added a casino floor with decorative roulette tables and guest NPCs.
- Improved third-person camera follow and collision.
