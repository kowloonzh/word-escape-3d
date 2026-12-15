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

function getLanIp(): string {
  const nets = os.networkInterfaces();
  const candidates: string[] = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) candidates.push(net.address);
    }
  }
  const home = candidates.find(
    (ip) => ip.startsWith('192.168.0.') || ip.startsWith('192.168.1.') || ip.startsWith('192.168.')
  );
  if (home) return home;
  const corp = candidates.find((ip) => ip.startsWith('10.') && !ip.startsWith('10.0.2.'));
  return corp || candidates[0] || '127.0.0.1';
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

function pickFreeSlot(room: Room): PlayerSlot {
  const used = new Set<PlayerSlot>();
  for (const m of room.controllers.values()) used.add(m.slot);
  return used.has(1) ? 2 : 1;
}

async function broadcastRoomInfo(room: Room, lanIp: string): Promise<void> {
  const controllerUrl = `http://${lanIp}:${PORT}/controller.html?room=${room.id}`;
  const qrSvg = await QRCode.toString(controllerUrl, {
    type: 'svg',
    margin: 1,
    width: 150,
    color: { dark: '#0b1221', light: '#ffffff' }
  });
  const occupiedSlots = Array.from(new Set(Array.from(room.controllers.values()).map((c) => c.slot))).sort() as PlayerSlot[];
  const base: RoomInfoMsg = {
    type: 'room_info',
    roomId: room.id,
    controllerUrl,
    qrSvg,
    controllersConnected: room.controllers.size,
    occupiedSlots
  };
  sendJson(room.host, base);
  for (const [ctrlWs, meta] of room.controllers.entries()) {
    sendJson(ctrlWs, { ...base, assignedSlot: meta.slot });
  }
}

function serveStaticDist(req: http.IncomingMessage, res: http.ServerResponse): void {
  const distDir = path.join(ROOT, 'dist');
  const rawUrl = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, rawUrl === '/' ? 'index.html' : rawUrl);
  if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.json': 'application/json; charset=utf-8'
  };
  res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

async function main() {
  const lanIp = getLanIp();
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
      res.end(JSON.stringify({ ok: true, lanIp, port: PORT, rooms: rooms.size }));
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
        joinedRoom = room;
        if (role === 'host') {
          room.host = ws;
        } else {
          const slot = pickFreeSlot(room);
          room.controllers.set(ws, { ws, slot });
          if (room.lastHud) ws.send(room.lastHud);
        }
        await broadcastRoomInfo(room, lanIp);
        return;
      }

      if (!joinedRoom) return;

      if (role === 'controller' && msg.type === 'switch_slot') {
        const meta = joinedRoom.controllers.get(ws);
        if (meta) {
          meta.slot = msg.slot;
          await broadcastRoomInfo(joinedRoom, lanIp);
        }
        return;
      }

      if (role === 'host' && msg.type === 'hud_sync') {
        const str = JSON.stringify(msg);
        joinedRoom.lastHud = str;
        for (const c of joinedRoom.controllers.keys()) {
          if (c.readyState === WebSocket.OPEN) c.send(str);
        }
        return;
      }

      if (role === 'controller') {
        const slot = joinedRoom.controllers.get(ws)?.slot || 1;
        if (msg.type === 'ctrl_move' || msg.type === 'ctrl_action' || msg.type === 'word_input') {
          sendJson(joinedRoom.host, { ...msg, slot });
        }
      }
    });

    ws.on('close', async () => {
      if (!joinedRoom) return;
      if (role === 'host' && joinedRoom.host === ws) joinedRoom.host = null;
      else if (role === 'controller') joinedRoom.controllers.delete(ws);
      if (!joinedRoom.host && joinedRoom.controllers.size === 0) rooms.delete(joinedRoom.id);
      else await broadcastRoomInfo(joinedRoom, lanIp);
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log('\n================================================');
    console.log('  ESCAPE TO CHENGDU · 3D First-Person Escape');
    console.log(`  PC / Mac Screen : http://localhost:${PORT}`);
    console.log(`  LAN / TV Screen : http://${lanIp}:${PORT}`);
    console.log('================================================\n');
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
