import "./style.css";
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { createJoeFrumple, createTrevorFrumple, animateJoeFrumple } from './joe-frumple.js';

const root = document.querySelector('#game-root');
const loadingScreen = document.querySelector('#loading-screen');
const loadingArtwork = document.querySelector('#loading-artwork');
const loadingTitle = document.querySelector('#loading-title');
const loadingTip = document.querySelector('#loading-tip');
const loadingStatus = document.querySelector('#loading-status');
const loadingCountdown = document.querySelector('#loading-countdown');
const loadingProgress = document.querySelector('#loading-progress');
const loadingSlides = [
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8QPZQobx7PmMnqUo-eOJqDo6yVWD0mbKyYSjA_B9bzw&s=10',
  'http://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBtrv66QU8Z2hH7jsjlai7BEzrQeDT_y1pVpdj1I36Iw&s=10',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5l9d1CrfkxhTytKaOooe2Wfkzk0RHGsTgBlZibwOvVg&s=10',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToU6366jqJyElFMjXXNEN9KoOZtlzBrlOPNHdJnxE84g&s=10',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7PnfxjQC-lmZ0oBCjjL3YLkm0mYVWagmphbPQeCJQyQ&s=10'
];
const loadingTips = [
  'Explore the city, meet the locals, and make your own story.',
  'Keep an eye out for people with a job to offer.',
  'Your vehicle is waiting near the boulevard.',
  'Use the map in the pause menu to get your bearings.',
  'Invite friends to a private online session from the title screen.'
];
let storyLoadingInterval = null;
let startArtworkTimer = null;

function showStoryLoading(duration = 60000) {
  if (storyLoadingInterval) window.clearInterval(storyLoadingInterval);
  const startedAt = performance.now();
  let slideIndex = 0;
  loadingArtwork.src = loadingSlides[slideIndex];
  loadingArtwork.style.opacity = '1';
  loadingTitle.textContent = 'LOADING STORY MODE';
  loadingStatus.textContent = 'LOADING STORY MODE';
  loadingTip.textContent = loadingTips[0];
  loadingCountdown.textContent = '60';
  loadingProgress.style.width = '0%';
  loadingScreen.classList.add('story-loading');
  loadingScreen.classList.remove('hidden');
  loadingScreen.setAttribute('aria-hidden', 'false');
  const preloaded = loadingSlides.map(src => { const image = new Image(); image.src = src; return image; });
  void preloaded;
  storyLoadingInterval = window.setInterval(() => {
    const elapsed = performance.now() - startedAt;
    const progress = Math.min(1, elapsed / duration);
    const remaining = Math.max(0, Math.ceil((duration - elapsed) / 1000));
    loadingProgress.style.width = (progress * 100).toFixed(1) + '%';
    loadingCountdown.textContent = String(remaining).padStart(2, '0');
    const nextSlide = Math.min(loadingSlides.length - 1, Math.floor(elapsed / (duration / loadingSlides.length)));
    if (nextSlide !== slideIndex) {
      slideIndex = nextSlide;
      loadingArtwork.style.opacity = '0.18';
      window.setTimeout(() => {
        loadingArtwork.src = loadingSlides[slideIndex];
        loadingTip.textContent = loadingTips[slideIndex];
        loadingArtwork.style.opacity = '1';
      }, 220);
    }
    if (elapsed >= duration) {
      window.clearInterval(storyLoadingInterval);
      storyLoadingInterval = null;
      loadingScreen.classList.remove('story-loading');
      loadingScreen.classList.add('hidden');
      loadingScreen.setAttribute('aria-hidden', 'true');
    }
  }, 100);
}

async function revealCinematicTitleScreen() {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await new Promise(resolve => window.setTimeout(resolve, 1400));
  loadingScreen.classList.add('hidden');
  loadingScreen.setAttribute('aria-hidden', 'true');
  startScreen.classList.add('visible');
}
const startScreen = document.querySelector('#start-screen');
const pauseScreen = document.querySelector('#pause-screen');
const startButton = document.querySelector('#start-button');
const resumeButton = document.querySelector('#resume-button');
const pauseTabs = [...document.querySelectorAll('.pause-tab')];
const pausePages = [...document.querySelectorAll('.pause-page')];
let activePauseTab = 'map';
let lastPauseSyncAt = 0;

