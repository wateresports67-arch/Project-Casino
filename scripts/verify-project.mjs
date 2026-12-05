import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n');
const exists = relative => fs.existsSync(path.join(root, relative));
const errors = [];
const warn = [];

const pkg = JSON.parse(read('package.json'));
const html = read('index.html');
const main = read('src/main.js');
const css = read('src/style.css');

if (pkg.name !== 'project-gta-x') errors.push('package.json name must be project-gta-x.');
if (pkg.version !== '0.10.17') errors.push(`Expected package version 0.10.17, found ${pkg.version}.`);
if (pkg.main !== 'electron/main.cjs') errors.push('Electron entry point is missing or incorrect.');

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) errors.push(`Duplicate HTML IDs: ${[...new Set(duplicates)].join(', ')}`);
const idSet = new Set(ids);
if (!html.includes('GTA X Roleplay logo') || !html.includes('mir-s3-cdn-cf.behance.net/projects/404/')) errors.push('Supplied GTA X Roleplay logo is not wired into the HTML.');
if (!main.includes('new THREE.FogExp2(0x8eabc0, 0.0025)')) errors.push('Atmospheric exponential fog setup is missing.');
if (!css.includes('pause-map-frame { order: 2; }') || !css.includes('pause-map-details {\n  order: 1;')) errors.push('Right-side map and left-side pause details layout is missing.');
if (!html.includes('data-pause-tab="settings"') || !html.includes('data-pause-tab="game"') || !html.includes('data-pause-tab="online"') || !css.includes('.pause-map-layout') || !css.includes('.pause-map-frame { order: 2; }') || !html.includes('pause-footer-version">VERSION 0.10.17')) errors.push('Map-led cinematic pause interface is incomplete.');
if (!css.includes('PROJECT GTA X 0.10.8 — vehicle dynamics and body-condition HUD.')) errors.push('Vehicle condition HUD styling is missing.');
if (!html.includes('id="loading-artwork"') || !html.includes('id="loading-progress"') || !main.includes('showStoryLoading(60000)') || !main.includes('LOADING STORY MODE')) errors.push('60-second cinematic story loading sequence is incomplete.');
if (!html.includes('start-screen-shade') || !html.includes('start-online-panel') || !html.includes('ENTER STORY MODE')) errors.push('Cinematic title screen layout is incomplete.');
if (!css.includes('.start-screen-shade') || !css.includes('.start-layout') || !css.includes('.start-online-panel')) errors.push('Cinematic title screen styles are missing.');
if (/casinoCredits|blackjackState|slots-spin|data-roulette-bet|roulette-wheel|blackjack-table|slot-reels|casino-panel|casino-shell/.test(main + html + css)) errors.push('Legacy chance-game logic or presentation remains.');
if (!main.includes('function updateVehicleDriving') || !main.includes('function enterDrivableVehicle')) errors.push('Drivable vehicle controls are missing.');
if (!main.includes('function applyVehicleImpact') || !main.includes('vehicle.damage') || !main.includes('vehicleDamageMarks')) errors.push('Vehicle crash damage and visual response are missing.');
if (!main.includes('function repairPlayerVehicle') || !main.includes('isNearVehicleRepairBay')) errors.push('Vehicle service-bay repair interaction is missing.');
if (!main.includes('trafficVehiclePrototype.add(mesh)') || !main.includes("style === 'taxi'") || !main.includes("style === 'delivery'")) errors.push('Detailed traffic vehicle variants are missing.');
if (!main.includes('vehicle.bodyPitch') || !main.includes('vehicle.bodyRoll') || !main.includes('engineHealth')) errors.push('Vehicle load transfer and damaged handling response are missing.');
if (!main.includes('function stampVehicleSkids') || !main.includes('THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.78)')) errors.push('Instanced tyre skid-mark system is missing.');
if (!main.includes('vehicle.handbrake') || !main.includes('vehicle.rpm') || !main.includes("String(Math.min(7")) errors.push('Handbrake drift and automatic gearbox simulation are missing.');
if (!main.includes('function updateVehicleSignalLights') || !main.includes('vehicle.indicator') || !main.includes("['KeyZ', 'KeyX', 'KeyC']")) errors.push('Vehicle turn signals and hazard lights are missing.');
if (!main.includes('function ensureVehicleAudio') || !main.includes('function updateVehicleAudio') || !main.includes('playVehicleImpactSound')) errors.push('Synthesized engine, tire, and impact audio is missing.');
if (!main.includes('wheel.userData.compression') || !main.includes('const springTarget =') || !main.includes('outsideLoad')) errors.push('Independent spring-damper wheel suspension is missing.');
if (!main.includes('function updateWeatherVisuals') || !main.includes('rainDropCount') || !main.includes('weatherState.mode')) errors.push('Dynamic clear/overcast/rain weather system is missing.');
if (!main.includes('function updateCityMinimap') || !main.includes('cityMission.active') || !main.includes('cityMinimapEnabled')) errors.push('Live city minimap and marker system is missing.');
if (!main.includes('function startCitySprintTrial') || !main.includes('function updateCitySprintTrial') || !main.includes("actor.name === 'Sierra'")) errors.push('City sprint time-trial mission is missing.');
if (!main.includes('citySprintTrial.bestTime') || !main.includes('localStorage.setItem('projectGtaXSprintBest'')) errors.push('Persistent city sprint personal-best time is missing.');

