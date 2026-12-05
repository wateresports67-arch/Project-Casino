import * as THREE from 'three';

// Original, self-contained 3D character built from local Three.js geometry.
// The model is an original, locally generated 3D character with articulated pivots.
// Its contemporary streetwear look is inspired by open-world action games without copying a game character.

const shared = {};
const geometryCache = new Map();

function geometryFor(key, create) {
  if (!geometryCache.has(key)) geometryCache.set(key, create());
  return geometryCache.get(key);
}

function material(key, color, roughness = 0.72, metalness = 0) {
  if (!shared[key]) {
    shared[key] = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }
  return shared[key];
}

const M = {
  suit: material('joe-suit', 0x20242b, 0.86, 0.02),
  suitEdge: material('joe-suit-edge', 0x15191f, 0.82, 0.01),
  suitLight: material('joe-suit-light', 0x343b45, 0.88, 0.0),
  trouser: material('joe-trouser', 0x263b58, 0.9, 0.0),
  shirt: material('joe-shirt', 0xd7d8d5, 0.9),
  tie: material('joe-tie', 0xd7d8d5, 0.9),
  skin: material('joe-skin', 0x75452f, 0.9),
  skinLight: material('joe-skin-light', 0x8b583d, 0.9),
  hair: material('joe-hair', 0x101113, 0.92),
  hairLight: material('joe-hair-light', 0x202226, 0.92),
  shoe: material('joe-shoe', 0x171a20, 0.62, 0.02),
  sole: material('joe-sole', 0xe5e3dc, 0.8),
  metal: material('joe-metal', 0x9a8058, 0.42, 0.55),
  eyeWhite: material('joe-eye-white', 0xe7e3dc, 0.46),
  iris: material('joe-iris', 0x49362c, 0.4),
  pupil: material('joe-pupil', 0x100d0b, 0.3),
  mouth: material('joe-mouth', 0x6f3f36, 0.85)
};

function addMesh(parent, geometry, mat, position = [0, 0, 0], scale = [1, 1, 1], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function capsule(parent, radius, length, mat, position, scale = [1, 1, 1]) {
  const key = `capsule:${radius}:${length}:7:16`;
  return addMesh(parent, geometryFor(key, () => new THREE.CapsuleGeometry(radius, length, 7, 16)), mat, position, scale);
}

function box(parent, size, mat, position, rotation = [0, 0, 0], bevelScale = null) {
  const key = `box:${size.join(':')}`;
  const mesh = addMesh(parent, geometryFor(key, () => new THREE.BoxGeometry(...size)), mat, position, [1, 1, 1], rotation);
  if (bevelScale) mesh.scale.set(...bevelScale);
  return mesh;
}

function sphere(parent, radius, mat, position, scale = [1, 1, 1], segments = 24) {
  const rows = Math.max(10, Math.round(segments * 0.68));
  const key = `sphere:${radius}:${segments}:${rows}`;
  return addMesh(parent, geometryFor(key, () => new THREE.SphereGeometry(radius, segments, rows)), mat, position, scale);
}

function cylinder(parent, radiusTop, radiusBottom, height, mat, position, segments = 12, rotation = [0, 0, 0]) {
  const key = `cylinder:${radiusTop}:${radiusBottom}:${height}:${segments}`;
  return addMesh(parent, geometryFor(key, () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments)), mat, position, [1, 1, 1], rotation);
}

function polygon(parent, points, mat, z) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  const key = `shape:${JSON.stringify(points)}`;
  const mesh = addMesh(parent, geometryFor(key, () => new THREE.ShapeGeometry(shape)), mat, [0, 0, z]);
  mesh.material = mat;
  return mesh;
}

function addHand(parent, side) {
  const hand = new THREE.Group();
  parent.add(hand);
  sphere(hand, 0.069, M.skin, [0, -0.018, 0], [0.88, 1.08, 0.72], 14);

  // Subtle fingers and thumb make the hands read as hands in the third-person view.
  for (let i = 0; i < 4; i += 1) {
    const x = (i - 1.5) * 0.027;
    capsule(hand, 0.012, 0.055, M.skin, [x, -0.095 - (i === 1 || i === 2 ? 0.004 : 0), -0.002], [0.82, 1, 0.82]);
  }
  capsule(hand, 0.014, 0.05, M.skinLight, [side * 0.072, -0.043, 0.012], [0.8, 1, 0.8]).rotation.z = -side * 0.72;
  return hand;
}