function formatSessionTime() {
  if (!sessionStartedAt) return '00:00';
  const total = Math.max(0, Math.floor((performance.now() - sessionStartedAt) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function syncPauseMenu(force = false) {
  const now = performance.now();
  if (!force && now - lastPauseSyncAt < 900) return;
  lastPauseSyncAt = now;
  const currentArea = locationLabel?.textContent || 'THE GRAND ATRIUM';
  const online = Boolean(network.joined);
  const roomCount = online ? network.remotePlayers.size + 1 : 1;
  const setText = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = value; };
  setText('pause-current-location', currentArea);
  setText('pause-stat-area', currentArea.replace(/^THE /, ''));
  setText('pause-session-time', formatSessionTime());
  setText('pause-stat-time', formatSessionTime());
  setText('pause-player-count', String(roomCount));
  setText('pause-stat-players', String(roomCount));
  setText('pause-session-status', online ? 'ONLINE SESSION' : 'SOLO SESSION');
  setText('pause-room-status', online ? `ROOM ${network.roomCode}` : 'NOT IN A ROOM');
  setText('pause-online-title', online ? 'CONNECTED TO A PRIVATE ROOM' : 'PLAYING SOLO');
  setText('pause-online-description', online
    ? `${roomCount} player${roomCount === 1 ? '' : 's'} in your room. Share the room code and server address with your friends.`
    : 'Create or join a room from the title screen to meet friends in the resort.');
  setText('pause-online-code', online ? network.roomCode : '— — — — — —');
  setText('pause-online-server', online ? (serverUrlInput?.value || 'Connected server') : 'Not connected');
  const marker = document.getElementById('pause-map-player-marker');
  const markerLabel = document.getElementById('pause-map-player-label');
  if (marker && typeof player !== 'undefined') {
    const mapX = THREE.MathUtils.clamp(40 + ((player.position.x + 250) / 500) * 740, 28, 792);
    const mapY = THREE.MathUtils.clamp(435 - ((player.position.z + 30) / 440) * 390, 20, 450);
    marker.setAttribute('transform', `translate(${mapX.toFixed(1)} ${mapY.toFixed(1)})`);
    if (markerLabel) {
      markerLabel.setAttribute('x', String(Math.min(mapX + 25, 690)));
      markerLabel.setAttribute('y', String(Math.max(22, mapY + 4)));
    }
  }
  const carMarker = document.getElementById('pause-map-vehicle-marker');
  if (carMarker && vehicle) {
    const carX = THREE.MathUtils.clamp(40 + ((vehicle.group.position.x + 250) / 500) * 740, 28, 792);
    const carY = THREE.MathUtils.clamp(435 - ((vehicle.group.position.z + 30) / 440) * 390, 20, 450);
    carMarker.setAttribute('transform', `translate(${carX.toFixed(1)} ${carY.toFixed(1)})`);
  }
  const missionMarker = document.getElementById('pause-map-mission-marker');
  if (missionMarker) {
    const missionX = THREE.MathUtils.clamp(40 + ((cityMission.target.x + 250) / 500) * 740, 28, 792);
    const missionY = THREE.MathUtils.clamp(435 - ((cityMission.target.z + 30) / 440) * 390, 20, 450);
    missionMarker.setAttribute('transform', `translate(${missionX.toFixed(1)} ${missionY.toFixed(1)})`);
    missionMarker.setAttribute('visibility', cityMission.active ? 'visible' : 'hidden');
  }
  const copy = document.getElementById('pause-copy-room');
  if (copy) copy.disabled = !online;
  document.getElementById('pause-online-dot')?.classList.toggle('online', online);
  document.querySelector('.pause-live-dot')?.classList.toggle('online', online);
  document.getElementById('pause-session-status')?.classList.toggle('online', online);
}

function setPauseTab(name) {
  if (name === 'settings') {
    openSettings('pause');
    return;
  }
  activePauseTab = name;
  pauseTabs.forEach(tab => {
    const selected = tab.dataset.pauseTab === name;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
  });
  pausePages.forEach(page => page.classList.toggle('active', page.dataset.pausePage === name));
  syncPauseMenu(true);
}

pauseTabs.forEach(tab => tab.addEventListener('click', () => setPauseTab(tab.dataset.pauseTab)));
document.querySelector('#pause-resume-map').addEventListener('click', startExploring);
document.querySelector('#pause-open-settings').addEventListener('click', () => openSettings('pause'));
document.querySelector('#pause-copy-room').addEventListener('click', async () => {
  if (!network.joined || !network.roomCode) return;
  try {
    await navigator.clipboard.writeText(network.roomCode);
    document.querySelector('#pause-copy-room').textContent = 'COPIED';
  } catch {
    document.querySelector('#pause-online-code').focus?.();
    document.querySelector('#pause-copy-room').textContent = network.roomCode;
  }
});
document.querySelector('#pause-return-title').addEventListener('click', () => {
  keys.clear();
  if (network.socket && (network.socket.readyState === WebSocket.OPEN || network.socket.readyState === WebSocket.CONNECTING)) {
    network.socket.close(1000, 'Returned to title');
  }
  pauseScreen.classList.remove('visible');
  settingsScreen.classList.remove('visible');
  hud.classList.remove('active');
  startScreen.classList.add('visible');
  // The title screen no longer depends on optional artwork files.
});
const locationLabel = document.querySelector('#location-label');
const weatherIndicator = document.querySelector('#weather-indicator');
const cityMinimap = document.querySelector('#city-minimap');
const cityMinimapContext = cityMinimap?.getContext('2d');
let cityMinimapEnabled = localStorage.getItem('projectGtaXMinimap') !== 'off';
let cityMinimapClock = 0;
const fpsCounter = document.querySelector('#fps-counter');
const hud = document.querySelector('#hud');
const viewModeLabel = document.querySelector('#view-mode-label');
const networkHudStatus = document.querySelector('#network-hud-status');
const multiplayerStatus = document.querySelector('#multiplayer-status');
const connectionStatus = document.querySelector('#connection-status');
const playerNameInput = document.querySelector('#player-name');
const roomCodeInput = document.querySelector('#room-code');
const serverUrlInput = document.querySelector('#server-url');
const createRoomButton = document.querySelector('#create-room');
const joinRoomButton = document.querySelector('#join-room');
const copyRoomCodeButton = document.querySelector('#copy-room-code');
const settingsScreen = document.querySelector('#settings-screen');
const settingsStatus = document.querySelector('#update-status');
const fpsSelect = document.querySelector('#setting-fps');
const scaleSlider = document.querySelector('#setting-scale');
const qualitySelect = document.querySelector('#setting-quality');
const defaultKeybinds = {
  forward: 'KeyW', backward: 'KeyS', left: 'KeyA', right: 'KeyD',
  sprint: 'ShiftLeft', jump: 'Space', switchCamera: 'KeyV', pause: 'Escape'
};
const settingsDefaults = {
  displayMode: 'windowed', quality: 'medium', scale: 100, fps: 240, fov: 90,
  shadows: false, antialias: false, motionBlur: false,
  master: 100, music: 80, sfx: 100, voice: 100, muteBackground: false,
  sensitivity: 100, invertX: false, invertY: false,
  subtitleSize: 'medium', subtitleOpacity: 70, colorFilter: 'none', reduceShake: true, tapPrompts: true,
  keybinds: { ...defaultKeybinds },
  gamepadButtons: { jump: 0, sprint: 10, switchCamera: 3, pause: 9 },
  gamepadDeadzone: 16
};
let gameSettings = { ...settingsDefaults };
try {
  const savedSettings = JSON.parse(localStorage.getItem('projectCasinoSettings') || '{}');
  gameSettings = {
    ...settingsDefaults,
    ...savedSettings,
    keybinds: { ...defaultKeybinds, ...(savedSettings.keybinds || {}) },
    gamepadButtons: { ...settingsDefaults.gamepadButtons, ...(savedSettings.gamepadButtons || {}) }
  };
} catch {}
let listeningForBinding = null;
let settingsReturnScreen = 'start';
let lastRenderAt = 0;
let updateAvailable = false;
let sessionStartedAt = 0;
let arcadePanelOpen = false;
let arcadeRunning = false;
let arcadePosition = 0.5;
let arcadeBestScore = Math.max(0, Number(localStorage.getItem('projectGtaXArcadeBest')) || 0);


// Multiplayer shares exploration positions only. Roulette and other casino props remain decorative scenery.
const network = {
  socket: null,
  connected: false,
  joined: false,
  clientId: null,
  roomCode: '',
  displayName: 'Player',
  sendAccumulator: 0,
  remotePlayers: new Map()
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8eabc0);
scene.fog = new THREE.FogExp2(0x8eabc0, 0.0025);

const camera = new THREE.PerspectiveCamera(gameSettings.fov, window.innerWidth / window.innerHeight, 0.08, 650);
camera.position.set(0, 1.7, 18);

const renderer = new THREE.WebGLRenderer({ antialias: Boolean(gameSettings.antialias), powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7) * (gameSettings.scale / 100));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = gameSettings.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.13;
root.appendChild(renderer.domElement);

const controls = new PointerLockControls(camera, renderer.domElement);
controls.pointerSpeed = gameSettings.sensitivity / 100;
camera.rotation.order = 'YXZ';
camera.rotation.x = -0.12;
const clock = new THREE.Clock();
const colliders = [];
const cameraSolids = [];
const animatedObjects = [];
const ambientActors = [];
const rotatingObjects = [];
const roomMarkers = [
  { name: 'THE CASINO FLOOR', x1: -17, x2: 17, z1: -24, z2: -5 },
  { name: 'THE GRAND ATRIUM', x1: -20, x2: 20, z1: 2, z2: 26 },
  { name: 'THE SKYLINE LOUNGE', x1: -35, x2: -18, z1: -22, z2: 1 },
  { name: 'THE GARDEN DINING HALL', x1: 18, x2: 35, z1: -22, z2: 1 },
  { name: 'THE GALLERY WALK', x1: -17, x2: 17, z1: -4.5, z2: 2 },
  { name: 'THE ENTRANCE HALL', x1: -17, x2: 17, z1: 20, z2: 28 },
  { name: 'THE MAIN BOULEVARD', x1: -245, x2: 245, z1: 29.6, z2: 62 },
  { name: 'THE CITY CENTRE', x1: -245, x2: 245, z1: 62.01, z2: 104.9 },
  { name: 'THE MIDTOWN DISTRICT', x1: -245, x2: 245, z1: 105, z2: 145 },
  { name: 'THE WESTSIDE DISTRICT', x1: -245, x2: -110, z1: 145.01, z2: 410 },
  { name: 'THE EASTSIDE DISTRICT', x1: 110, x2: 245, z1: 145.01, z2: 410 },
  { name: 'THE NORTHSIDE DISTRICT', x1: -110, x2: 110, z1: 145.01, z2: 410 }
];

const mats = {
  midnight: new THREE.MeshStandardMaterial({ color: 0x101a2b, roughness: 0.38, metalness: 0.35 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x202b3d, roughness: 0.82, metalness: 0.12 }),
  wallDark: new THREE.MeshStandardMaterial({ color: 0x101827, roughness: 0.74, metalness: 0.18 }),
  marble: new THREE.MeshStandardMaterial({ color: 0xc7c7c5, roughness: 0.24, metalness: 0.14 }),
  darkMarble: new THREE.MeshStandardMaterial({ color: 0x252d3d, roughness: 0.2, metalness: 0.3 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xc49a55, roughness: 0.28, metalness: 0.82 }),
  champagne: new THREE.MeshStandardMaterial({ color: 0xe3c995, roughness: 0.24, metalness: 0.72 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x9ec9e8, roughness: 0.08, metalness: 0.04, transmission: 0.32, transparent: true, opacity: 0.34, thickness: 0.35 }),
  velvet: new THREE.MeshStandardMaterial({ color: 0x27334d, roughness: 0.92 }),
  teal: new THREE.MeshStandardMaterial({ color: 0x1c6e71, roughness: 0.55 }),
  plant: new THREE.MeshStandardMaterial({ color: 0x254b3d, roughness: 0.9 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x39745a, roughness: 0.88 }),
  black: new THREE.MeshStandardMaterial({ color: 0x080c12, roughness: 0.55, metalness: 0.25 }),
  screen: new THREE.MeshStandardMaterial({ color: 0x8ad8e8, emissive: 0x1a829c, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.2 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x4b2418, roughness: 0.34, metalness: 0.16 }),
  woodLight: new THREE.MeshStandardMaterial({ color: 0x75432a, roughness: 0.3, metalness: 0.12 }),
  felt: new THREE.MeshStandardMaterial({ color: 0x075b43, roughness: 0.88, metalness: 0.02 }),
  feltDark: new THREE.MeshStandardMaterial({ color: 0x064331, roughness: 0.92 }),
  feltLine: new THREE.MeshStandardMaterial({ color: 0xd2b36d, roughness: 0.5, metalness: 0.32 }),
  chipRed: new THREE.MeshStandardMaterial({ color: 0x9f2927, roughness: 0.45 }),
  chipIvory: new THREE.MeshStandardMaterial({ color: 0xe8d7b4, roughness: 0.6 }),
  warmLight: new THREE.MeshStandardMaterial({ color: 0xffdca1, emissive: 0xffb65c, emissiveIntensity: 2.2 })
};

const hemi = new THREE.HemisphereLight(0xc8dcff, 0x17111b, 1.15);
scene.add(hemi);
const mainLight = new THREE.DirectionalLight(0xffe4bd, 2.0);
mainLight.position.set(-18, 26, 16);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(2048, 2048);
mainLight.shadow.camera.left = -55;
mainLight.shadow.camera.right = 55;
mainLight.shadow.camera.top = 48;
mainLight.shadow.camera.bottom = -48;
mainLight.shadow.camera.near = 0.5;
mainLight.shadow.camera.far = 220;
mainLight.shadow.normalBias = 0.025;
mainLight.shadow.bias = -0.00012;
mainLight.shadow.radius = 3;
scene.add(mainLight);

function addLight(color, intensity, position, distance = 20, angle = Math.PI * 0.34) {
  const light = new THREE.SpotLight(color, intensity, distance, angle, 0.55, 1.4);
  light.position.set(...position);
  light.target.position.set(position[0], 0, position[2]);
  scene.add(light, light.target);
  return light;
}

const sharedBoxGeometries = new Map();
function getBoxGeometry(w, h, d) {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}`;
  if (!sharedBoxGeometries.has(key)) sharedBoxGeometries.set(key, new THREE.BoxGeometry(w, h, d));
  return sharedBoxGeometries.get(key);
}
const instanceTransform = new THREE.Object3D();
function addInstancedBoxes(w, h, d, material, positions) {
  if (!positions.length) return null;
  const mesh = new THREE.InstancedMesh(getBoxGeometry(w, h, d), material, positions.length);
  for (let i = 0; i < positions.length; i += 1) {
    instanceTransform.position.set(positions[i][0], positions[i][1], positions[i][2]);
    instanceTransform.rotation.set(0, 0, 0);
    instanceTransform.scale.set(1, 1, 1);
    instanceTransform.updateMatrix();
    mesh.setMatrixAt(i, instanceTransform.matrix);
  }
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  scene.add(mesh);
  return mesh;
}
function box(w, h, d, material, position, options = {}) {
  const geometry = getBoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  scene.add(mesh);
  if (options.collider) {
    colliders.push({ minX: position[0] - w / 2, maxX: position[0] + w / 2, minZ: position[2] - d / 2, maxZ: position[2] + d / 2 });
    cameraSolids.push(mesh);
  }
  return mesh;
}

function cylinder(radiusTop, radiusBottom, height, material, position, segments = 24, options = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(...position);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  scene.add(mesh);
  if (options.collider) {
    colliders.push({ minX: position[0] - Math.max(radiusTop, radiusBottom), maxX: position[0] + Math.max(radiusTop, radiusBottom), minZ: position[2] - Math.max(radiusTop, radiusBottom), maxZ: position[2] + Math.max(radiusTop, radiusBottom) });
    cameraSolids.push(mesh);
  }
  return mesh;
}

function sphere(radius, material, position, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
}

function torus(radius, tube, material, position, rotation = [Math.PI / 2, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 64), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
}

function textTexture(text, options = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = options.width || 1024;
  canvas.height = options.height || 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = options.background || 'rgba(5, 10, 20, 0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (options.border) {
    ctx.strokeStyle = options.border;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = options.glow || '#72d7e8';
  ctx.shadowBlur = 22;
  ctx.fillStyle = options.color || '#f0d8a8';
  ctx.font = `600 ${options.fontSize || 76}px Georgia, serif`;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function sign(text, width, height, position, options = {}) {
  const material = new THREE.MeshBasicMaterial({
    map: textTexture(text, options),
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.position.set(...position);
  if (options.rotationY) mesh.rotation.y = options.rotationY;
  scene.add(mesh);
  return mesh;
}

function addFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b8b7b2';
  ctx.fillRect(0, 0, 1024, 1024);
  const tile = 128;
  for (let y = 0; y < 1024; y += tile) {
    for (let x = 0; x < 1024; x += tile) {
      ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? '#c8c7c1' : '#a9aaa8';
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }
  for (let i = 0; i < 190; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.strokeStyle = `rgba(255,255,255,${Math.random() * 0.07})`;
    ctx.lineWidth = Math.random() * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 20, y - 9, x + 34, y + 12, x + 78, y + 8);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

const floorMat = new THREE.MeshStandardMaterial({ map: addFloorTexture(), roughness: 0.78, metalness: 0.035 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(72, 56), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0;
floor.receiveShadow = true;
scene.add(floor);

// Main architectural shell.
box(72, 0.7, 0.8, mats.darkMarble, [0, 0.35, -28], { collider: true });
box(0.8, 8.5, 56, mats.wall, [-36, 4.25, 0], { collider: true });
box(0.8, 8.5, 56, mats.wall, [36, 4.25, 0], { collider: true });
box(23, 8.5, 0.8, mats.wall, [-24.5, 4.25, 28], { collider: true });
box(23, 8.5, 0.8, mats.wall, [24.5, 4.25, 28], { collider: true });
box(26, 0.8, 56, mats.midnight, [0, 8.55, 0], { collider: false });

// Wall trim and warm architectural details.
for (const x of [-35.45, 35.45]) {
  box(0.12, 0.22, 56, mats.gold, [x, 0.7, 0]);
  box(0.12, 0.18, 56, mats.gold, [x, 7.9, 0]);
}
box(72, 0.18, 0.12, mats.gold, [0, 0.72, -27.45]);
box(72, 0.18, 0.12, mats.gold, [0, 0.72, 27.45]);

// Glass entrance vestibule.
box(12, 0.18, 0.22, mats.gold, [0, 0.18, 27.2]);
for (const x of [-5.8, 5.8]) {
  box(0.22, 5.8, 0.22, mats.gold, [x, 2.9, 27.2]);
}
const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.6, 0.12), mats.glass);
doorGlass.position.set(0, 2.9, 27.15);
scene.add(doorGlass);

// Tall skyline windows along the rear wall.
for (const x of [-25, -12.5, 0, 12.5, 25]) {
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 5.2), mats.glass);
  pane.position.set(x, 4.35, -27.52);
  scene.add(pane);
  box(0.12, 5.6, 0.18, mats.gold, [x - 4.25, 4.35, -27.25]);
  box(0.12, 5.6, 0.18, mats.gold, [x + 4.25, 4.35, -27.25]);
  box(8.5, 0.12, 0.18, mats.gold, [x, 1.55, -27.25]);
  box(8.5, 0.12, 0.18, mats.gold, [x, 7.15, -27.25]);
}

// Distant stylized skyline visible through the glass.
const skylineMat = new THREE.MeshStandardMaterial({ color: 0x111a2c, emissive: 0x09152c, emissiveIntensity: 0.5, roughness: 0.8 });
for (let i = 0; i < 26; i++) {
  const x = -55 + i * 4.4;
  const h = 8 + Math.random() * 17;
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.7 + Math.random() * 1.8, h, 2.4), skylineMat);
  b.position.set(x, h / 2 - 1.4, -42 - Math.random() * 8);
  scene.add(b);
  for (let j = 0; j < 12; j++) {
    const wx = x - 0.95 + (j % 3) * 0.85;
    const wy = 1.5 + Math.floor(j / 3) * 2.8;
    const windowGlow = new THREE.MeshBasicMaterial({ color: Math.random() > 0.45 ? 0x85cde1 : 0xe4b96f });
    const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.38), windowGlow);
    windowMesh.position.set(wx, wy, b.position.z + 1.22);
    scene.add(windowMesh);
  }
}

// Carpet medallions and the grand atrium's circular centerpiece.
const centralRug = new THREE.Mesh(new THREE.CircleGeometry(11, 80), new THREE.MeshStandardMaterial({ color: 0x24324a, roughness: 0.95 }));
centralRug.rotation.x = -Math.PI / 2;
centralRug.position.set(0, 0.025, 6);
scene.add(centralRug);
torus(10.7, 0.14, mats.champagne, [0, 0.055, 6]);
torus(9.9, 0.055, mats.gold, [0, 0.06, 6]);

// Decorative fountain at the heart of the atrium.
cylinder(3.5, 3.8, 0.6, mats.darkMarble, [0, 0.35, 6], 48, { collider: true });
cylinder(3.0, 3.2, 0.22, mats.gold, [0, 0.75, 6], 48);
cylinder(2.75, 2.85, 0.18, new THREE.MeshPhysicalMaterial({ color: 0x5aabc2, roughness: 0.12, metalness: 0.08, transparent: true, opacity: 0.72 }), [0, 0.94, 6], 48);
cylinder(0.5, 0.75, 1.6, mats.marble, [0, 1.65, 6], 32);
sphere(0.42, mats.champagne, [0, 2.65, 6]);
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2;
  const orb = sphere(0.09, mats.warmLight, [Math.cos(a) * 3.05, 1.0, 6 + Math.sin(a) * 3.05]);
  orb.material = mats.warmLight;
}

// Grand chandelier: layered brass rings and warm luminous globes.
cylinder(0.09, 0.09, 2.1, mats.gold, [0, 7.2, 6], 16);
for (const [r, y, tube] of [[3.7, 6.35, 0.13], [2.8, 5.85, 0.1], [1.8, 5.45, 0.08]]) {
  torus(r, tube, mats.gold, [0, y, 6]);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    sphere(0.16, mats.warmLight, [Math.cos(a) * r, y - 0.22, 6 + Math.sin(a) * r]);
  }
}

// Marble columns around the open central space.
for (const x of [-29, -20, -11, 11, 20, 29]) {
  for (const z of [-20, -8, 8, 20]) {
    if (Math.abs(x) < 12 && z > 0) continue;
    cylinder(0.72, 0.82, 7.6, mats.marble, [x, 3.8, z], 24, { collider: true });
    cylinder(0.92, 0.92, 0.32, mats.gold, [x, 0.35, z], 24);
    cylinder(0.95, 0.95, 0.32, mats.gold, [x, 7.7, z], 24);
  }
}

// Entrance hall desk and statement sign.
box(11, 1.15, 2.1, mats.darkMarble, [0, 0.7, 22], { collider: true });
box(11.3, 0.13, 2.22, mats.gold, [0, 1.32, 22]);
box(9.8, 0.08, 1.5, mats.marble, [0, 1.42, 22]);
sign('WELCOME TO THE MIDNIGHT PALACE', 11, 1.5, [0, 6.3, 27.35], { fontSize: 58, color: '#f4d9a6', glow: '#dba85c', border: '#b99053' });

// Lounge / dining zones are styled as quiet hospitality spaces, not wagering areas.
function addSofa(x, z, rotationY = 0) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 1.35), mats.velvet);
  base.position.y = 0.55;
  base.castShadow = true;
  group.add(base);
  const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 0.35), mats.velvet);
  back.position.set(0, 1.18, -0.55);
  back.castShadow = true;
  group.add(back);
  for (const sx of [-1.95, 1.95]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.75, 1.3), mats.velvet);
    arm.position.set(sx, 0.82, 0);
    group.add(arm);
  }
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  scene.add(group);
  colliders.push({ minX: x - 2.3, maxX: x + 2.3, minZ: z - 1.0, maxZ: z + 1.0 });
  cameraSolids.push(group);
}

function addCoffeeTable(x, z) {
  cylinder(1.05, 1.05, 0.16, mats.darkMarble, [x, 0.55, z], 36, { collider: true });
  cylinder(0.14, 0.2, 0.52, mats.gold, [x, 0.27, z], 20);
}

// Skyline lounge, left wing.
box(15.5, 0.12, 16, new THREE.MeshStandardMaterial({ color: 0x24344a, roughness: 0.95 }), [-27.5, 0.06, -10]);
sign('SKYLINE LOUNGE', 8.5, 1.65, [-27.5, 5.9, -27.2], { fontSize: 68, color: '#e9d6b5', glow: '#70d4e3' });
for (const [x, z, r] of [[-31, -7, Math.PI / 2], [-24, -7, -Math.PI / 2], [-31, -15, Math.PI / 2], [-24, -15, -Math.PI / 2]]) addSofa(x, z, r);
addCoffeeTable(-27.5, -7);
addCoffeeTable(-27.5, -15);

// Garden dining hall, right wing.
box(15.5, 0.12, 16, new THREE.MeshStandardMaterial({ color: 0x32453f, roughness: 0.95 }), [27.5, 0.06, -10]);
sign('GARDEN DINING', 8.5, 1.65, [27.5, 5.9, -27.2], { fontSize: 68, color: '#e9d6b5', glow: '#70d4e3' });
function addDiningSet(x, z) {
  cylinder(1.1, 1.1, 0.16, mats.marble, [x, 0.9, z], 32, { collider: true });
  cylinder(0.12, 0.17, 0.82, mats.gold, [x, 0.42, z], 20);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const cx = x + Math.cos(a) * 1.75;
    const cz = z + Math.sin(a) * 1.75;
    box(0.9, 0.9, 0.9, mats.velvet, [cx, 0.48, cz], { collider: true });
    box(0.92, 0.12, 0.92, mats.gold, [cx, 0.94, cz]);
  }
}
addDiningSet(23.5, -8);
addDiningSet(31.5, -8);
addDiningSet(23.5, -17);
addDiningSet(31.5, -17);

// Gallery walk: wall art panels and lit display plinths.
sign('THE CASINO FLOOR', 10, 1.5, [0, 6.5, -27.25], { fontSize: 66, color: '#f1d8aa', glow: '#e0b76d' });
for (let i = 0; i < 6; i++) {
  const x = -16 + i * 6.4;
  box(2.8, 3.0, 0.22, mats.gold, [x, 3.9, -25.8]);
  box(2.55, 2.75, 0.08, new THREE.MeshStandardMaterial({ color: [0x193e4a, 0x3f2f51, 0x344a40][i % 3], roughness: 0.82 }), [x, 3.9, -25.63]);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.42), new THREE.MeshBasicMaterial({ map: textTexture(['ABSTRACT / 01', 'HORIZON / 02', 'GOLDEN / 03', 'STILLNESS / 04', 'NIGHT / 05', 'LIGHT / 06'][i], { width: 512, height: 512, fontSize: 44, color: '#e9d5ad', glow: '#76c8d6', background: 'rgba(15, 24, 38, 0.92)' }), toneMapped: false }));
  art.position.set(x, 3.9, -25.55);
  scene.add(art);
}

// Decorative illuminated information kiosks (visual props only; no betting or cash features).
function addInfoKiosk(x, z, rotationY = 0) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.9, 0.48), mats.black);
  base.position.y = 1.0;
  base.castShadow = true;
  group.add(base);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.31, 0.06, 0.52), mats.gold);
  trim.position.y = 1.85;
  group.add(trim);
  const screenMat = new THREE.MeshBasicMaterial({ map: textTexture('PALACE GUIDE', { width: 512, height: 256, fontSize: 54, color: '#a7eaf1', glow: '#3bb5cf' }), toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.7), screenMat);
  screen.position.set(0, 1.25, 0.245);
  group.add(screen);
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  scene.add(group);
  colliders.push({ minX: x - 0.8, maxX: x + 0.8, minZ: z - 0.7, maxZ: z + 0.7 });
  cameraSolids.push(group);
}
for (const [x, z] of [[-13, 12], [13, 12], [-15, -3], [15, -3]]) addInfoKiosk(x, z, x < 0 ? Math.PI / 8 : -Math.PI / 8);

// Decorative light sculptures in the atrium.
for (const x of [-16, 16]) {
  const plinth = box(1.9, 0.5, 1.9, mats.darkMarble, [x, 0.25, 6], { collider: true });
  box(1.75, 0.08, 1.75, mats.gold, [x, 0.55, 6]);
  const orb = sphere(0.75, new THREE.MeshPhysicalMaterial({ color: 0x8bd6e0, emissive: 0x1d7283, emissiveIntensity: 0.8, roughness: 0.13, metalness: 0.2, transmission: 0.35 }), [x, 2.0, 6]);
  torus(1.0, 0.055, mats.gold, [x, 2.0, 6], [0.4, 0, 0.6]);
  const point = new THREE.PointLight(0x60d6ed, 15, 9, 2);
  point.position.set(x, 2.4, 6);
  scene.add(point);
  animatedObjects.push({ mesh: orb, baseY: 2.0, phase: x * 0.2 });
}

// Indoor planters add life and help make corners feel finished.
function addPlanter(x, z, scale = 1) {
  cylinder(0.78 * scale, 0.92 * scale, 0.85 * scale, mats.darkMarble, [x, 0.43 * scale, z], 24, { collider: true });
  cylinder(0.7 * scale, 0.7 * scale, 0.12 * scale, mats.gold, [x, 0.87 * scale, z], 24);
  cylinder(0.12 * scale, 0.22 * scale, 2.2 * scale, mats.plant, [x, 1.95 * scale, z], 10);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const leaf = sphere(0.55 * scale, mats.leaf, [x + Math.cos(a) * 0.5 * scale, (2.35 + (i % 3) * 0.28) * scale, z + Math.sin(a) * 0.5 * scale], [0.55, 0.28, 1.1]);
    leaf.rotation.y = -a;
  }
}
for (const [x, z] of [[-32, 21], [32, 21], [-32, -22], [32, -22], [-18, 22], [18, 22], [-18, -22], [18, -22], [-8, -22], [8, -22]]) addPlanter(x, z, 0.85);

// Warm wall sconces along both side corridors.
for (const x of [-35.45, 35.45]) {
  for (const z of [-21, -12, -3, 6, 15, 23]) {
    box(0.18, 0.8, 0.45, mats.gold, [x * 0.985, 4.1, z]);
    const lamp = sphere(0.24, mats.warmLight, [x * 0.98, 4.1, z]);
    const glow = new THREE.PointLight(0xffc879, 4.5, 7, 2);
    glow.position.set(x * 0.98, 4.2, z);
    scene.add(glow);
  }
}

// Accent ceiling coves and hanging light bars.
for (const z of [-22, -14, -2, 10, 22]) {
  box(42, 0.12, 0.18, mats.gold, [0, 8.08, z]);
  box(39, 0.08, 0.13, new THREE.MeshBasicMaterial({ color: 0x64c6d9, toneMapped: false }), [0, 7.98, z]);
}
for (const x of [-28, -14, 14, 28]) {
  for (const z of [-18, 0, 18]) addLight(0xffd5a0, 52, [x, 7.4, z], 18, Math.PI * 0.34);
}

// Light pools and discreet signs help the player understand the layout.
for (const [text, x, z, ry] of [
  ['LOUNGE', -27.5, -22.8, 0],
  ['DINING', 27.5, -22.8, 0],
  ['ATRIUM', 0, 2.0, 0]
]) {
  sign(text, 4.7, 0.8, [x, 4.8, z], { fontSize: 70, color: '#f1d6a8', glow: '#6dcfe0', background: 'rgba(4,9,17,0.72)' , rotationY: ry});
}

// Main casino floor: bespoke decorative roulette tables based on the supplied references.
// These are environmental set pieces only. They have no betting, chips-as-currency,
// payouts, odds, or interactive wagering systems.
function createCasinoLayoutTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#0b6549');
  gradient.addColorStop(1, '#064331');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(218, 184, 112, 0.9)';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 1000, 488);
  const cols = 6;
  const rows = 3;
  const cellW = 1000 / cols;
  const cellH = 350 / rows;
  const startY = 92;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 12 + col * cellW;
      const y = startY + row * cellH;
      ctx.strokeStyle = 'rgba(224, 196, 133, 0.68)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, cellW, cellH);
      const value = row * cols + col + 1;
      const badgeColor = value % 7 === 0 ? '#174c37' : (value % 2 === 0 ? '#992b2b' : '#171b1c');
      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.ellipse(x + cellW / 2, y + cellH / 2, 44, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 194, 132, 0.8)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#f0dfbd';
      ctx.font = 'bold 52px Georgia, serif';
      ctx.fillText(String(value), x + cellW / 2, y + cellH / 2 + 2);
    }
  }
  ctx.fillStyle = '#e1c68f';
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('MIDNIGHT PALACE  •  DECORATIVE TABLE', 512, 54);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('THE GRAND CASINO FLOOR', 512, 472);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
const casinoLayoutTexture = createCasinoLayoutTexture();

function addRouletteTable(x, z, rotationY = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;

  const part = (geometry, material, position, rotation = null) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const addBox = (w, h, d, material, position) => part(new THREE.BoxGeometry(w, h, d), material, position);

  // Deep wood apron, brass trim, green baize, and the raised padded rail.
  addBox(5.45, 0.74, 2.72, mats.wood, [0, 0.88, 0]);
  addBox(5.5, 0.10, 2.78, mats.gold, [0, 1.28, 0]);
  addBox(5.22, 0.10, 2.48, mats.felt, [0, 1.36, 0]);
  const printedLayout = new THREE.Mesh(
    new THREE.PlaneGeometry(3.72, 2.10),
    new THREE.MeshStandardMaterial({ map: casinoLayoutTexture, roughness: 0.92, metalness: 0.01 })
  );
  printedLayout.rotation.x = -Math.PI / 2;
  printedLayout.position.set(-0.56, 1.418, 0);
  printedLayout.receiveShadow = true;
  group.add(printedLayout);
  addBox(5.42, 0.10, 0.16, mats.woodLight, [0, 1.42, -1.31]);
  addBox(5.42, 0.10, 0.16, mats.woodLight, [0, 1.42, 1.31]);
  addBox(0.16, 0.10, 2.48, mats.woodLight, [-2.63, 1.42, 0]);
  addBox(0.16, 0.10, 2.48, mats.woodLight, [2.63, 1.42, 0]);

  // Brass foot rail and four heavy carved supports.
  for (const sx of [-2.08, 2.08]) {
    for (const sz of [-0.91, 0.91]) {
      part(new THREE.CylinderGeometry(0.12, 0.17, 0.78, 16), mats.gold, [sx, 0.42, sz]);
      part(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), mats.woodLight, [sx, 0.08, sz]);
    }
  }
  part(new THREE.CylinderGeometry(0.035, 0.035, 4.6, 12), mats.champagne, [0, 0.25, 1.08], [0, 0, Math.PI / 2]);

  // Decorative roulette wheel mounted at the right end of the table.
  const wheelX = 1.88;
  const wheelZ = 0;
  part(new THREE.CylinderGeometry(0.86, 0.92, 0.18, 48), mats.woodLight, [wheelX, 1.49, wheelZ]);
  part(new THREE.CylinderGeometry(0.77, 0.80, 0.09, 48), mats.black, [wheelX, 1.60, wheelZ]);
  part(new THREE.TorusGeometry(0.79, 0.055, 12, 64), mats.gold, [wheelX, 1.66, wheelZ]);
  part(new THREE.CylinderGeometry(0.58, 0.58, 0.045, 48), mats.champagne, [wheelX, 1.66, wheelZ]);
  part(new THREE.CylinderGeometry(0.49, 0.49, 0.035, 48), mats.wood, [wheelX, 1.69, wheelZ]);
  const wheelRotor = new THREE.Group();
  wheelRotor.position.set(wheelX, 1.69, wheelZ);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const segment = new THREE.Mesh(
      new THREE.BoxGeometry(0.135, 0.025, 0.205),
      i === 0 ? mats.plant : (i % 2 === 0 ? mats.chipRed : mats.black)
    );
    segment.position.set(Math.sin(angle) * 0.51, 0.035, Math.cos(angle) * 0.51);
    segment.rotation.y = angle;
    segment.castShadow = false;
    wheelRotor.add(segment);
  }
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.09, 24), mats.gold);
  wheelHub.position.y = 0.08;
  wheelRotor.add(wheelHub);
  const wheelStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.23, 24), mats.champagne);
  wheelStem.position.y = 0.2;
  wheelRotor.add(wheelStem);
  const wheelCap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), mats.gold);
  wheelCap.position.y = 0.33;
  wheelRotor.add(wheelCap);
  group.add(wheelRotor);
  rotatingObjects.push(wheelRotor);

  // A few purely decorative chip stacks set into the felt.
  for (const [cx, cz, count, material] of [
    [-1.78, -0.75, 3, mats.chipIvory], [-1.35, -0.78, 4, mats.chipRed],
    [-1.78, 0.72, 2, mats.chipRed], [-1.31, 0.75, 3, mats.chipIvory]
  ]) {
    for (let n = 0; n < count; n++) {
      part(new THREE.CylinderGeometry(0.13, 0.13, 0.045, 24), material, [cx, 1.47 + n * 0.047, cz]);
    }
  }

  // Upholstered guest chairs, arranged with generous walk space between tables.
  for (const side of [-1, 1]) {
    for (const cx of [-1.55, 0, 1.55]) {
      const cz = side * 1.95;
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.76), mats.velvet);
      seat.position.set(0, 0.58, 0);
      seat.castShadow = true;
      chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.94, 0.18), mats.velvet);
      back.position.set(0, 1.02, side * 0.27);
      back.castShadow = true;
      chair.add(back);
      for (const lx of [-0.33, 0.33]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.56, 10), mats.gold);
        leg.position.set(lx, 0.28, 0);
        chair.add(leg);
      }
      chair.position.set(cx, 0, cz);
      group.add(chair);
    }
  }

  scene.add(group);
  const halfX = 2.95;
  const halfZ = 2.52;
  colliders.push({ minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ });
  cameraSolids.push(group);
}

// A dark patterned carpet makes the casino floor distinct from the marble atrium.
const casinoCarpet = new THREE.Mesh(
  new THREE.PlaneGeometry(33, 18),
  new THREE.MeshStandardMaterial({ color: 0x251b22, roughness: 0.98 })
);
casinoCarpet.rotation.x = -Math.PI / 2;
casinoCarpet.position.set(0, 0.035, -15.2);
casinoCarpet.receiveShadow = true;
scene.add(casinoCarpet);
for (const z of [-24.05, -6.35]) {
  const border = new THREE.Mesh(new THREE.BoxGeometry(33, 0.045, 0.1), mats.gold);
  border.position.set(0, 0.06, z);
  scene.add(border);
}
for (const x of [-16.45, 16.45]) {
  const border = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.045, 17.7), mats.gold);
  border.position.set(x, 0.06, -15.2);
  scene.add(border);
}
for (const x of [-8.5, 0, 8.5]) addRouletteTable(x, -15.1);

// Warm pools of light above the tables; intentionally no flashing gambling effects.
for (const x of [-9, 0, 9]) {
  const fixture = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.35, 12), mats.gold);
  stem.position.y = 7.15;
  fixture.add(stem);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 0.34, 32, 1, true), mats.woodLight);
  shade.position.y = 6.35;
  fixture.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mats.warmLight);
  bulb.position.y = 6.12;
  fixture.add(bulb);
  fixture.position.set(x, 0, -15.1);
  scene.add(fixture);
  const glow = new THREE.PointLight(0xffc77f, 8, 11, 2);
  glow.position.set(x, 6.0, -15.1);
  scene.add(glow);
}

// Art-directed casino guests, dealers and seated table patrons.
// NPC geometry/materials are cached by shape and color to keep the crowd inexpensive.
const npcGeometryCache = new Map();
const npcMaterialCache = new Map();
function npcGeometry(key, create) {
  if (!npcGeometryCache.has(key)) npcGeometryCache.set(key, create());
  return npcGeometryCache.get(key);
}
function npcMaterial(color, roughness = 0.88, metalness = 0) {
  const key = `${color}:${roughness}:${metalness}`;
  if (!npcMaterialCache.has(key)) npcMaterialCache.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness }));
  return npcMaterialCache.get(key);
}
function npcMesh(parent, key, geometryFactory, material, position, scale = null) {
  const mesh = new THREE.Mesh(npcGeometry(key, geometryFactory), material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  // Let the main body silhouette cast the crowd shadow; tiny accessories and limbs
  // reuse the same lit materials without multiplying shadow-map draw calls.
  mesh.castShadow = key === 'npc-torso' || key === 'npc-head';
  mesh.receiveShadow = key === 'npc-torso';
  parent.add(mesh);
  return mesh;
}

function createGuest(x, z, palette, route, speed = 0.72, options = {}) {
  const guest = new THREE.Group();
  guest.name = options.name || (options.role === 'dealer' ? 'Casino Dealer' : 'Casino Guest');
  const clothes = npcMaterial(palette.coat, 0.86);
  const detail = npcMaterial(palette.detail, 0.82);
  const skin = npcMaterial(palette.skin, 0.94);
  const hair = npcMaterial(palette.hair, 0.96);
  const pants = npcMaterial(palette.pants, 0.94);
  const shoes = npcMaterial(palette.shoes || 0x17171a, 0.74, 0.06);
  const accent = npcMaterial(palette.accent || 0xc39a59, 0.42, 0.46);

  npcMesh(guest, 'npc-torso', () => new THREE.CapsuleGeometry(0.22, 0.46, 4, 8), clothes, [0, 1.18, 0]);
  npcMesh(guest, 'npc-shirt', () => new THREE.BoxGeometry(0.18, 0.37, 0.045), detail, [0, 1.2, -0.205]);
  if (options.role === 'dealer') {
    npcMesh(guest, 'npc-tie', () => new THREE.BoxGeometry(0.045, 0.25, 0.025), accent, [0, 1.20, -0.238]);
    npcMesh(guest, 'npc-collar', () => new THREE.BoxGeometry(0.20, 0.07, 0.08), detail, [0, 1.46, -0.03]);
    npcMesh(guest, 'npc-badge', () => new THREE.BoxGeometry(0.055, 0.045, 0.018), accent, [-0.12, 1.35, -0.228]);
  }
  const neck = npcMesh(guest, 'npc-neck', () => new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12), skin, [0, 1.52, 0]);
  const headRig = new THREE.Group();
  headRig.position.set(0, 1.72, -0.015);
  guest.add(headRig);
  npcMesh(headRig, 'npc-head', () => new THREE.SphereGeometry(0.155, 16, 12), skin, [0, 0, 0], [0.94, 1.1, 0.98]);
  npcMesh(headRig, 'npc-hair', () => new THREE.SphereGeometry(0.16, 16, 10), hair, [0, 0.09, 0.02], [1.02, 0.67, 1.0]);
  npcMesh(headRig, 'npc-eye-strip', () => new THREE.BoxGeometry(0.15, 0.018, 0.012), npcMaterial(0x2b211d), [0, 0.015, -0.145]);

  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.28, 1.38, 0);
    guest.add(shoulder);
    npcMesh(shoulder, 'npc-upper-arm', () => new THREE.CapsuleGeometry(0.075, 0.30, 4, 8), clothes, [0, -0.18, 0]);
    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    shoulder.add(elbow);
    npcMesh(elbow, 'npc-forearm', () => new THREE.CapsuleGeometry(0.064, 0.27, 4, 8), clothes, [0, -0.145, 0]);
    npcMesh(elbow, 'npc-hand', () => new THREE.SphereGeometry(0.055, 10, 8), skin, [0, -0.33, -0.006]);
    arms.push({ shoulder, elbow });
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.13, 0.88, 0);
    guest.add(hip);
    npcMesh(hip, 'npc-thigh', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 8), pants, [0, -0.18, 0]);
    const knee = new THREE.Group();
    knee.position.y = -0.36;
    hip.add(knee);
    npcMesh(knee, 'npc-shin', () => new THREE.CapsuleGeometry(0.071, 0.34, 4, 8), pants, [0, -0.18, 0]);
    npcMesh(knee, 'npc-shoe', () => new THREE.BoxGeometry(0.18, 0.10, 0.29), shoes, [0, -0.385, -0.055]);
    legs.push({ hip, knee });
  }

  guest.position.set(x, options.seated ? -0.20 : 0, z);
  guest.rotation.y = Number(options.yaw) || 0;
  scene.add(guest);
  const actor = {
    group: guest,
    route: Array.isArray(route) && route.length > 1 ? route : [[x, z]],
    routeIndex: 1,
    speed,
    phase: Math.random() * Math.PI * 2,
    arms,
    legs,
    torso: guest.children[0],
    head: headRig,
    role: options.role || 'guest',
    name: options.name || 'Casino Guest',
    lines: options.lines || [],
    seated: Boolean(options.seated),
    stationary: Boolean(options.stationary || options.seated || options.role === 'dealer'),
    baseY: guest.position.y,
    speechPitch: Number(options.speechPitch) || (options.role === 'dealer' ? 0.88 : 1.02),
    speechRate: Number(options.speechRate) || (options.role === 'dealer' ? 0.94 : 1.02)
  };

  if (actor.seated) {
    for (const leg of legs) {
      leg.hip.rotation.x = Math.PI / 2;
      leg.knee.rotation.x = -Math.PI / 2;
    }
    for (const arm of arms) {
      arm.shoulder.rotation.x = 0.88;
      arm.elbow.rotation.x = -0.50;
    }
  }
  ambientActors.push(actor);
  return actor;
}

const guestLines = [
  'This place looks incredible.',
  'The lights in the atrium are beautiful.',
  'Have you seen the skyline lounge yet?',
  'I could spend all evening enjoying the music and the view.',
  'The garden dining hall is just around the corner.'
];
const dealerLines = [
  'Good evening. Welcome to Project GTA X.',
  'Feel free to look around. The grand atrium is just ahead.',
  'Welcome to the roulette lounge. Enjoy the atmosphere.',
  'The skyline lounge has a lovely view of the resort.',
  'Let me know if you need directions around the resort.'
];

// Wandering guests and staff make the atrium and side halls feel lived in.
createGuest(-14.2, -8.5, { coat: 0x244e4b, detail: 0xd6c29d, skin: 0xa96f53, hair: 0x211914, pants: 0x262a32 }, [[-14.2, -8.5], [-14.2, -21.8], [-12.8, -21.8], [-12.8, -8.5]], 0.72, { name: 'Marcus', lines: guestLines, speechPitch: 0.97 });
createGuest(14.2, -21.8, { coat: 0x58453a, detail: 0xe4d5b9, skin: 0xd0a17d, hair: 0x3a2d26, pants: 0x20232b }, [[14.2, -21.8], [14.2, -8.2], [12.9, -8.2], [12.9, -21.8]], 0.72, { name: 'Elena', lines: guestLines, speechPitch: 1.12 });
createGuest(-4.4, -3.8, { coat: 0x293d58, detail: 0x9dc6cb, skin: 0x8a5c43, hair: 0x161719, pants: 0x272b34 }, [[-4.4, -3.8], [-4.4, -23], [-5.1, -23], [-5.1, -3.8]], 0.72, { name: 'Andre', lines: guestLines, speechPitch: 0.93 });
createGuest(4.4, -23, { coat: 0x593a43, detail: 0xd8bb8c, skin: 0xb98365, hair: 0x31251f, pants: 0x1f242b }, [[4.4, -23], [4.4, -3.8], [5.1, -3.8], [5.1, -23]], 0.72, { name: 'Sofia', lines: guestLines, speechPitch: 1.08 });
createGuest(-24, -2.8, { coat: 0x38534b, detail: 0xc9b98d, skin: 0xb77f62, hair: 0x211c19, pants: 0x20242c }, [[-24, -2.8], [-32, -2.8], [-32, -19], [-24, -19]], 0.56, { name: 'Daniel', lines: guestLines, speechPitch: 0.90 });
createGuest(24, -2.8, { coat: 0x3a485a, detail: 0xd8c6a1, skin: 0xd3a483, hair: 0x44352d, pants: 0x24272e }, [[24, -2.8], [32, -2.8], [32, -19], [24, -19]], 0.56, { name: 'Mia', lines: guestLines, speechPitch: 1.16 });

// Decorative arcade-style slot cabinets. These are static scenery only:
 // no buttons, credits, wagers, random spins, payouts, or interactive gambling.
const arcadeCabinetBody = new THREE.MeshStandardMaterial({color:0x141a22,metalness:0.48,roughness:0.34});
const arcadeCabinetTrim = new THREE.MeshStandardMaterial({color:0x6e8792,metalness:0.78,roughness:0.24});
const arcadeCabinetScreen = new THREE.MeshStandardMaterial({color:0x10242c,emissive:0x124b5c,emissiveIntensity:0.48,roughness:0.24,metalness:0.12});
const arcadeCabinetLight = new THREE.MeshStandardMaterial({color:0x66d2e8,emissive:0x1a9ab9,emissiveIntensity:1.1,roughness:0.28});
function addDecorativeArcadeCabinet(x, z, accentColor, displayText) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.05, 0.72), arcadeCabinetBody);
  body.position.y = 1.03;
  group.add(body);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.19, 0.76), arcadeCabinetTrim);
  crown.position.set(0, 2.12, 0);
  group.add(crown);
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.035), arcadeCabinetLight);
  accent.position.set(0, 1.98, 0.38);
  group.add(accent);
  const displayFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.09), arcadeCabinetTrim);
  displayFrame.position.set(0, 1.48, 0.39);
  group.add(displayFrame);
  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.56),
    new THREE.MeshBasicMaterial({
      map: textTexture(displayText, {width:512,height:384,fontSize:82,color:'#b8f1f7',glow:'#36c5df',background:'rgba(7,22,31,.96)'}),
      toneMapped:false
    })
  );
  display.position.set(0, 1.48, 0.445);
  group.add(display);
  const controlPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.27, 0.14), arcadeCabinetTrim);
  controlPanel.position.set(0, 0.96, 0.39);
  group.add(controlPanel);
  for (let i=0;i<3;i+=1) {
    const buttonMaterial = new THREE.MeshStandardMaterial({color:[0x6bd5e7,0xd9b46f,0xb86c73][i],emissive:[0x176e80,0x73511c,0x64272d][i],emissiveIntensity:0.42,roughness:0.35});
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.045,12),buttonMaterial);
    button.rotation.x = Math.PI/2;
    button.position.set(-0.22 + i*0.22,0.98,0.48);
    group.add(button);
  }
  const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82,0.43,0.08), arcadeCabinetTrim);
  lowerPanel.position.set(0,0.48,0.39);
  group.add(lowerPanel);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.92,0.12,0.62), arcadeCabinetBody);
  foot.position.y = 0.06;
  group.add(foot);
  group.position.set(x,0,z);
  scene.add(group);
  // Keep the display cabinets solid to the player and camera.
  colliders.push({minX:x-0.56,maxX:x+0.56,minZ:z-0.4,maxZ:z+0.4});
  cameraSolids.push(group);
  return group;
}
const arcadeCabinetPositions = [
  [-14.2,-24.0,0x4bbbd4,'777'],
  [-7.2,-24.0,0xc39b62,'GEMS'],
  [7.2,-24.0,0x7d9fc9,'ORBIT'],
  [14.2,-24.0,0x6bbf9a,'777']
];
arcadeCabinetPositions.forEach(([x,z,accent,label]) => addDecorativeArcadeCabinet(x,z,accent,label));

// Three staffed tables. Dealers stand at the short end; guests sit in the existing
// chairs and make small conversation/observation gestures. Table props stay decorative.
const tableCenters = [-8.5, 0, 8.5];
const patronPalettes = [
  { coat: 0x344b58, detail: 0xe7dec9, skin: 0xb67e62, hair: 0x1c1918, pants: 0x20242b },
  { coat: 0x573e45, detail: 0xe9e1d3, skin: 0xd2a07f, hair: 0x2a201d, pants: 0x24242a },
  { coat: 0x354b3d, detail: 0xd7c8a6, skin: 0x8c5f48, hair: 0x131719, pants: 0x1d2228 },
  { coat: 0x524a60, detail: 0xe6d9c4, skin: 0xc58c69, hair: 0x3a2921, pants: 0x25232b }
];
for (let tableIndex = 0; tableIndex < tableCenters.length; tableIndex += 1) {
  const cx = tableCenters[tableIndex];
  createGuest(cx - 3.62, -15.1, {
    coat: 0x171a20, detail: 0xf1eee6, skin: [0xb47c5d, 0x936044, 0xc28c6a][tableIndex],
    hair: 0x1a1715, pants: 0x111318, accent: 0xc49a55
  }, [], 0, {
    role: 'dealer', stationary: true, name: ['Julian', 'Robert', 'Nico'][tableIndex], yaw: -Math.PI / 2,
    lines: dealerLines, speechPitch: [0.88, 0.94, 0.91][tableIndex], speechRate: 0.92
  });

  const seatedX = [-1.55, 1.55];
  for (let sideIndex = 0; sideIndex < 2; sideIndex += 1) {
    const side = sideIndex === 0 ? 1 : -1;
    for (let seatIndex = 0; seatIndex < seatedX.length; seatIndex += 1) {
      const palette = patronPalettes[(tableIndex * 2 + sideIndex + seatIndex) % patronPalettes.length];
      createGuest(
        cx + seatedX[seatIndex],
        -15.1 + side * 1.95,
        palette,
        [],
        0,
        {
          role: 'patron', stationary: true, seated: true,
          yaw: side === 1 ? 0 : Math.PI,
          name: ['Alex', 'Taylor', 'Jordan', 'Casey', 'Morgan', 'Riley', 'Sam', 'Jamie', 'Drew', 'Avery', 'Cameron', 'Parker'][tableIndex * 4 + sideIndex * 2 + seatIndex],
          lines: guestLines,
          speechPitch: 0.88 + ((tableIndex + sideIndex + seatIndex) % 4) * 0.09
        }
      );
    }
  }
}

// City pedestrians: original low-poly crowd characters follow sidewalk routes.
const cityWalkerLines = [
  'Traffic is always busy around this boulevard.',
  'The skyline looks better from the other side of the district.',
  'I usually walk this route to get downtown.',
  'They have been fixing up these blocks lately.'
];
createGuest(25, 38, {
  coat: 0x284a5b, detail: 0xd5dbe0, skin: 0xa96d50, hair: 0x211c18, pants: 0x202630
}, [[25, 38], [25, 137], [27, 137], [27, 38]], 0.88, {
  name: 'Mason', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 0.96
});
createGuest(-25, 137, {
  coat: 0x6a3f38, detail: 0xe7d7c0, skin: 0xc28b6c, hair: 0x31261f, pants: 0x292c32
}, [[-25, 137], [-25, 38], [-27, 38], [-27, 137]], 0.84, {
  name: 'Lena', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 1.08
});
createGuest(29, 65, {
  coat: 0x4a5141, detail: 0xe3d7bc, skin: 0x8e5c42, hair: 0x161515, pants: 0x252a31
}, [[29, 65], [39, 65], [39, 68], [29, 68]], 0.68, {
  name: 'Chris', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 0.91
});
createGuest(-29, 68, {
  coat: 0x54415c, detail: 0xd9c4a4, skin: 0xd1a07d, hair: 0x4a362c, pants: 0x20232a
}, [[-29, 68], [-39, 68], [-39, 65], [-29, 65]], 0.70, {
  name: 'Jules', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 1.13
});
createGuest(192, 180, {
  coat: 0x3e596c, detail: 0xd8d4c8, skin: 0x9b684f, hair: 0x211d1b, pants: 0x252a33
}, [[192, 180], [192, 280]], 0.76, {
  name: 'Omar', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 0.98
});
createGuest(-192, 280, {
  coat: 0x745344, detail: 0xe2d5c4, skin: 0xc18a6a, hair: 0x382920, pants: 0x292c33
}, [[-192, 280], [-192, 180]], 0.80, {
  name: 'Nia', role: 'pedestrian', lines: cityWalkerLines, speechPitch: 1.07
});

// Extra neighbourhood pedestrians with unique sidewalk loops and local chatter.
const extendedWalkerLines = [
  'The bus is usually quicker than walking all the way downtown.',
  'I like this part of town when the sun starts going down.',
  'That little park is a good place to get out of the noise.',
  'The traffic lights have been working properly this week.',
  'There is a decent cafe a couple of blocks from here.'
];
createGuest(-226, 142, { coat: 0x415b62, detail: 0xe6dbc8, skin: 0x946348, hair: 0x171717, pants: 0x252a31 },
  [[-226, 142], [-132, 142], [-132, 158], [-226, 158]], 0.78,
  { name: 'Rico', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 0.92 });
createGuest(226, 158, { coat: 0x6a4b3c, detail: 0xe8ddcd, skin: 0xc18c6a, hair: 0x3b3029, pants: 0x25262c },
  [[226, 158], [132, 158], [132, 142], [226, 142]], 0.74,
  { name: 'Paige', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 1.12 });
createGuest(-226, 242, { coat: 0x4a5369, detail: 0xd4d8d9, skin: 0xb47e60, hair: 0x251d19, pants: 0x23272d },
  [[-226, 242], [-132, 242], [-132, 258], [-226, 258]], 0.82,
  { name: 'Andre', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 0.98 });
createGuest(226, 258, { coat: 0x56634a, detail: 0xe5d7be, skin: 0x956447, hair: 0x1a1715, pants: 0x292b2e },
  [[226, 258], [132, 258], [132, 242], [226, 242]], 0.76,
  { name: 'Tasha', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 1.06 });
createGuest(-226, 342, { coat: 0x72504a, detail: 0xe5d6c5, skin: 0xc28b69, hair: 0x30251f, pants: 0x242b32 },
  [[-226, 342], [-132, 342], [-132, 358], [-226, 358]], 0.72,
  { name: 'Eli', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 0.94 });
createGuest(226, 358, { coat: 0x384e5f, detail: 0xd5d9d6, skin: 0x9b6a4e, hair: 0x181819, pants: 0x262b32 },
  [[226, 358], [132, 358], [132, 342], [226, 342]], 0.79,
  { name: 'Noah', role: 'pedestrian', lines: extendedWalkerLines, speechPitch: 1.02 });
createGuest(29, 82, {
  coat: 0x465d76, detail: 0xe8dfcf, skin: 0xb78262, hair: 0x241c19, pants: 0x252a32
}, [[29, 82]], 0, {
  name: 'Sierra', role: 'pedestrian', stationary: true,
  lines: ['Want to test that GT3 RS? I have a checkpoint run mapped out.',
    'Four gates, one clock. No traffic shortcuts through the buildings.',
    'The best time is saved, so you can come back and beat it.'],
  speechPitch: 1.03, speechRate: 1.02
});

// ORIGINAL OUTDOOR CITY DISTRICT
// A walkable urban neighborhood surrounds the resort. All geometry is original
// procedural scenery; no GTA V map, character, or extracted game assets are used.
const cityAsphalt = new THREE.MeshStandardMaterial({ color: 0x30363d, roughness: 0.96 });
const dryAsphaltColor = cityAsphalt.color.clone();
const wetAsphaltColor = new THREE.Color(0x202a32);
const weatherSavedMode = localStorage.getItem('projectGtaXWeather');
const weatherState = {
  mode: ['clear', 'cloudy', 'rain'].includes(weatherSavedMode) ? weatherSavedMode : 'clear',
  wetness: 0, windX: -1.35, windZ: 0.72
};
const cityConcrete = new THREE.MeshStandardMaterial({ color: 0x777b7d, roughness: 0.94 });
const cityPaint = new THREE.MeshStandardMaterial({ color: 0xd9d6c8, roughness: 0.8 });
const cityGlass = new THREE.MeshStandardMaterial({ color: 0x456477, roughness: 0.22, metalness: 0.32, emissive: 0x152b39, emissiveIntensity: 0.18 });
const cityWindowLit = new THREE.MeshStandardMaterial({ color: 0xf0c77d, emissive: 0xd18a3d, emissiveIntensity: 0.48, roughness: 0.4 });
const cityTrim = new THREE.MeshStandardMaterial({ color: 0x292f35, roughness: 0.72, metalness: 0.18 });
const cityBuildingMats = [
  new THREE.MeshStandardMaterial({ color: 0x77716b, roughness: 0.88 }),
  new THREE.MeshStandardMaterial({ color: 0x9a9285, roughness: 0.9 }),
  new THREE.MeshStandardMaterial({ color: 0x555f68, roughness: 0.86 }),
  new THREE.MeshStandardMaterial({ color: 0x8b8176, roughness: 0.9 }),
  new THREE.MeshStandardMaterial({ color: 0x646d6b, roughness: 0.88 })
];
const cityGround = new THREE.Mesh(new THREE.PlaneGeometry(520, 440), cityAsphalt);
cityGround.rotation.x = -Math.PI / 2;
cityGround.position.set(0, -0.055, 190);
cityGround.receiveShadow = true;
scene.add(cityGround);

// Main boulevard, cross street, sidewalks, lane dividers and pedestrian crossings.
const boulevard = new THREE.Mesh(new THREE.PlaneGeometry(520, 16), cityAsphalt);
boulevard.rotation.x = -Math.PI / 2;
boulevard.position.set(0, 0.012, 53);
boulevard.receiveShadow = true;
scene.add(boulevard);
const crossStreet = new THREE.Mesh(new THREE.PlaneGeometry(14, 440), cityAsphalt);
crossStreet.rotation.x = -Math.PI / 2;
crossStreet.position.set(0, 0.014, 190);
scene.add(crossStreet);
for (const x of [-110, 110]) {
  const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(520, 4.2), cityConcrete);
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(0, 0.025, x < 0 ? 43 : 63);
  scene.add(sidewalk);
}
for (let x = -245; x <= 245; x += 12) {
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.18), cityPaint);
  dash.rotation.x = -Math.PI / 2;
  dash.position.set(x, 0.035, 53);
  scene.add(dash);
}
for (let lane = -1; lane <= 1; lane += 2) {
  for (let z = 33; z < 405; z += 9) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3.8), cityPaint);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(lane * 3.6, 0.035, z);
    scene.add(dash);
  }
}
for (let i = 0; i < 8; i++) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 7.5), cityPaint);
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(-4.4 + i * 1.25, 0.04, 44.5);
  scene.add(stripe);
}

// Expanded city grid: three additional east/west avenues and four north/south streets.
const expansionStreetRows = [150, 250, 350];
const expansionStreetColumns = [-200, -120, 120, 200];
const avenueDashPositions = [];
const crossStreetDashPositions = [];
for (const z of expansionStreetRows) {
  const road = new THREE.Mesh(new THREE.PlaneGeometry(520, 12), cityAsphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.015, z);
  scene.add(road);
  for (const side of [-1, 1]) {
    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(520, 3.2), cityConcrete);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(0, 0.025, z + side * 8.0);
    scene.add(sidewalk);
  }
  for (let x = -245; x <= 245; x += 14) avenueDashPositions.push([x, 0.035, z]);
}
for (const x of expansionStreetColumns) {
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 440), cityAsphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.016, 190);
  scene.add(road);
  for (const side of [-1, 1]) {
    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 440), cityConcrete);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(x + side * 8.0, 0.026, 190);
    scene.add(sidewalk);
  }
  for (let z = -15; z <= 405; z += 14) crossStreetDashPositions.push([x, 0.036, z]);
}
addInstancedBoxes(5.2, 0.025, 0.16, cityPaint, avenueDashPositions);
addInstancedBoxes(0.16, 0.025, 3.8, cityPaint, crossStreetDashPositions);

const cityACMaterial = new THREE.MeshStandardMaterial({ color: 0x454c50, roughness: 0.78, metalness: 0.18 });
const citySillMaterial = new THREE.MeshStandardMaterial({ color: 0xaaa69a, roughness: 0.9 });
const cityBalconyMetal = new THREE.MeshStandardMaterial({ color: 0x343d42, roughness: 0.58, metalness: 0.54 });
const cityACPositions = [];
const citySillPositions = [];
const cityBalconyDecks = [];
const cityBalconyFrontRails = [];
const cityBalconySideRails = [];
const cityFireEscapeRails = [];
const cityFireEscapeRungs = [];

function addCityBuilding(x, z, width, depth, height, material, seed) {
  box(width, height, depth, material, [x, height / 2, z], { collider: true });
  box(width + 0.5, 0.42, depth + 0.5, cityTrim, [x, height + 0.2, z]);
  box(width + 0.25, 0.22, depth + 0.25, cityConcrete, [x, 0.14, z]);
  const columns = Math.max(3, Math.floor(width / 3.6));
  const floors = Math.max(2, Math.floor((height - 2.2) / 3.2));
  const windowWidth = Math.min(1.65, width / columns - 0.55);
  const glassFront = [];
  const litFront = [];
  const sideWindows = [];

  // Batch repeated façade windows into instanced meshes instead of creating
  // a separate draw call and geometry for each individual window.
  for (let floorIndex = 0; floorIndex < floors; floorIndex += 1) {
    const y = 2.1 + floorIndex * 3.15;
    for (let col = 0; col < columns; col += 1) {
      const wx = x - width / 2 + (col + 0.5) * width / columns;
      const lit = ((col * 7 + floorIndex * 11 + seed) % 6) === 0;
      const target = lit ? litFront : glassFront;
      const frontZ = z - depth / 2 - 0.065;
      const backZ = z + depth / 2 + 0.065;
      target.push([wx, y, frontZ]);
      target.push([wx, y, backZ]);
      // Thin stone sills under the windows catch tiny highlights.
      citySillPositions.push([wx, y - 0.91, frontZ - 0.06]);
      citySillPositions.push([wx, y - 0.91, backZ + 0.06]);
      // A few window AC compressors make apartment blocks feel occupied.
      if ((col * 3 + floorIndex * 5 + seed) % 7 === 0) {
        cityACPositions.push([wx, y - 0.93, frontZ - 0.30]);
        if ((seed + col) % 2 === 0) cityACPositions.push([wx, y - 0.93, backZ + 0.30]);
      }
      // Occasional small balconies with deck plates, front rails, and side rails.
      if (floorIndex > 0 && (col + seed) % 4 === 0 && floorIndex % 2 === 1) {
        const balconyZ = frontZ - 0.52;
        cityBalconyDecks.push([wx, y - 0.94, balconyZ]);
        cityBalconyFrontRails.push([wx, y - 0.56, balconyZ - 0.30]);
        cityBalconySideRails.push([wx - 0.90, y - 0.56, balconyZ + 0.04]);
        cityBalconySideRails.push([wx + 0.90, y - 0.56, balconyZ + 0.04]);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let col = 0; col < 3; col += 1) {
      const wz = z - depth / 2 + (col + 0.5) * depth / 3;
      for (let floorIndex = 0; floorIndex < floors; floorIndex += 1) {
        const y = 2.1 + floorIndex * 3.15;
        sideWindows.push([x + side * (width / 2 + 0.065), y, wz]);
      }
    }
  }
  addInstancedBoxes(windowWidth, 1.62, 0.11, cityGlass, glassFront);
  addInstancedBoxes(windowWidth, 1.62, 0.11, cityWindowLit, litFront);
  addInstancedBoxes(0.11, 1.55, 1.45, cityGlass, sideWindows);

  // Fire escapes are reserved for a few facades to avoid visual repetition.
  if (seed % 4 === 0) {
    const escapeZ = z - depth / 2 - 0.24;
    cityFireEscapeRails.push([x - 0.82, height * 0.42, escapeZ], [x + 0.82, height * 0.42, escapeZ]);
    for (let rung = 0; rung < Math.min(13, Math.floor(height / 2.4)); rung += 1) {
      cityFireEscapeRungs.push([x, 1.1 + rung * 1.15, escapeZ - 0.035]);
    }
  }

  // A restrained ground-floor storefront gives each block a street-level scale.
  box(width * 0.48, 2.35, 0.16, cityTrim, [x, 1.45, z - depth / 2 - 0.12]);
  box(width * 0.39, 1.35, 0.08, cityGlass, [x, 1.48, z - depth / 2 - 0.22], { castShadow: false });
}

// Mid-rise blocks around the boulevard and cross street.
const cityBlocks = [
  [-77, 83, 25, 25, 25], [-43, 84, 24, 24, 18],
  [43, 84, 24, 24, 22], [77, 83, 25, 25, 29],
  [-77, 121, 27, 27, 31], [-42, 122, 25, 26, 23],
  [42, 122, 25, 26, 27], [77, 121, 27, 27, 34],
  [-78, 43, 24, 18, 15], [78, 43, 24, 18, 17]
];
cityBlocks.forEach((b, i) => addCityBuilding(...b, cityBuildingMats[i % cityBuildingMats.length], i + 3));
// Additional original districts north, west, and east of the first boulevard.
const expandedCityColumns = [-225, -160, -60, 60, 160, 225];
const expandedCityRows = [195, 295, 390];
let expandedBuildingSeed = 31;
for (let row = 0; row < expandedCityRows.length; row += 1) {
  for (let col = 0; col < expandedCityColumns.length; col += 1) {
    const width = 27 + (col % 3) * 3;
    const depth = 28 + (row % 2) * 4;
    const height = 25 + ((col * 3 + row * 5) % 7) * 6;
    const material = cityBuildingMats[(col + row * 2) % cityBuildingMats.length];
    addCityBuilding(expandedCityColumns[col], expandedCityRows[row], width, depth, height, material, expandedBuildingSeed++);
  }
}

// One draw-call batch per architectural detail category keeps the extra geometry cheap.
addInstancedBoxes(1.10, 0.28, 0.42, cityACMaterial, cityACPositions);
addInstancedBoxes(1.85, 0.075, 0.16, citySillMaterial, citySillPositions);
addInstancedBoxes(1.95, 0.12, 0.74, cityBalconyMetal, cityBalconyDecks);
addInstancedBoxes(1.95, 0.075, 0.075, cityBalconyMetal, cityBalconyFrontRails);
addInstancedBoxes(0.075, 0.72, 0.74, cityBalconyMetal, cityBalconySideRails);
addInstancedBoxes(0.06, 8.8, 0.07, cityBalconyMetal, cityFireEscapeRails);
addInstancedBoxes(1.55, 0.055, 0.055, cityBalconyMetal, cityFireEscapeRungs);

// Street trees and lamps add scale and visual rhythm without heavy assets.
const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x594331, roughness: 1 });
const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x315d48, roughness: 0.96 });
const lampMat = new THREE.MeshStandardMaterial({ color: 0x252b31, metalness: 0.62, roughness: 0.38 });
const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffe0a2, emissive: 0xffc46c, emissiveIntensity: 1.4 });

const environmentCycle = { timeOfDay: 0.42, secondsPerDay: 900 };
const environmentColors = {
  nightSky: new THREE.Color(0x111a2b),
  daySky: new THREE.Color(0x9eb8ca),
  nightHorizon: new THREE.Color(0x182333),
  dayHorizon: new THREE.Color(0x9eb6c5),
  nightSun: new THREE.Color(0x8b9dbb),
  daySun: new THREE.Color(0xffe4bd),
  nightHemisphere: new THREE.Color(0x53647e),
  dayHemisphere: new THREE.Color(0xc8dcff),
  nightGround: new THREE.Color(0x10151d),
  dayGround: new THREE.Color(0x6d756b)
};
function updateEnvironment(dt) {
  environmentCycle.timeOfDay = (environmentCycle.timeOfDay + dt / environmentCycle.secondsPerDay) % 1;
  const angle = (environmentCycle.timeOfDay - 0.25) * Math.PI * 2;
  const daylight = THREE.MathUtils.clamp(Math.sin(angle) * 1.15 + 0.05, 0, 1);
  scene.background.copy(environmentColors.nightSky).lerp(environmentColors.daySky, daylight);
  scene.fog.color.copy(environmentColors.nightHorizon).lerp(environmentColors.dayHorizon, daylight);
  mainLight.color.copy(environmentColors.nightSun).lerp(environmentColors.daySun, daylight);
  mainLight.intensity = 0.12 + daylight * 2.05;
  mainLight.position.set(Math.cos(angle) * 105, Math.max(4, Math.sin(angle) * 105), Math.sin(angle) * 38);
  hemi.color.copy(environmentColors.nightHemisphere).lerp(environmentColors.dayHemisphere, daylight);
  hemi.groundColor.copy(environmentColors.nightGround).lerp(environmentColors.dayGround, daylight);
  hemi.intensity = 0.34 + daylight * 0.92;
  cityWindowLit.emissiveIntensity = 0.16 + (1 - daylight) * 0.48;
  lampGlow.emissiveIntensity = 0.62 + (1 - daylight) * 1.05;
  vehicleLamp.emissiveIntensity = (0.35 + (1 - daylight) * 2.15) * Math.max(0.28, 1 - vehicle.damage * 0.006);
  vehicleTailLamp.emissiveIntensity = 0.45 + (1 - daylight) * 1.10 + (vehicle.occupied && (vehicle.braking || vehicle.handbrake) ? 0.85 : 0);
}
const rainDropCount = 680;
const rainPositions = new Float32Array(rainDropCount * 6);
const rainDrops = Array.from({ length: rainDropCount }, () => ({ x:0, y:0, z:0, ready:false }));
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
const rainMaterial = new THREE.LineBasicMaterial({
  color: 0xb9d1dd, transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false
});
const rainLines = new THREE.LineSegments(rainGeometry, rainMaterial);
rainLines.frustumCulled = false;
rainLines.visible = false;
scene.add(rainLines);

const puddleMaterial = new THREE.MeshStandardMaterial({
  color: 0x405862, roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.36, depthWrite: false
});
const cityPuddles = [];
for (const [x, z, sx, sz] of [
  [-7.5, 86, 2.5, 1.0], [6.4, 112, 2.0, 0.8], [-8.1, 176, 2.8, 1.0],
  [7.2, 218, 2.2, 0.9], [-7.0, 286, 2.5, 1.1], [7.7, 365, 2.1, 0.85],
  [-27, 153, 1.35, 0.7], [27, 251, 1.6, 0.72]
]) {
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 24), puddleMaterial);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(x, 0.034, z);
  puddle.scale.set(sx, sz, 1);
  puddle.visible = false;
  puddle.castShadow = false;
  puddle.receiveShadow = false;
  scene.add(puddle);
  cityPuddles.push(puddle);
}

let weatherSeed = 0x39a7d1;
function weatherRandom() {
  weatherSeed = (weatherSeed * 1664525 + 1013904223) >>> 0;
  return weatherSeed / 4294967296;
}
function resetRainDrop(drop) {
  drop.x = player.position.x + (weatherRandom() - 0.5) * 54;
  drop.y = player.position.y + 6 + weatherRandom() * 21;
  drop.z = player.position.z + (weatherRandom() - 0.5) * 54;
  drop.ready = true;
}
function syncWeatherLabel() {
  if (!weatherIndicator) return;
  weatherIndicator.textContent = weatherState.mode === 'rain' ? 'RAIN' :
    weatherState.mode === 'cloudy' ? 'OVERCAST' : 'CLEAR';
  weatherIndicator.dataset.weather = weatherState.mode;
}
function cycleWeatherMode() {
  const modes = ['clear', 'cloudy', 'rain'];
  weatherState.mode = modes[(modes.indexOf(weatherState.mode) + 1) % modes.length];
  try { localStorage.setItem('projectGtaXWeather', weatherState.mode); } catch { /* local saves may be disabled */ }
  syncWeatherLabel();
}
function updateWeatherVisuals(dt) {
  const rainy = weatherState.mode === 'rain';
  const cloudy = weatherState.mode === 'cloudy';
  weatherState.wetness = THREE.MathUtils.damp(weatherState.wetness, rainy ? 1 : 0, 0.65, dt);
  cityAsphalt.color.copy(dryAsphaltColor).lerp(wetAsphaltColor, weatherState.wetness * 0.42);
  cityAsphalt.roughness = THREE.MathUtils.lerp(0.96, 0.23, weatherState.wetness);
  cityAsphalt.metalness = THREE.MathUtils.lerp(0.015, 0.18, weatherState.wetness);
  cityConcrete.roughness = THREE.MathUtils.lerp(0.94, 0.62, weatherState.wetness);
  for (const puddle of cityPuddles) {
    puddle.visible = weatherState.wetness > 0.06;
    puddleMaterial.opacity = 0.36 * weatherState.wetness;
  }
  const lightScale = rainy ? 0.69 : cloudy ? 0.84 : 1;
  mainLight.intensity *= lightScale;
  hemi.intensity *= rainy ? 0.82 : cloudy ? 0.92 : 1;
  if (scene.fog) scene.fog.density = 0.0025 + (rainy ? 0.00135 : cloudy ? 0.00045 : 0);
  if (scene.background?.isColor && (rainy || cloudy)) {
    scene.background.lerp(new THREE.Color(rainy ? 0x526775 : 0x708392), rainy ? 0.16 : 0.08);
  }
  const showRain = rainy && controls.isLocked && player.position.z >= 29.6;
  rainLines.visible = showRain;
  if (!showRain) return;
  for (let i = 0; i < rainDropCount; i += 1) {
    const drop = rainDrops[i];
    if (!drop.ready) resetRainDrop(drop);
    drop.x += weatherState.windX * dt;
    drop.y -= 18 * dt;
    drop.z += weatherState.windZ * dt;
    const dx = drop.x - player.position.x, dz = drop.z - player.position.z;
    if (drop.y < player.position.y - 1 || dx * dx + dz * dz > 34 * 34) resetRainDrop(drop);
    const index = i * 6;
    rainPositions[index] = drop.x;
    rainPositions[index + 1] = drop.y;
    rainPositions[index + 2] = drop.z;
    rainPositions[index + 3] = drop.x + weatherState.windX * 0.045;
    rainPositions[index + 4] = drop.y - 0.58;
    rainPositions[index + 5] = drop.z + weatherState.windZ * 0.045;
  }
  rainGeometry.attributes.position.needsUpdate = true;
}

syncWeatherLabel();

const swayingTreeCrowns = [];
for (const side of [-1, 1]) {
  for (let z = 38; z <= 395; z += 18) {
    const x = side * 18;
    cylinder(0.16, 0.21, 3.1, treeTrunkMat, [x, 1.55, z], 9);
    const crown = sphere(1.35, treeLeafMat, [x, 3.55, z], [1.0, 1.25, 1.0]);
    crown.castShadow = false;
    swayingTreeCrowns.push({ mesh: crown, phase: z * 0.17 + side * 1.9 });
    const lampX = side * 11.5;
    cylinder(0.07, 0.11, 5.6, lampMat, [lampX, 2.8, z + 5], 8);
    box(1.05, 0.12, 0.3, lampMat, [lampX + side * 0.35, 5.5, z + 5]);
    sphere(0.18, lampGlow, [lampX + side * 0.72, 5.38, z + 5], [1.2, 0.55, 0.8]);
  }
}

// CITY MICRO-DETAILS: small green spaces and ordinary street fixtures.
const parkGroundMaterial = new THREE.MeshStandardMaterial({ color: 0x526849, roughness: 1 });
const parkPathMaterial = new THREE.MeshStandardMaterial({ color: 0x8b8980, roughness: 0.96 });
const parkHedgeMaterial = new THREE.MeshStandardMaterial({ color: 0x31513a, roughness: 1 });
const benchWoodMaterial = new THREE.MeshStandardMaterial({ color: 0x72533c, roughness: 0.92 });
const streetMetalMaterial = new THREE.MeshStandardMaterial({ color: 0x3c464b, metalness: 0.48, roughness: 0.56 });
const hydrantMaterial = new THREE.MeshStandardMaterial({ color: 0xa83d31, roughness: 0.7 });
const parkPatches = [
  { x: 99, z: 104, width: 17, depth: 21 },
  { x: -99, z: 104, width: 17, depth: 21 },
  { x: 99, z: 332, width: 17, depth: 21 },
  { x: -99, z: 332, width: 17, depth: 21 }
];
for (const park of parkPatches) {
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(park.width, park.depth), parkGroundMaterial);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(park.x, 0.006, park.z);
  lawn.receiveShadow = true;
  scene.add(lawn);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.55, park.depth - 1.2), parkPathMaterial);
  path.rotation.x = -Math.PI / 2;
  path.position.set(park.x, 0.014, park.z);
  scene.add(path);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      sphere(0.62, parkHedgeMaterial, [park.x + side * 7.9, 0.42, park.z - 8 + i * 4], [0.9, 0.7, 1.25]);
    }
    const bx = park.x + side * 4.7;
    box(1.65, 0.12, 0.52, benchWoodMaterial, [bx, 0.56, park.z - 3]);
    box(1.65, 0.12, 0.16, benchWoodMaterial, [bx, 0.94, park.z - 3.20]);
    for (const legSide of [-1, 1]) {
      box(0.10, 0.52, 0.11, streetMetalMaterial, [bx + legSide * 0.61, 0.30, park.z - 3]);
    }
  }
  cylinder(0.28, 0.31, 0.72, streetMetalMaterial, [park.x + 6.0, 0.36, park.z + 5], 12);
  cylinder(0.31, 0.31, 0.07, streetMetalMaterial, [park.x + 6.0, 0.74, park.z + 5], 12);
  cylinder(0.65, 0.72, 0.18, cityConcrete, [park.x - 5.0, 0.10, park.z + 5], 18);
  cylinder(0.42, 0.46, 0.24, cityGlass, [park.x - 5.0, 0.28, park.z + 5], 18);
  for (let i = 0; i < 16; i += 1) {
    const fx = park.x + Math.sin(i * 7.31) * 6.2;
    const fz = park.z + Math.cos(i * 4.17) * 8.0;
    if (Math.abs(fx - park.x) < 1.4) continue;
    const flowerMat = [cityWindowLit, cityPaint, parkHedgeMaterial][i % 3];
    sphere(0.075, flowerMat, [fx, 0.28, fz], [1, 0.8, 1]);
  }
}

// A shared instanced grass batch keeps dense lawn detail inexpensive.
let detailSeed = 0x5137a9;
function detailRandom() {
  detailSeed = (detailSeed * 1664525 + 1013904223) >>> 0;
  return detailSeed / 4294967296;
}
const grassBladeGeometry = new THREE.ConeGeometry(0.047, 0.31, 3);
const grassBladeMaterial = new THREE.MeshStandardMaterial({ color: 0x6d9556, roughness: 1 });
const grassBlades = new THREE.InstancedMesh(grassBladeGeometry, grassBladeMaterial, 1800);
const grassDummy = new THREE.Object3D();
let grassBladeCount = 0;
for (const park of parkPatches) {
  for (let i = 0; i < 450; i += 1) {
    const x = park.x + (detailRandom() - 0.5) * (park.width - 0.8);
    const z = park.z + (detailRandom() - 0.5) * (park.depth - 0.8);
    if (Math.abs(x - park.x) < 1.2) continue;
    grassDummy.position.set(x, 0.14, z);
    grassDummy.rotation.set((detailRandom() - 0.5) * 0.38, detailRandom() * Math.PI, (detailRandom() - 0.5) * 0.55);
    const scale = 0.65 + detailRandom() * 0.75;
    grassDummy.scale.set(scale, scale, scale);
    grassDummy.updateMatrix();
    grassBlades.setMatrixAt(grassBladeCount++, grassDummy.matrix);
  }
}
grassBlades.count = grassBladeCount;
grassBlades.instanceMatrix.needsUpdate = true;
grassBlades.computeBoundingSphere();
grassBlades.castShadow = false;
scene.add(grassBlades);

// Covers, kerb drains, hydrants, bollards, utility lines, and rooftop plant equipment.
const manholeMat = new THREE.MeshStandardMaterial({ color: 0x4a5052, metalness: 0.66, roughness: 0.74 });
for (const [x, z] of [[-7, 53], [7, 53], [-194, 150], [194, 250], [5, 350]]) {
  const cover = new THREE.Mesh(new THREE.CircleGeometry(0.58, 18), manholeMat);
  cover.rotation.x = -Math.PI / 2;
  cover.position.set(x, 0.043, z);
  scene.add(cover);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.49, 0.56, 18), streetMetalMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.047, z);
  scene.add(ring);
}
for (const [x, z] of [[-10, 45], [10, 45], [-10, 64], [10, 64], [-31, 150], [31, 250]]) {
  cylinder(0.15, 0.20, 0.48, hydrantMaterial, [x, 0.24, z], 10);
  cylinder(0.23, 0.23, 0.10, hydrantMaterial, [x, 0.48, z], 10);
  cylinder(0.075, 0.075, 0.22, hydrantMaterial, [x, 0.61, z], 10);
  for (const side of [-1, 1]) cylinder(0.08, 0.08, 0.14, hydrantMaterial, [x + side * 0.18, 0.38, z], 8);
}
for (const [x, z] of [[-9, 72], [9, 72], [-111, 150], [111, 250]]) {
  cylinder(0.075, 0.09, 0.72, streetMetalMaterial, [x, 0.36, z], 8);
  cylinder(0.11, 0.11, 0.09, hydrantMaterial, [x, 0.73, z], 8);
}
for (const z of [44, 62, 148, 252, 348]) {
  for (const side of [-1, 1]) {
    box(0.78, 0.018, 0.24, streetMetalMaterial, [side * 10.3, 0.045, z]);
    for (let slot = 0; slot < 5; slot += 1) {
      box(0.025, 0.02, 0.18, parkHedgeMaterial, [side * 10.3 - 0.30 + slot * 0.15, 0.057, z]);
    }
  }
}

// A few power poles with sagging cables along the city service road.
const utilityWood = new THREE.MeshStandardMaterial({ color: 0x5d4b39, roughness: 1 });
for (const side of [-1, 1]) {
  const poleX = side * 28;
  const poleZs = [88, 158, 228, 298, 368];
  for (const z of poleZs) {
    cylinder(0.13, 0.17, 7.8, utilityWood, [poleX, 3.9, z], 8);
    box(1.9, 0.12, 0.14, utilityWood, [poleX, 7.45, z]);
    for (const offset of [-0.72, 0, 0.72]) cylinder(0.045, 0.045, 0.28, streetMetalMaterial, [poleX + offset, 7.62, z], 6);
  }
  for (let i = 0; i < poleZs.length - 1; i += 1) {
    const z1 = poleZs[i], z2 = poleZs[i + 1];
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(poleX, 7.65, z1),
      new THREE.Vector3(poleX, 7.30, (z1 + z2) * 0.5),
      new THREE.Vector3(poleX, 7.65, z2)
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(cable, 10, 0.018, 4, false),
      new THREE.MeshStandardMaterial({ color: 0x20272b, roughness: 0.92 }));
    wire.castShadow = false;
    scene.add(wire);
  }
}
for (const [x, z, width, depth, height] of [...cityBlocks, ...expandedCityColumns.flatMap((bx, col) =>
  expandedCityRows.map((bz, row) => [bx, bz, 27 + (col % 3) * 3, 28 + (row % 2) * 4, 25 + ((col * 3 + row * 5) % 7) * 6])
)]) {
  const rooftopX = x + width * 0.20, rooftopZ = z + depth * 0.18;
  box(2.5, 1.05, 1.8, cityTrim, [rooftopX, height + 0.55, rooftopZ]);
  box(1.75, 0.08, 1.28, streetMetalMaterial, [rooftopX, height + 1.12, rooftopZ]);
  for (let vent = 0; vent < 4; vent += 1) {
    box(0.05, 0.025, 0.82, cityTrim, [rooftopX - 0.58 + vent * 0.38, height + 1.17, rooftopZ]);
  }
}

function addStorefrontSign(x, z, label, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = '#151c22';
  context.fillRect(0, 0, 512, 128);
  context.fillStyle = accentColor;
  context.fillRect(12, 12, 488, 9);
  context.fillStyle = '#f1eee5';
  context.font = 'bold 48px Arial';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, 256, 73, 470);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false }));
  sign.position.set(x, 3.45, z);
  scene.add(sign);
}
addStorefrontSign(-77, 70.0, 'NORTHSIDE MARKET', '#c88b56');
addStorefrontSign(77, 70.0, 'AUTO SERVICE', '#7f9eb2');
addStorefrontSign(-43, 71.5, 'CORNER CAFE', '#83a68e');
addStorefrontSign(43, 71.5, 'CITY CLEANERS', '#c08f9a');

// Glass bus shelters with benches, route signs, and neighbourhood stop furniture.
const shelterGlass = new THREE.MeshStandardMaterial({ color: 0x6f9aaa, roughness: 0.20, metalness: 0.28, transparent: true, opacity: 0.28 });
const shelterMetal = new THREE.MeshStandardMaterial({ color: 0x333e43, roughness: 0.48, metalness: 0.62 });
const shelterSeat = new THREE.MeshStandardMaterial({ color: 0x454b4d, roughness: 0.82 });
const busStopBlue = new THREE.MeshStandardMaterial({ color: 0x2d7187, roughness: 0.66, metalness: 0.22 });
const busShelterPositions = [[-15.5, 139], [15.5, 161], [-15.5, 339]];
for (const [x, z] of busShelterPositions) {
  const shelter = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 2.25), shelterMetal);
  roof.position.y = 2.75;
  shelter.add(roof);
  const back = new THREE.Mesh(new THREE.BoxGeometry(5.15, 2.05, 0.075), shelterGlass);
  back.position.set(0, 1.65, 1.05);
  shelter.add(back);
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.0, 1.95), shelterGlass);
    panel.position.set(side * 2.55, 1.62, 0.03);
    shelter.add(panel);
    const support = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.8, 0.11), shelterMetal);
    support.position.set(side * 2.62, 1.4, 1.0);
    shelter.add(support);
  }
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.13, 0.48), shelterSeat);
  bench.position.set(0, 0.67, 0.47);
  shelter.add(bench);
  for (let slat = 0; slat < 4; slat += 1) {
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.09, 0.08), shelterSeat);
    backSlat.position.set(0, 1.02 + slat * 0.22, 0.88);
    shelter.add(backSlat);
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.6, 8), shelterMetal);
  pole.position.set(-3.35, 1.3, 0.15);
  shelter.add(pole);
  const stopSign = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.10), busStopBlue);
  stopSign.position.set(-3.35, 2.48, 0.15);
  shelter.add(stopSign);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.50),
    new THREE.MeshBasicMaterial({ map: textTexture('BUS', {width:256,height:192,fontSize:78,color:'#f5f2e9',background:'#245b70'}), toneMapped:false }));
  label.position.set(-3.35, 2.48, 0.211);
  shelter.add(label);
  shelter.position.set(x, 0, z);
  scene.add(shelter);
}

// Newspaper boxes and parking sign posts along the outer pavements.
const newspaperRed = new THREE.MeshStandardMaterial({ color: 0x9d443b, roughness: 0.78 });
for (const [x, z, direction] of [[-29, 94, 1], [29, 194, -1], [-29, 294, 1], [29, 394, -1]]) {
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.15, 0.55), newspaperRed);
  cabinet.position.set(x, 0.58, z);
  scene.add(cabinet);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.025), shelterMetal);
  slot.position.set(x, 0.88, z - direction * 0.29);
  scene.add(slot);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.2, 8), shelterMetal);
  post.position.set(x + 1.0, 0.6, z);
  scene.add(post);
  const parking = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.055), busStopBlue);
  parking.position.set(x + 1.0, 1.52, z);
  scene.add(parking);
}

// Parked vehicles are decorative traffic props along the curb.
const carPaints = [0x26394b, 0x777b80, 0x25282d, 0x8c3e32, 0xc3b99f, 0x31564d];
const tireMat = new THREE.MeshStandardMaterial({ color: 0x111315, roughness: 0.98 });
const carGlass = new THREE.MeshStandardMaterial({ color: 0x263d4a, roughness: 0.18, metalness: 0.28 });
for (let i = 0; i < 8; i++) {
  const x = -88 + i * 25;
  const z = i % 2 === 0 ? 47.5 : 59;
  const paint = new THREE.MeshStandardMaterial({ color: carPaints[i % carPaints.length], roughness: 0.42, metalness: 0.32 });
  box(4.25, 0.78, 1.9, paint, [x, 0.72, z]);
  box(2.35, 0.82, 1.62, carGlass, [x - 0.05, 1.42, z]);
  for (const wheelX of [-1.35, 1.35]) {
    for (const wheelZ of [-0.98, 0.98]) {
      cylinder(0.39, 0.39, 0.2, tireMat, [x + wheelX, 0.43, z + wheelZ], 12, { collider: false }).rotation.z = Math.PI / 2;
    }
  }
  box(0.18, 0.22, 0.08, cityWindowLit, [x + 2.12, 0.83, z - 0.5], { castShadow: false });
  box(0.18, 0.22, 0.08, cityWindowLit, [x + 2.12, 0.83, z + 0.5], { castShadow: false });
  colliders.push({ minX: x - 2.2, maxX: x + 2.2, minZ: z - 1.05, maxZ: z + 1.05 });
}


// ORIGINAL DRIVABLE CITY SEDAN
// Lightweight locally-built vehicle: no external meshes or high-cost physics engine.
const drivableVehicleGroup = new THREE.Group();
const vehiclePaint = new THREE.MeshStandardMaterial({ color: 0x17648a, metalness: 0.62, roughness: 0.34, envMapIntensity: 0.8 });
const vehicleDark = new THREE.MeshStandardMaterial({ color: 0x10161c, metalness: 0.28, roughness: 0.44 });
const vehicleGlass = new THREE.MeshStandardMaterial({ color: 0x142d3b, metalness: 0.35, roughness: 0.16 });
const vehicleRubber = new THREE.MeshStandardMaterial({ color: 0x090b0d, roughness: 0.96 });
const vehicleAlloy = new THREE.MeshStandardMaterial({ color: 0x9ba7ad, metalness: 0.82, roughness: 0.24 });
const vehicleLamp = new THREE.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffd58a, emissiveIntensity: 1.25 });
const vehicleTailLamp = new THREE.MeshStandardMaterial({ color: 0x8f1c1c, emissive: 0x8a1010, emissiveIntensity: 0.55 });
function addVehiclePart(geometry, material, position, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  drivableVehicleGroup.add(mesh);
  return mesh;
}
addVehiclePart(new THREE.BoxGeometry(2.02, 0.58, 4.65), vehiclePaint, [0, 0.68, 0]);
addVehiclePart(new THREE.BoxGeometry(1.96, 0.32, 1.28), vehiclePaint, [0, 0.91, -1.58]);
addVehiclePart(new THREE.BoxGeometry(1.94, 0.32, 0.92), vehiclePaint, [0, 0.91, 1.78]);
addVehiclePart(new THREE.BoxGeometry(1.62, 0.74, 2.15), vehicleGlass, [0, 1.48, 0.12]);
addVehiclePart(new THREE.BoxGeometry(1.72, 0.14, 2.22), vehiclePaint, [0, 1.91, 0.12]);
addVehiclePart(new THREE.BoxGeometry(1.72, 0.11, 0.1), vehicleDark, [0, 1.16, -0.98]);
addVehiclePart(new THREE.BoxGeometry(1.72, 0.11, 0.1), vehicleDark, [0, 1.16, 1.2]);
// Side glass, door strips, mirrors, bumpers and front grille.
for (const side of [-1, 1]) {
  addVehiclePart(new THREE.BoxGeometry(0.055, 0.48, 1.54), vehicleGlass, [side * 0.83, 1.49, 0.08]);
  addVehiclePart(new THREE.BoxGeometry(0.07, 0.11, 1.4), vehicleDark, [side * 1.02, 0.82, 0.1]);
  addVehiclePart(new THREE.BoxGeometry(0.16, 0.12, 0.28), vehiclePaint, [side * 1.02, 1.42, -0.72]);
  addVehiclePart(new THREE.BoxGeometry(0.16, 0.12, 0.28), vehicleDark, [side * 1.02, 1.42, -0.72]);
}
addVehiclePart(new THREE.BoxGeometry(1.75, 0.18, 0.18), vehicleDark, [0, 0.48, -2.33]);
addVehiclePart(new THREE.BoxGeometry(1.75, 0.18, 0.18), vehicleDark, [0, 0.48, 2.33]);
addVehiclePart(new THREE.BoxGeometry(0.72, 0.2, 0.06), vehicleDark, [0, 0.7, -2.36]);
for (const side of [-1, 1]) {
  addVehiclePart(new THREE.BoxGeometry(0.36, 0.16, 0.08), vehicleLamp, [side * 0.68, 0.86, -2.34]);
  addVehiclePart(new THREE.BoxGeometry(0.34, 0.16, 0.08), vehicleTailLamp, [side * 0.69, 0.86, 2.34]);
}
const vehicleWheelPivots = [];
for (const side of [-1, 1]) {
  for (const z of [-1.48, 1.48]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.04, 0.41, z);
    pivot.userData.steerable = z < 0;
    pivot.userData.front = z < 0;
    pivot.userData.side = side;
    pivot.userData.compression = 0;
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.28, 16), vehicleRubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = false;
    pivot.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12), vehicleAlloy);
    hub.rotation.z = Math.PI / 2;
    hub.castShadow = false;
    pivot.add(hub);
    drivableVehicleGroup.add(pivot);
    vehicleWheelPivots.push(pivot);
  }
}

// Ordinary traffic keeps the original sedan silhouette.
const trafficVehiclePrototype = drivableVehicleGroup.clone(true);

// GT3 RS front/rear turn indicators and reverse lights, separate from AI traffic.
const vehicleIndicatorLeftMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b4a12, emissive: 0xb35a0a, emissiveIntensity: 0.04, roughness: 0.58
});
const vehicleIndicatorRightMaterial = vehicleIndicatorLeftMaterial.clone();
const vehicleReverseLampMaterial = new THREE.MeshStandardMaterial({
  color: 0xd8e2df, emissive: 0xb8d4e8, emissiveIntensity: 0.04, roughness: 0.44
});
for (const side of [-1, 1]) {
  const indicatorMaterial = side < 0 ? vehicleIndicatorLeftMaterial : vehicleIndicatorRightMaterial;
  addVehiclePart(new THREE.SphereGeometry(0.085, 12, 10), indicatorMaterial, [side * 0.91, 0.84, -2.38]);
  addVehiclePart(new THREE.SphereGeometry(0.085, 12, 10), indicatorMaterial, [side * 0.91, 0.84, 2.40]);
  addVehiclePart(new THREE.BoxGeometry(0.15, 0.075, 0.035), vehicleReverseLampMaterial, [side * 0.25, 0.76, 2.405]);
}
const trafficChrome = new THREE.MeshStandardMaterial({ color: 0x8d9aa1, metalness: 0.78, roughness: 0.28 });
const trafficRubberTrim = new THREE.MeshStandardMaterial({ color: 0x0d1216, roughness: 0.9 });
const trafficPlateMat = new THREE.MeshStandardMaterial({ color: 0xd9ded9, roughness: 0.7 });
const trafficDetail = (geometry, material, position, rotation = [0,0,0]) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position); mesh.rotation.set(...rotation);
  mesh.castShadow = false; mesh.receiveShadow = false; trafficVehiclePrototype.add(mesh);
};
for (const side of [-1, 1]) {
  trafficDetail(new THREE.BoxGeometry(0.055, 0.48, 1.56), trafficRubberTrim, [side * 0.865, 1.49, 0.08]);
  trafficDetail(new THREE.BoxGeometry(0.16, 0.12, 0.24), trafficChrome, [side * 1.08, 1.42, -0.72]);
  trafficDetail(new THREE.BoxGeometry(0.075, 0.045, 0.24), trafficChrome, [side * 1.045, 1.02, -0.15]);
  trafficDetail(new THREE.BoxGeometry(0.075, 0.045, 0.24), trafficChrome, [side * 1.045, 1.02, 0.52]);
  trafficDetail(new THREE.BoxGeometry(0.12, 0.12, 0.20), trafficRubberTrim, [side * 1.04, 0.55, 0.85]);
}
trafficDetail(new THREE.BoxGeometry(1.12, 0.25, 0.045), trafficRubberTrim, [0, 0.69, -2.405]);
trafficDetail(new THREE.BoxGeometry(0.92, 0.16, 0.04), trafficChrome, [0, 0.67, -2.438]);
trafficDetail(new THREE.BoxGeometry(0.86, 0.16, 0.045), trafficPlateMat, [0, 0.66, 2.405]);
trafficDetail(new THREE.BoxGeometry(1.25, 0.07, 0.045), trafficRubberTrim, [0, 0.91, 2.415]);
trafficDetail(new THREE.BoxGeometry(0.74, 0.05, 0.08), trafficChrome, [0, 0.43, -2.42]);
for (const side of [-1, 1]) {
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 10), trafficChrome);
  exhaust.rotation.x = Math.PI / 2; exhaust.position.set(side * 0.56, 0.48, 2.42);
  trafficVehiclePrototype.add(exhaust);
}
for (const wheel of trafficVehiclePrototype.children.filter(child => child.isGroup && child.userData.steerable !== undefined)) {
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.045, 16), trafficChrome);
  disc.rotation.z = Math.PI / 2; wheel.add(disc);
  for (let spoke = 0; spoke < 6; spoke += 1) {
    const angle = Math.PI * 2 * spoke / 6;
    const spokeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.035), trafficChrome);
    spokeMesh.position.set(0, Math.sin(angle) * 0.085, Math.cos(angle) * 0.085);
    spokeMesh.rotation.x = -angle; wheel.add(spokeMesh);
  }
}
const vehicleCarbon = new THREE.MeshStandardMaterial({ color: 0x111619, metalness: 0.36, roughness: 0.48 });
const vehicleAccent = new THREE.MeshStandardMaterial({ color: 0xd85b38, metalness: 0.3, roughness: 0.42 });
const vehicleVent = new THREE.MeshStandardMaterial({ color: 0x080c10, roughness: 0.82 });
const vehicleBrake = new THREE.MeshStandardMaterial({ color: 0x9b302b, metalness: 0.24, roughness: 0.48 });
const addRacePart = (geometry, material, position, rotation = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  drivableVehicleGroup.add(mesh);
  return mesh;
};

// Lower nose, wide front splitter, bumper intake, and front canards.
const vehicleHood = addRacePart(new THREE.BoxGeometry(1.78, 0.075, 1.22), vehiclePaint, [0, 1.035, -1.35], [-0.025, 0, 0]);
const vehicleFrontBumper = addRacePart(new THREE.BoxGeometry(2.12, 0.105, 0.48), vehiclePaint, [0, 0.47, -2.22]);
addRacePart(new THREE.BoxGeometry(2.30, 0.075, 0.46), vehicleCarbon, [0, 0.34, -2.38]);
addRacePart(new THREE.BoxGeometry(1.08, 0.20, 0.075), vehicleVent, [0, 0.67, -2.405]);
for (const side of [-1, 1]) {
  addRacePart(new THREE.BoxGeometry(0.16, 0.095, 0.065), vehicleAccent, [side * 0.78, 0.51, -2.40]);
  addRacePart(new THREE.BoxGeometry(0.055, 0.022, 0.82), vehicleAccent, [side * 0.30, 1.084, -1.35]);
  for (let vent = 0; vent < 3; vent += 1) {
    addRacePart(new THREE.BoxGeometry(0.045, 0.018, 0.48), vehicleVent, [side * 0.66, 1.082, -1.38 + vent * 0.13]);
  }
  addRacePart(new THREE.BoxGeometry(0.12, 0.16, 1.05), vehicleCarbon, [side * 1.035, 0.48, -0.02]);
  addRacePart(new THREE.BoxGeometry(0.10, 0.13, 0.72), vehicleAccent, [side * 1.04, 0.56, 0.10]);
  addRacePart(new THREE.BoxGeometry(0.075, 0.26, 0.72), vehicleVent, [side * 1.015, 1.08, 0.68], [0.12, 0, 0]);
  addRacePart(new THREE.BoxGeometry(0.22, 0.06, 0.13), vehicleAccent, [side * 0.67, 1.02, 2.31]);
  addRacePart(new THREE.BoxGeometry(0.075, 0.62, 0.08), vehicleCarbon, [side * 0.70, 1.91, 1.86]);
}
// Rear diffuser, exhaust finishers, deck vents, and tall track wing.
addRacePart(new THREE.BoxGeometry(1.92, 0.20, 0.38), vehicleCarbon, [0, 0.38, 2.34]);
for (let fin = -2; fin <= 2; fin += 1) {
  addRacePart(new THREE.BoxGeometry(0.045, 0.20, 0.38), vehicleVent, [fin * 0.30, 0.28, 2.40]);
}
for (const side of [-1, 1]) {
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12), vehicleAlloy);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(side * 0.58, 0.56, 2.43);
  drivableVehicleGroup.add(exhaust);
}
for (let vent = 0; vent < 6; vent += 1) {
  addRacePart(new THREE.BoxGeometry(0.78, 0.022, 0.035), vehicleVent, [0, 1.12, 1.00 + vent * 0.12]);
}
addRacePart(new THREE.BoxGeometry(2.30, 0.105, 0.36), vehicleCarbon, [0, 2.22, 2.02], [-0.05, 0, 0]);
addRacePart(new THREE.BoxGeometry(2.18, 0.045, 0.23), vehicleAccent, [0, 2.285, 2.02], [-0.05, 0, 0]);

// Seven-spoke alloy wheel faces and red brake calipers.
for (const pivot of vehicleWheelPivots) {
  const rimFace = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.055, 18), vehicleAlloy);
  rimFace.rotation.z = Math.PI / 2;
  pivot.add(rimFace);
  for (let spokeIndex = 0; spokeIndex < 7; spokeIndex += 1) {
    const angle = (Math.PI * 2 * spokeIndex) / 7;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.25, 0.055), vehicleAlloy);
    spoke.position.set(0, Math.sin(angle) * 0.115, Math.cos(angle) * 0.115);
    spoke.rotation.x = -angle;
    pivot.add(spoke);
  }
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.12), vehicleBrake);
  caliper.position.set(0.17, 0.035, 0.10);
  pivot.add(caliper);
}
// Cabin fittings and vehicle-only damage panels.
const cabinMaterial = new THREE.MeshStandardMaterial({ color: 0x11191d, roughness: 0.88 });
const cabinLeather = new THREE.MeshStandardMaterial({ color: 0x252b2e, roughness: 0.92 });
const cabinAccent = new THREE.MeshStandardMaterial({ color: 0xb8b9b1, metalness: 0.65, roughness: 0.3 });
addRacePart(new THREE.BoxGeometry(1.72, 0.22, 0.38), cabinMaterial, [0, 1.13, -0.76]);
addRacePart(new THREE.BoxGeometry(1.60, 0.13, 0.22), cabinMaterial, [0, 1.13, 0.72]);
for (const side of [-1, 1]) {
  addRacePart(new THREE.BoxGeometry(0.40, 0.60, 0.48), cabinLeather, [side * 0.43, 1.16, 0.20], [-0.09, 0, 0]);
  addRacePart(new THREE.BoxGeometry(0.31, 0.20, 0.22), cabinLeather, [side * 0.43, 1.53, 0.34]);
  addRacePart(new THREE.BoxGeometry(0.10, 0.12, 0.20), cabinAccent, [side * 0.77, 1.29, -0.62]);
}
addRacePart(new THREE.BoxGeometry(0.18, 0.22, 0.56), cabinMaterial, [0, 1.07, -0.10]);
addRacePart(new THREE.BoxGeometry(0.18, 0.09, 0.18), cabinAccent, [0, 1.20, 0.02]);
const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 24), cabinAccent);
steeringWheel.position.set(-0.43, 1.40, -0.51); steeringWheel.rotation.x = Math.PI / 2; drivableVehicleGroup.add(steeringWheel);
addRacePart(new THREE.BoxGeometry(0.46, 0.14, 0.08), cabinMaterial, [-0.43, 1.29, -0.70]);
for (const side of [-1, 1]) addRacePart(new THREE.BoxGeometry(0.62, 0.025, 0.035), cabinAccent, [side * 0.31, 1.28, -1.96], [0, 0, side * 0.06]);
const vehicleDamageMaterial = new THREE.MeshStandardMaterial({ color: 0x3b4245, roughness: 0.92, metalness: 0.08 });
const vehicleDamageMarks = [
  { mesh: addRacePart(new THREE.BoxGeometry(0.92, 0.22, 0.025), vehicleDamageMaterial, [0, 0.59, -2.47]), threshold: 9 },
  { mesh: addRacePart(new THREE.BoxGeometry(0.92, 0.18, 0.025), vehicleDamageMaterial, [0, 0.57, 2.47]), threshold: 30 },
  { mesh: addRacePart(new THREE.BoxGeometry(0.025, 0.22, 1.05), vehicleDamageMaterial, [1.16, 0.76, 0.1]), threshold: 48 },
  { mesh: addRacePart(new THREE.BoxGeometry(0.025, 0.22, 1.05), vehicleDamageMaterial, [-1.16, 0.76, 0.1]), threshold: 66 }
];
for (const mark of vehicleDamageMarks) mark.mesh.visible = false;
const vehicleSmokeGroup = new THREE.Group();
vehicleSmokeGroup.position.set(0, 1.30, -1.00); vehicleSmokeGroup.visible = false;
const smokeMaterial = new THREE.MeshStandardMaterial({ color: 0x737a7c, transparent: true, opacity: 0.22, roughness: 1, depthWrite: false });
for (let puff = 0; puff < 5; puff += 1) {
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.11 + puff * 0.025, 8, 7), smokeMaterial);
  cloud.position.set(Math.sin(puff * 4.1) * 0.16, puff * 0.14, Math.cos(puff * 3.3) * 0.10);
  cloud.scale.set(1.0, 1.0 + puff * 0.14, 0.84); vehicleSmokeGroup.add(cloud);
}
drivableVehicleGroup.add(vehicleSmokeGroup);
// A wider, lower stance makes the player car read as a track-focused coupe.
drivableVehicleGroup.scale.set(1.07, 0.90, 1.05);
drivableVehicleGroup.position.set(8, 0, 70);
scene.add(drivableVehicleGroup);
const vehicle = {
  group: drivableVehicleGroup, wheels: vehicleWheelPivots, occupied: false,
  speed: 0, lateralSpeed: 0, heading: 0, steering: 0, suspensionPhase: 0,
  bodyPitch: 0, bodyRoll: 0,
  damage: THREE.MathUtils.clamp(Number(localStorage.getItem('projectGtaXVehicleDamage')) || 0, 0, 100),
  hitCooldown: 0, impactShake: 0, braking: false, handbrake: false,
  rpm: 850, gear: 'N', skidTimer: 0, indicator: 0, indicatorClock: 0,
  maxForwardSpeed: 44, maxReverseSpeed: 10
};
function updateVehicleDamageVisuals() {
  for (const mark of vehicleDamageMarks) mark.mesh.visible = vehicle.damage >= mark.threshold;
  vehicleHood.rotation.x = -0.025 + Math.max(0, vehicle.damage - 24) * 0.0015;
  vehicleFrontBumper.position.y = 0.47 - Math.max(0, vehicle.damage - 18) * 0.0018;
  vehicleFrontBumper.rotation.x = Math.max(0, vehicle.damage - 38) * 0.0017;
  vehicleSmokeGroup.visible = vehicle.damage >= 54;
}
function applyVehicleImpact(impactSpeed, contact = 'front') {
  const impact = Math.max(0, Number(impactSpeed) || 0);
  if (impact < 4.5 || vehicle.hitCooldown > 0) return false;
  vehicle.damage = THREE.MathUtils.clamp(vehicle.damage + Math.max(0, impact - 3.2) * 1.32, 0, 100);
  vehicle.hitCooldown = 0.42;
  vehicle.impactShake = Math.min(0.16, 0.035 + impact * 0.0045);
  playVehicleImpactSound(impact);
  if (contact === 'side') {
    vehicle.lateralSpeed *= -0.24;
    vehicle.heading += Math.sign(vehicle.steering || 1) * Math.min(0.055, impact * 0.002);
  } else {
    vehicle.speed *= -0.12; vehicle.lateralSpeed *= 0.55;
  }
  try { localStorage.setItem('projectGtaXVehicleDamage', String(vehicle.damage)); } catch { /* local saves may be unavailable */ }
  updateVehicleDamageVisuals(); syncVehicleConditionUI(); return true;
}
const vehicleRepairBay = new THREE.Vector3(77, 0, 64);
const repairPad = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 6.5), new THREE.MeshStandardMaterial({ color: 0x252d31, roughness: 0.95 }));
repairPad.rotation.x = -Math.PI / 2; repairPad.position.set(77, 0.018, 64); scene.add(repairPad);
for (const side of [-1, 1]) {
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 6.2), new THREE.MeshStandardMaterial({ color: 0xe4b64f, roughness: 0.72 }));
  stripe.position.set(77 + side * 3.5, 0.04, 64); scene.add(stripe);
}
const repairShopSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.9),
  new THREE.MeshBasicMaterial({ map: textTexture('AUTO SERVICE  ·  REPAIR', {width:768,height:180,fontSize:58,color:'#f3e4c3',glow:'#d9a74f',background:'rgba(12,17,20,.96)'}), toneMapped:false }));
repairShopSign.position.set(77, 4.6, 60.5); scene.add(repairShopSign);
function isNearVehicleRepairBay() {
  return Math.hypot(vehicle.group.position.x - vehicleRepairBay.x, vehicle.group.position.z - vehicleRepairBay.z) <= 6.2;
}
function repairPlayerVehicle() {
  if (!vehicle.occupied || !isNearVehicleRepairBay() || Math.abs(vehicle.speed) > 0.65 || Math.abs(vehicle.lateralSpeed) > 0.45) return false;
  vehicle.damage = 0; vehicle.speed = 0; vehicle.lateralSpeed = 0; vehicle.hitCooldown = 0;
  try { localStorage.setItem('projectGtaXVehicleDamage', '0'); } catch { /* local saves may be unavailable */ }
  updateVehicleDamageVisuals(); syncVehicleConditionUI(); return true;
}

function updateVehicleSignalLights(dt) {
  vehicle.indicatorClock = (vehicle.indicatorClock + dt) % 0.9;
  const blinkOn = vehicle.indicatorClock < 0.43;
  const leftActive = vehicle.occupied && blinkOn && (vehicle.indicator === 1 || vehicle.indicator === 2);
  const rightActive = vehicle.occupied && blinkOn && (vehicle.indicator === -1 || vehicle.indicator === 2);
  vehicleIndicatorLeftMaterial.emissiveIntensity = leftActive ? 2.2 : 0.04;
  vehicleIndicatorRightMaterial.emissiveIntensity = rightActive ? 2.2 : 0.04;
  vehicleReverseLampMaterial.emissiveIntensity = vehicle.occupied && vehicle.speed < -0.35 ? 1.8 : 0.04;
}

let vehicleAudio = null;
function ensureVehicleAudio() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return false;
  if (vehicleAudio) {
    if (vehicleAudio.context.state === 'suspended') vehicleAudio.context.resume().catch(() => {});
    return true;
  }
  try {
    const context = new AudioContextType();
    const output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);

    const engineFilter = context.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 420;
    engineFilter.Q.value = 0.7;
    const engineGain = context.createGain();
    engineGain.gain.value = 0;
    const engineLow = context.createOscillator();
    engineLow.type = 'sawtooth';
    const engineHigh = context.createOscillator();
    engineHigh.type = 'triangle';
    engineLow.frequency.value = 28;
    engineHigh.frequency.value = 58;
    engineLow.connect(engineFilter);
    engineHigh.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(output);
    engineLow.start();
    engineHigh.start();

    const tireBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const noiseData = tireBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i += 1) noiseData[i] = Math.random() * 2 - 1;
    const tireNoise = context.createBufferSource();
    tireNoise.buffer = tireBuffer;
    tireNoise.loop = true;
    const tireFilter = context.createBiquadFilter();
    tireFilter.type = 'bandpass';
    tireFilter.frequency.value = 950;
    tireFilter.Q.value = 0.85;
    const tireGain = context.createGain();
    tireGain.gain.value = 0;
    tireNoise.connect(tireFilter);
    tireFilter.connect(tireGain);
    tireGain.connect(output);
    tireNoise.start();

    const rainNoise = context.createBufferSource();
    rainNoise.buffer = tireBuffer;
    rainNoise.loop = true;
    const rainFilter = context.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 720;
    rainFilter.Q.value = 0.55;
    const rainGain = context.createGain();
    rainGain.gain.value = 0;
    rainNoise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(output);
    rainNoise.start();

    vehicleAudio = { context, output, engineLow, engineHigh, engineFilter, engineGain,
      tireFilter, tireGain, rainFilter, rainGain };
    context.resume().catch(() => {});
    return true;
  } catch (error) {
    console.warn('Vehicle audio could not be initialized; gameplay remains available.', error);
    return false;
  }
}

function updateVehicleAudio() {
  if (!vehicleAudio) return;
  const { context, output, engineLow, engineHigh, engineFilter, engineGain, tireFilter, tireGain, rainFilter, rainGain } = vehicleAudio;
  if (context.state === 'closed') return;
  const now = context.currentTime;
  const mix = THREE.MathUtils.clamp(Number(gameSettings.master) / 100, 0, 1) *
    THREE.MathUtils.clamp(Number(gameSettings.sfx) / 100, 0, 1) * 0.82;
  output.gain.setTargetAtTime(mix, now, 0.08);

  const active = controls.isLocked && vehicle.occupied;
  const rpm = THREE.MathUtils.clamp(Number(vehicle.rpm) || 850, 700, 9000);
  const crankFrequency = rpm / 60 * 2;
  engineLow.frequency.setTargetAtTime(22 + crankFrequency, now, 0.055);
  engineHigh.frequency.setTargetAtTime(42 + crankFrequency * 2.08, now, 0.055);
  engineFilter.frequency.setTargetAtTime(300 + rpm * 0.12, now, 0.08);
  const engineLevel = active ? (0.052 + Math.abs(vehicle.throttle || 0) * 0.038 + Math.abs(vehicle.speed) / vehicle.maxForwardSpeed * 0.018) : 0;
  engineGain.gain.setTargetAtTime(engineLevel, now, active ? 0.10 : 0.18);

  const lateralSlip = Math.max(0, Math.abs(vehicle.lateralSpeed) - 0.7);
  const driftLoad = vehicle.handbrake ? Math.abs(vehicle.speed) / 18 : 0;
  const squeal = active ? THREE.MathUtils.clamp(Math.max(lateralSlip / 4.8, driftLoad * Math.abs(vehicle.steering)), 0, 1) : 0;
  tireFilter.frequency.setTargetAtTime(620 + squeal * 1500, now, 0.06);
  tireGain.gain.setTargetAtTime(squeal * 0.055, now, 0.09);
  const outsideCity = controls.isLocked && player.position.z >= 29.6;
  const weatherBed = outsideCity
    ? (weatherState.mode === 'rain' ? 0.042 : weatherState.mode === 'cloudy' ? 0.008 : 0)
    : 0;
  rainFilter.frequency.setTargetAtTime(weatherState.mode === 'rain' ? 760 : 420, now, 0.35);
  rainGain.gain.setTargetAtTime(weatherBed, now, 0.6);
}

function playVehicleImpactSound(impactSpeed) {
  if (!vehicleAudio || vehicleAudio.context.state === 'closed') return;
  const context = vehicleAudio.context;
  const now = context.currentTime;
  try {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const strength = THREE.MathUtils.clamp(Number(impactSpeed) / 28, 0.22, 1);
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(105 + strength * 42, now);
    oscillator.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    envelope.gain.setValueAtTime(0.16 * strength, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    oscillator.connect(envelope);
    envelope.connect(vehicleAudio.output);
    oscillator.start(now);
    oscillator.stop(now + 0.19);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  } catch { /* audio feedback is optional */ }
}

// A circular instanced buffer stores tyre marks without allocating a mesh per skid.
const vehicleSkidCapacity = 720;
const vehicleSkidMaterial = new THREE.MeshBasicMaterial({
  color: 0x171b1d, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
});
const vehicleSkidMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.78), vehicleSkidMaterial, vehicleSkidCapacity);
vehicleSkidMesh.count = 0;
vehicleSkidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
vehicleSkidMesh.frustumCulled = false;
scene.add(vehicleSkidMesh);
let vehicleSkidWriteIndex = 0;
let vehicleSkidFilled = 0;
const vehicleSkidOffset = new THREE.Vector3();
const vehicleSkidPosition = new THREE.Vector3();
const vehicleSkidScale = new THREE.Vector3(1, 1, 1);
const vehicleSkidQuaternion = new THREE.Quaternion();
const vehicleSkidEuler = new THREE.Euler(-Math.PI / 2, 0, 0);
const vehicleSkidMatrix = new THREE.Matrix4();
function stampVehicleSkids(dt) {
  vehicle.skidTimer = Math.max(0, vehicle.skidTimer - dt);
  const speed = Math.abs(vehicle.speed);
  const isSliding = vehicle.occupied && player.position.z >= 29.6 && speed > 7.5 &&
    (Math.abs(vehicle.lateralSpeed) > 1.0 || vehicle.handbrake || (vehicle.braking && speed > 14));
  if (!isSliding || vehicle.skidTimer > 0) return;
  vehicle.skidTimer = 0.075;
  vehicleSkidEuler.y = vehicle.heading;
  vehicleSkidQuaternion.setFromEuler(vehicleSkidEuler);
  for (const side of [-1, 1]) {
    vehicleSkidOffset.set(side * 1.01, 0, 1.48).applyAxisAngle(worldUp, vehicle.heading);
    vehicleSkidPosition.copy(vehicle.group.position).add(vehicleSkidOffset);
    vehicleSkidPosition.y = 0.044;
    vehicleSkidMatrix.compose(vehicleSkidPosition, vehicleSkidQuaternion, vehicleSkidScale);
    vehicleSkidMesh.setMatrixAt(vehicleSkidWriteIndex, vehicleSkidMatrix);
    vehicleSkidWriteIndex = (vehicleSkidWriteIndex + 1) % vehicleSkidCapacity;
    vehicleSkidFilled = Math.min(vehicleSkidCapacity, vehicleSkidFilled + 1);
  }
  vehicleSkidMesh.count = vehicleSkidFilled;
  vehicleSkidMesh.instanceMatrix.needsUpdate = true;
}
const vehicleForward = new THREE.Vector3();
const vehicleRight = new THREE.Vector3();
const vehicleNextPosition = new THREE.Vector3();
const vehicleExitOffset = new THREE.Vector3();

// Light boulevard traffic. Vehicles reuse the sedan's geometry/materials to keep
// the moving city cars inexpensive; only their body paint is unique.
function createTrafficCar(x, z, heading, speed, color, direction, style = 'sedan') {
  const group = trafficVehiclePrototype.clone(true);
  group.position.set(x, 0, z);
  group.rotation.y = heading;
  group.scale.setScalar(0.82);
  group.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = false;
    object.receiveShadow = false;
    if (object.material === vehiclePaint) {
      object.material = vehiclePaint.clone();
      object.material.color.setHex(color);
    }
  });
  const roofAccessory = (geometry, material, position) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position); mesh.castShadow = false; mesh.receiveShadow = false; group.add(mesh);
  };
  if (style === 'taxi') {
    const taxiYellow = new THREE.MeshStandardMaterial({ color: 0xe5bd4d, emissive: 0x6c4a11, emissiveIntensity: 0.35, roughness: 0.62 });
    roofAccessory(new THREE.BoxGeometry(0.72, 0.18, 0.34), taxiYellow, [0, 2.05, -0.10]);
    roofAccessory(new THREE.BoxGeometry(0.48, 0.04, 0.23), trafficRubberTrim, [0, 2.16, -0.10]);
  } else if (style === 'delivery') {
    const cargoWhite = new THREE.MeshStandardMaterial({ color: 0xd8d8ce, roughness: 0.86 });
    roofAccessory(new THREE.BoxGeometry(1.62, 0.48, 1.25), cargoWhite, [0, 1.98, 0.66]);
    roofAccessory(new THREE.BoxGeometry(1.70, 0.10, 1.34), trafficChrome, [0, 2.24, 0.66]);
  } else if (style === 'sport') {
    roofAccessory(new THREE.BoxGeometry(1.78, 0.08, 0.22), trafficRubberTrim, [0, 1.92, 2.12]);
    roofAccessory(new THREE.BoxGeometry(0.08, 0.20, 0.08), trafficChrome, [-0.62, 1.81, 1.98]);
    roofAccessory(new THREE.BoxGeometry(0.08, 0.20, 0.08), trafficChrome, [0.62, 1.81, 1.98]);
  } else if (style === 'utility') {
    roofAccessory(new THREE.BoxGeometry(1.70, 0.06, 0.08), trafficChrome, [0, 2.02, 0.10]);
    roofAccessory(new THREE.BoxGeometry(0.08, 0.20, 1.35), trafficChrome, [-0.72, 1.95, 0.10]);
    roofAccessory(new THREE.BoxGeometry(0.08, 0.20, 1.35), trafficChrome, [0.72, 1.95, 0.10]);
  }
  scene.add(group);
  const wheels = group.children.filter(child => child.isGroup);
  return { group, wheels, speed, currentSpeed: speed, direction, style, zLane: z, bumpOffset: 0, impactRoll: 0, minX: -242, maxX: 242 };
}
const cityTraffic = [
  createTrafficCar(-188, 51, -Math.PI / 2, 7.8, 0x526b83, 1, 'taxi'),
  createTrafficCar(-88, 51, -Math.PI / 2, 8.8, 0x9b4036, 1, 'sedan'),
  createTrafficCar(-28, 51, -Math.PI / 2, 7.4, 0x343e4a, 1, 'delivery'),
  createTrafficCar(88, 55, Math.PI / 2, 8.0, 0xd0d0c8, -1, 'sport'),
  createTrafficCar(188, 55, Math.PI / 2, 8.4, 0x6a7967, -1, 'utility'),
  createTrafficCar(20, 55, Math.PI / 2, 7.2, 0x8a6b54, -1, 'sedan')
];
const trafficSignalCycle = { duration: 18, phase: 0, greenDirection: 1 };
const signalLenses = [];
const signalHousing = new THREE.MeshStandardMaterial({ color: 0x171d20, roughness: 0.78, metalness: 0.18 });
const signalPoleMaterial = new THREE.MeshStandardMaterial({ color: 0x303a3e, roughness: 0.55, metalness: 0.60 });
const redSignalMaterial = new THREE.MeshStandardMaterial({ color: 0x4c1715, emissive: 0x160302, emissiveIntensity: 0.2 });
const amberSignalMaterial = new THREE.MeshStandardMaterial({ color: 0x51401a, emissive: 0x1a1102, emissiveIntensity: 0.2 });
const greenSignalMaterial = new THREE.MeshStandardMaterial({ color: 0x164b2e, emissive: 0x021b0b, emissiveIntensity: 0.2 });
for (const [x, z, direction] of [[-9, 43, 1], [9, 63, -1], [-9, 63, 1], [9, 43, -1]]) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 6.2, 9), signalPoleMaterial);
  pole.position.set(x, 3.1, z);
  scene.add(pole);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.45, 0.42), signalHousing);
  housing.position.set(x, 5.05, z);
  scene.add(housing);
  for (let lensIndex = 0; lensIndex < 3; lensIndex += 1) {
    const material = [redSignalMaterial, amberSignalMaterial, greenSignalMaterial][lensIndex];
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), material);
    lens.position.set(x, 5.50 - lensIndex * 0.44, z + (direction === 1 ? -0.224 : 0.224));
    scene.add(lens);
    signalLenses.push({ color: lensIndex, direction });
  }
}
function updateTrafficSignalVisuals(dt) {
  trafficSignalCycle.phase = (trafficSignalCycle.phase + dt) % trafficSignalCycle.duration;
  trafficSignalCycle.greenDirection = trafficSignalCycle.phase < 7 ? 1 :
    trafficSignalCycle.phase < 9 ? 0 :
    trafficSignalCycle.phase < 16 ? -1 : 0;
  const amberDirection = trafficSignalCycle.phase >= 7 && trafficSignalCycle.phase < 9 ? 1 :
    trafficSignalCycle.phase >= 16 ? -1 : 0;
  for (const signal of signalLenses) {
    const active = signal.color === 0
      ? (amberDirection ? signal.direction !== amberDirection : signal.direction !== trafficSignalCycle.greenDirection)
      : signal.color === 1
        ? signal.direction === amberDirection
        : trafficSignalCycle.greenDirection === signal.direction;
    const materials = [redSignalMaterial, amberSignalMaterial, greenSignalMaterial];
    materials[signal.color].emissiveIntensity = active ? 2.0 : 0.14;
  }
}
function updateCityTraffic(dt) {
  for (const trafficCar of cityTraffic) {
    const stopLine = trafficCar.direction > 0 ? -8 : 8;
    const distanceToSignal = (stopLine - trafficCar.group.position.x) * trafficCar.direction;
    const signalRed = trafficSignalCycle.greenDirection !== trafficCar.direction;
    const shouldStop = signalRed && distanceToSignal > 0 && distanceToSignal < 8.5;
    trafficCar.currentSpeed = THREE.MathUtils.damp(trafficCar.currentSpeed ?? trafficCar.speed,
      shouldStop ? 0 : trafficCar.speed, shouldStop ? 5.5 : 2.8, dt);
    const nextX = trafficCar.group.position.x + trafficCar.currentSpeed * trafficCar.direction * dt;
    const wraps = trafficCar.direction > 0 ? nextX > trafficCar.maxX : nextX < trafficCar.minX;
    if (wraps) {
      trafficCar.group.position.x = trafficCar.direction > 0 ? trafficCar.minX : trafficCar.maxX;
    } else {
      const nearPlayerCar = Math.hypot(nextX - vehicle.group.position.x, trafficCar.zLane - vehicle.group.position.z) < 3.0;
      const nearPlayer = !vehicle.occupied && Math.hypot(nextX - player.position.x, trafficCar.zLane - player.position.z) < 3.8;
      const nearPedestrian = ambientActors.some(actor =>
        Math.hypot(nextX - actor.group.position.x, trafficCar.zLane - actor.group.position.z) < 2.8
      );
      const nearOtherTraffic = cityTraffic.some(other => {
        if (other === trafficCar) return false;
        const laneSeparation = Math.abs(trafficCar.zLane - other.zLane);
        const xSeparation = Math.abs(nextX - other.group.position.x);
        return laneSeparation < 2.4 ? xSeparation < 6.0 : Math.hypot(xSeparation, laneSeparation) < 2.8;
      });
      if (!nearPlayerCar && !nearPlayer && !nearPedestrian && !nearOtherTraffic) {
        trafficCar.group.position.x = nextX;
      }
    }
    trafficCar.bumpOffset = THREE.MathUtils.damp(trafficCar.bumpOffset || 0, 0, 5.2, dt);
    trafficCar.impactRoll = THREE.MathUtils.damp(trafficCar.impactRoll || 0, 0, 7.0, dt);
    trafficCar.group.position.z = trafficCar.zLane + trafficCar.bumpOffset;
    trafficCar.group.rotation.z = trafficCar.impactRoll;
    for (const wheel of trafficCar.wheels) wheel.rotation.x += (trafficCar.currentSpeed ?? trafficCar.speed) * dt / 0.39;
  }
}

const cityMissionWaypoint = new THREE.Group();
const missionGlow = new THREE.MeshStandardMaterial({color:0x45b5e9,emissive:0x187aa7,emissiveIntensity:1.5,transparent:true,opacity:0.9,roughness:0.3,metalness:0.2});
const missionCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.18,3.5,10), missionGlow);
missionCore.position.y = 1.8;
missionCore.castShadow = false;
cityMissionWaypoint.add(missionCore);
const missionRing = new THREE.Mesh(new THREE.TorusGeometry(1.35,0.10,8,32), missionGlow);
missionRing.rotation.x = Math.PI / 2;
missionRing.position.y = 0.15;
missionRing.castShadow = false;
cityMissionWaypoint.add(missionRing);
const missionCap = new THREE.Mesh(new THREE.ConeGeometry(0.58,0.75,8), missionGlow);
missionCap.position.y = 3.95;
missionCap.castShadow = false;
cityMissionWaypoint.add(missionCap);
cityMissionWaypoint.position.set(0,0,390);
cityMissionWaypoint.visible = false;
scene.add(cityMissionWaypoint);
const cityMission = {active:false,completed:false,target:new THREE.Vector3(0,0,390)};
const citySprintTrial = {
  active: false, completed: false, failed: false, startTime: 0, remaining: 135,
  checkpointIndex: 0,
  checkpoints: [
    new THREE.Vector3(0, 0, 148),
    new THREE.Vector3(142, 0, 248),
    new THREE.Vector3(-142, 0, 348),
    new THREE.Vector3(0, 0, 390)
  ],
  bestTime: Number(localStorage.getItem('projectGtaXSprintBest')) || 0
};
const sprintMarker = new THREE.Group();
const sprintMarkerMaterial = new THREE.MeshStandardMaterial({
  color: 0xe7b45f, emissive: 0x9c5f19, emissiveIntensity: 1.25,
  transparent: true, opacity: 0.92, roughness: 0.32, metalness: 0.18
});
const sprintMarkerRing = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.16, 9, 40), sprintMarkerMaterial);
sprintMarkerRing.rotation.x = Math.PI / 2;
sprintMarkerRing.position.y = 0.18;
sprintMarker.add(sprintMarkerRing);
const sprintMarkerColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 4.4, 10), sprintMarkerMaterial);
sprintMarkerColumn.position.y = 2.2;
sprintMarker.add(sprintMarkerColumn);
const sprintMarkerCap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.72, 9), sprintMarkerMaterial);
sprintMarkerCap.position.y = 4.72;
sprintMarker.add(sprintMarkerCap);
sprintMarker.visible = false;
scene.add(sprintMarker);


// Add collision boundaries at the perimeter; the open entry remains passable.
colliders.push({ minX: -36, maxX: 36, minZ: -29, maxZ: -27.7 });
colliders.push({ minX: -37, maxX: -35.4, minZ: -28, maxZ: 28 });
colliders.push({ minX: 35.4, maxX: 37, minZ: -28, maxZ: 28 });
colliders.push({ minX: -36, maxX: -6.2, minZ: 27.3, maxZ: 29 });
colliders.push({ minX: 6.2, maxX: 36, minZ: 27.3, maxZ: 29 });

// Player state and switchable third-/first-person movement.
const keys = new Set();
const gamepadButtonStates = new Map();
let activeGamepadIndex = null;
function getKeybind(action) { return gameSettings.keybinds?.[action] || defaultKeybinds[action]; }
function getGamepadButton(action) { return Number(gameSettings.gamepadButtons?.[action] ?? settingsDefaults.gamepadButtons[action]); }
// The four arrow keys are always accepted as movement alternatives, even when
// the player has customized the primary WASD bindings in Settings.
const movementArrowAliases = {
  forward: ['ArrowUp'],
  backward: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight']
};
function isActionDown(action) {
  if (keys.has(getKeybind(action))) return true;
  if (movementArrowAliases[action]?.some(code => keys.has(code))) return true;
  if (action === 'sprint' && (keys.has('ShiftLeft') || keys.has('ShiftRight'))) return true;
  return false;
}
function keyCodeLabel(code) {
  if (!code) return 'UNASSIGNED';
  const known = { Space: 'SPACE', ShiftLeft: 'LEFT SHIFT', ShiftRight: 'RIGHT SHIFT', ControlLeft: 'LEFT CTRL', ControlRight: 'RIGHT CTRL', AltLeft: 'LEFT ALT', AltRight: 'RIGHT ALT', Escape: 'ESC', ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Backspace: 'BACKSPACE', Tab: 'TAB', Enter: 'ENTER' };
  if (known[code]) return known[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `NUM ${code.slice(6)}`;
  return code.toUpperCase().replace(/([A-Z])([0-9])/g, '$1 $2');
}
function connectedGamepad() {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  return Array.from(pads || []).find(pad => pad && pad.connected) || null;
}
function axisWithDeadzone(value, deadzone = Number(gameSettings.gamepadDeadzone ?? 16) / 100) {
  const v = Number(value) || 0;
  if (Math.abs(v) < deadzone) return 0;
  return Math.sign(v) * (Math.abs(v) - deadzone) / (1 - deadzone);
}
function buttonJustPressed(pad, index) {
  const pressed = Boolean(pad?.buttons?.[index]?.pressed);
  const key = `${pad?.index ?? 'none'}:${index}`;
  const previous = gamepadButtonStates.get(key) || false;
  gamepadButtonStates.set(key, pressed);
  return pressed && !previous;
}
const player = {
  position: new THREE.Vector3(0, 0, 18),
  radius: 0.38,
  height: 1.72,
  verticalVelocity: 0,
  grounded: true,
  walkSpeed: 4.35,
  sprintSpeed: 7.4,
  jumpBuffer: 0,
  coyoteTime: 0,
  landingImpact: 0
};
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const viewDirection = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();
let cameraTargetInitialized = false;
const cameraShoulderRight = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);
const desiredCameraPosition = new THREE.Vector3();
let cameraMode = 'thirdPerson';
let cameraDistance = 5.2;
const cameraRaycaster = new THREE.Raycaster();
const cameraRayDirection = new THREE.Vector3();
const cameraProbeOrigin = new THREE.Vector3();
let isMoving = false;
let isSprinting = false;
let actualMoveSpeed = 0;
let frameCount = 0;
let fpsTime = 0;

// Joe Frumple is an original articulated 3D character. His complete model and
// animation rig are generated locally, so there are no remote asset dependencies.
const savedCharacter = localStorage.getItem('projectGtaXCharacter') === 'trevor' ? 'trevor' : 'joe';
const playerCharacterRoster = { joe: createJoeFrumple(), trevor: null };
if (savedCharacter === 'trevor') playerCharacterRoster.trevor = createTrevorFrumple();
let playerCharacterType = savedCharacter;
let playerCharacter = playerCharacterRoster[playerCharacterType];
let avatar = playerCharacter.group;
scene.add(avatar);

const characterToast = document.createElement('div');
characterToast.className = 'character-switch-toast';
characterToast.setAttribute('role', 'status');
characterToast.setAttribute('aria-live', 'polite');
root.append(characterToast);
let characterToastTimer = 0;
function showCharacterToast() {
  window.clearTimeout(characterToastTimer);
  characterToast.textContent = 'CHARACTER SELECTED  ·  ' + (playerCharacterType === 'trevor' ? 'TREVOR' : 'JOE FRUMPLE');
  characterToast.classList.add('visible');
  characterToastTimer = window.setTimeout(() => characterToast.classList.remove('visible'), 2400);
}
function switchPlayerCharacter() {
  if (vehicle.occupied) return false;
  const previousYaw = avatar.rotation.y;
  scene.remove(avatar);
  playerCharacterType = playerCharacterType === 'joe' ? 'trevor' : 'joe';
  if (!playerCharacterRoster[playerCharacterType]) playerCharacterRoster[playerCharacterType] = createTrevorFrumple();
  playerCharacter = playerCharacterRoster[playerCharacterType];
  avatar = playerCharacter.group;
  avatar.position.set(player.position.x, player.position.y, player.position.z);
  avatar.rotation.y = previousYaw;
  avatar.visible = cameraMode === 'thirdPerson';
  scene.add(avatar);
  localStorage.setItem('projectGtaXCharacter', playerCharacterType);
  showCharacterToast();
  return true;
}

function setCameraMode(mode) {
  cameraMode = mode;
  const thirdPerson = cameraMode === 'thirdPerson';
  avatar.visible = thirdPerson && !vehicle.occupied;
  hud.classList.toggle('third-person', thirdPerson);
  if (viewModeLabel) viewModeLabel.textContent = thirdPerson ? 'THIRD-PERSON VIEW' : 'FIRST-PERSON VIEW';
}

function toggleCameraMode() {
  setCameraMode(cameraMode === 'thirdPerson' ? 'firstPerson' : 'thirdPerson');
}
setCameraMode('thirdPerson');
setMultiplayerStatus('Not connected · connect a server to invite friends.');

function collidesAt(x, z, radius = player.radius) {
  // Keep the original resort interior enclosed, but let the player leave
  // through the front doors and explore the new outdoor city district.
  if (z < 29.6 && (x < -34.8 || x > 34.8 || z < -26.8 || z > 26.7)) {
    const inDoor = Math.abs(x) < 5.5 && z > 26.7 && z < 29.6;
    if (!inDoor) return true;
  }
  if (z >= 29.6 && (x - radius < -248 || x + radius > 248 || z + radius > 410)) return true;
  for (const c of colliders) {
    if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) return true;
  }
  return false;
}

function updateCityMinimap(dt) {
  if (!cityMinimap || !cityMinimapContext) return;
  const visible = controls.isLocked && hud.classList.contains('active') &&
    player.position.z >= 29.6 && cityMinimapEnabled;
  cityMinimap.hidden = !visible;
  if (!visible) return;
  cityMinimapClock += dt;
  if (cityMinimapClock < 0.12) return;
  cityMinimapClock = 0;

  const ctx = cityMinimapContext;
  const width = cityMinimap.width;
  const height = cityMinimap.height;
  const scaleX = width / 520;
  const scaleZ = height / 430;
  const mapX = x => (x + 260) * scaleX;
  const mapZ = z => (z + 15) * scaleZ;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#10181e';
  ctx.fillRect(0, 0, width, height);

  // Draw the main boulevard and the wider street grid.
  ctx.fillStyle = '#4a535a';
  for (const z of [53, 150, 250, 350]) ctx.fillRect(mapX(-260), mapZ(z - (z === 53 ? 8 : 6)), width, (z === 53 ? 16 : 12) * scaleZ);
  for (const x of [0, -200, -120, 120, 200]) ctx.fillRect(mapX(x - (x === 0 ? 7 : 6)), mapZ(-15), (x === 0 ? 14 : 12) * scaleX, height);
  ctx.fillStyle = 'rgba(206,214,214,.35)';
  for (const z of [53, 150, 250, 350]) {
    ctx.fillRect(mapX(-260), mapZ(z) - 0.65, width, 1.1);
  }

  // Building footprints and pocket parks.
  ctx.fillStyle = '#59636a';
  for (const [x, z, w, d] of cityBlocks) {
    ctx.fillRect(mapX(x - w / 2), mapZ(z - d / 2), w * scaleX, d * scaleZ);
  }
  for (let row = 0; row < expandedCityRows.length; row += 1) {
    for (let col = 0; col < expandedCityColumns.length; col += 1) {
      const x = expandedCityColumns[col], z = expandedCityRows[row];
      const w = 27 + (col % 3) * 3, d = 28 + (row % 2) * 4;
      ctx.fillRect(mapX(x - w / 2), mapZ(z - d / 2), w * scaleX, d * scaleZ);
    }
  }
  ctx.fillStyle = '#47694b';
  for (const park of parkPatches) {
    ctx.fillRect(mapX(park.x - park.width / 2), mapZ(park.z - park.depth / 2), park.width * scaleX, park.depth * scaleZ);
  }

  // The repair shop and active delivery destination use distinct map symbols.
  ctx.fillStyle = '#d8b46e';
  ctx.fillRect(mapX(vehicleRepairBay.x) - 2.2, mapZ(vehicleRepairBay.z) - 2.2, 4.4, 4.4);
  if (cityMission.active) {
    const mx = mapX(cityMission.target.x), mz = mapZ(cityMission.target.z);
    ctx.beginPath(); ctx.arc(mx, mz, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#54c4ed'; ctx.fill();
    ctx.strokeStyle = '#e4f8ff'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  if (citySprintTrial.active) {
    const checkpoint = citySprintTrial.checkpoints[citySprintTrial.checkpointIndex];
    const mx = mapX(checkpoint.x), mz = mapZ(checkpoint.z);
    ctx.beginPath(); ctx.arc(mx, mz, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#efbd69'; ctx.fill();
    ctx.strokeStyle = '#fff1d2'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  // Nearby traffic and pedestrians are shown as small moving blips.
  for (const car of cityTraffic) {
    const x = mapX(car.group.position.x), z = mapZ(car.group.position.z);
    ctx.fillStyle = '#d2a36b';
    ctx.fillRect(x - 1.7, z - 1.7, 3.4, 3.4);
  }
  for (const actor of ambientActors) {
    if (actor.role !== 'pedestrian') continue;
    const x = mapX(actor.group.position.x), z = mapZ(actor.group.position.z);
    ctx.fillStyle = '#b5c4bd';
    ctx.beginPath(); ctx.arc(x, z, 1.5, 0, Math.PI * 2); ctx.fill();
  }

  // The player arrow rotates to match character/car heading.
  const px = mapX(player.position.x), pz = mapZ(player.position.z);
  ctx.save();
  ctx.translate(px, pz);
  ctx.rotate(-avatar.rotation.y);
  ctx.beginPath();
  ctx.moveTo(0, -7.5); ctx.lineTo(-4.6, 5.1); ctx.lineTo(0, 3.1); ctx.lineTo(4.6, 5.1);
  ctx.closePath();
  ctx.fillStyle = vehicle.occupied ? '#f3c36d' : '#f4f4ed';
  ctx.fill();
  ctx.strokeStyle = '#152028'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();

  // North marker and frame.
  ctx.fillStyle = 'rgba(238,242,240,.75)';
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('N', width - 9, 14);
  ctx.strokeStyle = 'rgba(214,227,229,.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);
}



function updateLocation() {
  const p = player.position;
  
const found = roomMarkers.find(r => p.x >= r.x1 && p.x <= r.x2 && p.z >= r.z1 && p.z <= r.z2);
  locationLabel.textContent = found ? found.name : 'THE OUTER CITY';
  if (pauseScreen?.classList.contains('visible')) syncPauseMenu();
}

function isNearDrivableVehicle(maxDistance = 4.4) {
  return !vehicle.occupied && Math.hypot(player.position.x - vehicle.group.position.x, player.position.z - vehicle.group.position.z) <= maxDistance;
}
function enterDrivableVehicle() {
  if (vehicle.occupied || !isNearDrivableVehicle()) return false;
  if (cameraMode !== 'thirdPerson') setCameraMode('thirdPerson');
  vehicle.occupied = true;
  vehicle.speed = 0;
  vehicle.lateralSpeed = 0;
  vehicle.steering = 0;
  player.position.copy(vehicle.group.position);
  player.position.y = 0;
  player.verticalVelocity = 0;
  player.grounded = true;
  velocity.set(0, 0, 0);
  cameraDistance = 7.2;
  avatar.visible = false;
  npcInteractionHint?.classList.remove('visible');
  return true;
}
function exitDrivableVehicle() {
  if (!vehicle.occupied) return false;
  vehicle.occupied = false;
  vehicle.speed = 0;
  vehicle.lateralSpeed = 0;
  vehicle.steering = 0;
  vehicle.braking = false;
  vehicle.handbrake = false;
  vehicle.indicator = 0;
  const offsets = [
    [1.55, 0, 0],
    [-1.55, 0, 0],
    [0, 0, 2.65]
  ];
  let exitPosition = null;
  for (const offset of offsets) {
    vehicleExitOffset.set(...offset).applyAxisAngle(worldUp, vehicle.heading);
    const x = vehicle.group.position.x + vehicleExitOffset.x;
    const z = vehicle.group.position.z + vehicleExitOffset.z;
    if (!collidesAt(x, z, player.radius)) {
      exitPosition = { x, z };
      break;
    }
  }
  if (!exitPosition) {
    vehicleExitOffset.set(0, 0, 3.0).applyAxisAngle(worldUp, vehicle.heading);
    exitPosition = { x: vehicle.group.position.x + vehicleExitOffset.x, z: vehicle.group.position.z + vehicleExitOffset.z };
  }
  player.position.set(exitPosition.x, 0, exitPosition.z);
  player.verticalVelocity = 0;
  player.grounded = true;
  velocity.set(0, 0, 0);
  cameraDistance = 5.2;
  avatar.visible = cameraMode === 'thirdPerson';
  return true;
}
function updateVehicleDriving(dt, pad, leftX, leftY) {
  const keyboardThrottle = Number(isActionDown('forward')) - Number(isActionDown('backward'));
  let throttle = THREE.MathUtils.clamp(keyboardThrottle - leftY, -1, 1);
  const accelerator = Number(pad?.buttons?.[7]?.value) || 0;
  const controllerBrake = Number(pad?.buttons?.[6]?.value) || 0;
  if (accelerator > 0.15) throttle = Math.max(throttle, accelerator);
  const steeringInput = THREE.MathUtils.clamp(
    Number(isActionDown('right')) - Number(isActionDown('left')) + leftX, -1, 1
  );
  const braking = isActionDown('jump') || controllerBrake > 0.35;
  const handbrake = isActionDown('sprint');
  vehicle.braking = braking;
  vehicle.handbrake = handbrake;
  const engineHealth = Math.max(0.48, 1 - Math.max(0, vehicle.damage - 22) * 0.006);
  const tireHealth = Math.max(0.58, 1 - vehicle.damage * 0.0038);
  if (handbrake) {
    vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 4.0, dt);
  } else if (braking) {
    vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 15 * (weatherState.mode === 'rain' ? 0.80 : 1), dt);
  } else if (throttle > 0.05) {
    if (vehicle.speed < -0.35) vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 10, dt);
    else vehicle.speed = Math.min(vehicle.maxForwardSpeed * engineHealth, vehicle.speed + 17.5 * engineHealth * throttle * dt);
  } else if (throttle < -0.05) {
    if (vehicle.speed > 0.35) vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 10, dt);
    else vehicle.speed = Math.max(-vehicle.maxReverseSpeed, vehicle.speed - 9.2 * Math.abs(throttle) * dt);
  } else {
    vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 1.15, dt);
  }

  vehicle.steering = THREE.MathUtils.damp(vehicle.steering, steeringInput, 5.8, dt);
  vehicle.throttle = throttle;
  steeringWheel.rotation.y = -vehicle.steering * 0.72;
  const speedRatio = Math.min(1, Math.abs(vehicle.speed) / vehicle.maxForwardSpeed);
  const directionSign = Math.sign(vehicle.speed || 1);
  const turnRate = 0.28 + speedRatio * 1.75;
  if (Math.abs(vehicle.speed) > 0.18) {
    vehicle.heading -= vehicle.steering * turnRate * dt * directionSign;
  }

  // A lightweight tire model: steering creates lateral slip, while tire grip
  // progressively settles the chassis back toward the direction of travel.
  const desiredLateralSpeed = -vehicle.steering * Math.abs(vehicle.speed) * (handbrake ? 0.52 : 0.19);
  const weatherGrip = weatherState.mode === 'rain' ? 0.72 : weatherState.mode === 'cloudy' ? 0.94 : 1;
  const tireGrip = (handbrake ? 1.35 : braking ? 7.5 : 3.9 + speedRatio * 1.4) * tireHealth * weatherGrip;
  vehicle.lateralSpeed = THREE.MathUtils.damp(vehicle.lateralSpeed, desiredLateralSpeed, tireGrip, dt);
  vehicleForward.set(0, 0, -1).applyAxisAngle(worldUp, vehicle.heading);
  vehicleRight.set(1, 0, 0).applyAxisAngle(worldUp, vehicle.heading);
  vehicleNextPosition.copy(vehicle.group.position)
    .addScaledVector(vehicleForward, vehicle.speed * dt)
    .addScaledVector(vehicleRight, vehicle.lateralSpeed * dt);

  const pedestrianAhead = ambientActors.some(actor => {
    if (actor.stationary) return false;
    return Math.hypot(actor.group.position.x - vehicleNextPosition.x, actor.group.position.z - vehicleNextPosition.z) < 1.55;
  });
  const currentX = vehicle.group.position.x, currentZ = vehicle.group.position.z;
  const blockedX = collidesAt(vehicleNextPosition.x, currentZ, 1.28);
  const blockedZ = collidesAt(currentX, vehicleNextPosition.z, 1.28);
  const blockedCombined = collidesAt(vehicleNextPosition.x, vehicleNextPosition.z, 1.28);
  const trafficContact = cityTraffic.find(car =>
    Math.hypot(vehicleNextPosition.x - car.group.position.x, vehicleNextPosition.z - car.group.position.z) < 2.9
  );
  const blockedByTraffic = Boolean(trafficContact);
  const cornerOnlyContact = blockedCombined && !blockedX && !blockedZ && !blockedByTraffic;
  const hardContact = blockedX || blockedZ || blockedCombined || blockedByTraffic;
  const impactSpeed = Math.hypot(vehicle.speed, vehicle.lateralSpeed) +
    (trafficContact ? Math.abs(trafficContact.currentSpeed || trafficContact.speed) * 0.38 : 0);
  if (!pedestrianAhead && !hardContact) vehicle.group.position.copy(vehicleNextPosition);
  else {
    if (hardContact) {
      applyVehicleImpact(impactSpeed, blockedX || blockedByTraffic ? 'side' : (vehicle.speed >= 0 ? 'front' : 'rear'));
      if (trafficContact) {
        const bumpDirection = Math.sign(vehicle.lateralSpeed || vehicle.steering || 1);
        trafficContact.currentSpeed = Math.max(0, (trafficContact.currentSpeed ?? trafficContact.speed) - Math.max(0, impactSpeed - 4) * 0.16);
        trafficContact.bumpOffset = THREE.MathUtils.clamp((trafficContact.bumpOffset || 0) + bumpDirection * Math.min(0.58, impactSpeed * 0.014), -0.62, 0.62);
        trafficContact.impactRoll = bumpDirection * Math.min(0.12, impactSpeed * 0.0038);
      }
    }
    if (!pedestrianAhead && !blockedX && !blockedByTraffic && !cornerOnlyContact) vehicle.group.position.x = vehicleNextPosition.x;
    if (!pedestrianAhead && !blockedZ && !blockedByTraffic && !cornerOnlyContact) vehicle.group.position.z = vehicleNextPosition.z;
    if (pedestrianAhead && !hardContact) vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 18, dt);
    if (blockedX || blockedByTraffic || blockedCombined) vehicle.lateralSpeed = THREE.MathUtils.damp(vehicle.lateralSpeed, 0, 13, dt);
    if (blockedZ || blockedByTraffic || cornerOnlyContact) vehicle.speed = THREE.MathUtils.damp(vehicle.speed, 0, 17, dt);
  }
  vehicle.hitCooldown = Math.max(0, vehicle.hitCooldown - dt);
  const longitudinalAcceleration = THREE.MathUtils.clamp((vehicle.speed - (vehicle.previousSpeed ?? 0)) / Math.max(dt, 0.001), -12, 12);
  vehicle.previousSpeed = vehicle.speed;
  const targetPitch = THREE.MathUtils.clamp(-longitudinalAcceleration * 0.0018 + (braking ? 0.026 : 0), -0.045, 0.055);
  const slipRoll = THREE.MathUtils.clamp(vehicle.lateralSpeed * 0.009, -0.045, 0.045);
  const targetRoll = -vehicle.steering * speedRatio * 0.052 - slipRoll;
  vehicle.bodyPitch = THREE.MathUtils.damp(vehicle.bodyPitch, targetPitch, 7.5, dt);
  vehicle.bodyRoll = THREE.MathUtils.damp(vehicle.bodyRoll, targetRoll, 8.5, dt);
  vehicle.suspensionPhase += dt * (5 + speedRatio * 8);
  vehicle.group.rotation.y = vehicle.heading;
  vehicle.group.rotation.x = vehicle.bodyPitch;
  vehicle.group.rotation.z = vehicle.bodyRoll;
  vehicleSmokeGroup.position.y = 1.30 + Math.sin(clock.elapsedTime * 4.1) * 0.06;
  vehicleSmokeGroup.rotation.y += dt * 0.35;

  // Four independent spring targets respond to braking, acceleration, cornering,
  // and tiny deterministic road-height variation instead of a shared sine bounce.
  let averageCompression = 0;
  const frontLoad = braking ? 0.026 : Math.max(0, -longitudinalAcceleration) * 0.00125;
  const rearLoad = Math.max(0, longitudinalAcceleration) * 0.00125 + (handbrake ? 0.004 : 0);
  const lateralLoad = THREE.MathUtils.clamp(vehicle.steering * speedRatio * 0.024, -0.032, 0.032);
  const suspensionHealth = Math.max(0.58, 1 - vehicle.damage * 0.0042);
  for (let i = 0; i < vehicle.wheels.length; i += 1) {
    const wheel = vehicle.wheels[i];
    const roadRipple = Math.sin(
      (vehicle.group.position.x + wheel.userData.side * 1.2) * 0.15 +
      (vehicle.group.position.z + (wheel.userData.front ? -1.45 : 1.45)) * 0.19
    ) * 0.0045;
    const axleLoad = wheel.userData.front ? frontLoad : rearLoad;
    const outsideLoad = -wheel.userData.side * lateralLoad;
    const springTarget = THREE.MathUtils.clamp((0.003 + axleLoad + outsideLoad + roadRipple) * suspensionHealth, -0.018, 0.062);
    wheel.userData.compression = THREE.MathUtils.damp(wheel.userData.compression || 0, springTarget, 15.5, dt);
    averageCompression += wheel.userData.compression;
    wheel.rotation.x += vehicle.speed * dt / 0.39;
    wheel.rotation.y = wheel.userData.steerable ? -vehicle.steering * 0.34 : 0;
    wheel.position.y = 0.41 + wheel.userData.compression;
  }
  averageCompression /= Math.max(1, vehicle.wheels.length);
  const bodySettle = -averageCompression * 0.22 + Math.sin(vehicle.suspensionPhase) * 0.0025 * speedRatio;
  vehicle.group.position.y = THREE.MathUtils.damp(vehicle.group.position.y, bodySettle, 12, dt);
  stampVehicleSkids(dt);

  player.position.copy(vehicle.group.position);
  player.position.y = 0;
  player.verticalVelocity = 0;
  player.grounded = true;
  actualMoveSpeed = Math.hypot(vehicle.speed, vehicle.lateralSpeed);
  if (vehicleSpeedValue) vehicleSpeedValue.textContent = String(Math.round(actualMoveSpeed * 2.23694));
  const speedMagnitude = Math.abs(vehicle.speed);
  vehicle.gear = vehicle.speed < -0.35 ? 'R' : speedMagnitude < 0.45 ? 'N' :
    String(Math.min(7, Math.max(1, Math.floor(speedMagnitude / (vehicle.maxForwardSpeed / 7)) + 1)));
  const rpmTarget = vehicle.gear === 'N' ? 850 + Math.abs(throttle) * 1900 :
    Math.min(8700, 900 + (speedMagnitude / (vehicle.maxForwardSpeed / 7)) * 950 + Math.abs(throttle) * 2200);
  vehicle.rpm = THREE.MathUtils.damp(vehicle.rpm, rpmTarget, handbrake ? 9 : 6.5, dt);
  if (vehicleGearValue) vehicleGearValue.textContent = vehicle.gear;
  if (vehicleRpmValue) vehicleRpmValue.textContent = String(Math.round(vehicle.rpm / 100) * 100);
  if (vehicleRpmFill) {
    vehicleRpmFill.style.width = Math.min(100, vehicle.rpm / 9000 * 100) + '%';
    vehicleRpmFill.dataset.rpm = vehicle.rpm > 7200 ? 'high' : vehicle.rpm > 5400 ? 'medium' : 'normal';
  }
  isMoving = actualMoveSpeed > 0.2;
  isSprinting = false;
  avatar.visible = false;
}

function updateMovement(dt) {
  if (!controls.isLocked) {
    isMoving = false;
    isSprinting = false;
    actualMoveSpeed = 0;
    velocity.set(0, 0, 0);
    return;
  }
  const pad = connectedGamepad();
  if (pad) {
    activeGamepadIndex = pad.index;
    const lookX = axisWithDeadzone(pad.axes?.[2]);
    const lookY = axisWithDeadzone(pad.axes?.[3]);
    const lookSpeed = 2.25 * (Number(gameSettings.sensitivity) / 100);
    camera.rotation.y -= lookX * lookSpeed * dt * (gameSettings.invertX ? -1 : 1);
    camera.rotation.x += lookY * lookSpeed * dt * (gameSettings.invertY ? -1 : 1);
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x, -Math.PI / 2 + 0.01, Math.PI / 2 - 0.01);
  } else {
    activeGamepadIndex = null;
  }
  const leftX = axisWithDeadzone(pad?.axes?.[0]);
  const leftY = axisWithDeadzone(pad?.axes?.[1]);
  if (vehicle.occupied) {
    updateVehicleDriving(dt, pad, leftX, leftY);
    return;
  }
  const controllerSprinting = Boolean(pad?.buttons?.[getGamepadButton('sprint')]?.pressed);
  const sprinting = isActionDown('sprint') || controllerSprinting;
  const speed = sprinting ? player.sprintSpeed : player.walkSpeed;
  isSprinting = sprinting;

  // Movement stays camera-relative in both viewpoints, like a modern third-person action game.
  forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
  forward.y = 0;
  forward.normalize();
  right.crossVectors(forward, worldUp).normalize();
  direction.set(0, 0, 0);
  if (isActionDown('forward')) direction.add(forward);
  if (isActionDown('backward')) direction.sub(forward);
  if (isActionDown('right')) direction.add(right);
  if (isActionDown('left')) direction.sub(right);
  direction.addScaledVector(right, leftX);
  direction.addScaledVector(forward, -leftY);
  isMoving = direction.lengthSq() > 0.0001;
  if (isMoving) direction.normalize();

  const targetVelocityX = isMoving ? direction.x * speed : 0;
  const targetVelocityZ = isMoving ? direction.z * speed : 0;
  // Weighted acceleration and release: Joe takes a moment to build speed and
  // settles naturally instead of snapping to a stop like a grid-based character.
  // Direction changes use the acceleration response; no-input uses softer friction.
  const acceleration = isMoving ? (sprinting ? 11.2 : 9.4) : 8.6;
  velocity.x = THREE.MathUtils.damp(velocity.x, targetVelocityX, acceleration, dt);
  velocity.z = THREE.MathUtils.damp(velocity.z, targetVelocityZ, acceleration, dt);

  const nextX = player.position.x + velocity.x * dt;
  if (!collidesAt(nextX, player.position.z)) player.position.x = nextX;
  else velocity.x = 0;
  const nextZ = player.position.z + velocity.z * dt;
  if (!collidesAt(player.position.x, nextZ)) player.position.z = nextZ;
  else velocity.z = 0;

  actualMoveSpeed = Math.hypot(velocity.x, velocity.z);
  isMoving = actualMoveSpeed > 0.22;
  isSprinting = sprinting && isMoving;

  const jumpPressed = isActionDown('jump') || Boolean(pad?.buttons?.[getGamepadButton('jump')]?.pressed);
  player.jumpBuffer = jumpPressed ? 0.12 : Math.max(0, player.jumpBuffer - dt);
  player.coyoteTime = player.grounded ? 0.11 : Math.max(0, player.coyoteTime - dt);
  player.landingImpact = Math.max(0, player.landingImpact - dt * 3.8);
  if (player.jumpBuffer > 0 && player.coyoteTime > 0) {
    player.verticalVelocity = 6.25;
    player.grounded = false;
    player.jumpBuffer = 0;
    player.coyoteTime = 0;
  }
  const previousVerticalVelocity = player.verticalVelocity;
  player.verticalVelocity -= 20.0 * dt;
  player.position.y += player.verticalVelocity * dt;
  if (player.position.y <= 0) {
    if (!player.grounded && previousVerticalVelocity < -2.5) {
      player.landingImpact = THREE.MathUtils.clamp(Math.abs(previousVerticalVelocity) / 18, 0, 1);
    }
    player.position.y = 0;
    player.verticalVelocity = 0;
    player.grounded = true;
  }

  // Turn toward actual momentum, not just the latest key press. This makes
  // starts, stops, and direction changes feel weighty while the body catches up.
  if (actualMoveSpeed > 0.16 && cameraMode === 'thirdPerson') {
    const targetYaw = Math.atan2(-velocity.x, -velocity.z);
    const yawDelta = Math.atan2(Math.sin(targetYaw - avatar.rotation.y), Math.cos(targetYaw - avatar.rotation.y));
    const turnResponse = isSprinting ? 9.5 : 7.2;
    avatar.rotation.y += yawDelta * (1 - Math.exp(-turnResponse * dt));
  }
}

function updateAvatar(dt) {
  if (vehicle.occupied) { avatar.visible = false; return; }
  avatar.visible = cameraMode === 'thirdPerson';
  avatar.position.set(player.position.x, player.position.y, player.position.z);
  animateJoeFrumple(playerCharacter, {
    dt,
    time: clock.elapsedTime,
    moving: isMoving,
    sprinting: isSprinting,
    grounded: player.grounded,
    verticalVelocity: player.verticalVelocity,
    speedRatio: player.sprintSpeed > 0 ? actualMoveSpeed / player.sprintSpeed : 0.6,
    landingImpact: player.landingImpact
  });
}

function createRemoteNameTag(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(5, 6, 9, 0.78)';
  ctx.beginPath();
  ctx.roundRect(18, 18, 476, 92, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 136, 70, 0.82)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fff0e5';
  ctx.font = '700 43px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const safeName = String(name || 'Player').slice(0, 18);
  ctx.fillText(safeName, 256, 65, 430);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(1.65, 0.42, 1);
  sprite.position.y = 2.35;
  return sprite;
}

function createRemotePlayer(playerData) {
  const character = createJoeFrumple();
  const group = character.group;
  group.add(createRemoteNameTag(playerData.name));
  group.position.set(Number(playerData.x) || 0, Number(playerData.y) || 0, Number(playerData.z) || 18);
  group.rotation.y = Number(playerData.yaw) || 0;
  scene.add(group);
  return {
    group,
    character,
    targetPosition: new THREE.Vector3(group.position.x, group.position.y, group.position.z),
    targetYaw: group.rotation.y,
    moving: Boolean(playerData.moving),
    sprinting: Boolean(playerData.sprinting),
    grounded: playerData.grounded !== false,
    verticalVelocity: Number(playerData.verticalVelocity) || 0
  };
}

function removeRemotePlayer(id) {
  const remote = network.remotePlayers.get(id);
  if (!remote) return;
  scene.remove(remote.group);
  remote.group.traverse(object => {
    // Character geometry/materials are shared and cached across players. Dispose only
    // this remote player's unique name-tag resources to avoid breaking other avatars.
    if (object.isSprite && object.material) {
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
  network.remotePlayers.delete(id);
}

function upsertRemotePlayer(data) {
  if (!data || !data.id || data.id === network.clientId) return;
  let remote = network.remotePlayers.get(data.id);
  if (!remote) {
    remote = createRemotePlayer(data);
    network.remotePlayers.set(data.id, remote);
  }
  remote.targetPosition.set(Number(data.x) || 0, Number(data.y) || 0, Number(data.z) || 0);
  remote.targetYaw = Number(data.yaw) || 0;
  remote.moving = Boolean(data.moving);
  remote.sprinting = Boolean(data.sprinting);
  remote.grounded = data.grounded !== false;
  remote.verticalVelocity = Number(data.verticalVelocity) || 0;
}

function applyRemoteSnapshot(players) {
  const seen = new Set();
  for (const playerData of Array.isArray(players) ? players : []) {
    if (!playerData?.id || playerData.id === network.clientId) continue;
    seen.add(playerData.id);
    upsertRemotePlayer(playerData);
  }
  for (const id of [...network.remotePlayers.keys()]) {
    if (!seen.has(id)) removeRemotePlayer(id);
  }
}

function updateRemotePlayers(dt) {
  for (const remote of network.remotePlayers.values()) {
    remote.group.position.lerp(remote.targetPosition, 1 - Math.exp(-12 * dt));
    const yawDiff = Math.atan2(Math.sin(remote.targetYaw - remote.group.rotation.y), Math.cos(remote.targetYaw - remote.group.rotation.y));
    remote.group.rotation.y += yawDiff * (1 - Math.exp(-12 * dt));
    animateJoeFrumple(remote.character, {
      dt,
      time: clock.elapsedTime,
      moving: remote.moving,
      sprinting: remote.sprinting,
      grounded: remote.grounded,
      verticalVelocity: remote.verticalVelocity,
      speedRatio: remote.sprinting ? 1 : 0.58
    });
  }
}

function setMultiplayerStatus(message, type = '') {
  if (multiplayerStatus) {
    multiplayerStatus.textContent = message;
    multiplayerStatus.classList.toggle('success', type === 'success');
    multiplayerStatus.classList.toggle('error', type === 'error');
  }
  if (connectionStatus) {
    connectionStatus.textContent = network.joined ? 'CONNECTED' : (network.socket?.readyState === WebSocket.OPEN ? 'SERVER READY' : 'OFFLINE');
    connectionStatus.classList.toggle('connected', network.joined);
  }
  if (networkHudStatus) networkHudStatus.textContent = network.joined ? `ROOM ${network.roomCode}` : 'OFFLINE';
  hud.classList.toggle('online', network.joined);
  if (copyRoomCodeButton) copyRoomCodeButton.disabled = !network.joined;
  if (pauseScreen?.classList.contains('visible')) syncPauseMenu();
}

function normalizeWebSocketUrl(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) throw new Error('Enter the multiplayer server address first.');
  const url = new URL(trimmed);
  if (url.protocol === 'https:') url.protocol = 'wss:';
  if (url.protocol === 'http:') url.protocol = 'ws:';
  if (url.protocol !== 'ws:' && url.protocol !== 'wss:') throw new Error('Server address must start with ws:// or wss://.');
  const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
  if (!localHosts.has(url.hostname) && url.protocol !== 'wss:') {
    throw new Error('Internet servers must use a secure wss:// address.');
  }
  if (url.pathname === '/' || !url.pathname) url.pathname = '/ws';
  return url.toString();
}

function connectToRoom(action) {
  if (network.socket && (network.socket.readyState === WebSocket.OPEN || network.socket.readyState === WebSocket.CONNECTING)) {
    network.socket.close(1000, 'Changing room');
  }
  let address;
  try { address = normalizeWebSocketUrl(serverUrlInput.value); }
  catch (error) { setMultiplayerStatus(error.message, 'error'); return; }

  const displayName = String(playerNameInput.value || 'Joe Frumple').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 18) || 'Joe Frumple';
  const requestedRoom = String(roomCodeInput.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (action === 'join' && !/^[A-Z0-9]{4,8}$/.test(requestedRoom)) {
    setMultiplayerStatus('Enter the 4–8 character room code your friend shared.', 'error');
    return;
  }

  network.displayName = displayName;
  network.connected = false;
  network.joined = false;
  network.clientId = null;
  network.roomCode = '';
  for (const id of [...network.remotePlayers.keys()]) removeRemotePlayer(id);
  createRoomButton.disabled = true;
  joinRoomButton.disabled = true;
  setMultiplayerStatus('Connecting to multiplayer server…');

  let socket;
  try { socket = new WebSocket(address); }
  catch { setMultiplayerStatus('Could not open that server address.', 'error'); createRoomButton.disabled = false; joinRoomButton.disabled = false; return; }
  network.socket = socket;
  socket.addEventListener('open', () => {
    network.connected = true;
    setMultiplayerStatus('Connected to server. Opening your room…');
    if (action === 'create') socket.send(JSON.stringify({ type: 'create', name: displayName }));
    else socket.send(JSON.stringify({ type: 'join', name: displayName, roomCode: requestedRoom }));
  });
  socket.addEventListener('message', event => {
    if (network.socket !== socket) return;
    let payload;
    try { payload = JSON.parse(event.data); } catch { return; }
    if (payload.type === 'joined') {
      network.joined = true;
      network.clientId = payload.id;
      network.roomCode = payload.roomCode;
      roomCodeInput.value = payload.roomCode;
      applyRemoteSnapshot(payload.players);
      setMultiplayerStatus(`You're in room ${payload.roomCode}. Share the code and server address with friends.`, 'success');
      startButton.textContent = 'ENTER THE RESORT';
      startButton.querySelector('span').textContent = '↗';
    } else if (payload.type === 'players') {
      applyRemoteSnapshot(payload.players);
    } else if (payload.type === 'player-joined') {
      upsertRemotePlayer(payload.player);
    } else if (payload.type === 'player-left') {
      removeRemotePlayer(payload.id);
    } else if (payload.type === 'error') {
      network.joined = false;
      createRoomButton.disabled = false;
      joinRoomButton.disabled = false;
      setMultiplayerStatus(payload.message || 'Multiplayer error.', 'error');
    }
  });
  socket.addEventListener('close', () => {
    if (network.socket !== socket) return;
    network.connected = false;
    network.joined = false;
    network.clientId = null;
    network.roomCode = '';
    for (const id of [...network.remotePlayers.keys()]) removeRemotePlayer(id);
    createRoomButton.disabled = false;
    joinRoomButton.disabled = false;
    setMultiplayerStatus('Disconnected from the multiplayer server.');
    startButton.textContent = 'EXPLORE SOLO';
  });
  socket.addEventListener('error', () => {
    if (network.socket !== socket) return;
    setMultiplayerStatus('Could not reach that server. Check the address and try again.', 'error');
    createRoomButton.disabled = false;
    joinRoomButton.disabled = false;
  });
}

