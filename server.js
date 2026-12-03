#!/usr/bin/env node
/*
 * MINILLION server — zero dependencies, just Node 18+.
 *   node server.js            → http://localhost:3000
 *   PORT=8080 node server.js
 *
 * Serves the game from /public and runs online Puffer Party rooms.
 * Clients get live updates over Server-Sent Events and send actions with POST.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PartyGame, cleanName } = require('./public/js/core.js');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const rooms = new Map(); // code -> { game, tokens: Map(token -> playerId), streams: Map(playerId -> Set(res)), isPublic, lastActive }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

function newCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I / O to avoid confusion
  let code;
  do { code = Array.from({ length: 4 }, () => letters[crypto.randomInt(letters.length)]).join(''); } while (rooms.has(code));
  return code;
}
const newId = () => crypto.randomBytes(6).toString('hex');
const newToken = () => crypto.randomBytes(16).toString('hex');

function createRoom(isPublic = false) {
  const code = newCode();
  const room = { code, game: new PartyGame(), tokens: new Map(), streams: new Map(), isPublic, lastActive: Date.now(), sentSeq: -1 };
  rooms.set(code, room);
  return room;
}

function joinRoom(room, name) {
  const id = newId();
  const res = room.game.addPlayer(id, cleanName(name));
  if (res.error) return res;
  const token = newToken();
  room.tokens.set(token, id);
  room.lastActive = Date.now();
  return { code: room.code, playerId: id, token };
}

function broadcast(room) {
  const now = Date.now();
  const state = { ...room.game.publicState(now), code: room.code, isPublic: room.isPublic, serverNow: now };
  const msg = `data: ${JSON.stringify(state)}\n\n`;
  for (const set of room.streams.values()) for (const res of set) res.write(msg);
  room.sentSeq = room.game.seq;
}

// One shared clock for every room.
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    room.game.tick(now);
    if (room.game.seq !== room.sentSeq) broadcast(room);
    const humans = room.game.players.filter(p => !p.isBot);
    if (!humans.length && now - room.lastActive > 60_000) rooms.delete(code);
  }
}, 100);

// Heartbeat keeps proxies from closing idle streams and re-syncs clocks.
setInterval(() => { for (const room of rooms.values()) if (room.streams.size) broadcast(room); }, 5000);

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 10_000) { reject(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
  });
}
function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function auth(body) {
  const room = rooms.get(String(body.code || '').toUpperCase());
  if (!room) return {};
  const playerId = room.tokens.get(body.token);
  return { room, playerId };
}

async function api(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/events') {
    const { room, playerId } = auth({ code: url.searchParams.get('code'), token: url.searchParams.get('token') });
    if (!room || !playerId) return send(res, 404, { error: 'Room not found' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 1500\n\n');
    if (!room.streams.has(playerId)) room.streams.set(playerId, new Set());
    room.streams.get(playerId).add(res);
    const p = room.game.player(playerId);
    if (p && !p.connected) { p.connected = true; room.game.touch(); }
    broadcast(room);
    req.on('close', () => {
      const set = room.streams.get(playerId);
      if (!set) return;
      set.delete(res);
      if (set.size) return;
      room.streams.delete(playerId);
      const pl = room.game.player(playerId);
      if (pl) { pl.connected = false; room.game.touch(); }
      // give people 20s to come back (refresh / flaky wifi) before removing them
      setTimeout(() => {
        if (!room.streams.has(playerId) && room.game.player(playerId)) {
          room.game.removePlayer(playerId);
          for (const [t, id] of room.tokens) if (id === playerId) room.tokens.delete(t);
        }
      }, 20_000);
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/ping') return send(res, 200, { ok: true, rooms: rooms.size });
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: 'Bad request' }); }

  switch (url.pathname) {
    case '/api/create': {
      const room = createRoom(!!body.isPublic);
      return send(res, 200, joinRoom(room, body.name));
    }
    case '/api/join': {
      const room = rooms.get(String(body.code || '').toUpperCase().trim());
      if (!room) return send(res, 404, { error: 'No room with that code' });
      const r = joinRoom(room, body.name);
      return send(res, r.error ? 400 : 200, r);
    }
    case '/api/quick': {
      // join any open public lobby, or make one
      let room = [...rooms.values()].find(r => r.isPublic && r.game.phase === 'lobby' && r.game.players.length < 8);
      if (!room) room = createRoom(true);
      return send(res, 200, joinRoom(room, body.name));
    }
    case '/api/action': {
      const { room, playerId } = auth(body);
      if (!room || !playerId) return send(res, 404, { error: 'Room not found — it may have closed' });
      room.lastActive = Date.now();
      if (body.action && body.action.type === 'leave') {
        room.game.removePlayer(playerId);
        room.tokens.delete(body.token);
        return send(res, 200, { ok: true });
      }
      const r = room.game.handle(playerId, body.action || {}, Date.now()) || {};
      if (room.game.seq !== room.sentSeq) broadcast(room);
      return send(res, 200, r);
    }
    default: return send(res, 404, { error: 'Unknown endpoint' });
  }
}

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || /^\/[A-Z]{4}$/i.test(p)) p = '/index.html'; // /ABCD invite links
  if (p === '/gilded-flock') { res.writeHead(301, { Location: '/gilded-flock/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html'; // folder index, e.g. /gilded-flock/
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) return api(req, res, url).catch(e => { console.error(e); send(res, 500, { error: 'Server error' }); });
  serveStatic(req, res, url);
});

server.listen(PORT, () => console.log(`🐡 MINILLION running at http://localhost:${PORT}`));