function addArm(root, side) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.315, 1.49, 0);
  root.add(shoulder);

  sphere(shoulder, 0.145, M.suit, [0, -0.055, 0], [0.95, 1.08, 0.9]);
  capsule(shoulder, 0.103, 0.29, M.suit, [0, -0.205, 0], [1, 1, 0.96]);

  const elbow = new THREE.Group();
  elbow.position.set(0, -0.385, 0);
  shoulder.add(elbow);
  capsule(elbow, 0.087, 0.28, M.suit, [0, -0.155, 0], [1, 1, 0.94]);

  // White shirt cuff sits between sleeve and hand.
  cylinder(elbow, 0.074, 0.076, 0.055, M.shirt, [0, -0.315, 0], 12);
  const hand = addHand(elbow, side);
  hand.position.set(0, -0.37, -0.004);

  if (side < 0) {
    // A restrained metal watch, visible when the left arm swings forward.
    cylinder(elbow, 0.075, 0.075, 0.035, M.metal, [0, -0.292, 0], 16);
  }

  return { shoulder, elbow, hand };
}

function addLeg(root, side) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.145, 0.985, 0);
  root.add(hip);
  capsule(hip, 0.112, 0.37, M.trouser, [0, -0.19, 0], [1, 1, 0.94]);

  const knee = new THREE.Group();
  knee.position.set(0, -0.395, 0);
  hip.add(knee);
  capsule(knee, 0.091, 0.36, M.trouser, [0, -0.19, 0], [1, 1, 0.94]);

  const ankle = new THREE.Group();
  ankle.position.set(0, -0.38, 0);
  knee.add(ankle);
  cylinder(ankle, 0.087, 0.087, 0.075, M.trouser, [0, -0.015, 0], 12);
  box(ankle, [0.205, 0.105, 0.34], M.sole, [0, -0.095, -0.065]);
  box(ankle, [0.194, 0.105, 0.325], M.shoe, [0, -0.053, -0.065]);
  box(ankle, [0.115, 0.018, 0.11], M.suitLight, [0, 0.004, -0.095]);
  // Minimal lace bars catch the warm casino lighting.
  for (let i = 0; i < 3; i += 1) {
    box(ankle, [0.062, 0.008, 0.012], M.metal, [0, -0.018 + i * 0.018, -0.15 + i * 0.022]);
  }

  return { hip, knee, ankle };
}

function buildTorso(body) {
  capsule(body, 0.245, 0.39, M.suit, [0, 1.31, 0], [1.12, 1, 0.82]);
  sphere(body, 0.19, M.suit, [-0.225, 1.49, 0], [0.85, 0.65, 0.78]);
  sphere(body, 0.19, M.suit, [0.225, 1.49, 0], [0.85, 0.65, 0.78]);

  // Shirt, waistcoat, tie, lapels and buttons are layered on the front (-Z).
  box(body, [0.165, 0.48, 0.028], M.shirt, [0, 1.355, -0.208]);
  box(body, [0.105, 0.29, 0.026], M.suitLight, [-0.067, 1.235, -0.232]);
  box(body, [0.105, 0.29, 0.026], M.suitLight, [0.067, 1.235, -0.232]);

  const tieShape = [
    [-0.034, 0.205], [0.034, 0.205], [0.027, -0.09], [0.052, -0.22],
    [0, -0.29], [-0.052, -0.22], [-0.027, -0.09]
  ];
  polygon(body, tieShape, M.tie, -0.278).position.y = 1.36;
  box(body, [0.075, 0.06, 0.025], M.tie, [0, 1.535, -0.282], [0, 0, 0]);

  const leftLapel = [
    [-0.235, 0.24], [-0.075, 0.165], [-0.012, -0.19], [-0.165, -0.045]
  ];
  const rightLapel = leftLapel.map(([x, y]) => [-x, y]).reverse();
  polygon(body, leftLapel, M.suitEdge, -0.253).position.y = 1.385;
  polygon(body, rightLapel, M.suitEdge, -0.253).position.y = 1.385;

  // Crisp white collar points above the tie.
  polygon(body, [[-0.09, 0.075], [-0.018, 0.12], [-0.008, -0.012], [-0.072, 0.018]], M.shirt, -0.268).position.y = 1.55;
  polygon(body, [[0.09, 0.075], [0.018, 0.12], [0.008, -0.012], [0.072, 0.018]], M.shirt, -0.268).position.y = 1.55;

  for (const y of [1.27, 1.18, 1.09]) {
    sphere(body, 0.012, M.metal, [0.105, y, -0.245], [1, 1, 0.45], 10);
  }
  // A small folded pocket square on the left breast.
  polygon(body, [[-0.19, 0.09], [-0.10, 0.09], [-0.135, 0.15]], M.shirt, -0.267).position.y = 1.47;
  sphere(body, 0.024, M.metal, [0.16, 1.46, -0.273], [0.9, 1.0, 0.4], 12);
  box(body, [0.009, 0.17, 0.008], M.suitLight, [-0.172, 1.36, -0.257]);
  box(body, [0.009, 0.17, 0.008], M.suitLight, [0.172, 1.36, -0.257]);

  // Tailoring details on the back are important because the chase camera usually
  // sees Joe from behind: center seam, shoulder seams and a double jacket vent.
  box(body, [0.009, 0.43, 0.008], M.suitEdge, [0, 1.30, 0.205]);
  box(body, [0.31, 0.012, 0.008], M.suitLight, [0, 1.50, 0.204]);
  box(body, [0.12, 0.016, 0.009], M.suitEdge, [-0.09, 0.94, 0.17]);
  box(body, [0.12, 0.016, 0.009], M.suitEdge, [0.09, 0.94, 0.17]);
  for (const side of [-1, 1]) {
    box(body, [0.075, 0.012, 0.009], M.suitLight, [side * 0.16, 1.47, 0.16], [0, 0, side * -0.24]);
  }

  // Neck and a clean white shirt band above the jacket.
  cylinder(body, 0.082, 0.09, 0.17, M.skin, [0, 1.59, 0], 16);
  box(body, [0.205, 0.055, 0.13], M.shirt, [0, 1.635, -0.018]);
}

