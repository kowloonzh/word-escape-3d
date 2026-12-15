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
    ctx.fillText('1. Get Spoon under BED', 28, 128);
    ctx.fillText('2. Lift PANDA RUG & DIG', 28, 158);
    ctx.fillText('3. Read 4 WALL CLUES', 28, 188);
    ctx.fillText('4. Buy PLANE PASS & FLY!', 28, 218);
  });
}

export function createTradeDeskSignTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(384, 140, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 7;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRAVEL PLAN DESK', w / 2, 54);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('✈ Trade Loot · Get Plane Pass!', w / 2, 100);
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

    // Top lesson header
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 18, c.width - 36, 44);
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lesson.toUpperCase(), 30, 48);
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'right';
    ctx.fillText(wordsLabel, c.width - 30, 48);

    // Art window
    const ax = 24;
    const ay = 70;
    const aw = c.width - 48;
    const ah = 212;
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
    ctx.fillRect(18, 290, c.width - 36, 76);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sentence, c.width / 2, 326, c.width - 54);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('Press [F] or Click to Read & Hear!', c.width / 2, 354);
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