function sendNetworkState(dt) {
  network.sendAccumulator += dt;
  if (!network.joined || !network.socket || network.socket.readyState !== WebSocket.OPEN || network.sendAccumulator < 0.1) return;
  network.sendAccumulator = 0;
  network.socket.send(JSON.stringify({
    type: 'state',
    x: player.position.x,
    y: player.position.y,
    z: player.position.z,
    yaw: avatar.rotation.y,
    moving: controls.isLocked && isMoving,
    sprinting: controls.isLocked && isSprinting,
    grounded: player.grounded,
    verticalVelocity: player.verticalVelocity
  }));
}

createRoomButton.addEventListener('click', () => connectToRoom('create'));
joinRoomButton.addEventListener('click', () => connectToRoom('join'));
copyRoomCodeButton.addEventListener('click', async () => {
  if (!network.roomCode) return;
  try {
    await navigator.clipboard.writeText(network.roomCode);
    setMultiplayerStatus(`Room code ${network.roomCode} copied. Share it with your friends.`, 'success');
  } catch {
    roomCodeInput.focus();
    roomCodeInput.select();
    setMultiplayerStatus('Room code selected. Press Ctrl+C to copy it.', 'success');
  }
});
roomCodeInput.addEventListener('input', () => {
  roomCodeInput.value = roomCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
});
window.addEventListener('beforeunload', () => {
  if (network.socket?.readyState === WebSocket.OPEN) {
    try { network.socket.send(JSON.stringify({ type: 'leave' })); } catch { /* page is closing */ }
    network.socket.close();
  }
});

