import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import QRCode from 'qrcode';
import { createServer as createViteServer } from 'vite';
import type { ClientToServerMsg, PlayerSlot, RoomInfoMsg } from '../shared/protocol.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3001);
const IS_PROD = process.env.NODE_ENV === 'production';

function isTailscaleIp(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  return parts.length === 4 && parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

function getNetworkHosts(): { lanIp: string; tailscaleIp: string | null } {
  const override = (process.env.PUBLIC_HOST || '').trim();
  const nets = os.networkInterfaces();
  const lanCandidates: string[] = [];
  let tailscaleIp: string | null = null;

  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        if (isTailscaleIp(net.address)) {
          if (!tailscaleIp || /tailscale/i.test(name)) tailscaleIp = net.address;
        } else {
          lanCandidates.push(net.address);
        }
      }
    }
  }

  if (override) {
    return { lanIp: override, tailscaleIp: tailscaleIp && tailscaleIp !== override ? tailscaleIp : null };
  }

  const home = lanCandidates.find(
    (ip) => ip.startsWith('192.168.0.') || ip.startsWith('192.168.1.') || ip.startsWith('192.168.')
  );
  const corp = lanCandidates.find((ip) => ip.startsWith('10.') && !ip.startsWith('10.0.2.'));
  const lanIp = home || corp || lanCandidates[0] || tailscaleIp || '127.0.0.1';
  return { lanIp, tailscaleIp: tailscaleIp && tailscaleIp !== lanIp ? tailscaleIp : null };
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

interface Room {
  id: string;
  host: WebSocket | null;
  controllers: Map<WebSocket, { ws: WebSocket; slot: PlayerSlot }>;
  lastHud: string | null;
}

const rooms = new Map<string, Room>();

