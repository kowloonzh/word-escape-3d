// Bespoke 3D First-Person Held Tool Models for All 8 Units × 4 Tiers (32 crafted 3D props!)
// Every unit has its own distinct themed progression matching its official ToolDef names,
// with animated moving parts (spinning rings, flickering Olympic/candle flames, drone rotors, gears, glowing gems).

import * as THREE from 'three';
import type { GameplayMode } from '../data/types.js';

export type HeldToolSets = Record<GameplayMode, THREE.Group[]>;

interface AnimatedPart {
  obj: THREE.Object3D;
  kind: 'spinY' | 'spinZ' | 'spinX' | 'bobY' | 'flame' | 'orbit';
  speed: number;
  baseY?: number;
  amp?: number;
  phase?: number;
}

function addAnim(tool: THREE.Group, part: AnimatedPart): void {
  const list = (tool.userData.animParts as AnimatedPart[] | undefined) || [];
  list.push(part);
  tool.userData.animParts = list;
}

export function animateHeldTool(tool: THREE.Group | undefined, dt: number, nowSec: number): void {
  if (!tool || !tool.visible) return;
  const parts = tool.userData.animParts as AnimatedPart[] | undefined;
  if (!parts) return;
  for (const p of parts) {
    if (p.kind === 'spinY') p.obj.rotation.y += dt * p.speed;
    else if (p.kind === 'spinZ') p.obj.rotation.z += dt * p.speed;
    else if (p.kind === 'spinX') p.obj.rotation.x += dt * p.speed;
    else if (p.kind === 'bobY') {
      p.obj.position.y = (p.baseY ?? 0) + Math.sin(nowSec * p.speed + (p.phase ?? 0)) * (p.amp ?? 0.014);
    } else if (p.kind === 'flame') {
      const s = 1 + Math.sin(nowSec * p.speed + (p.phase ?? 0)) * (p.amp ?? 0.14);
      p.obj.scale.set(0.92 + (s - 1) * 0.5, s, 0.92 + (s - 1) * 0.5);
      p.obj.rotation.y += dt * 2.6;
    } else if (p.kind === 'orbit') {
      p.obj.rotation.y += dt * p.speed;
      p.obj.rotation.z += dt * (p.speed * 0.6);
    }
  }
}