function buildHead(body, headRig) {
  sphere(headRig, 0.169, M.skin, [0, 1.79, 0], [0.91, 1.1, 0.91], 24);
  sphere(headRig, 0.057, M.skinLight, [0, 1.755, -0.135], [0.62, 0.56, 0.68], 16);
  sphere(headRig, 0.024, M.skin, [0, 1.775, -0.159], [1.05, 0.95, 0.86], 12);

  // Eyes, warm irises, brows and ears give Joe a readable face at game distance.
  for (const side of [-1, 1]) {
    sphere(headRig, 0.027, M.eyeWhite, [side * 0.061, 1.818, -0.142], [1.0, 0.62, 0.35], 14);
    sphere(headRig, 0.013, M.iris, [side * 0.061, 1.818, -0.153], [1, 1, 0.4], 12);
    sphere(headRig, 0.0065, M.pupil, [side * 0.061, 1.818, -0.158], [1, 1, 0.45], 10);
    box(headRig, [0.088, 0.019, 0.024], M.hair, [side * 0.062, 1.858, -0.147], [0, 0, -side * 0.10]);
    sphere(headRig, 0.046, M.skin, [side * 0.158, 1.785, -0.002], [0.44, 0.82, 0.56], 14);
    sphere(headRig, 0.011, M.skinLight, [side * 0.166, 1.785, -0.022], [0.5, 0.8, 0.65], 10);
  }
  capsule(headRig, 0.008, 0.06, M.mouth, [0, 1.704, -0.152], [1.25, 0.52, 0.5]);

  // Short, close-cropped dark hair for an original modern streetwear character.
  sphere(headRig, 0.172, M.hair, [0, 1.91, 0.012], [1.04, 0.64, 1.02], 22);
  sphere(headRig, 0.105, M.hairLight, [0.045, 1.92, -0.078], [1.0, 0.34, 0.72], 16);
  sphere(headRig, 0.085, M.hair, [-0.105, 1.84, 0.005], [0.5, 0.92, 0.9], 16);
  box(headRig, [0.046, 0.105, 0.11], M.hair, [-0.157, 1.82, 0.025], [0, 0, -0.06]);
  box(headRig, [0.046, 0.09, 0.11], M.hair, [0.157, 1.82, 0.025], [0, 0, 0.06]);
  // Fine temple pieces, tiny eye highlights, and hairline shape details.
  for (const side of [-1, 1]) {
    capsule(headRig, 0.018, 0.075, M.hairLight, [side * 0.145, 1.865, -0.018], [0.78, 1, 0.72]);
    sphere(headRig, 0.012, M.skinLight, [side * 0.171, 1.79, -0.04], [0.45, 0.9, 0.6], 12);
    sphere(headRig, 0.0045, M.eyeWhite, [side * 0.056, 1.822, -0.159], [1, 1, 0.45], 10);
  }
}