function applyVehicleCameraShake(dt) {
  const shake = vehicle.impactShake;
  if (vehicle.occupied && shake > 0.001 && !gameSettings.reduceShake) {
    camera.position.x += Math.sin(clock.elapsedTime * 72) * shake;
    camera.position.y += Math.cos(clock.elapsedTime * 63) * shake * 0.45;
  }
  vehicle.impactShake = THREE.MathUtils.damp(vehicle.impactShake, 0, 14, dt);
}

function updateCameraRig(dt) {
  if (cameraMode === 'firstPerson') {
    camera.position.set(player.position.x, player.position.y + (vehicle.occupied ? 1.36 : player.height), player.position.z);
    applyVehicleCameraShake(dt);
    return;
  }

  const focusHeight = vehicle.occupied ? 1.12 : 1.38;
  if (!cameraTargetInitialized) {
    cameraTarget.set(player.position.x, player.position.y + focusHeight, player.position.z);
    cameraTargetInitialized = true;
  } else {
    cameraTarget.x = THREE.MathUtils.damp(cameraTarget.x, player.position.x, 17, dt);
    cameraTarget.y = THREE.MathUtils.damp(cameraTarget.y, player.position.y + focusHeight, 17, dt);
    cameraTarget.z = THREE.MathUtils.damp(cameraTarget.z, player.position.z, 17, dt);
  }
  camera.getWorldDirection(viewDirection).normalize();
  cameraShoulderRight.crossVectors(viewDirection, worldUp).normalize();
  desiredCameraPosition.copy(cameraTarget)
    .addScaledVector(viewDirection, -cameraDistance)
    .addScaledVector(cameraShoulderRight, 0.48);

  // Use the tight indoor camera bounds inside the resort and the expanded
  // outdoor bounds once the player steps into the city district.
  const exploringCity = player.position.z >= 29.6;
  desiredCameraPosition.x = THREE.MathUtils.clamp(desiredCameraPosition.x, exploringCity ? -245 : -34.0, exploringCity ? 245 : 34.0);
  desiredCameraPosition.z = THREE.MathUtils.clamp(desiredCameraPosition.z, -26.3, exploringCity ? 415 : 28.0);
  desiredCameraPosition.y = THREE.MathUtils.clamp(desiredCameraPosition.y, 0.55, exploringCity ? 22 : 7.8);
  cameraRayDirection.copy(desiredCameraPosition).sub(cameraTarget);
  const desiredDistance = cameraRayDirection.length();
  if (desiredDistance > 0.001) {
    cameraRayDirection.normalize();
    // Three short parallel probes approximate the camera's width, preventing
    // a shoulder-side corner from slipping through a wall even when the center
    // ray is clear. The nearest hit wins.
    let safeDistance = desiredDistance;
    for (const shoulderOffset of [-0.22, 0, 0.22]) {
      cameraProbeOrigin.copy(cameraTarget).addScaledVector(cameraShoulderRight, shoulderOffset);
      cameraRaycaster.set(cameraProbeOrigin, cameraRayDirection);
      cameraRaycaster.near = 0.02;
      cameraRaycaster.far = desiredDistance;
      const hits = cameraRaycaster.intersectObjects(cameraSolids, true);
      if (hits.length) safeDistance = Math.min(safeDistance, hits[0].distance - 0.30);
    }
    safeDistance = THREE.MathUtils.clamp(safeDistance, 0.32, desiredDistance);
    const currentOffset = camera.position.distanceTo(cameraTarget);
    desiredCameraPosition.copy(cameraTarget).addScaledVector(cameraRayDirection, safeDistance);
    if (currentOffset > safeDistance + 0.04) {
      // Move inward immediately when an obstruction is detected. Smoothly
      // interpolate outward again after the obstruction has cleared.
      camera.position.copy(desiredCameraPosition);
    } else {
      camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-10 * dt));
    }
  }
  applyVehicleCameraShake(dt);
}