export function buildAllHeldTools(): HeldToolSets {
  // Shared high-craft PBR materials
  const mat = {
    silver: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 }),
    steel: new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.82, roughness: 0.28 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.3 }),
    obsidian: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.72, roughness: 0.25 }),
    wood: new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.76 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#5c2d0c', roughness: 0.72 }),
    bamboo: new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.62 }),
    brass: new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.24 }),
    gold: new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.92,
      roughness: 0.16,
      emissive: '#b45309',
      emissiveIntensity: 0.25
    }),
    crimson: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.42 }),
    redGrip: new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.78 }),
    white: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.38 }),
    navy: new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.45, roughness: 0.35 }),
    ecoGreen: new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.42 }),
    limeGlow: new THREE.MeshStandardMaterial({
      color: '#4ade80',
      emissive: '#22c55e',
      emissiveIntensity: 0.75,
      roughness: 0.25
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#06b6d4',
      emissiveIntensity: 0.88,
      metalness: 0.5,
      roughness: 0.18
    }),
    jadeGlow: new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#059669',
      emissiveIntensity: 0.72,
      metalness: 0.35,
      roughness: 0.16
    }),
    rubyGlow: new THREE.MeshStandardMaterial({
      color: '#fb7185',
      emissive: '#e11d48',
      emissiveIntensity: 0.78,
      metalness: 0.35,
      roughness: 0.18
    }),
    violetGlow: new THREE.MeshStandardMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 0.82,
      metalness: 0.4,
      roughness: 0.18
    }),
    amberGlow: new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 0.9,
      roughness: 0.2
    }),
    flameOuter: new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.88 }),
    flameMid: new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.94 }),
    flameCore: new THREE.MeshBasicMaterial({ color: '#fef9c3' }),
    orange: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 }),
    blueGlow: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.72,
      metalness: 0.4,
      roughness: 0.2
    })
  };

  const empty = () => new THREE.Group();

  // ==================== 1. UNIT 5 (tunnel): Spoon -> Steel Shovel -> Gold Pickaxe -> Laser Drill ====================
  const u5Spoon = new THREE.Group();
  {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.36, 12), mat.silver);
    const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.005, 8, 16), mat.steel);
    neckCollar.rotation.x = Math.PI / 2;
    neckCollar.position.y = 0.14;
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), mat.silver);
    bowl.scale.set(0.92, 1.38, 0.42);
    bowl.position.y = 0.23;
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mat.steel);
    pommel.position.y = -0.18;
    u5Spoon.add(handle, neckCollar, bowl, pommel);
    u5Spoon.rotation.set(-0.35, -0.2, 0.25);
  }

  const u5Shovel = new THREE.Group();
  {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.56, 12), mat.wood);
    const gripBar = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 16, Math.PI), mat.darkWood);
    gripBar.rotation.z = Math.PI;
    gripBar.position.y = -0.28;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.09, 12), mat.steel);
    collar.position.y = 0.26;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.2, 0.026), mat.silver);
    blade.position.y = 0.38;
    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.1, 4), mat.silver);
    bladeTip.rotation.y = Math.PI / 4;
    bladeTip.scale.set(1, 1, 0.2);
    bladeTip.position.y = 0.52;
    u5Shovel.add(handle, gripBar, collar, blade, bladeTip);
    u5Shovel.rotation.set(-0.4, -0.25, 0.2);
  }

  const u5Pick = new THREE.Group();
  {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.026, 0.66, 12), mat.darkWood);
    for (let i = 0; i < 3; i++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.006, 8, 16), mat.redGrip);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.y = -0.18 + i * 0.05;
      u5Pick.add(wrap);
    }
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.09), mat.gold);
    collar.position.y = 0.31;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), mat.rubyGlow);
    gem.position.set(0, 0.31, 0.05);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.068, 0.056), mat.gold);
    head.position.y = 0.31;
    const tipL = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 6), mat.gold);
    tipL.rotation.z = Math.PI / 2 + 0.16;
    tipL.position.set(-0.29, 0.29, 0);
    const tipR = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 6), mat.gold);
    tipR.rotation.z = -Math.PI / 2 - 0.16;
    tipR.position.set(0.29, 0.29, 0);
    u5Pick.add(handle, collar, gem, head, tipL, tipR);
    u5Pick.rotation.set(-0.32, -0.45, 0.15);
  }

  const u5Drill = new THREE.Group();
  {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.34), mat.darkMetal);
    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.024, 0.28), mat.cyanGlow);
    topStrip.position.y = 0.088;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.16, 10), mat.obsidian);
    grip.rotation.x = 0.35;
    grip.position.set(0, -0.12, 0.08);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 8, 20), mat.cyanGlow);
    ring.position.z = -0.18;
    const bitGroup = new THREE.Group();
    bitGroup.position.z = -0.2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.34, 8), mat.cyanGlow);
    cone.rotation.x = -Math.PI / 2;
    cone.position.z = -0.14;
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 12), mat.gold);
    fin.position.z = -0.06;
    bitGroup.add(cone, fin);
    u5Drill.add(body, topStrip, grip, ring, bitGroup);
    u5Drill.rotation.set(-0.1, -0.15, 0);
    addAnim(u5Drill, { obj: bitGroup, kind: 'spinZ', speed: 12 });
    addAnim(u5Drill, { obj: ring, kind: 'spinZ', speed: -4 });
  }

  // ==================== 2. UNIT 1 (targets): Wooden Staff -> Ink Brush Wand -> Golden Cudgel -> Dragon Star Staff ====================
  const u1Staff = new THREE.Group();
  {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.72, 12), mat.wood);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 12), mat.brass);
    capT.position.y = 0.36;
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 12), mat.brass);
    capB.position.y = -0.36;
    const wrap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.14, 12), mat.redGrip);
    wrap1.position.y = -0.04;
    u1Staff.add(pole, capT, capB, wrap1);
    u1Staff.rotation.set(-0.34, -0.22, 0.22);
  }

  const u1Brush = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.56, 12), mat.bamboo);
    for (let i = -1; i <= 1; i++) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 14), mat.gold);
      node.rotation.x = Math.PI / 2;
      node.position.y = i * 0.16;
      u1Brush.add(node);
    }
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.07, 12), mat.gold);
    ferrule.position.y = 0.31;
    const bristle = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 14), mat.white);
    bristle.position.y = 0.42;
    const inkTip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 12), mat.cyanGlow);
    inkTip.position.y = 0.47;
    u1Brush.add(shaft, ferrule, bristle, inkTip);
    u1Brush.rotation.set(-0.36, -0.2, 0.24);
  }

  const u1Cudgel = new THREE.Group();
  {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 16), mat.crimson);
    const goldTop = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.14, 16), mat.gold);
    goldTop.position.y = 0.34;
    const goldBot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.14, 16), mat.gold);
    goldBot.position.y = -0.34;
    const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 20), mat.amberGlow);
    hoop1.rotation.x = Math.PI / 2;
    hoop1.position.y = 0.28;
    const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 20), mat.amberGlow);
    hoop2.rotation.x = Math.PI / 2;
    hoop2.position.y = 0.39;
    u1Cudgel.add(core, goldTop, goldBot, hoop1, hoop2);
    u1Cudgel.rotation.set(-0.32, -0.22, 0.2);
    addAnim(u1Cudgel, { obj: hoop1, kind: 'spinZ', speed: 3.5 });
  }

  const u1Dragon = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.66, 14), mat.obsidian);
    const goldWrap = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 8, 20), mat.gold);
    goldWrap.rotation.x = Math.PI / 2;
    goldWrap.position.y = 0.28;
    const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 10, 24), mat.gold);
    cradle.position.y = 0.42;
    const cradle2 = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.01, 10, 24), mat.amberGlow);
    cradle2.rotation.y = Math.PI / 2;
    cradle2.position.y = 0.42;
    const pearl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.056, 1), mat.jadeGlow);
    pearl.position.y = 0.42;
    u1Dragon.add(shaft, goldWrap, cradle, cradle2, pearl);
    u1Dragon.rotation.set(-0.3, -0.2, 0.18);
    addAnim(u1Dragon, { obj: cradle, kind: 'spinY', speed: 2.2 });
    addAnim(u1Dragon, { obj: cradle2, kind: 'spinX', speed: 2.8 });
    addAnim(u1Dragon, { obj: pearl, kind: 'bobY', speed: 3.5, baseY: 0.42, amp: 0.012 });
  }

  // ==================== 3. UNIT 2 (lanterns): Lantern Spark -> Moon Torch -> Golden Fan -> Star Compass ====================
  const u2Candle = new THREE.Group();
  {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.024, 18), mat.brass);
    saucer.position.y = -0.02;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.18, 12), mat.darkWood);
    stem.position.y = -0.11;
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.24, 14), mat.crimson);
    wax.position.y = 0.11;
    const flameG = new THREE.Group();
    flameG.position.y = 0.26;
    const fOut = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 10), mat.flameOuter);
    const fIn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.062, 10), mat.flameCore);
    fIn.position.y = -0.01;
    flameG.add(fOut, fIn);
    u2Candle.add(saucer, stem, wax, flameG);
    u2Candle.rotation.set(-0.18, -0.2, 0.1);
    addAnim(u2Candle, { obj: flameG, kind: 'flame', speed: 12, amp: 0.18 });
  }

  const u2Lantern = new THREE.Group();
  {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.56, 12), mat.darkWood);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.22, 10), mat.gold);
    arm.rotation.z = Math.PI / 2 - 0.35;
    arm.position.set(-0.08, 0.3, 0);
    const lanG = new THREE.Group();
    lanG.position.set(-0.17, 0.22, 0);
    const lBody = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), mat.rubyGlow);
    lBody.scale.set(0.92, 1.18, 0.92);
    const lTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.025, 12), mat.gold);
    lTop.position.y = 0.1;
    const lBot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.025, 12), mat.gold);
    lBot.position.y = -0.1;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 8), mat.amberGlow);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -0.16;
    lanG.add(lBody, lTop, lBot, tassel);
    u2Lantern.add(pole, arm, lanG);
    u2Lantern.rotation.set(-0.22, -0.15, 0.14);
    addAnim(u2Lantern, { obj: lanG, kind: 'bobY', speed: 2.8, baseY: 0.22, amp: 0.016 });
  }

  const u2Fan = new THREE.Group();
  {
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), mat.gold);
    pivot.rotation.x = Math.PI / 2;
    pivot.position.y = -0.08;
    const leaves = 7;
    for (let i = 0; i < leaves; i++) {
      const ang = ((i / (leaves - 1)) - 0.5) * 1.45;
      const rib = new THREE.Group();
      rib.position.y = -0.08;
      rib.rotation.z = ang;
      const stick = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.34, 0.008), mat.gold);
      stick.position.y = 0.17;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.2, 0.005),
        i % 2 === 0 ? mat.crimson : mat.amberGlow
      );
      panel.position.set(0, 0.25, i * 0.0012);
      rib.add(stick, panel);
      u2Fan.add(rib);
    }
    const charm = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), mat.jadeGlow);
    charm.position.y = -0.14;
    u2Fan.add(pivot, charm);
    u2Fan.rotation.set(-0.22, -0.32, 0.12);
  }

  const u2Compass = new THREE.Group();
  {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.032, 24), mat.gold);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.038, 24), mat.navy);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.01, 8, 28), mat.amberGlow);
    outerRing.rotation.x = Math.PI / 2;
    const needle = new THREE.Group();
    needle.position.y = 0.032;
    const nN = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 4), mat.cyanGlow);
    nN.rotation.x = -Math.PI / 2;
    nN.position.z = -0.05;
    const nS = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 4), mat.crimson);
    nS.rotation.x = Math.PI / 2;
    nS.position.z = 0.05;
    needle.add(nN, nS);
    u2Compass.add(base, inner, outerRing, needle);
    u2Compass.rotation.set(0.55, -0.25, 0.12);
    addAnim(u2Compass, { obj: needle, kind: 'spinY', speed: 2.5 });
    addAnim(u2Compass, { obj: outerRing, kind: 'spinZ', speed: 1.6 });
  }

  // ==================== 4. UNIT 3 (sorting): Eco Gloves -> Grabber Tongs -> Recycle Scanner -> Super Eco Drone ====================
  const u3Glove = new THREE.Group();
  {
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.1, 14), mat.amberGlow);
    cuff.position.y = -0.06;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.065), mat.ecoGreen);
    palm.position.y = 0.06;
    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.065, 6, 8), mat.ecoGreen);
      finger.position.set(-0.048 + i * 0.032, 0.175 + (i === 1 || i === 2 ? 0.012 : 0), 0);
      u3Glove.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.055, 6, 8), mat.ecoGreen);
    thumb.rotation.z = 0.72;
    thumb.position.set(-0.088, 0.09, 0.01);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 16), mat.limeGlow);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 0.06, 0.036);
    u3Glove.add(cuff, palm, thumb, badge);
    u3Glove.rotation.set(-0.35, -0.3, 0.18);
  }

  const u3Tongs = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.48, 12), mat.silver);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.15, 0.045), mat.orange);
    handle.position.set(0, -0.22, 0.02);
    const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.18, 0.036), mat.steel);
    jawL.rotation.z = 0.28;
    jawL.position.set(-0.055, 0.31, 0);
    const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.18, 0.036), mat.steel);
    jawR.rotation.z = -0.28;
    jawR.position.set(0.055, 0.31, 0);
    const padL = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.055, 0.046), mat.limeGlow);
    padL.position.set(-0.075, 0.39, 0);
    const padR = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.055, 0.046), mat.limeGlow);
    padR.position.set(0.075, 0.39, 0);
    u3Tongs.add(shaft, handle, jawL, jawR, padL, padR);
    u3Tongs.rotation.set(-0.42, -0.22, 0.2);
  }

  const u3Scanner = new THREE.Group();
  {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.18, 10), mat.darkMetal);
    grip.position.y = -0.1;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), mat.white);
    head.position.set(0, 0.04, -0.04);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), mat.limeGlow);
    screen.rotation.x = -0.4;
    screen.position.set(0, 0.092, 0.01);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.05, 16), mat.cyanGlow);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.04, -0.17);
    const ledCols = [mat.blueGlow, mat.rubyGlow, mat.limeGlow];
    for (let i = 0; i < 3; i++) {
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), ledCols[i]);
      led.position.set(-0.036 + i * 0.036, 0.095, -0.09);
      u3Scanner.add(led);
    }
    u3Scanner.add(grip, head, screen, lens);
    u3Scanner.rotation.set(-0.12, -0.18, 0);
  }

  const u3Drone = new THREE.Group();
  {
    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), mat.white);
    hull.scale.set(1.2, 0.62, 1.2);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat.limeGlow);
    dome.position.y = 0.035;
    const beamRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.01, 8, 20), mat.cyanGlow);
    beamRing.rotation.x = Math.PI / 2;
    beamRing.position.y = -0.055;
    u3Drone.add(hull, dome, beamRing);
    const corners: Array<[number, number]> = [
      [-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]
    ];
    for (const [cx, cz] of corners) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.14), mat.ecoGreen);
      arm.position.set(cx * 0.55, 0.01, cz * 0.55);
      arm.rotation.y = Math.atan2(cx, cz);
      const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.018), mat.limeGlow);
      rotor.position.set(cx, 0.035, cz);
      u3Drone.add(arm, rotor);
      addAnim(u3Drone, { obj: rotor, kind: 'spinY', speed: 22 });
    }
    u3Drone.position.y = 0.06;
    u3Drone.rotation.set(0.18, -0.25, 0);
    addAnim(u3Drone, { obj: u3Drone, kind: 'bobY', speed: 3.2, baseY: 0.06, amp: 0.016 });
  }

  // ==================== 5. UNIT 4 (crystals): Jade Star Wand -> Ruby Moon Key -> Eco Prism Rod -> Midterm Star Scepter ====================
  const u4Wand = new THREE.Group();
  {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.52, 12), mat.navy);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 16), mat.gold);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.25;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), mat.jadeGlow);
    gem.scale.set(0.85, 1.35, 0.85);
    gem.position.y = 0.34;
    u4Wand.add(rod, collar, gem);
    u4Wand.rotation.set(-0.34, -0.22, 0.22);
    addAnim(u4Wand, { obj: gem, kind: 'spinY', speed: 2.8 });
  }

  const u4Key = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 12), mat.gold);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.016, 10, 22), mat.gold);
    bow.position.y = -0.24;
    const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), mat.rubyGlow);
    ruby.position.y = -0.24;
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.028, 0.018), mat.gold);
    tooth1.position.set(0.048, 0.16, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.026, 0.018), mat.gold);
    tooth2.position.set(0.038, 0.1, 0);
    u4Key.add(shaft, bow, ruby, tooth1, tooth2);
    u4Key.rotation.set(-0.32, -0.25, 0.2);
    addAnim(u4Key, { obj: ruby, kind: 'spinY', speed: 3.2 });
  }

  const u4Prism = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.56, 12), mat.silver);
    const orbitG = new THREE.Group();
    orbitG.position.y = 0.36;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mat.cyanGlow);
    orbitG.add(core);
    const cols = [mat.jadeGlow, mat.rubyGlow, mat.blueGlow];
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const mini = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), cols[i]);
      mini.position.set(Math.cos(a) * 0.095, 0, Math.sin(a) * 0.095);
      orbitG.add(mini);
    }
    u4Prism.add(shaft, orbitG);
    u4Prism.rotation.set(-0.3, -0.2, 0.2);
    addAnim(u4Prism, { obj: orbitG, kind: 'spinY', speed: 3.6 });
  }

  const u4Scepter = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.58, 14), mat.navy);
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 8, 24), mat.gold);
    ringA.position.y = 0.39;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.01, 8, 24), mat.amberGlow);
    ringB.rotation.y = Math.PI / 2;
    ringB.position.y = 0.39;
    const starCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.058, 0), mat.violetGlow);
    starCore.position.y = 0.39;
    u4Scepter.add(shaft, ringA, ringB, starCore);
    u4Scepter.rotation.set(-0.28, -0.2, 0.18);
    addAnim(u4Scepter, { obj: ringA, kind: 'spinY', speed: 2.4 });
    addAnim(u4Scepter, { obj: ringB, kind: 'spinX', speed: -3.0 });
    addAnim(u4Scepter, { obj: starCore, kind: 'orbit', speed: 2.2 });
  }

  // ==================== 6. UNIT 6 (console): Geo Scanner -> Signal Decoder -> Clockwork Wrench -> Quantum Core ====================
  const u6Geo = new THREE.Group();
  {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.132, 0.032, 24), mat.brass);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.038, 24), mat.navy);
    const needle = new THREE.Group();
    needle.position.y = 0.028;
    const tipA = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 4), mat.crimson);
    tipA.rotation.x = -Math.PI / 2;
    tipA.position.z = -0.045;
    const tipB = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 4), mat.white);
    tipB.rotation.x = Math.PI / 2;
    tipB.position.z = 0.045;
    needle.add(tipA, tipB);
    u6Geo.add(rim, face, needle);
    u6Geo.rotation.set(0.6, -0.22, 0.1);
    addAnim(u6Geo, { obj: needle, kind: 'spinY', speed: 1.9 });
  }

  const u6Decoder = new THREE.Group();
  {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.055), mat.darkMetal);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.01), mat.cyanGlow);
    screen.position.set(0, 0.045, 0.028);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.22, 8), mat.silver);
    ant.position.set(0.042, 0.21, 0);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), mat.amberGlow);
    beacon.position.set(0.042, 0.33, 0);
    const dish = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.007, 8, 18), mat.cyanGlow);
    dish.position.set(0.042, 0.33, 0);
    u6Decoder.add(body, screen, ant, beacon, dish);
    u6Decoder.rotation.set(-0.18, -0.28, 0.08);
    addAnim(u6Decoder, { obj: dish, kind: 'spinY', speed: 4.5 });
  }

  const u6Wrench = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.44, 0.024), mat.brass);
    const jawBase = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.026, 10, 18, Math.PI * 1.45), mat.gold);
    jawBase.rotation.z = Math.PI * 0.78;
    jawBase.position.y = 0.27;
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 6, 8), mat.cyanGlow);
    gear.position.set(0, 0.11, 0.02);
    u6Wrench.add(shaft, jawBase, gear);
    u6Wrench.rotation.set(-0.34, -0.25, 0.22);
    addAnim(u6Wrench, { obj: gear, kind: 'spinZ', speed: 4.0 });
  }

  const u6Quantum = new THREE.Group();
  {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.14, 14), mat.darkMetal);
    base.position.y = -0.14;
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), mat.blueGlow);
    earth.position.y = 0.05;
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.009, 8, 28), mat.cyanGlow);
    orbit1.position.y = 0.05;
    orbit1.rotation.x = 1.1;
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.009, 8, 28), mat.gold);
    orbit2.position.y = 0.05;
    orbit2.rotation.x = -1.1;
    orbit2.rotation.y = 0.7;
    u6Quantum.add(base, earth, orbit1, orbit2);
    u6Quantum.rotation.set(-0.12, -0.22, 0.08);
    addAnim(u6Quantum, { obj: earth, kind: 'spinY', speed: 1.6 });
    addAnim(u6Quantum, { obj: orbit1, kind: 'spinZ', speed: 3.4 });
    addAnim(u6Quantum, { obj: orbit2, kind: 'spinZ', speed: -2.8 });
  }

  // ==================== 7. UNIT 7 (sports): Badminton Racket -> Pro Tennis Racket -> Ice Hockey Stick -> Olympic Gold Torch ====================
  const u7Badminton = new THREE.Group();
  {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.18, 10), mat.redGrip);
    grip.position.y = -0.18;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.26, 8), mat.silver);
    shaft.position.y = 0.02;
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 26), mat.blueGlow);
    frame.scale.set(0.84, 1.18, 1);
    frame.position.y = 0.29;
    const net = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 20),
      new THREE.MeshBasicMaterial({ color: '#e0f2fe', wireframe: true, transparent: true, opacity: 0.7 })
    );
    net.scale.set(0.84, 1.18, 1);
    net.position.y = 0.29;
    u7Badminton.add(grip, shaft, frame, net);
    u7Badminton.rotation.set(-0.28, -0.35, 0.22);
  }

  const u7Tennis = new THREE.Group();
  {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.2, 12), mat.obsidian);
    grip.position.y = -0.18;
    const throatL = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.18, 8), mat.limeGlow);
    throatL.rotation.z = 0.26;
    throatL.position.set(-0.04, 0.0, 0);
    const throatR = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.18, 8), mat.limeGlow);
    throatR.rotation.z = -0.26;
    throatR.position.set(0.04, 0.0, 0);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 10, 28), mat.gold);
    frame.scale.set(0.88, 1.14, 1);
    frame.position.y = 0.25;
    const net = new THREE.Mesh(
      new THREE.CircleGeometry(0.145, 20),
      new THREE.MeshBasicMaterial({ color: '#fef08a', wireframe: true, transparent: true, opacity: 0.78 })
    );
    net.scale.set(0.88, 1.14, 1);
    net.position.y = 0.25;
    u7Tennis.add(grip, throatL, throatR, frame, net);
    u7Tennis.rotation.set(-0.28, -0.35, 0.2);
  }

  const u7Hockey = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.62, 0.02), mat.white);
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.023), mat.crimson);
    stripe1.position.y = 0.08;
    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.023), mat.navy);
    stripe2.position.y = -0.12;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.022), mat.obsidian);
    blade.rotation.z = 0.14;
    blade.position.set(-0.1, 0.31, 0.01);
    u7Hockey.add(shaft, stripe1, stripe2, blade);
    u7Hockey.rotation.set(-0.32, -0.28, 0.18);
  }

  const u7Torch = new THREE.Group();
  {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.026, 0.48, 18), mat.gold);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 22), mat.white);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.22;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.07, 18), mat.brass);
    cup.position.y = 0.26;
    const flameG = new THREE.Group();
    flameG.position.y = 0.35;
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.076, 0.2, 12), mat.flameOuter);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.15, 10), mat.flameMid);
    f2.position.y = -0.015;
    const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.095, 8), mat.flameCore);
    f3.position.y = -0.03;
    flameG.add(f1, f2, f3);
    u7Torch.add(body, band, cup, flameG);
    u7Torch.rotation.set(-0.24, -0.2, 0.16);
    addAnim(u7Torch, { obj: flameG, kind: 'flame', speed: 13, amp: 0.2 });
  }

  // ==================== 8. UNIT 8 (portal): Silver Star Key -> Golden Compass -> Royal Crown Rod -> Grand Stargate Core ====================
  const u8Key = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 12), mat.silver);
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 8, 6), mat.silver);
    starRing.position.y = -0.24;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), mat.cyanGlow);
    core.position.y = -0.24;
    const bit1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.028, 0.018), mat.silver);
    bit1.position.set(0.05, 0.18, 0);
    const bit2 = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.025, 0.018), mat.cyanGlow);
    bit2.position.set(0.04, 0.12, 0);
    u8Key.add(shaft, starRing, core, bit1, bit2);
    u8Key.rotation.set(-0.32, -0.22, 0.2);
    addAnim(u8Key, { obj: core, kind: 'spinY', speed: 3.4 });
  }

  const u8Compass = new THREE.Group();
  {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.032, 24), mat.obsidian);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 8, 24), mat.gold);
    bezel.rotation.x = Math.PI / 2;
    const gyro = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.009, 8, 24), mat.amberGlow);
    const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), mat.gold);
    needle.scale.set(0.45, 0.45, 2.2);
    needle.position.y = 0.03;
    u8Compass.add(disk, bezel, gyro, needle);
    u8Compass.rotation.set(0.55, -0.22, 0.1);
    addAnim(u8Compass, { obj: gyro, kind: 'orbit', speed: 2.2 });
    addAnim(u8Compass, { obj: needle, kind: 'spinY', speed: 3.0 });
  }

  const u8Crown = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.54, 14), mat.obsidian);
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.078, 0.06, 18), mat.gold);
    crownBand.position.y = 0.31;
    const gemMats = [mat.rubyGlow, mat.blueGlow, mat.jadeGlow, mat.violetGlow, mat.amberGlow];
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 6), mat.gold);
      spike.position.set(Math.cos(a) * 0.082, 0.37, Math.sin(a) * 0.082);
      const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), gemMats[i]);
      jewel.position.set(Math.cos(a) * 0.082, 0.415, Math.sin(a) * 0.082);
      u8Crown.add(spike, jewel);
    }
    u8Crown.add(shaft, crownBand);
    u8Crown.rotation.set(-0.28, -0.2, 0.18);
  }

  const u8Stargate = new THREE.Group();
  {
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 10, 28), mat.gold);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.01, 8, 24), mat.cyanGlow);
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.008, 8, 20), mat.amberGlow);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.042, 0), mat.violetGlow);
    const gemMats = [mat.amberGlow, mat.rubyGlow, mat.limeGlow, mat.blueGlow, mat.violetGlow, mat.orange];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), gemMats[i]);
      g.position.set(Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0.014);
      r1.add(g);
    }
    u8Stargate.add(r1, r2, r3, core);
    u8Stargate.position.y = 0.04;
    u8Stargate.rotation.set(-0.1, -0.28, 0);
    addAnim(u8Stargate, { obj: r1, kind: 'spinZ', speed: 1.6 });
    addAnim(u8Stargate, { obj: r2, kind: 'spinZ', speed: -2.8 });
    addAnim(u8Stargate, { obj: r3, kind: 'orbit', speed: 3.2 });
    addAnim(u8Stargate, { obj: core, kind: 'spinY', speed: 4.0 });
  }

  return {
    tunnel: [empty(), u5Spoon, u5Shovel, u5Pick, u5Drill],
    targets: [empty(), u1Staff, u1Brush, u1Cudgel, u1Dragon],
    lanterns: [empty(), u2Candle, u2Lantern, u2Fan, u2Compass],
    sorting: [empty(), u3Glove, u3Tongs, u3Scanner, u3Drone],
    crystals: [empty(), u4Wand, u4Key, u4Prism, u4Scepter],
    console: [empty(), u6Geo, u6Decoder, u6Wrench, u6Quantum],
    sports: [empty(), u7Badminton, u7Tennis, u7Hockey, u7Torch],
    portal: [empty(), u8Key, u8Compass, u8Crown, u8Stargate]
  };
}