export function createJoeFrumple() {
  const group = new THREE.Group();
  group.name = 'Player Character';
  const body = new THREE.Group();
  body.name = 'Player articulated body';
  group.add(body);

  buildTorso(body);
  const headRig = new THREE.Group();
  body.add(headRig);
  buildHead(body, headRig);

  // Separate shoulder, elbow, hip, knee and ankle pivots create a real articulated 3D figure.
  const arms = [-1, 1].map(side => addArm(body, side));
  const legs = [-1, 1].map(side => addLeg(body, side));

  // Trouser waistband and belt are visible above the jacket hem.
  box(body, [0.39, 0.105, 0.245], M.trouser, [0, 0.925, 0]);
  box(body, [0.39, 0.035, 0.255], M.suitEdge, [0, 0.985, 0]);
  box(body, [0.072, 0.052, 0.025], M.metal, [0, 0.985, -0.14]);

  const rig = { body, head: headRig, arms, legs, phase: 0, lastState: 'idle' };
  return { group, rig };
}

export function animateJoeFrumple(character, state = {}) {
  if (!character?.rig) return;
  const { rig } = character;
  const dt = Math.min(Math.max(Number(state.dt) || 0, 0), 0.05);
  const moving = Boolean(state.moving);
  const sprinting = Boolean(state.sprinting);
  const grounded = state.grounded !== false;
  const verticalVelocity = Number(state.verticalVelocity) || 0;
  const speedRatio = THREE.MathUtils.clamp(Number(state.speedRatio) || (sprinting ? 1 : 0.58), 0.35, 1.25);
  const frequency = sprinting ? 11.5 : 7.5;
  if (moving) rig.phase += dt * frequency * speedRatio;

  const phase = rig.phase;
  const stride = moving ? Math.sin(phase) : 0;
  const strideAmount = sprinting ? 0.76 : 0.49;
  const air = grounded ? 0 : 1;
  const landingFlex = grounded ? 0 : THREE.MathUtils.clamp(Math.abs(verticalVelocity) / 7, 0, 1);
  const breathing = Math.sin((Number(state.time) || 0) * 1.55) * 0.012;
  const bodyLean = sprinting && moving ? 0.085 : moving ? 0.025 : 0;

  const bodyY = breathing - air * 0.015 - Number(state.landingImpact || 0) * 0.035;
  const bodyPitch = -bodyLean + air * 0.06 + (grounded ? 0 : Math.max(0, -verticalVelocity) * 0.004);
  const bodyRoll = moving ? Math.sin(phase * 2) * 0.022 : Math.sin((Number(state.time) || 0) * 0.8) * 0.008;
  rig.body.position.y = THREE.MathUtils.damp(rig.body.position.y, bodyY, 15, dt);
  rig.body.rotation.x = THREE.MathUtils.damp(rig.body.rotation.x, bodyPitch, 13, dt);
  rig.body.rotation.z = THREE.MathUtils.damp(rig.body.rotation.z, bodyRoll, 12, dt);
  rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, bodyLean * 0.28 + Math.sin((Number(state.time) || 0) * 1.2) * 0.012, 10, dt);
  rig.head.rotation.z = THREE.MathUtils.damp(rig.head.rotation.z, Math.sin((Number(state.time) || 0) * 0.72) * 0.01, 10, dt);

  rig.legs.forEach((leg, index) => {
    const sign = index === 0 ? 1 : -1;
    const swing = stride * sign;
    const thigh = swing * strideAmount - air * 0.34;
    const kneeBend = Math.max(0, -swing) * (sprinting ? 0.98 : 0.62) + air * 0.68 + landingFlex * 0.12;
    const hipRoll = Math.sin(phase + index * Math.PI) * (moving ? 0.018 : 0.004) * sign;
    const ankleRoll = -kneeBend * 0.48 - thigh * 0.18;
    leg.hip.rotation.x = THREE.MathUtils.damp(leg.hip.rotation.x, thigh, 16, dt);
    leg.hip.rotation.z = THREE.MathUtils.damp(leg.hip.rotation.z, hipRoll, 14, dt);
    leg.knee.rotation.x = THREE.MathUtils.damp(leg.knee.rotation.x, kneeBend, 17, dt);
    leg.ankle.rotation.x = THREE.MathUtils.damp(leg.ankle.rotation.x, ankleRoll, 18, dt);
  });

  rig.arms.forEach((arm, index) => {
    const sign = index === 0 ? 1 : -1;
    const swing = stride * sign;
    const shoulderPitch = -swing * (sprinting ? 0.72 : 0.52) + air * 0.18;
    const shoulderRoll = sign * (0.035 + (moving ? Math.abs(swing) * 0.025 : 0));
    const elbowBend = moving ? (sprinting ? 0.62 : 0.26) + Math.max(0, swing) * 0.12 : 0.12;
    const handRoll = sign * (moving ? 0.08 : 0.025);
    arm.shoulder.rotation.x = THREE.MathUtils.damp(arm.shoulder.rotation.x, shoulderPitch, 16, dt);
    arm.shoulder.rotation.z = THREE.MathUtils.damp(arm.shoulder.rotation.z, shoulderRoll, 14, dt);
    arm.elbow.rotation.x = THREE.MathUtils.damp(arm.elbow.rotation.x, elbowBend, 17, dt);
    arm.hand.rotation.z = THREE.MathUtils.damp(arm.hand.rotation.z, handRoll, 18, dt);
  });

  if (rig.lastState !== (air ? 'jump' : sprinting && moving ? 'run' : moving ? 'walk' : 'idle')) {
    rig.lastState = air ? 'jump' : sprinting && moving ? 'run' : moving ? 'walk' : 'idle';
  }
}