function updateAmbientActors(dt) {
  for (const actor of ambientActors) {
    actor.phase += dt * (actor.role === 'dealer' ? 2.0 : actor.seated ? 1.15 : 5.6);

    if (actor.stationary) {
      const idleBreath = Math.sin(actor.phase * 0.7) * 0.008;
      actor.group.position.y = actor.baseY + idleBreath;
      actor.head.rotation.x = Math.sin(actor.phase * 0.45) * 0.025;
      actor.head.rotation.y = Math.sin(actor.phase * 0.32) * 0.055;
      actor.torso.rotation.z = Math.sin(actor.phase * 0.55) * 0.012;

      if (actor.seated) {
        // Small conversational and table-watching gestures; patrons remain seated.
        const conversation = Math.sin(actor.phase * 1.1);
        actor.arms[0].shoulder.rotation.x = 0.82 + Math.max(0, conversation) * 0.18;
        actor.arms[1].shoulder.rotation.x = 0.78 + Math.max(0, -conversation) * 0.15;
        actor.arms[0].elbow.rotation.x = -0.52 + Math.max(0, conversation) * 0.18;
        actor.arms[1].elbow.rotation.x = -0.48 + Math.max(0, -conversation) * 0.16;
      } else if (actor.role === 'dealer') {
        // Dealer's restrained alternating hand motions read as table presentation,
        // without adding betting, wager or payout mechanics.
        const gesture = Math.sin(actor.phase * 1.5);
        actor.arms[0].shoulder.rotation.x = -0.12 + Math.max(0, gesture) * 0.36;
        actor.arms[1].shoulder.rotation.x = -0.12 + Math.max(0, -gesture) * 0.36;
        actor.arms[0].elbow.rotation.x = 0.22 + Math.max(0, gesture) * 0.22;
        actor.arms[1].elbow.rotation.x = 0.22 + Math.max(0, -gesture) * 0.22;
      }
      continue;
    }

    const target = actor.route[actor.routeIndex];
    if (!target) continue;
    const dx = target[0] - actor.group.position.x;
    const dz = target[1] - actor.group.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 0.28) {
      actor.routeIndex = (actor.routeIndex + 1) % actor.route.length;
      continue;
    }
    const nx = dx / Math.max(distance, 0.001);
    const nz = dz / Math.max(distance, 0.001);
    actor.group.position.x += nx * actor.speed * dt;
    actor.group.position.z += nz * actor.speed * dt;
    const targetYaw = Math.atan2(-nx, -nz);
    const yawDelta = Math.atan2(Math.sin(targetYaw - actor.group.rotation.y), Math.cos(targetYaw - actor.group.rotation.y));
    actor.group.rotation.y += yawDelta * (1 - Math.exp(-8 * dt));
    const swing = Math.sin(actor.phase) * 0.36;
    actor.legs[0].hip.rotation.x = swing;
    actor.legs[0].knee.rotation.x = Math.max(0, -swing) * 0.58;
    actor.legs[1].hip.rotation.x = -swing;
    actor.legs[1].knee.rotation.x = Math.max(0, swing) * 0.58;
    actor.arms[0].shoulder.rotation.x = -swing * 0.65;
    actor.arms[1].shoulder.rotation.x = swing * 0.65;
    actor.arms[0].elbow.rotation.x = 0.15;
    actor.arms[1].elbow.rotation.x = 0.15;
    actor.group.position.y = actor.baseY + Math.abs(Math.sin(actor.phase * 2)) * 0.018;
  }
}