const minimapFunctionPosition = main.indexOf('function updateCityMinimap(dt)');
const locationUpdaterPosition = main.indexOf('function updateLocation()');
if (minimapFunctionPosition < 0 || locationUpdaterPosition < 0 || minimapFunctionPosition > locationUpdaterPosition) errors.push('City minimap draw function must be top-level before updateLocation.');

if (!html.includes('id="city-minimap"') || !main.includes("event.code === 'KeyM'")) errors.push('Minimap canvas or toggle key is missing.');

if (!main.includes('cityAsphalt.roughness =') || !main.includes('weatherGrip')) errors.push('Wet road appearance and reduced wet-weather tyre grip are missing.');
if (!html.includes('id="weather-indicator"') || !main.includes("event.code === 'KeyG'")) errors.push('Weather HUD or weather-cycle key is missing.');

if (!main.includes('trafficContact.bumpOffset') || !main.includes('trafficCar.impactRoll')) errors.push('Traffic cars do not react visibly to vehicle impacts.');

if (!main.includes('Number(gameSettings.master)') || !main.includes('Number(gameSettings.sfx)')) errors.push('Vehicle audio is not respecting the existing master/effects sliders.');
if (!main.includes('const rainNoise = context.createBufferSource()') || !main.includes('rainGain.gain.setTargetAtTime(weatherBed')) errors.push('Outdoor rain ambience audio is missing or not faded by weather state.');


if (!main.includes('cornerOnlyContact') || !main.includes('function applyVehicleCameraShake')) errors.push('Vehicle corner-collision and camera-shake recovery fixes are missing.');


if (!main.includes('trafficVehiclePrototype.clone(true)') || !main.includes('GT3 RS')) errors.push('GT3 RS-style player vehicle or normal traffic sedan prototype is missing.');
if (!main.includes('function switchPlayerCharacter') || !main.includes('KeyH') || !main.includes('createTrevorFrumple')) errors.push('Saved Joe/Trevor character switching is missing.');
if (!main.includes('new THREE.InstancedMesh(grassBladeGeometry') || !main.includes('parkPatches')) errors.push('Instanced park grass and pocket parks are missing.');
if (!css.includes('.character-switch-toast.visible')) errors.push('Character selection feedback styling is missing.');
if (!main.includes('function startCityDeliveryMission') || !main.includes('function updateCityMission')) errors.push('City delivery objective logic is missing.');
if (!main.includes('function createTrafficCar') || !main.includes('function updateCityTraffic')) errors.push('City traffic simulation is missing.');
if (!main.includes('function updateTrafficSignalVisuals') || !main.includes('trafficSignalCycle')) errors.push('Working traffic signal cycle is missing.');
if (!main.includes('cityACPositions') || !main.includes('cityBalconyDecks') || !main.includes('cityFireEscapeRails')) errors.push('Building facade micro-details are missing.');

if (!main.includes('busShelterPositions') || !main.includes('busShelterPositions =')) errors.push('Bus shelters and route signage are missing.');
if (!main.includes('swayingTreeCrowns') || !main.includes('tree.mesh.rotation.z')) errors.push('Subtle tree wind movement is missing.');