function sendJson(ws: WebSocket | null, payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function pickFreeSlot(room: Room): PlayerSlot | null {
  const used = new Set<PlayerSlot>();
  for (const m of room.controllers.values()) used.add(m.slot);
  if (!used.has(1)) return 1;
  if (!used.has(2)) return 2;
  return null;
}

function isSlotOccupiedByOther(room: Room, slot: PlayerSlot, self: WebSocket): boolean {
  for (const [ws, meta] of room.controllers.entries()) {
    if (ws !== self && meta.slot === slot) return true;
  }
  return false;
}

async function broadcastRoomInfo(room: Room, lanIp: string, tailscaleIp: string | null): Promise<void> {
  const controllerUrl = `http://${lanIp}:${PORT}/controller.html?room=${room.id}`;
  const qrOpts = {
    type: 'svg' as const,
    margin: 1,
    width: 150,
    color: { dark: '#0b1221', light: '#ffffff' }
  };
  const qrSvg = await QRCode.toString(controllerUrl, qrOpts);
  let tailscaleUrl: string | undefined;
  let tailscaleQrSvg: string | undefined;
  if (tailscaleIp) {
    tailscaleUrl = `http://${tailscaleIp}:${PORT}/controller.html?room=${room.id}`;
    tailscaleQrSvg = await QRCode.toString(tailscaleUrl, qrOpts);
  }
  const occupiedSlots = Array.from(new Set(Array.from(room.controllers.values()).map((c) => c.slot))).sort() as PlayerSlot[];
  const base: RoomInfoMsg = {
    type: 'room_info',
    roomId: room.id,
    controllerUrl,
    qrSvg,
    tailscaleUrl,
    tailscaleQrSvg,
    tailscaleIp: tailscaleIp || undefined,
    controllersConnected: room.controllers.size,
    occupiedSlots
  };
  sendJson(room.host, base);
  for (const [ctrlWs, meta] of room.controllers.entries()) {
    sendJson(ctrlWs, { ...base, assignedSlot: meta.slot });
  }
}

const ASSET_EXTS = new Set([
  '.js', '.mjs', '.css', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.json', '.map', '.ts', '.woff', '.woff2', '.mp3', '.wav', '.ogg'
]);

function serveStaticDist(req: http.IncomingMessage, res: http.ServerResponse): void {
  const distDir = path.resolve(ROOT, 'dist');
  let pathname = '/';
  try {
    pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const requested = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let filePath = path.resolve(distDir, requested);
  const rel = path.relative(distDir, filePath);
  const insideDist = !rel.startsWith('..') && !path.isAbsolute(rel);

  const ext = path.extname(pathname).toLowerCase();
  const looksLikeAsset =
    ASSET_EXTS.has(ext) || pathname.startsWith('/assets/') || pathname.startsWith('/art/') || pathname.startsWith('/audio/');

  if (!insideDist || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (looksLikeAsset || (pathname !== '/' && pathname !== '/index.html' && pathname !== '/controller.html')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    filePath = path.join(distDir, 'index.html');
  }

  const finalExt = path.extname(filePath).toLowerCase();
  const mime: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.json': 'application/json; charset=utf-8'
  };
  const contentType = mime[finalExt] || 'application/octet-stream';
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  // Support HTTP Range requests so iOS Safari / mobile browsers play MP3 audio reliably
  if (range && (finalExt === '.mp3' || finalExt === '.wav' || finalExt === '.ogg')) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
      if (start >= 0 && start <= end && start < total) {
        res.writeHead(206, {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(end - start + 1)
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': String(total),
    'Accept-Ranges': 'bytes'
  });
  fs.createReadStream(filePath).pipe(res);
}

async function main() {
  const { lanIp, tailscaleIp } = getNetworkHosts();
  let vite: Awaited<ReturnType<typeof createViteServer>> | null = null;
  if (!IS_PROD) {
    vite = await createViteServer({
      root: ROOT,
      server: { middlewareMode: true, host: '0.0.0.0' },
      appType: 'mpa'
    });
  }

  const server = http.createServer((req, res) => {
    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, lanIp, tailscaleIp, port: PORT, rooms: rooms.size }));
      return;
    }
    if (vite) {
      vite.middlewares(req, res, () => {
        res.statusCode = 404;
        res.end('Not Found');
      });
    } else {
      serveStaticDist(req, res);
    }
  });

  const wss = new WebSocketServer({ server, path: '/ws' });
  wss.on('connection', (ws) => {
    let joinedRoom: Room | null = null;
    let role: 'host' | 'controller' | null = null;

    ws.on('message', async (raw) => {
      let msg: ClientToServerMsg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      if (msg.type === 'join') {
        role = msg.role;
        const roomId = (msg.roomId || generateRoomCode()).toUpperCase();
        let room = rooms.get(roomId);
        if (!room) {
          room = { id: roomId, host: null, controllers: new Map(), lastHud: null };
          rooms.set(roomId, room);
        }

        if (role === 'host') {
          const prevHost = room.host;
          room.host = ws;
          joinedRoom = room;
          if (prevHost && prevHost !== ws && prevHost.readyState === WebSocket.OPEN) {
            prevHost.close(4001, 'Replaced by newer host connection');
          }
          await broadcastRoomInfo(room, lanIp, tailscaleIp);
        } else {
          const slot = pickFreeSlot(room);
          if (slot === null) {
            sendJson(ws, { type: 'error', message: 'Room full (P1 & P2 already connected)' });
            ws.close(4002, 'Room full');
            return;
          }
          joinedRoom = room;
          room.controllers.set(ws, { ws, slot });
          // Send authoritative room_info (with assignedSlot) BEFORE replaying cached HUD!
          await broadcastRoomInfo(room, lanIp, tailscaleIp);
          if (room.lastHud && ws.readyState === WebSocket.OPEN) {
            ws.send(room.lastHud);
          }
        }
        return;
      }

      if (!joinedRoom) return;

      if (role === 'controller' && msg.type === 'switch_slot') {
        const meta = joinedRoom.controllers.get(ws);
        if (meta && (msg.slot === 1 || msg.slot === 2)) {
          if (isSlotOccupiedByOther(joinedRoom, msg.slot, ws)) {
            sendJson(ws, { type: 'error', message: `P${msg.slot} is already taken by another phone` });
            await broadcastRoomInfo(joinedRoom, lanIp, tailscaleIp);
            return;
          }
          const oldSlot = meta.slot;
          meta.slot = msg.slot;
          if (oldSlot === 1 && msg.slot !== 1) {
            sendJson(joinedRoom.host, { type: 'controller_left', slot: 1 });
          }
          await broadcastRoomInfo(joinedRoom, lanIp, tailscaleIp);
        }
        return;
      }

      // Only the current authoritative host socket may publish HUD state
      if (role === 'host' && msg.type === 'hud_sync') {
        if (joinedRoom.host !== ws) return;
        const str = JSON.stringify(msg);
        joinedRoom.lastHud = str;
        for (const c of joinedRoom.controllers.keys()) {
          if (c.readyState === WebSocket.OPEN) c.send(str);
        }
        return;
      }

      if (role === 'controller') {
        const meta = joinedRoom.controllers.get(ws);
        if (!meta) return;
        const slot = meta.slot;
        if (msg.type === 'ctrl_move' || msg.type === 'ctrl_action' || msg.type === 'word_input') {
          sendJson(joinedRoom.host, { ...msg, slot });
        }
      }
    });

    ws.on('close', async () => {
      if (!joinedRoom) return;
      if (role === 'host' && joinedRoom.host === ws) {
        joinedRoom.host = null;
      } else if (role === 'controller') {
        const meta = joinedRoom.controllers.get(ws);
        joinedRoom.controllers.delete(ws);
        if (meta) {
          sendJson(joinedRoom.host, { type: 'controller_left', slot: meta.slot });
        }
      }
      if (!joinedRoom.host && joinedRoom.controllers.size === 0) {
        rooms.delete(joinedRoom.id);
      } else {
        await broadcastRoomInfo(joinedRoom, lanIp, tailscaleIp);
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log('\n================================================');
    console.log('  ESCAPE TO CHENGDU · 3D First-Person Escape');
    console.log(`  PC / Mac Screen : http://localhost:${PORT}`);
    console.log(`  LAN / TV Screen : http://${lanIp}:${PORT}`);
    if (tailscaleIp) {
      console.log(`  Tailscale URL   : http://${tailscaleIp}:${PORT}`);
    }
    console.log('================================================\n');
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