const npcInteractionHint = document.querySelector('#npc-interaction-hint');
const vehicleControlsHint = document.querySelector('#vehicle-controls-hint');
const vehicleSpeedometer = document.querySelector('#vehicle-speedometer');
const vehicleSpeedValue = document.querySelector('#vehicle-speed-value');
const vehicleGearValue = document.querySelector('#vehicle-gear-value');
const vehicleConditionValue = document.querySelector('#vehicle-condition-value');
const vehicleConditionFill = document.querySelector('#vehicle-condition-fill');
const vehicleRpmValue = document.querySelector('#vehicle-rpm-value');
const vehicleRpmFill = document.querySelector('#vehicle-rpm-fill');
function syncVehicleConditionUI() {
  const condition = Math.round(100 - vehicle.damage);
  if (vehicleConditionValue) vehicleConditionValue.textContent = condition + '%';
  if (vehicleConditionFill) {
    vehicleConditionFill.style.width = condition + '%';
    vehicleConditionFill.dataset.condition = condition < 30 ? 'low' : condition < 65 ? 'medium' : 'good';
  }
}
const cityMissionHud = document.querySelector('#city-mission-hud');
const cityMissionObjective = document.querySelector('#city-mission-objective');
const npcDialogue = document.querySelector('#npc-dialogue');
const npcDialogueSpeaker = document.querySelector('#npc-dialogue-speaker');
const npcDialogueText = document.querySelector('#npc-dialogue-text');
let npcDialogueTimer = null;
let lastNpcAmbientVoiceAt = 0;
let nextNpcAmbientVoiceAt = 0;