if ((main.match(/role: 'pedestrian'/g) || []).length < 12) errors.push('Expected twelve animated city pedestrians.');
const trafficBlock = main.match(/const cityTraffic = \[([\s\S]*?)\];/);
if (!trafficBlock || (trafficBlock[1].match(/createTrafficCar\(/g) || []).length < 6) errors.push('Expected six moving boulevard traffic cars.');
if (!main.includes('const deviceScale = Math.min(window.devicePixelRatio || 1, 1.7)')) errors.push('Resize render scale is not capped consistently for performance.');
if (!main.includes('function addInstancedBoxes') || !main.includes('new THREE.InstancedMesh')) errors.push('Instanced city façade rendering is missing.');
if (!main.includes('function addDecorativeArcadeCabinet') || !main.includes('no buttons, credits, wagers')) errors.push('Decorative, non-interactive arcade cabinets are missing.');
for (const match of main.matchAll(/document\.querySelector\(['"]#([^'"]+)['"]\)/g)) {
  if (!idSet.has(match[1])) errors.push(`src/main.js queries missing #${match[1]}.`);
}
for (const required of [
  'pause-screen','pause-map-player-marker','pause-current-location','pause-session-time',
  'pause-copy-room','pause-return-title','pause-resume-map','pause-open-settings',
  'resume-button','settings-screen','start-screen','arcade-panel','arcade-best','arcade-pointer','arcade-start','arcade-stop','arcade-close','arcade-message','vehicle-controls-hint','city-mission-hud','city-mission-objective','pause-map-mission-marker','vehicle-speedometer','vehicle-speed-value','vehicle-gear-value','vehicle-condition-value','vehicle-condition-fill','vehicle-rpm-value','vehicle-rpm-fill'
]) if (!idSet.has(required)) errors.push(`Missing required pause/game element #${required}.`);

for (const required of [
  'data-pause-tab="map"','data-pause-tab="brief"','data-pause-tab="stats"',
  'data-pause-tab="online"','data-pause-tab="settings"','data-pause-tab="game"',
  'id="pause-map-player-marker"','id="pause-copy-room"'
]) if (!html.includes(required)) errors.push(`Missing pause menu markup: ${required}`);

for (const relative of [
  'index.html','src/main.js','src/joe-frumple.js','src/style.css','electron/main.cjs',
  'electron/preload.cjs','server/index.cjs','server/package.json','render.yaml',
  'assets/project-casino-logo.png','assets/project-gta-x.ico','START_GAME.bat',
  'BUILD_WINDOWS_EXE.bat','MULTIPLAYER_SETUP.md','UPDATE_SETUP.md'
]) if (!exists(relative)) errors.push(`Missing project file: ${relative}`);

for (const file of [
  'joe-frumple-reference-01-suited-portrait.png',
  'joe-frumple-reference-02-walking-suit.png',
  'joe-frumple-reference-03-stylized-suit.png',
  'joe-frumple-reference-04-full-outfit.png',
  'joe-frumple-reference-05-suit-character.png'
]) if (!exists(`public/assets/loading/${file}`)) errors.push(`Missing loading image public/assets/loading/${file}`);

for (const selector of ['.pause-screen','.pause-nav','.pause-map-layout','.pause-page.active','.pause-footer']) {
  if (!css.includes(selector)) errors.push(`Missing pause-menu styling ${selector}.`);
}
if (pkg.build?.productName !== 'Project GTA X') errors.push('Windows product name must be Project GTA X.');
if (pkg.build?.nsis?.createDesktopShortcut !== true) errors.push('Windows installer desktop shortcut is not enabled.');
if (pkg.build?.nsis?.createStartMenuShortcut !== true) errors.push('Windows installer Start Menu shortcut is not enabled.');
if (pkg.publish?.[0]?.owner === 'YOUR_GITHUB_USERNAME') warn.push('Automatic updates still need the real GitHub owner set in package.json.');
if (!exists('package-lock.json')) warn.push('No npm package-lock.json yet; Windows first launch will resolve dependencies from package.json.');

if (errors.length) {
  console.error('PROJECT VERIFICATION FAILED');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Project GTA X ${pkg.version}: structural verification passed (${ids.length} unique HTML IDs).`);
console.log('Pause menu sections, controls, map marker, local assets, server files, installer shortcuts, and source files are present.');
for (const item of warn) console.warn(`WARNING: ${item}`);
