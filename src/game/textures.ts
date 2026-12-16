import * as THREE from 'three';

function makeCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createConcreteWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#737982';
      ctx.fillRect(0, 0, w, h);
      // Subtle concrete blocks
      const rows = 8;
      const cols = 4;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw / 2);
        for (let c = -1; c <= cols; c++) {
          const shade = 108 + Math.floor(Math.random() * 18);
          ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
          ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
      // Grime speckle
      for (let i = 0; i < 2400; i++) {
        const alpha = Math.random() * 0.08;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha * 0.5})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
      // Subtle floor grime gradient at bottom
      const grad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      grad.addColorStop(0, 'rgba(20,24,30,0)');
      grad.addColorStop(1, 'rgba(20,24,30,0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    },
    2,
    1
  );
}

export function createFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#5c616a';
      ctx.fillRect(0, 0, w, h);
      const step = 128;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const v = 86 + Math.floor(Math.random() * 14);
          ctx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 8})`;
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
    },
    3,
    3
  );
}

export function createWoodTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c5130';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#6e472a' : '#855835';
      ctx.fillRect(0, y, w, 30);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y + 30, w, 2);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = 'rgba(40,20,5,0.12)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 40, 2);
    }
  });
}

export function createPandaRugTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 384, (ctx, w, h) => {
    // Rich woven dark crimson & gold explorer rug
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 16;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    // Center stylized panda emblem
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(cx - 54, cy - 52, 26, 0, Math.PI * 2);
    ctx.arc(cx + 54, cy - 52, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(cx - 24, cy - 8, 16, 20, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 24, cy - 8, 16, 20, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 12, 5, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 12, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bamboo motifs in corners
    ctx.fillStyle = '#10b981';
    for (const [bx, by] of [
      [74, 80],
      [w - 86, 80],
      [74, h - 120],
      [w - 86, h - 120]
    ]) {
      ctx.fillRect(bx, by, 10, 44);
    }

    // Woven Unit 5 border words: PANDA · CHENGDU
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ PANDA ★', cx, 66);
    ctx.fillText('★ CHENGDU ★', cx, h - 46);
  });
}

export function createTunnelDirtTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    512,
    (ctx, w, h) => {
      // Stratified underground layers: brown soil -> warm clay -> stone bedrock -> glowing vault
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#5c3d24');
      grad.addColorStop(0.35, '#7c4d25');
      grad.addColorStop(0.7, '#475569');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 1600; i++) {
        const y = Math.random() * h;
        ctx.fillStyle =
          y > h * 0.65
            ? `rgba(148,163,184,${Math.random() * 0.22})`
            : `rgba(30,15,5,${Math.random() * 0.25})`;
        ctx.fillRect(Math.random() * w, y, 5 + Math.random() * 8, 3 + Math.random() * 5);
      }
    },
    2,
    1
  );
}

export function createChengduPosterTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(384, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUR TRAVEL PLAN', w / 2, 50);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('✈ GO THERE BY PLANE!', w / 2, 86);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('1. Check 4 WALL PHOTOS', 28, 128);
    ctx.fillText('2. Open SAFE -> Plane Pass', 28, 158);
    ctx.fillText('3. Dig & Upgrade at DESK', 28, 188);
    ctx.fillText('4. Fly THERE by PLANE!', 28, 218);
  });
}

export function createTradeDeskSignTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(384, 140, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 7;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREE TOOL DESK', w / 2, 54);

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('⚡ Learn English -> Upgrade!', w / 2, 100);
  });
}

export function createWallCluePosterTexture(
  imageUrl: string,
  lesson: string,
  wordsLabel: string,
  sentence: string,
  accentColor: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const drawPoster = (img?: HTMLImageElement) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);

    // Outer frame
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

    ctx.textBaseline = 'alphabetic';
    const maxTextW = c.width - 56;

    // Top lesson header (2 stacked rows so lesson title & words label NEVER overlap!)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 16, c.width - 36, 62);
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lesson.toUpperCase(), c.width / 2, 39, maxTextW);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(wordsLabel, c.width / 2, 65, maxTextW);

    // Art window
    const ax = 24;
    const ay = 86;
    const aw = c.width - 48;
    const ah = 200;
    if (img && img.complete && img.naturalWidth > 0) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = aw / ah;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, ax, ay, aw, ah);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(ax, ay, aw, ah);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(ax, ay, aw, ah);

    // Bottom sentence banner
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(18, 294, c.width - 36, 72);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sentence, c.width / 2, 323, maxTextW);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('Press [F] or Click to Read & Hear!', c.width / 2, 351, maxTextW);
  };

  drawPoster();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  let disposed = false;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (disposed) return;
    drawPoster(img);
    tex.needsUpdate = true;
  };
  img.onerror = () => {
    // Keep clean text-only fallback poster if image fails to load
  };
  tex.addEventListener('dispose', () => {
    disposed = true;
    img.onload = null;
    img.onerror = null;
  });
  img.src = imageUrl;

  return tex;
}

// ==================== LEVEL 2: MIDNIGHT AIRPORT TERMINAL ====================
export function createAirportWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#dbeafe');
      grad.addColorStop(0.65, '#cbd5e1');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sleek aluminum architectural wall panels
      ctx.strokeStyle = 'rgba(30, 58, 138, 0.22)';
      ctx.lineWidth = 4;
      for (let x = 0; x <= w; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // Aviation cyan-blue horizon trim stripe
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, h * 0.52, w, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, h * 0.52 + 18, w, 6);
    },
    2,
    1
  );
}

export function createAirportFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, h);
      const step = 128;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alt = ((x + y) / step) % 2 === 0;
          ctx.fillStyle = alt ? '#27364d' : '#1e2b3e';
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    },
    4,
    4
  );
}

// ==================== LEVEL 3: ANCIENT SHU HISTORY MUSEUM ====================
export function createMuseumWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      // Rich warm vermilion & mahogany gallery wall with golden fretwork border
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#5c1f1a');
      grad.addColorStop(0.7, '#451612');
      grad.addColorStop(1, '#290d0a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Decorative recessed gallery frames
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 32, w - 48, h - 120);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(40, 48, w - 80, h - 152);

      // Lower dark wainscoting wood panel
      ctx.fillStyle = '#2e160d';
      ctx.fillRect(0, h - 72, w, 72);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, h - 76, w, 6);
    },
    2,
    1
  );
}

export function createMuseumFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#3b2112';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = y % 128 === 0 ? '#482917' : '#3d2213';
        ctx.fillRect(0, y, w, 61);
        ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
        ctx.fillRect(0, y + 61, w, 3);
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = 3;
      for (let x = 0; x < w; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    },
    4,
    4
  );
}

// ==================== LEVEL 4: SUNNY PANDA BAMBOO CABIN ====================
export function createBambooCabinWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      // Warm sunlit cedar log cabin + fresh green bamboo accents
      ctx.fillStyle = '#9a6b3e';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 42) {
        const g = ctx.createLinearGradient(0, y, 0, y + 42);
        g.addColorStop(0, '#b07d4c');
        g.addColorStop(0.5, '#99693d');
        g.addColorStop(1, '#714a28');
        ctx.fillStyle = g;
        ctx.fillRect(0, y, w, 40);
      }
      // Vertical green bamboo trim posts
      for (const bx of [24, w - 42]) {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(bx, 0, 18, h);
        ctx.fillStyle = '#4ade80';
        for (let ny = 48; ny < h; ny += 88) {
          ctx.fillRect(bx - 2, ny, 22, 5);
        }
      }
    },
    2,
    1
  );
}

export function createBambooFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = x % 128 === 0 ? '#9c6c3e' : '#855830';
        ctx.fillRect(x, 0, 61, h);
        ctx.fillStyle = 'rgba(40, 22, 8, 0.28)';
        ctx.fillRect(x + 61, 0, 3, h);
      }
    },
    4,
    4
  );
}

export function createRoom2DoorSignTexture(
  roomName: string,
  unlocked: boolean,
  unlockHint = 'Dig Tunnel to 50% to Open Door!'
): THREE.CanvasTexture {
  return makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = unlocked ? '#064e3b' : '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = unlocked ? '#4ade80' : '#fbbf24';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = unlocked ? '#86efac' : '#fde047';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(unlocked ? `🔓 ${roomName} OPEN!` : `🔒 ${roomName}`, w / 2, 54);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(unlocked ? 'Walk Inside for Part 3, Part 4 & Safe!' : unlockHint, w / 2, 98);
  });
}

// ==================== UNIT 6 · LEVEL 1: WORLD MAP OBSERVATORY ====================
export function createObservatoryWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0f1b3d');
      g.addColorStop(1, '#1e2b58');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Brass architectural ribs
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 5;
      for (let x = 0; x <= w; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // Subtle starry constellation dots & golden latitude arcs
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      for (let i = 0; i < 65; i++) {
        const sx = ((i * 73) % (w - 16)) + 8;
        const sy = ((i * 119) % (h - 90)) + 10;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.45, 160, 0, Math.PI * 2);
      ctx.stroke();
      // Lower wooden dado panel
      ctx.fillStyle = '#241a35';
      ctx.fillRect(0, h - 84, w, 84);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, h - 88, w, 6);
    },
    2,
    1
  );
}

export function createObservatoryFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#172554';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= w; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 180, 0, Math.PI * 2);
      ctx.stroke();
    },
    4,
    4
  );
}

// ==================== UNIT 6 · LEVEL 2: PARIS SALON & EIFFEL RADIO ====================
export function createParisWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#f1e4cf';
      ctx.fillRect(0, 0, w, h);
      // Classic Parisian Haussmann decorative wall frames
      ctx.strokeStyle = '#c9a66b';
      ctx.lineWidth = 6;
      ctx.strokeRect(26, 26, 206, 320);
      ctx.strokeRect(280, 26, 206, 320);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, 182, 296);
      ctx.strokeRect(292, 38, 182, 296);
      // Deep navy-gold trim skirting
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(0, h - 92, w, 92);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, h - 98, w, 7);
    },
    2,
    1
  );
}

export function createParisFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#7c4d2b';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        for (let x = 0; x < w; x += 64) {
          ctx.fillStyle = (x + y) % 128 === 0 ? '#8c5832' : '#6f4324';
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }
    },
    4,
    4
  );
}

// ==================== UNIT 6 · LEVEL 3: LONDON BIG BEN CLOCK TOWER ====================
export function createBigBenWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#6b533b';
      ctx.fillRect(0, 0, w, h);
      // Gothic limestone tower masonry blocks
      for (let row = 0; row < 8; row++) {
        const y = row * 64;
        const offset = (row % 2) * 64;
        for (let col = -1; col < 5; col++) {
          const x = col * 128 + offset;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#7c6246' : '#695138';
          ctx.fillRect(x + 3, y + 3, 122, 58);
        }
      }
      // Gothic brass arch trim along top
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 16, w, 4);
    },
    2,
    1
  );
}

export function createBigBenFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 128) {
        for (let x = 0; x < w; x += 128) {
          ctx.fillStyle = (x + y) % 256 === 0 ? '#3f4f63' : '#2c3847';
          ctx.fillRect(x + 3, y + 3, 122, 122);
        }
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    },
    4,
    4
  );
}

// ==================== UNIT 6 · LEVEL 4: UNITED NATIONS WORLD HALL ====================
export function createUNHallWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0ea5e9');
      g.addColorStop(0.55, '#0369a1');
      g.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Sleek vertical UN assembly acoustic slats
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let x = 0; x < w; x += 24) {
        ctx.fillRect(x, 0, 8, h - 74);
      }
      // Golden diplomatic horizontal accent
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, h - 78, w, 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, h - 70, w, 70);
    },
    2,
    1
  );
}

export function createUNHallFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 128) {
        for (let x = 0; x < w; x += 128) {
          ctx.fillStyle = (x + y) % 256 === 0 ? '#e2e8f0' : '#cbd5e1';
          ctx.fillRect(x + 2, y + 2, 124, 124);
        }
      }
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    },
    4,
    4
  );
}

// ==================== UNIT 1: JOURNEY & KUNG FU MOUNTAIN DOJO ====================
export function createDojoWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, w, h);
      // Shoji lattice grid
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 10;
      for (let x = 0; x <= w; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.lineWidth = 5;
      for (let y = 0; y <= h; y += 84) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Red vermilion timber base & gold trim
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(0, h - 96, w, 96);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, h - 102, w, 8);
    },
    2,
    1
  );
}

export function createDojoFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 128) {
        for (let x = 0; x < w; x += 128) {
          ctx.fillStyle = (x + y) % 256 === 0 ? '#526074' : '#3e4c5e';
          ctx.fillRect(x + 3, y + 3, 122, 122);
        }
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, w - 16, h - 16);
    },
    4,
    4
  );
}

// ==================== UNIT 2: TRADITIONAL FESTIVAL LANTERN COURTYARD ====================
export function createFestivalWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#31102f');
      g.addColorStop(1, '#581c3a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Ornate gold window lattice & lantern glow
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 5;
      ctx.strokeRect(24, 34, 210, 290);
      ctx.strokeRect(278, 34, 210, 290);
      ctx.beginPath();
      ctx.arc(129, 179, 72, 0, Math.PI * 2);
      ctx.arc(383, 179, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, h - 86, w, 86);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, h - 92, w, 6);
    },
    2,
    1
  );
}

export function createFestivalFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#4c2620';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        for (let x = 0; x < w; x += 64) {
          ctx.fillStyle = (x + y) % 128 === 0 ? '#5c2f27' : '#43201b';
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }
    },
    4,
    4
  );
}

// ==================== UNIT 3: FOREST ECO CAMP & SORTING BASE ====================
export function createCampWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 44) {
        ctx.fillStyle = y % 88 === 0 ? '#166534' : '#155e31';
        ctx.fillRect(0, y, w, 41);
      }
      // Fresh sky-blue & yellow eco-stripe
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, h - 108, w, 14);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, h - 94, w, 8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, h - 86, w, 86);
    },
    2,
    1
  );
}

export function createCampFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#6b4c30';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = x % 128 === 0 ? '#785535' : '#63452a';
        ctx.fillRect(x, 0, 61, h);
      }
      ctx.fillStyle = 'rgba(74, 222, 128, 0.16)';
      ctx.fillRect(0, 0, w, 18);
    },
    4,
    4
  );
}

// ==================== UNIT 7: OLYMPIC SPORTS ARENA ====================
export function createArenaWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(0.6, '#1e3a8a');
      g.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Dynamic diagonal Olympic stadium light stripes
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      for (let x = -128; x < w + 128; x += 96) {
        ctx.fillRect(x, 0, 28, h);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, h - 92, w, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, h - 82, w, 82);
    },
    2,
    1
  );
}

export function createArenaFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0284c7';
      for (let y = 0; y < h; y += 64) {
        if (y % 128 === 0) ctx.fillRect(0, y, w, 64);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    },
    4,
    4
  );
}

// ==================== UNIT 4: MIDTERM STAR VAULT (REVISION I) ====================
export function createStarVaultWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0c1445');
      g.addColorStop(0.55, '#1e1b4b');
      g.addColorStop(1, '#312e81');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Starry arcane library arches
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.32)';
      ctx.lineWidth = 4;
      for (let x = 24; x < w; x += 256) {
        ctx.strokeRect(x, 28, 208, 340);
      }
      // Subtle golden constellations
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      const stars = [
        [72, 92], [140, 68], [188, 128], [320, 84], [390, 118], [450, 74], [256, 178], [110, 230], [375, 244]
      ];
      for (const [sx, sy] of stars) {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, h - 94, w, 7);
      ctx.fillStyle = '#172554';
      ctx.fillRect(0, h - 87, w, 87);
    },
    2,
    1
  );
}

export function createStarVaultFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#14193b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= w; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.36)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 168, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 86, 0, Math.PI * 2);
      ctx.stroke();
    },
    4,
    4
  );
}

// ==================== UNIT 8: GRAND VICTORY STARGATE (REVISION II) ====================
export function createStargateWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#09090b');
      g.addColorStop(0.55, '#1c1917');
      g.addColorStop(1, '#292524');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Royal obsidian & gold marble columns
      for (let x = 0; x < w; x += 128) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
        ctx.fillRect(x + 12, 0, 20, h);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 6, 20, 116, h - 120);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, h - 96, w, 10);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, h - 86, w, 86);
    },
    2,
    1
  );
}

export function createStargateFloorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 128) {
        for (let x = 0; x < w; x += 128) {
          ctx.fillStyle = (x + y) % 256 === 0 ? '#27272a' : '#1c1917';
          ctx.fillRect(x + 3, y + 3, 122, 122);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.34)';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 3, y + 3, 122, 122);
        }
      }
    },
    4,
    4
  );
}