function applySubtitleSettings() {
  if (!npcDialogue) return;
  const opacity = THREE.MathUtils.clamp(Number(gameSettings.subtitleOpacity ?? 70) / 100, 0, 1);
  npcDialogue.style.setProperty('--subtitle-bg-opacity', String(opacity));
  npcDialogue.dataset.size = gameSettings.subtitleSize || 'medium';
}

function showNpcSubtitle(actor, line) {
  if (!npcDialogue || !line) return;
  window.clearTimeout(npcDialogueTimer);
  npcDialogue.hidden = false;
  npcDialogue.classList.remove('visible');
  npcDialogueSpeaker.textContent = `${String(actor.name || 'CASINO GUEST').toUpperCase()}  ·  ${String(actor.role || 'guest').toUpperCase()}`;
  npcDialogueText.textContent = line;
  applySubtitleSettings();
  requestAnimationFrame(() => npcDialogue.classList.add('visible'));
  npcDialogueTimer = window.setTimeout(() => {
    npcDialogue.classList.remove('visible');
    window.setTimeout(() => { npcDialogue.hidden = true; }, 260);
  }, Math.max(4200, line.length * 62));
}

function playNpcVoice(actor, line, ambient = false) {
  showNpcSubtitle(actor, line);
  const speech = window.speechSynthesis;
  if (!speech || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = 'en-US';
    utterance.rate = actor.speechRate || 1;
    utterance.pitch = actor.speechPitch || 1;
    const voiceVolume = (Number(gameSettings.master) / 100) * (Number(gameSettings.voice) / 100);
    utterance.volume = THREE.MathUtils.clamp(voiceVolume * (ambient ? 0.68 : 1), 0, 1);
    const voices = speech.getVoices?.() || [];
    const englishVoice = voices.find(voice => /^en(-|_)/i.test(voice.lang) && /natural|enhanced|google|microsoft/i.test(voice.name))
      || voices.find(voice => /^en(-|_)/i.test(voice.lang));
    if (englishVoice) utterance.voice = englishVoice;
    if (utterance.volume > 0) speech.speak(utterance);
  } catch (error) {
    console.warn('NPC voice playback unavailable; subtitles are still shown.', error);
  }
}


function startCityDeliveryMission(actor) {
  if (citySprintTrial.active) {
    playNpcVoice(actor, 'Finish Sierra’s time trial first. Your next checkpoint is marked on the city map.', false);
    return true;
  }
  if (cityMission.completed) {
    playNpcVoice(actor, 'Thanks again for helping with that delivery. The city is yours to explore.', false);
    return true;
  }
  if (cityMission.active) {
    playNpcVoice(actor, 'The blue checkpoint is marked on your map. Head up the main road.', false);
    return true;
  }
  cityMission.active = true;
  cityMissionWaypoint.visible = true;
  const missionKicker = cityMissionHud?.querySelector('.city-mission-kicker');
  const missionTitle = cityMissionHud?.querySelector('strong');
  if (missionKicker) missionKicker.textContent = 'CITY JOB · ACTIVE';
  if (missionTitle) missionTitle.textContent = 'PARCEL RUN';
  cityMissionHud?.classList.add('visible');
  cityMissionHud?.classList.remove('complete');
  if (cityMissionObjective) cityMissionObjective.textContent = 'Reach the blue checkpoint in the Northside District.';
  playNpcVoice(actor, 'Could you take this parcel up to the blue checkpoint in the Northside District? I marked the destination on your map. You can walk or take the GT3 RS.', false);
  syncPauseMenu(true);
  return true;
}
function startCitySprintTrial(actor) {
  if (cityMission.active) {
    playNpcVoice(actor, 'Finish the parcel run before starting the checkpoint route.', false);
    return true;
  }
  if (citySprintTrial.active) {
    const nextGate = citySprintTrial.checkpointIndex + 1;
    playNpcVoice(actor, `You are already on the course. Gate ${nextGate} is marked on your map.`, false);
    return true;
  }
  citySprintTrial.active = true;
  citySprintTrial.completed = false;
  citySprintTrial.failed = false;
  citySprintTrial.startTime = clock.elapsedTime;
  citySprintTrial.remaining = 135;
  citySprintTrial.checkpointIndex = 0;
  sprintMarker.visible = true;
  sprintMarker.position.copy(citySprintTrial.checkpoints[0]);
  cityMissionHud?.classList.add('visible');
  cityMissionHud?.classList.remove('complete');
  const kicker = cityMissionHud?.querySelector('.city-mission-kicker');
  const title = cityMissionHud?.querySelector('strong');
  if (kicker) kicker.textContent = 'CITY SPRINT · TIME TRIAL';
  if (title) title.textContent = 'NORTHSIDE RUN';
  if (cityMissionObjective) cityMissionObjective.textContent = 'CHECKPOINT 1 / 4 · 2:15';
  const best = citySprintTrial.bestTime > 0 ? ` Your best is ${citySprintTrial.bestTime.toFixed(1)} seconds.` : '';
  playNpcVoice(actor, 'Four checkpoints, one hundred and thirty-five seconds. Take the GT3 RS and hit every gate.' + best, false);
  syncPauseMenu(true);
  return true;
}
function updateCitySprintTrial(dt) {
  sprintMarker.rotation.y += dt * 0.55;
  sprintMarker.position.y = 0.06 + Math.sin(clock.elapsedTime * 2.4) * 0.11;
  if (!citySprintTrial.active) return;
  citySprintTrial.remaining = Math.max(0, 135 - (clock.elapsedTime - citySprintTrial.startTime));
  const checkpoint = citySprintTrial.checkpoints[citySprintTrial.checkpointIndex];
  sprintMarker.position.x = checkpoint.x;
  sprintMarker.position.z = checkpoint.z;
  const distance = Math.hypot(player.position.x - checkpoint.x, player.position.z - checkpoint.z);
  if (cityMissionObjective) {
    const minutes = Math.floor(citySprintTrial.remaining / 60);
    const seconds = Math.floor(citySprintTrial.remaining % 60).toString().padStart(2, '0');
    cityMissionObjective.textContent = `GATE ${citySprintTrial.checkpointIndex + 1} / 4 · ${Math.ceil(distance)} M · ${minutes}:${seconds}`;
  }
  if (distance <= 7.5) {
    citySprintTrial.checkpointIndex += 1;
    if (citySprintTrial.checkpointIndex >= citySprintTrial.checkpoints.length) {
      citySprintTrial.active = false;
      citySprintTrial.completed = true;
      sprintMarker.visible = false;
      const total = clock.elapsedTime - citySprintTrial.startTime;
      const isBest = !citySprintTrial.bestTime || total < citySprintTrial.bestTime;
      if (isBest) {
        citySprintTrial.bestTime = total;
        try { localStorage.setItem('projectGtaXSprintBest', total.toFixed(2)); } catch { /* local saves may be disabled */ }
      }
      cityMissionHud?.classList.add('complete');
      const kicker = cityMissionHud?.querySelector('.city-mission-kicker');
      const title = cityMissionHud?.querySelector('strong');
      if (kicker) kicker.textContent = 'CITY SPRINT · COMPLETE';
      if (title) title.textContent = isBest ? 'NEW PERSONAL BEST' : 'RUN COMPLETE';
      if (cityMissionObjective) cityMissionObjective.textContent = `${total.toFixed(1)} SECONDS · BEST ${citySprintTrial.bestTime.toFixed(1)} S`;
      const actor = ambientActors.find(item => item.name === 'Sierra');
      if (actor) playNpcVoice(actor, isBest ? 'That was your fastest run. Nice driving.' : 'Good run. Come back and try to beat your personal best.', false);
      syncPauseMenu(true);
      return;
    }
    sprintMarker.position.copy(citySprintTrial.checkpoints[citySprintTrial.checkpointIndex]);
  }
  if (citySprintTrial.remaining <= 0) {
    citySprintTrial.active = false;
    citySprintTrial.failed = true;
    sprintMarker.visible = false;
    cityMissionHud?.classList.add('complete');
    const kicker = cityMissionHud?.querySelector('.city-mission-kicker');
    const title = cityMissionHud?.querySelector('strong');
    if (kicker) kicker.textContent = 'CITY SPRINT · TIME UP';
    if (title) title.textContent = 'TRY AGAIN';
    if (cityMissionObjective) cityMissionObjective.textContent = `GATE ${citySprintTrial.checkpointIndex + 1} MISSED · BEST ${citySprintTrial.bestTime ? citySprintTrial.bestTime.toFixed(1) + ' S' : '--'}`;
    syncPauseMenu(true);
  }
}

