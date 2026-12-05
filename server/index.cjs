'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = Number(process.env.PORT || 3001);
const HOST = '0.0.0.0';
const MAX_PLAYERS_PER_ROOM = 12;
const MAX_MESSAGE_BYTES = 4096;
const MAX_MESSAGES_PER_SECOND = 35;
const WORLD_LIMIT = 38;
const rooms = new Map();
const clients = new Map();

const httpServer = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    const openPlayers = [...rooms.values()].reduce((sum, room) => sum + room.players.size, 0);
    const body = JSON.stringify({
      status: 'ok',
      game: 'Project Casino',
      mode: 'multiplayer exploration only',
      rooms: rooms.size,
      players: openPlayers
    });
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(body);
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('Not found');
});

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: MAX_MESSAGE_BYTES,
  perMessageDeflate: false
});

httpServer.on('upgrade', (request, socket, head) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  if (url.pathname !== '/ws') {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    socket.destroy();
    return;
  }
  wss.handleUpgrade(request, socket, head, ws => wss.emit('connection', ws, request));
});

function makeRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += alphabet[crypto.randomInt(alphabet.length)];
  return code;
}

function cleanName(value) {
  const name = String(value || 'Joe Frumple')
    .replace(/[<>\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  return name || 'Joe Frumple';
}

function safeSend(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function playerView(player) {
  return {
    id: player.id,
    name: player.name,
    x: player.x,
    y: player.y,
    z: player.z,
    yaw: player.yaw,
    moving: player.moving,
    sprinting: player.sprinting,
    grounded: player.grounded,
    verticalVelocity: player.verticalVelocity
  };
}

function roomSnapshot(room, exceptId = null) {
  return [...room.players.values()]
    .filter(player => player.id !== exceptId)
    .map(playerView);
}

function broadcastRoom(room, payload, exceptId = null) {
  for (const player of room.players.values()) {
    if (player.id !== exceptId) safeSend(player.ws, payload);
  }
}

function leaveRoom(ws) {
  const client = clients.get(ws);
  if (!client || !client.roomCode) return;
  const room = rooms.get(client.roomCode);
  if (!room) return;
  room.players.delete(client.id);
  broadcastRoom(room, { type: 'player-left', id: client.id });
  if (room.players.size === 0) rooms.delete(room.code);
  client.roomCode = null;
}

function joinRoom(ws, client, roomCode, create) {
  const code = String(roomCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!/^[A-Z0-9]{4,8}$/.test(code)) {
    safeSend(ws, { type: 'error', code: 'BAD_ROOM_CODE', message: 'Room codes must be 4–8 letters or numbers.' });
    return;
  }

  let room = rooms.get(code);
  if (create && room) {
    safeSend(ws, { type: 'error', code: 'ROOM_EXISTS', message: 'That room code is already in use. Generate another one.' });
    return;
  }
  if (!create && !room) {
    safeSend(ws, { type: 'error', code: 'ROOM_NOT_FOUND', message: 'Room not found. Check the code or ask the host to create it again.' });
    return;
  }
  if (!room) {
    room = { code, players: new Map(), createdAt: Date.now() };
    rooms.set(code, room);
  }
  if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
    safeSend(ws, { type: 'error', code: 'ROOM_FULL', message: `This room is full (maximum ${MAX_PLAYERS_PER_ROOM} players).` });
    return;
  }

  leaveRoom(ws);
  client.roomCode = code;
  client.name = cleanName(client.name);
  const player = {
    id: client.id,
    ws,
    name: client.name,
    x: 0,
    y: 0,
    z: 18,
    yaw: 0,
    moving: false,
    sprinting: false,
    grounded: true,
    verticalVelocity: 0,
    lastStateAt: 0
  };
  room.players.set(client.id, player);

  safeSend(ws, {
    type: 'joined',
    id: client.id,
    roomCode: code,
    maxPlayers: MAX_PLAYERS_PER_ROOM,
    players: roomSnapshot(room, client.id)
  });
  broadcastRoom(room, { type: 'player-joined', player: playerView(player) }, client.id);
}

function handleState(ws, client, message) {
  if (!client.roomCode) return;
  const now = Date.now();
  const room = rooms.get(client.roomCode);
  const player = room?.players.get(client.id);
  if (!player) return;
  // Limit each client to roughly 30 movement packets per second.
  if (now - player.lastStateAt < 28) return;
  player.lastStateAt = now;

  const x = Number(message.x);
  const y = Number(message.y);
  const z = Number(message.z);
  const yaw = Number(message.yaw);
  if (![x, y, z, yaw].every(Number.isFinite)) return;
  if (Math.abs(x) > WORLD_LIMIT || Math.abs(z) > WORLD_LIMIT || y < 0 || y > 4) return;

  player.x = x;
  player.y = y;
  player.z = z;
  player.yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  player.moving = Boolean(message.moving);
  player.sprinting = Boolean(message.sprinting);
  player.grounded = message.grounded !== false;
  const verticalVelocity = Number(message.verticalVelocity ?? 0);
  player.verticalVelocity = Number.isFinite(verticalVelocity) ? Math.max(-20, Math.min(20, verticalVelocity)) : 0;
  broadcastRoom(room, { type: 'players', players: roomSnapshot(room, client.id) }, client.id);
}

wss.on('connection', ws => {
  const client = {
    id: crypto.randomUUID(),
    name: 'Joe Frumple',
    roomCode: null,
    messageWindowStart: Date.now(),
    messageCount: 0,
    alive: true
  };
  clients.set(ws, client);

  ws.on('pong', () => { client.alive = true; });
  ws.on('message', raw => {
    const now = Date.now();
    if (now - client.messageWindowStart >= 1000) {
      client.messageWindowStart = now;
      client.messageCount = 0;
    }
    client.messageCount++;
    if (client.messageCount > MAX_MESSAGES_PER_SECOND) {
      safeSend(ws, { type: 'error', code: 'RATE_LIMIT', message: 'Too many updates. Please slow down.' });
      ws.close(1008, 'Rate limit');
      return;
    }

    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }
    if (!message || typeof message !== 'object' || typeof message.type !== 'string') return;

    if (message.type === 'create') {
      client.name = cleanName(message.name);
      let code;
      do { code = makeRoomCode(); } while (rooms.has(code));
      joinRoom(ws, client, code, true);
    } else if (message.type === 'join') {
      client.name = cleanName(message.name);
      joinRoom(ws, client, message.roomCode, false);
    } else if (message.type === 'state') {
      handleState(ws, client, message);
    } else if (message.type === 'leave') {
      leaveRoom(ws);
      safeSend(ws, { type: 'left' });
    }
  });

  ws.on('close', () => {
    leaveRoom(ws);
    clients.delete(ws);
  });
  ws.on('error', () => {
    leaveRoom(ws);
    clients.delete(ws);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    const client = clients.get(ws);
    if (!client) continue;
    if (!client.alive) {
      ws.terminate();
      continue;
    }
    client.alive = false;
    ws.ping();
  }
}, 25000);

httpServer.listen(PORT, HOST, () => {
  console.log(`Project Casino multiplayer server listening on ${HOST}:${PORT}`);
});

function shutdown() {
  clearInterval(heartbeat);
  for (const ws of wss.clients) ws.close(1001, 'Server shutting down');
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