// Alternate playable character: an original, rough-edged drifter with casual clothes.
// This is a procedural variant created for Project GTA X, not a ripped game asset.
export function createTrevorFrumple() {
  const character = createJoeFrumple();
  const palette = new Map([
    [0x20242b, 0xaaa89f], [0x15191f, 0x929087], [0x343b45, 0xb9b6ad],
    [0x263b58, 0x303b49], [0xd7d8d5, 0xaaa89f], [0x75452f, 0xc28d70],
    [0x8b583d, 0xd39d7e], [0x101113, 0x55483f], [0x202226, 0x77695d],
    [0x171a20, 0x292a2b], [0xe5e3dc, 0x696b6b], [0x9a8058, 0x77746e]
  ]);
  character.group.traverse(object => {
    if (!object.isMesh || !object.material?.color) return;
    const replacement = palette.get(object.material.color.getHex());
    if (replacement === undefined) return;
    object.material = object.material.clone();
    object.material.color.setHex(replacement);
    object.material.roughness = 0.88;
  });
  character.rig.body.scale.set(1.035, 1, 1.015);
  character.rig.head.children.forEach(object => {
    if (!object.isMesh || !object.material?.color) return;
    const color = object.material.color.getHex();
    if (color === 0x55483f || color === 0x77695d) {
      object.scale.y *= 0.76;
      object.position.y -= 0.025;
    }
  });
  const facialHair = new THREE.MeshStandardMaterial({ color: 0x403b37, roughness: 1 });
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12), facialHair);
  beard.position.set(0, 1.704, -0.137);
  beard.scale.set(1.02, 0.43, 0.28);
  beard.castShadow = true;
  character.rig.head.add(beard);
  const moustacheLeft = new THREE.Mesh(new THREE.BoxGeometry(0.067, 0.022, 0.018), facialHair);
  moustacheLeft.position.set(-0.039, 1.747, -0.166);
  moustacheLeft.rotation.z = 0.10;
  const moustacheRight = moustacheLeft.clone();
  moustacheRight.position.x = 0.039;
  moustacheRight.rotation.z = -0.10;
  character.rig.head.add(moustacheLeft, moustacheRight);
  const tattoo = new THREE.MeshStandardMaterial({ color: 0x625b50, roughness: 1 });
  for (let i = 0; i < 3; i += 1) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.012, 0.009), tattoo);
    mark.position.set(-0.018 + i * 0.018, -0.21 + i * 0.025, -0.083);
    mark.rotation.z = -0.18;
    character.rig.arms[0].elbow.add(mark);
  }
  character.group.name = 'Trevor Character Variant';
  return character;
}