function updateCityMission(dt) {
  cityMissionWaypoint.rotation.y += dt * 0.45;
  cityMissionWaypoint.position.y = 0.06 + Math.sin(clock.elapsedTime * 2.1) * 0.10;
  if (!cityMission.active) return;
  const distance = Math.hypot(player.position.x - cityMission.target.x, player.position.z - cityMission.target.z);
  if (cityMissionObjective) cityMissionObjective.textContent = `NORTHSIDE CHECKPOINT · ${Math.ceil(distance)} M`;
  if (distance <= 5.5) {
    cityMission.active = false;
    cityMission.completed = true;
    cityMissionWaypoint.visible = false;
    cityMissionHud?.classList.add('complete');
    if (cityMissionObjective) cityMissionObjective.textContent = 'DELIVERY COMPLETE · GREAT WORK';
    syncPauseMenu(true);
  }
}

function getNearestNpc(maxDistance = 4.6) {
  let nearest = null;
  let bestDistance = maxDistance;
  for (const actor of ambientActors) {
    const dx = actor.group.position.x - player.position.x;
    const dz = actor.group.position.z - player.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = actor;
    }
  }
  return nearest;
}

function getNearestArcadeCabinet(maxDistance = 3.2) {
  let nearest = null;
  let nearestDistance = maxDistance;
  for (const [x,z] of arcadeCabinetPositions) {
    const distance = Math.hypot(player.position.x - x, player.position.z - z);
    if (distance < nearestDistance) {
      nearest = { x, z, distance };
      nearestDistance = distance;
    }
  }
  return nearest;
}

function updateNpcInteraction() {
  if (!controls.isLocked || startScreen.classList.contains('visible') || pauseScreen.classList.contains('visible') || settingsScreen.classList.contains('visible')) {
    npcInteractionHint?.classList.remove('visible');
    vehicleControlsHint?.classList.remove('visible');
    vehicleSpeedometer?.classList.remove('visible');
    return;
  }
  if (vehicle.occupied) {
    const repairNearby = vehicle.damage > 0 && isNearVehicleRepairBay();
    const canRepair = repairNearby && Math.abs(vehicle.speed) <= 0.65;
    npcInteractionHint.textContent = canRepair ? 'R  REPAIR GT3 RS  ·  E EXIT' :
      repairNearby ? 'STOP TO REPAIR  ·  E EXIT' : 'E  EXIT VEHICLE';
    npcInteractionHint.classList.add('visible');
    vehicleControlsHint?.classList.add('visible');
    vehicleSpeedometer?.classList.add('visible');
    syncVehicleConditionUI();
    return;
  }
  vehicleControlsHint?.classList.remove('visible');
  vehicleSpeedometer?.classList.remove('visible');
  if (isNearDrivableVehicle()) {
    npcInteractionHint.textContent = 'E  ENTER GT3 RS';
    npcInteractionHint.classList.add('visible');
    return;
  }
  if (getNearestArcadeCabinet()) {
    npcInteractionHint.textContent = 'E  PLAY ARCADE CHALLENGE';
    npcInteractionHint.classList.add('visible');
    return;
  }
  const nearby = getNearestNpc(4.3);
  if (!nearby) {
    npcInteractionHint?.classList.remove('visible');
    return;
  }
  npcInteractionHint.textContent = nearby.name === 'Sierra' ? 'E  START CITY SPRINT' : `E  TALK TO ${String(nearby.name).toUpperCase()}`;
  npcInteractionHint.classList.add('visible');
}

function interactWithNearestNpc() {
  const actor = getNearestNpc(4.3);
  if (!actor) return false;
  if (actor.name === 'Mason') return startCityDeliveryMission(actor);
  if (actor.name === 'Sierra') return startCitySprintTrial(actor);
  const lines = actor.lines?.length ? actor.lines : ['Welcome to Project GTA X. Enjoy exploring the city.'];
  let line = lines[Math.floor(Math.random() * lines.length)];
  if (lines.length > 1 && actor.lastLine === line) line = lines[(lines.indexOf(line) + 1) % lines.length];
  actor.lastLine = line;
  playNpcVoice(actor, line, false);
  return true;
}

function updateAmbientNpcChatter() {
  if (!controls.isLocked || !window.speechSynthesis || npcDialogue && !npcDialogue.hidden) return;
  const now = performance.now();
  if (now < nextNpcAmbientVoiceAt || now - lastNpcAmbientVoiceAt < 22000) return;
  const nearby = getNearestNpc(5.6);
  if (!nearby || Math.random() > 0.22) return;
  const lines = nearby.lines || [];
  if (!lines.length) return;
  const line = lines[Math.floor(Math.random() * lines.length)];
  lastNpcAmbientVoiceAt = now;
  nextNpcAmbientVoiceAt = now + 16000;
  playNpcVoice(nearby, line, true);
}

function saveGameSettings() {
  localStorage.setItem('projectCasinoSettings', JSON.stringify(gameSettings));
}
function syncKeybindButtons() {
  document.querySelectorAll('.keybind-button').forEach(button => {
    const action = button.dataset.bind;
    button.textContent = listeningForBinding === action ? 'PRESS KEY…' : keyCodeLabel(getKeybind(action));
    button.classList.toggle('listening', listeningForBinding === action);
    button.setAttribute('aria-label', `${action} key: ${keyCodeLabel(getKeybind(action))}`);
  });
}
function updateControllerStatus() {
  const output = document.querySelector('#controller-status');
  if (!output) return;
  const pad = connectedGamepad();
  output.textContent = pad ? `CONNECTED · ${pad.id.slice(0, 34)}` : 'NOT CONNECTED';
  output.classList.toggle('connected', Boolean(pad));
}
function processGamepadActions() {
  const pad = connectedGamepad();
  if (!pad) return;
  if (buttonJustPressed(pad, getGamepadButton('switchCamera'))) toggleCameraMode();
  if (buttonJustPressed(pad, getGamepadButton('pause'))) {
    if (controls.isLocked) controls.unlock();
    else if (pauseScreen.classList.contains('visible')) controls.lock();
  }
}
function applyGameSettings() {
  const quality = gameSettings.quality;
  const qualityScale = { low: 0.75, medium: 1, high: 1.25, ultra: 1.5 }[quality] || 1;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.7) * (gameSettings.scale / 100) * qualityScale;
  renderer.setPixelRatio(Math.min(pixelRatio, 2));
  renderer.shadowMap.enabled = Boolean(gameSettings.shadows) && quality !== 'low';
  mainLight.castShadow = renderer.shadowMap.enabled;
  camera.fov = Number(gameSettings.fov) || 90;
  camera.updateProjectionMatrix();
  controls.pointerSpeed = Number(gameSettings.sensitivity) / 100;
  const colorFilters = { none: 'none', grayscale: 'grayscale(1)', protanopia: 'saturate(.72) sepia(.12) hue-rotate(-12deg)', deuteranopia: 'saturate(.78) hue-rotate(18deg)', tritanopia: 'saturate(.78) hue-rotate(205deg)' };
  renderer.domElement.style.filter = colorFilters[gameSettings.colorFilter] || 'none';
  applySubtitleSettings();
  window.projectCasino?.setMuteWhenBackground?.(Boolean(gameSettings.muteBackground)).catch?.(() => {});
  onResize();
}
function syncSettingsUI() {
  const map = {
    'setting-display-mode':'displayMode','setting-quality':'quality','setting-scale':'scale','setting-fps':'fps','setting-fov':'fov',
    'setting-shadows':'shadows','setting-antialias':'antialias','setting-motion-blur':'motionBlur',
    'volume-master':'master','volume-music':'music','volume-sfx':'sfx','volume-voice':'voice','setting-mute-background':'muteBackground',
    'setting-sensitivity':'sensitivity','setting-invert-x':'invertX','setting-invert-y':'invertY',
    'setting-subtitle-size':'subtitleSize','setting-subtitle-opacity':'subtitleOpacity','setting-color-filter':'colorFilter',
    'setting-reduce-shake':'reduceShake','setting-tap-prompts':'tapPrompts',
    'controller-jump':'gamepadJump','controller-sprint':'gamepadSprint','controller-camera':'gamepadCamera','controller-pause':'gamepadPause',
    'setting-gamepad-deadzone':'gamepadDeadzone'
  };
  for (const [id,key] of Object.entries(map)) {
    const el = document.getElementById(id); if (!el) continue;
    const gamepadSetting = { gamepadJump: 'jump', gamepadSprint: 'sprint', gamepadCamera: 'switchCamera', gamepadPause: 'pause' }[key];
    const value = gamepadSetting ? gameSettings.gamepadButtons[gamepadSetting] : gameSettings[key];
    if (el.type === 'checkbox') el.checked = Boolean(value); else el.value = String(value);
  }
  for (const [id,key,suffix] of [['scale-value','scale','%'],['fov-value','fov','°'],['master-value','master','%'],['music-value','music','%'],['sfx-value','sfx','%'],['voice-value','voice','%'],['sensitivity-value','sensitivity','%'],['subtitle-opacity-value','subtitleOpacity','%'],['deadzone-value','gamepadDeadzone','%']]) {
    const out=document.getElementById(id); if(out) out.textContent=`${gameSettings[key]}${suffix}`;
  }
  syncKeybindButtons();
  updateControllerStatus();
  applySubtitleSettings();
}
function openSettings(from='start') {
  settingsReturnScreen = from;
  if (controls.isLocked) controls.unlock();
  startScreen.classList.remove('visible'); pauseScreen.classList.remove('visible');
  settingsScreen.classList.add('visible'); syncSettingsUI();
}
function closeSettings() {
  settingsScreen.classList.remove('visible');
  if (settingsReturnScreen === 'pause') pauseScreen.classList.add('visible');
  else startScreen.classList.add('visible');
}
document.querySelector('#open-settings-start').addEventListener('click', () => openSettings('start'));
document.querySelector('#settings-close').addEventListener('click', closeSettings);
document.querySelectorAll('.settings-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.settings-tab').forEach(item => item.classList.toggle('active', item === tab));
  document.querySelectorAll('.settings-page').forEach(page => page.classList.toggle('active', page.dataset.page === tab.dataset.tab));
}));
const settingInputs = {
  'setting-display-mode':'displayMode','setting-quality':'quality','setting-scale':'scale','setting-fps':'fps','setting-fov':'fov',
  'setting-shadows':'shadows','setting-antialias':'antialias','setting-motion-blur':'motionBlur',
  'volume-master':'master','volume-music':'music','volume-sfx':'sfx','volume-voice':'voice','setting-mute-background':'muteBackground',
  'setting-sensitivity':'sensitivity','setting-invert-x':'invertX','setting-invert-y':'invertY',
  'setting-subtitle-size':'subtitleSize','setting-subtitle-opacity':'subtitleOpacity','setting-color-filter':'colorFilter',
  'setting-reduce-shake':'reduceShake','setting-tap-prompts':'tapPrompts',
  'controller-jump':'gamepadJump','controller-sprint':'gamepadSprint','controller-camera':'gamepadCamera','controller-pause':'gamepadPause',
  'setting-gamepad-deadzone':'gamepadDeadzone'
};
for (const [id,key] of Object.entries(settingInputs)) {
  const el=document.getElementById(id);
  el.addEventListener('input', async () => {
    const gamepadSetting = { gamepadJump: 'jump', gamepadSprint: 'sprint', gamepadCamera: 'switchCamera', gamepadPause: 'pause' }[key];
    const value = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.tagName === 'SELECT' && el.value !== '' && !Number.isNaN(Number(el.value)) ? Number(el.value) : el.value);
    if (gamepadSetting) gameSettings.gamepadButtons[gamepadSetting] = value;
    else gameSettings[key] = value;
    saveGameSettings(); syncSettingsUI(); applyGameSettings();
    if (key === 'displayMode' && window.projectCasino?.setDisplayMode) await window.projectCasino.setDisplayMode(gameSettings.displayMode);
  });
}
document.querySelector('#settings-reset').addEventListener('click', () => {
  gameSettings = { ...settingsDefaults, keybinds: { ...defaultKeybinds }, gamepadButtons: { ...settingsDefaults.gamepadButtons } };
  listeningForBinding = null;
  saveGameSettings(); syncSettingsUI(); applyGameSettings();
  document.querySelector('#keybind-message').textContent = 'All settings restored to defaults.';
});
document.querySelectorAll('.keybind-button').forEach(button => button.addEventListener('click', () => {
  listeningForBinding = button.dataset.bind;
  document.querySelector('#keybind-message').textContent = `Press a key for ${button.dataset.bind}. Press ESC to cancel.`;
  syncKeybindButtons();
}));
document.querySelector('#keybind-reset').addEventListener('click', () => {
  gameSettings.keybinds = { ...defaultKeybinds };
  listeningForBinding = null;
  saveGameSettings();
  syncKeybindButtons();
  document.querySelector('#keybind-message').textContent = 'Keyboard bindings restored to defaults.';
});
window.addEventListener('gamepadconnected', updateControllerStatus);
window.addEventListener('gamepaddisconnected', updateControllerStatus);
function setUpdateStatus(message) { if (settingsStatus) settingsStatus.textContent = message; }
// PointerLockControls applies normal mouse movement first; compensate on selected axes for inversion.
document.addEventListener('mousemove', event => {
  if (!controls.isLocked) return;
  const factor = 0.002 * (Number(gameSettings.sensitivity) / 100);
  if (gameSettings.invertX) camera.rotation.y += (event.movementX || 0) * factor * 2;
  if (gameSettings.invertY) camera.rotation.x += (event.movementY || 0) * factor * 2;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x, -Math.PI / 2 + 0.01, Math.PI / 2 - 0.01);
});
if (window.projectCasino?.getAppVersion) window.projectCasino.getAppVersion().then(v => { document.querySelector('#installed-version').textContent=v; });
document.querySelector('#check-updates').addEventListener('click', async () => {
  if (!window.projectCasino?.checkForUpdates) { setUpdateStatus('Updates are checked by the installed Windows desktop app.'); return; }
  setUpdateStatus('Checking for updates…');
  try { const result=await window.projectCasino.checkForUpdates(); if (result?.message) setUpdateStatus(result.message); }
  catch (error) { setUpdateStatus(`Update check failed: ${error.message}`); }
});
document.querySelector('#download-update').addEventListener('click', async () => { try { setUpdateStatus('Downloading update…'); await window.projectCasino?.downloadUpdate(); } catch(error) { setUpdateStatus(error.message); } });
document.querySelector('#install-update').addEventListener('click', () => window.projectCasino?.installUpdate());
if (window.projectCasino?.onUpdateStatus) window.projectCasino.onUpdateStatus(data => {
  setUpdateStatus(data.message || 'Update status changed.');
  if (data.status === 'available') { updateAvailable=true; document.querySelector('#download-update').hidden=false; }
  if (data.status === 'downloaded') document.querySelector('#install-update').hidden=false;
});
syncSettingsUI();
applyGameSettings();


const arcadePanel = document.querySelector('#arcade-panel');
const arcadeBestLabel = document.querySelector('#arcade-best');
const arcadePointer = document.querySelector('#arcade-pointer');
const arcadeStartButton = document.querySelector('#arcade-start');
const arcadeStopButton = document.querySelector('#arcade-stop');
const arcadeMessage = document.querySelector('#arcade-message');
function refreshArcadeBest() {
  if (arcadeBestLabel) arcadeBestLabel.textContent = String(arcadeBestScore);
}
function openArcadePanel() {
  if (!arcadePanel || arcadePanelOpen) return;
  arcadePanelOpen = true;
  keys.clear();
  controls.unlock();
  arcadePanel.classList.add('visible');
  arcadePanel.setAttribute('aria-hidden', 'false');
  refreshArcadeBest();
}
function closeArcadePanel() {
  if (!arcadePanelOpen) return;
  arcadePanelOpen = false;
  arcadeRunning = false;
  if (arcadeStartButton) arcadeStartButton.disabled = false;
  if (arcadeStopButton) arcadeStopButton.disabled = true;
  arcadePanel.classList.remove('visible');
  arcadePanel.setAttribute('aria-hidden', 'true');
  if (document.visibilityState === 'visible') controls.lock();
}
arcadeStartButton?.addEventListener('click', () => {
  if (arcadeRunning) return;
  arcadeRunning = true;
  arcadeStartButton.disabled = true;
  if (arcadeStopButton) arcadeStopButton.disabled = false;
  if (arcadeMessage) arcadeMessage.textContent = 'Press STOP when the marker is in the gold center zone.';
});
arcadeStopButton?.addEventListener('click', () => {
  if (!arcadeRunning) return;
  arcadeRunning = false;
  if (arcadeStartButton) arcadeStartButton.disabled = false;
  if (arcadeStopButton) arcadeStopButton.disabled = true;
  const score = Math.max(0, Math.min(100, Math.round(100 - Math.abs(arcadePosition - 0.5) * 200)));
  const rating = score >= 95 ? 'Perfect timing.' : score >= 80 ? 'Nice timing.' : score >= 55 ? 'Close.' : 'Give it another try.';
  if (arcadeMessage) arcadeMessage.textContent = `Score: ${score}/100 — ${rating}`;
  if (score > arcadeBestScore) {
    arcadeBestScore = score;
    localStorage.setItem('projectGtaXArcadeBest', String(arcadeBestScore));
    refreshArcadeBest();
  }
});
document.querySelector('#arcade-close')?.addEventListener('click', closeArcadePanel);
document.addEventListener('keydown', event => {
  if (!arcadePanelOpen) return;
  if (event.code === 'Escape') {
    event.preventDefault();
    closeArcadePanel();
  } else if (event.code === 'Space' && arcadeRunning) {
    event.preventDefault();
    arcadeStopButton?.click();
  }
});

function startExploring() {
  ensureVehicleAudio();
  if (!sessionStartedAt) sessionStartedAt = performance.now();
  showStoryLoading(60000);
  controls.lock();
}
startButton.addEventListener('click', startExploring);
resumeButton.addEventListener('click', startExploring);
controls.addEventListener('lock', () => {
  startScreen.classList.remove('visible');
  pauseScreen.classList.remove('visible');
  hud.classList.add('active');
});
controls.addEventListener('unlock', () => {
  window.speechSynthesis?.cancel?.();
  keys.clear();
  npcInteractionHint?.classList.remove('visible');
  hud.classList.remove('active');
  if (arcadePanelOpen) return;
  if (document.visibilityState !== 'visible') return;
  if (player.position.y >= 0) {
    setPauseTab('map');
    syncPauseMenu(true);
    pauseScreen.classList.add('visible');
  }
});

window.addEventListener('keydown', (event) => {
  if (listeningForBinding) {
    event.preventDefault();
    const action = listeningForBinding;
    if (event.code === 'Escape') {
      listeningForBinding = null;
      syncKeybindButtons();
      document.querySelector('#keybind-message').textContent = 'Key binding cancelled.';
      return;
    }
    const conflict = Object.entries(gameSettings.keybinds).find(([name, code]) => name !== action && code === event.code);
    if (conflict) {
      document.querySelector('#keybind-message').textContent = `That key is already assigned to ${conflict[0]}. Choose another key.`;
      return;
    }
    gameSettings.keybinds[action] = event.code;
    listeningForBinding = null;
    saveGameSettings();
    syncKeybindButtons();
    document.querySelector('#keybind-message').textContent = `${action.replace(/[A-Z]/g, m => ` ${m.toLowerCase()}`)} is now ${keyCodeLabel(event.code)}.`;
    return;
  }
  if (event.code === 'Escape' && settingsScreen.classList.contains('visible')) { closeSettings(); return; }
  if (!controls.isLocked && pauseScreen.classList.contains('visible') && event.code === getKeybind('pause')) {
    event.preventDefault();
    startExploring();
    return;
  }
  if (!controls.isLocked && pauseScreen.classList.contains('visible') && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    const names = ['map', 'brief', 'stats', 'online', 'game'];
    const current = Math.max(0, names.indexOf(activePauseTab));
    const next = (current + (event.code === 'ArrowRight' ? 1 : names.length - 1)) % names.length;
    setPauseTab(names[next]);
    return;
  }
  if (!controls.isLocked && pauseScreen.classList.contains('visible') && event.code === 'Enter') {
    event.preventDefault();
    const activeTab = pauseTabs.find(tab => tab.dataset.pauseTab === activePauseTab);
    activeTab?.click();
    return;
  }
  if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
  if (event.code === getKeybind('pause') && event.code !== 'Escape' && controls.isLocked) {
    event.preventDefault();
    keys.clear();
    controls.unlock();
    return;
  }
  if (event.code === 'KeyM' && !event.repeat && controls.isLocked) {
    cityMinimapEnabled = !cityMinimapEnabled;
    try { localStorage.setItem('projectGtaXMinimap', cityMinimapEnabled ? 'on' : 'off'); } catch { /* local saves may be disabled */ }
    event.preventDefault();
    return;
  }
  if (event.code === 'KeyG' && !event.repeat && controls.isLocked) {
    cycleWeatherMode();
    event.preventDefault();
    return;
  }
  if (!event.repeat && controls.isLocked && vehicle.occupied &&
      ['KeyZ', 'KeyX', 'KeyC'].includes(event.code)) {
    vehicle.indicator = event.code === 'KeyZ'
      ? (vehicle.indicator === 1 ? 0 : 1)
      : event.code === 'KeyX'
        ? (vehicle.indicator === -1 ? 0 : -1)
        : (vehicle.indicator === 2 ? 0 : 2);
    event.preventDefault();
    return;
  }
  if (event.code === 'KeyR' && !event.repeat && controls.isLocked && vehicle.occupied) {
    if (repairPlayerVehicle()) {
      npcInteractionHint.textContent = 'VEHICLE REPAIRED  ·  E EXIT';
      npcInteractionHint.classList.add('visible');
    }
    event.preventDefault();
    return;
  }
  if (event.code === 'KeyH' && !event.repeat && controls.isLocked && !vehicle.occupied) {
    event.preventDefault();
    switchPlayerCharacter();
    return;
  }
  if (event.code === 'KeyE' && !event.repeat && controls.isLocked) {
    if (vehicle.occupied) {
      event.preventDefault();
      exitDrivableVehicle();
      return;
    }
    if (isNearDrivableVehicle()) {
      event.preventDefault();
      enterDrivableVehicle();
      return;
    }
    if (getNearestArcadeCabinet()) {
      event.preventDefault();
      openArcadePanel();
      return;
    }
    if (interactWithNearestNpc()) {
      event.preventDefault();
      return;
    }
  }
  if (event.code === getKeybind('switchCamera') && !event.repeat) {
    toggleCameraMode();
  }
  keys.add(event.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
});
window.addEventListener('keyup', (event) => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear());

// Mouse-wheel camera distance control feels natural in third-person exploration.
window.addEventListener('wheel', (event) => {
  if (!controls.isLocked || cameraMode !== 'thirdPerson') return;
  cameraDistance = THREE.MathUtils.clamp(cameraDistance + Math.sign(event.deltaY) * 0.42, 3.4, 7.8);
}, { passive: true });

function animate(timestamp = 0) {
  requestAnimationFrame(animate);
  const fpsLimit = Number(gameSettings.fps) || 0;
  if (fpsLimit > 0 && timestamp - lastRenderAt < 1000 / fpsLimit) return;
  lastRenderAt = timestamp;
  const dt = Math.min(clock.getDelta(), 0.04);
  const physicsSteps = Math.max(1, Math.ceil(dt / (1 / 60)));
  const physicsDt = dt / physicsSteps;
  for (let step = 0; step < physicsSteps; step += 1) {
    updateMovement(physicsDt);
    updateAmbientActors(physicsDt);
    updateCityTraffic(physicsDt);
    updateCityMission(physicsDt);
    updateCitySprintTrial(physicsDt);
  }
  updateEnvironment(dt);
  updateWeatherVisuals(dt);
  updateTrafficSignalVisuals(dt);
  updateVehicleSignalLights(dt);
  updateVehicleAudio();
  for (const tree of swayingTreeCrowns) {
    const breeze = Math.sin(clock.elapsedTime * 0.72 + tree.phase);
    tree.mesh.rotation.z = breeze * 0.022;
    tree.mesh.rotation.x = Math.cos(clock.elapsedTime * 0.58 + tree.phase) * 0.016;
  }
  updateAvatar(dt);
  updateCameraRig(dt);
  updateNpcInteraction();
  updateAmbientNpcChatter();
  updateRemotePlayers(dt);
  sendNetworkState(dt);
  processGamepadActions();
  updateControllerStatus();
  const sprintingNow = (isActionDown('sprint') || Boolean(connectedGamepad()?.buttons?.[getGamepadButton('sprint')]?.pressed)) && isMoving;
  const targetFov = sprintingNow ? Math.min(118, Number(gameSettings.fov) + 4) : Number(gameSettings.fov);
  const nextFov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
  if (Math.abs(camera.fov - nextFov) > 0.01) { camera.fov = nextFov; camera.updateProjectionMatrix(); }
  for (const wheel of rotatingObjects) wheel.rotation.y += dt * 0.32;
  for (const item of animatedObjects) {
    item.mesh.position.y = item.baseY + Math.sin(clock.elapsedTime * 1.2 + item.phase) * 0.13;
    item.mesh.rotation.y += dt * 0.22;
  }
  if (arcadeRunning && arcadePointer) {
    arcadePosition = (Math.sin(timestamp * 0.0032) + 1) * 0.5;
    arcadePointer.style.left = `${(arcadePosition * 100).toFixed(2)}%`;
  }
  updateLocation();
  updateCityMinimap(dt);
  renderer.render(scene, camera);

  frameCount++;
  fpsTime += dt;
  if (fpsTime >= 0.6) {
    fpsCounter.textContent = `${Math.round(frameCount / fpsTime)} FPS`;
    frameCount = 0;
    fpsTime = 0;
  }
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  const qScale = { low: 0.75, medium: 1, high: 1.25, ultra: 1.5 }[gameSettings.quality] || 1;
  const deviceScale = Math.min(window.devicePixelRatio || 1, 1.7);
  const userScale = Math.max(0.5, Math.min(Number(gameSettings.scale) || 100, 150)) / 100;
  renderer.setPixelRatio(Math.min(deviceScale * userScale * qScale, 2));
}
window.addEventListener('resize', onResize);

// Position the chase camera behind the avatar before the title screen appears.
updateAvatar(0);
updateCameraRig(1);

// Show a short RyZe Studios splash, then reveal the illustrated Project GTA X title screen.
// The character artwork is preloaded so the title carousel does not flash empty while switching slides.
animate();
revealCinematicTitleScreen().catch(error => {
  console.warn('Cinematic title preload failed; opening the title screen anyway.', error);
  loadingScreen.classList.add('hidden');
  startScreen.classList.add('visible');
});
