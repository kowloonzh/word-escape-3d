import * as THREE from 'three';
import type { BoostRewardType, GameScreen } from '../../shared/protocol.js';
import { speech } from '../learning/wordEngine.js';
import { sfx } from './sfx.js';
import {
  createChengduPosterTexture,
  createConcreteWallTexture,
  createFloorTexture,
  createPandaRugTexture,
  createTradeDeskSignTexture,
  createTunnelDirtTexture,
  createWallCluePosterTexture,
  createWoodTexture
} from './textures.js';

export interface ToolDef {
  level: number;
  name: string;
  emoji: string;
  power: number;
  energyCost: number;
  desc: string;
  layerUnlock: string;
}

export const TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Find a Small Spoon under the Bed!', layerUnlock: 'None' },
  { level: 1, name: 'Small Spoon', emoji: '🥄', power: 6, energyCost: 5, desc: 'Digs Soft Dirt (0%–25%)', layerUnlock: 'Layer 1 · Soft Dirt' },
  { level: 2, name: 'Iron Shovel', emoji: '⛏️', power: 9, energyCost: 6, desc: 'Breaks the Clay Layer (25%–50%)!', layerUnlock: 'Layer 2 · Clay Layer' },
  { level: 3, name: 'Golden Pickaxe', emoji: '🪓', power: 12, energyCost: 6, desc: 'Smashes Hard Rock (50%–75%)!', layerUnlock: 'Layer 3 · Hard Rock' },
  { level: 4, name: 'Super Laser Drill', emoji: '⚡', power: 16, energyCost: 5, desc: 'Cuts the Plane Gate (75%–100%)!', layerUnlock: 'Layer 4 · Plane Gate' }
];

export interface LootItem {
  id: string;
  name: string;
  wordId: string;
  wordEn: string;
  emoji: string;
  value: number;
  clueSentence: string;
}

export interface WallClueDef {
  id: string;
  chapter: 1 | 2 | 3 | 4;
  unlockAtPercent: number;
  lesson: string;
  imageUrl: string;
  wordIds: [string, string];
  wordsLabel: string;
  sentence: string;
  sentenceZh: string;
  accentColor: string;
  tip: string;
}

export const WALL_CLUES: WallClueDef[] = [
  {
    id: 'clue_l15',
    chapter: 1,
    unlockAtPercent: 0,
    lesson: 'Lesson 15',
    imageUrl: '/art/scene-panda.jpg',
    wordIds: ['panda', 'chengdu'],
    wordsLabel: 'panda · Chengdu',
    sentence: 'We will see the pandas in Chengdu.',
    sentenceZh: '我们将在成都看熊猫。',
    accentColor: '#4ade80',
    tip: 'panda = 熊猫，Chengdu = 成都！点上方单词听发音，再做 2 道小练习。'
  },
  {
    id: 'clue_l16',
    chapter: 2,
    unlockAtPercent: 25,
    lesson: 'Lesson 16',
    imageUrl: '/art/scene-plane.jpg',
    wordIds: ['there', 'plane'],
    wordsLabel: 'there · plane',
    sentence: 'Are we going there by plane?',
    sentenceZh: '我们坐飞机去那里吗？',
    accentColor: '#38bdf8',
    tip: 'there = 去那里，plane = 飞机！学完即可去工具台免费领铁铲！'
  },
  {
    id: 'clue_l17',
    chapter: 3,
    unlockAtPercent: 50,
    lesson: 'Lesson 17',
    imageUrl: '/art/scene-trip.jpg',
    wordIds: ['trip', 'around'],
    wordsLabel: 'trip · around',
    sentence: 'We will have a one-day trip around Chengdu.',
    sentenceZh: '我们将在成都进行一次一日游。',
    accentColor: '#fbbf24',
    tip: 'trip = 旅行，around = 围绕/游览各处！学完即可去工具台免费领金镐！'
  },
  {
    id: 'clue_l18',
    chapter: 4,
    unlockAtPercent: 75,
    lesson: 'Lesson 18',
    imageUrl: '/art/scene-plan.jpg',
    wordIds: ['travel', 'plan'],
    wordsLabel: 'travel · plan',
    sentence: 'What a nice travel plan!',
    sentenceZh: '多棒的旅行计划啊！',
    accentColor: '#f472b6',
    tip: 'travel = 旅行，plan = 计划！学完即可领激光钻挖穿 100%！'
  }
];

export const TUNNEL_CHAPTERS = [
  {
    shortName: 'L15: Panda Room',
    layerName: 'Lesson 15 · Soft Dirt',
    clearSpeaker: '🐼 Story Radio · Lesson 15',
    clearLine: 'Layer 1 clear! "We will see the pandas in Chengdu."',
    clearSpeak: 'We will see the pandas in Chengdu.'
  },
  {
    shortName: 'L16: By Plane',
    layerName: 'Lesson 16 · Clay Layer',
    clearSpeaker: '✈️ Friend at Desk · Lesson 16',
    clearLine: 'Layer 2 clear! "Are we going there by plane?" Upgrade your tool at the Desk!',
    clearSpeak: 'Are we going there by plane?'
  },
  {
    shortName: 'L17: One-Day Trip',
    layerName: 'Lesson 17 · Hard Rock',
    clearSpeaker: '🗺️ Story Radio · Lesson 17',
    clearLine: 'Layer 3 clear! "We will have a one-day trip around Chengdu."',
    clearSpeak: 'We will have a one-day trip around Chengdu.'
  },
  {
    shortName: 'L18: Travel Plan',
    layerName: 'Lesson 18 · Plane Gate',
    clearSpeaker: '⭐ Escape Ready · Lesson 18',
    clearLine: 'Tunnel 100%! "What a nice travel plan!" Go fly to Chengdu!',
    clearSpeak: 'What a nice travel plan!'
  }
];

const GUARD_APPROACH_LINES = [
  {
    text: 'Who is going THERE? No TRIP for you!',
    speak: 'Who is going there? No trip for you!'
  },
  {
    text: 'Check this room! Is there a secret TRAVEL PLAN?',
    speak: 'Is there a secret travel plan?'
  },
  {
    text: 'No PLANE and no PANDA trip today!',
    speak: 'No plane and no panda trip today!'
  }
];

const GUARD_LEAVE_LINES = [
  {
    text: 'All quiet. No PLANE, no PANDA here.',
    speak: 'All quiet. No plane, no panda here.'
  },
  {
    text: 'Hmm... no TRAVEL PLAN in this room.',
    speak: 'No travel plan in this room.'
  }
];

// Every dug treasure directly teaches one of the 8 Unit 5 words!
const LOOT_TABLE: LootItem[][] = [
  [
    {
      id: 'panda_ticket',
      name: 'Panda Ticket',
      wordId: 'panda',
      wordEn: 'panda',
      emoji: '🐼',
      value: 14,
      clueSentence: 'We will see the pandas in Chengdu.'
    },
    {
      id: 'chengdu_badge',
      name: 'Chengdu Badge',
      wordId: 'chengdu',
      wordEn: 'Chengdu',
      emoji: '🏙️',
      value: 16,
      clueSentence: 'We will see the pandas in Chengdu.'
    }
  ],
  [
    {
      id: 'mini_plane',
      name: 'Mini Plane',
      wordId: 'plane',
      wordEn: 'plane',
      emoji: '✈️',
      value: 22,
      clueSentence: 'Are we going there by plane?'
    },
    {
      id: 'there_compass',
      name: '"Go There" Map',
      wordId: 'there',
      wordEn: 'there',
      emoji: '👉',
      value: 24,
      clueSentence: 'Are we going there by plane?'
    }
  ],
  [
    {
      id: 'trip_pass',
      name: 'One-Day Trip Pass',
      wordId: 'trip',
      wordEn: 'trip',
      emoji: '🎒',
      value: 32,
      clueSentence: 'We will have a one-day trip around Chengdu.'
    },
    {
      id: 'around_map',
      name: 'Around-City Card',
      wordId: 'around',
      wordEn: 'around',
      emoji: '🗺️',
      value: 34,
      clueSentence: 'We will have a one-day trip around Chengdu.'
    }
  ],
  [
    {
      id: 'travel_bag',
      name: 'Travel Bag',
      wordId: 'travel',
      wordEn: 'travel',
      emoji: '🌍',
      value: 44,
      clueSentence: 'What a nice travel plan!'
    },
    {
      id: 'secret_plan',
      name: 'Secret Plan Note',
      wordId: 'plan',
      wordEn: 'plan',
      emoji: '📝',
      value: 50,
      clueSentence: 'What a nice travel plan!'
    }
  ]
];

export interface EscapeState {
  screen: GameScreen;
  day: number;
  minutes: number;
  energy: number;
  maxEnergy: number;
  verifiedClues: string[];
  tunnelPercent: number;
  toolLevel: number;
  toolStowed: boolean;
  rugOpen: boolean;
  safeCracked: boolean;
  hasFlightPass: boolean;
  guardStatus: 'safe' | 'coming' | 'watching' | 'alert';
  guardDistance: number;
  digCritPhase: number;
  interactTarget: string | null;
  interactPrompt: string | null;
  toastText: string;
  toastColor: string;
  dialogueSpeaker: string;
  dialogueText: string;
  dialogueAccent: string;
}

export interface WorldCallbacks {
  onStateChange: (state: EscapeState) => void;
  onOpenShop: () => void;
  onInspectClue: (clue: WallClueDef) => void;
  onTriggerWordBoost: (rewardType: BoostRewardType, label: string, maxChapter?: number) => void;
  onCaughtByGuard: () => void;
  onStartFlightCutscene: () => void;
  onEscapeVictory: () => void;
}

interface DirtParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

interface InteractableDef {
  id: string;
  hitMeshes: THREE.Object3D[];
  outline: THREE.LineSegments;
  getPrompt: () => string | null;
}

interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const OBSTACLE_BOXES: Box2D[] = [
  // Bed footprint (center x=-2.05, z=0.65, width=1.5, depth=2.3)
  { minX: -2.85, maxX: -1.25, minZ: -0.55, maxZ: 1.85 },
  // Trade desk footprint (center x=2.0, z=-1.15, width=1.5, depth=0.9)
  { minX: 1.22, maxX: 2.8, minZ: -1.65, maxZ: -0.65 }
];

function resolveCircleAABB(pos: THREE.Vector3, radius: number, box: Box2D): void {
  const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) return;

  if (distSq > 1e-6) {
    const d = Math.sqrt(distSq);
    const push = radius - d;
    pos.x += (dx / d) * push;
    pos.z += (dz / d) * push;
  } else {
    // Inside box: push out along minimum penetration axis
    const penLeft = Math.abs(pos.x - box.minX);
    const penRight = Math.abs(box.maxX - pos.x);
    const penTop = Math.abs(pos.z - box.minZ);
    const penBottom = Math.abs(box.maxZ - pos.z);
    const m = Math.min(penLeft, penRight, penTop, penBottom);
    if (m === penLeft) pos.x = box.minX - radius;
    else if (m === penRight) pos.x = box.maxX + radius;
    else if (m === penTop) pos.z = box.minZ - radius;
    else pos.z = box.maxZ + radius;
  }
}

export class EscapeWorld3D {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private abortController = new AbortController();

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;

  private clock = new THREE.Clock();
  private rafId = 0;
  private destroyed = false;

  // Player first-person movement
  private playerPos = new THREE.Vector3(0, 1.62, 1.45);
  private yaw = 0;
  private pitch = -0.06;
  private bobPhase = 0;
  private stepTimer = 0;
  private keys = new Set<string>();
  private draggingLook = false;
  private wasPointerLocked = false;
  private hasPointerPos = false;
  private pointerNdc = new THREE.Vector2(0, 0);
  private lastPointer = { x: 0, y: 0 };
  private pointerDownTime = 0;
  private pointerMovedDist = 0;
  private remoteMove = { x: 0, y: 0 };
  private remoteMoveLastAt = 0;

  // Held 3D Tool Viewmodel attached to camera
  private toolPivot = new THREE.Group();
  private toolMeshes: THREE.Group[] = [];
  private swingTimer = 0;
  private recoilOffset = 0;

  // World interactive meshes & opaque occluders
  private interactables: InteractableDef[] = [];
  private occluderMeshes: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();
  private rugGroup = new THREE.Group();
  private rugOpenLerp = 0;
  private holeMesh!: THREE.Mesh;
  private holeRimMesh!: THREE.Mesh;
  private holeHitCylinder!: THREE.Mesh;
  private exitBeamGroup = new THREE.Group();
  private goalBeacon = new THREE.Group();
  private goalBeaconMat!: THREE.MeshBasicMaterial;
  private clueVerifiedFrames = new Map<string, THREE.LineSegments>();
  private ladderGroup = new THREE.Group();
  private dirtMound!: THREE.Mesh;
  private safeDoor!: THREE.Mesh;
  private traderMesh!: THREE.Group;

  // Patrol Guard Robot outside bars (calm, kid-friendly timing!)
  private guardGroup = new THREE.Group();
  private guardSpotLight!: THREE.SpotLight;
  private guardBeamCone!: THREE.Mesh;
  private guardPatrolTimer = 26;
  private guardStopTimer = 0;
  private guardGraceTimer = 0;
  private guardStepTimer = 0;
  private guardBustedCooldown = 0;
  private guardDistractTimer = 0;
  private guardRewardedPass = false;
  private guardSpokeThisPass = false;
  private guardPassCount = 0;
  private unlockedLayer = 0;

  // 3D particles with reusable per-layer materials (zero per-dig GPU leak!)
  private dirtParticles: DirtParticle[] = [];
  private particleGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  private dirtParticleMats: THREE.MeshStandardMaterial[] = [
    new THREE.MeshStandardMaterial({ color: '#784c28', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#9a5b2c', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.5, emissive: '#0284c7', emissiveIntensity: 0.4 })
  ];

  // Escape Victory camera flight & tracked timeout
  private escapeAnimTimer = 0;
  private escapeVictoryTimeout: number | null = null;

  public state: EscapeState = {
    screen: 'title',
    day: 1,
    minutes: 9 * 60,
    energy: 50,
    maxEnergy: 50,
    verifiedClues: [],
    tunnelPercent: 0,
    toolLevel: 0,
    toolStowed: false,
    rugOpen: false,
    safeCracked: false,
    hasFlightPass: false,
    guardStatus: 'safe',
    guardDistance: 14,
    digCritPhase: 0,
    interactTarget: null,
    interactPrompt: null,
    toastText: '',
    toastColor: '#34d399',
    dialogueSpeaker: '',
    dialogueText: '',
    dialogueAccent: '#38bdf8'
  };

  private toastTimer = 0;
  private dialogueTimer = 0;
  private hudThrottle = 0;

  constructor(container: HTMLElement, callbacks: WorldCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c111b');
    this.scene.fog = new THREE.Fog('#0c111b', 8, 22);

    const w = container.clientWidth || 1280;
    const h = container.clientHeight || 720;
    this.camera = new THREE.PerspectiveCamera(72, w / h, 0.08, 40);
    this.camera.position.copy(this.playerPos);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.buildLighting();
    this.buildEnvironment();
    this.buildHeldTools();
    this.buildPatrolGuard();
    this.bindInput();

    this.loop();
  }

  private buildLighting(): void {
    const hemi = new THREE.HemisphereLight('#c7d2fe', '#334155', 0.85);
    this.scene.add(hemi);

    const cellLight = new THREE.PointLight('#fffbeb', 2.4, 11, 1.3);
    cellLight.position.set(0, 2.9, 0.2);
    cellLight.castShadow = true;
    this.scene.add(cellLight);

    const deskLamp = new THREE.PointLight('#fbbf24', 1.2, 5, 1.5);
    deskLamp.position.set(2.1, 1.35, -0.6);
    this.scene.add(deskLamp);

    const corrLight1 = new THREE.PointLight('#93c5fd', 2.2, 14, 1.2);
    corrLight1.position.set(-3.2, 2.9, -4.4);
    this.scene.add(corrLight1);

    const corrLight2 = new THREE.PointLight('#93c5fd', 2.2, 14, 1.2);
    corrLight2.position.set(3.2, 2.9, -4.4);
    this.scene.add(corrLight2);
  }

  private addGlowOutline(
    obj: THREE.Object3D,
    boxSize: [number, number, number],
    offset: [number, number, number] = [0, 0, 0]
  ): THREE.LineSegments {
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]));
    const mat = new THREE.LineBasicMaterial({ color: '#22ff66', linewidth: 2 });
    const lines = new THREE.LineSegments(geo, mat);
    lines.position.set(offset[0], offset[1], offset[2]);
    lines.visible = false;
    obj.add(lines);
    return lines;
  }

  private buildEnvironment(): void {
    const wallTex = createConcreteWallTexture();
    const floorTex = createFloorTexture();
    const woodTex = createWoodTexture();
    const rugTex = createPandaRugTexture();
    const dirtTex = createTunnelDirtTexture();
    const posterTex = createChengduPosterTexture();

    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.78, roughness: 0.35 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -2.0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.95 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.2, -2.0);
    this.scene.add(ceiling);

    const lampFixture = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.08, 0.28),
      new THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    lampFixture.position.set(0, 3.15, 0.2);
    this.scene.add(lampFixture);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 0.2), wallMat);
    backWall.position.set(0, 1.6, 3.0);
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 6.2), wallMat);
    leftWall.position.set(-3.0, 1.6, 0);
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 6.2), wallMat);
    rightWall.position.set(3.0, 1.6, 0);
    this.scene.add(rightWall);

    this.occluderMeshes.push(backWall, leftWall, rightWall);

    const corrFarWall = new THREE.Mesh(new THREE.BoxGeometry(18, 3.2, 0.2), wallMat);
    corrFarWall.position.set(0, 1.6, -6.8);
    this.scene.add(corrFarWall);

    for (const oppX of [-3.4, 0, 3.4]) {
      const cellFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.7, 0.14), ironMat);
      cellFrame.position.set(oppX, 1.35, -6.65);
      this.scene.add(cellFrame);
      const innerDark = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 2.4),
        new THREE.MeshBasicMaterial({ color: '#0f172a' })
      );
      innerDark.position.set(oppX, 1.35, -6.57);
      this.scene.add(innerDark);
      for (let b = -0.9; b <= 0.9; b += 0.22) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8), ironMat);
        bar.position.set(oppX + b, 1.35, -6.54);
        this.scene.add(bar);
      }
    }

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 0.16), ironMat);
    topRail.position.set(0, 3.05, -2.6);
    this.scene.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.09, 0.12), ironMat);
    midRail.position.set(0, 1.45, -2.6);
    this.scene.add(midRail);
    for (let bx = -2.85; bx <= 2.85; bx += 0.26) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.1, 10), ironMat);
      bar.position.set(bx, 1.55, -2.6);
      bar.castShadow = true;
      this.scene.add(bar);
    }

    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 0.96),
      new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.6 })
    );
    poster.rotation.y = -Math.PI / 2;
    poster.position.set(2.88, 1.95, 0.95);
    this.scene.add(poster);

    // Travel Plan Desk sign on right wall above Trade Desk
    const deskSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.52),
      new THREE.MeshStandardMaterial({ map: createTradeDeskSignTexture(), roughness: 0.55 })
    );
    deskSign.rotation.y = -Math.PI / 2;
    deskSign.position.set(2.88, 1.88, -1.15);
    this.scene.add(deskSign);

    // ===== 4 ILLUSTRATED UNIT 5 WALL CLUE PHOTOS (Interactive Escape-Room Clues!) =====
    const cluePlacements: Array<{
      clue: WallClueDef;
      pos: [number, number, number];
      rotY: number;
    }> = [
      { clue: WALL_CLUES[0], pos: [-2.88, 1.86, -1.18], rotY: Math.PI / 2 },
      { clue: WALL_CLUES[1], pos: [-2.88, 1.86, 0.95], rotY: Math.PI / 2 },
      { clue: WALL_CLUES[2], pos: [-1.25, 1.82, 2.88], rotY: Math.PI },
      { clue: WALL_CLUES[3], pos: [1.25, 1.82, 2.88], rotY: Math.PI }
    ];
    for (const cp of cluePlacements) {
      const clueGroup = new THREE.Group();
      clueGroup.position.set(cp.pos[0], cp.pos[1], cp.pos[2]);
      clueGroup.rotation.y = cp.rotY;

      const clueTex = createWallCluePosterTexture(
        cp.clue.imageUrl,
        cp.clue.lesson,
        cp.clue.wordsLabel,
        cp.clue.sentence,
        cp.clue.accentColor
      );
      const clueMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.52, 1.14),
        new THREE.MeshStandardMaterial({ map: clueTex, roughness: 0.52 })
      );
      clueGroup.add(clueMesh);
      const clueOutline = this.addGlowOutline(clueGroup, [1.6, 1.22, 0.08], [0, 0, 0.02]);
      // Persistent green border shown once this Wall Photo Clue passes 2-step verification!
      const verifiedGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.56, 1.18, 0.04));
      const verifiedMat = new THREE.LineBasicMaterial({ color: '#4ade80' });
      const verifiedFrame = new THREE.LineSegments(verifiedGeo, verifiedMat);
      verifiedFrame.position.set(0, 0, 0.015);
      verifiedFrame.visible = false;
      clueGroup.add(verifiedFrame);
      this.clueVerifiedFrames.set(cp.clue.id, verifiedFrame);

      this.scene.add(clueGroup);

      this.interactables.push({
        id: cp.clue.id,
        hitMeshes: [clueMesh],
        outline: clueOutline,
        getPrompt: () => {
          if (this.state.tunnelPercent < cp.clue.unlockAtPercent) {
            return `🔒 ${cp.clue.lesson} Photo unlocks at ${cp.clue.unlockAtPercent}% Tunnel!`;
          }
          const done = this.state.verifiedClues.includes(cp.clue.id);
          return done
            ? `✅ [F / Click] Review ${cp.clue.lesson} Photo (${cp.clue.wordsLabel})`
            : `🖼️ [F / Click] Chapter ${cp.clue.chapter}: Learn ${cp.clue.lesson} (${cp.clue.wordsLabel})`;
        }
      });
    }

    // ===== 1. BED =====
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-2.05, 0, 0.65);

    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 2.3), ironMat);
    bedFrame.position.y = 0.45;
    bedGroup.add(bedFrame);

    for (const [lx, lz] of [
      [-0.68, -1.08],
      [0.68, -1.08],
      [-0.68, 1.08],
      [0.68, 1.08]
    ]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8), ironMat);
      leg.position.set(lx, 0.27, lz);
      bedGroup.add(leg);
    }

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.22, 2.2),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 })
    );
    mattress.position.y = 0.65;
    bedGroup.add(mattress);

    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.46, 0.24, 1.55),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.92 })
    );
    blanket.position.set(0, 0.67, 0.32);
    bedGroup.add(blanket);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.16, 0.45),
      new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.95 })
    );
    pillow.position.set(0, 0.82, -0.78);
    bedGroup.add(pillow);

    const bedOutline = this.addGlowOutline(bedGroup, [1.62, 1.05, 2.42], [0, 0.52, 0]);
    this.scene.add(bedGroup);
    this.occluderMeshes.push(mattress, blanket, bedFrame);
    this.interactables.push({
      id: 'bed',
      hitMeshes: [bedFrame, mattress, blanket, pillow],
      outline: bedOutline,
      getPrompt: () =>
        this.state.toolLevel === 0
          ? '🛏️ [F / Click] Grab Small Spoon under the Bed!'
          : '🛏️ [F / Click] Quick Rest (+12 Energy, +1 Hour)'
    });

    // ===== 2. SECRET TUNNEL & PANDA RUG =====
    const holeGroup = new THREE.Group();
    holeGroup.position.set(0, 0.01, -0.15);

    this.holeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.68, 3.2, 20, 1, true),
      new THREE.MeshStandardMaterial({ map: dirtTex, side: THREE.BackSide, roughness: 0.95 })
    );
    this.holeMesh.position.y = -1.6;
    this.holeMesh.visible = false;
    holeGroup.add(this.holeMesh);

    const holeBottom = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 20),
      new THREE.MeshBasicMaterial({ color: '#05080f' })
    );
    holeBottom.rotation.x = -Math.PI / 2;
    holeBottom.position.y = 0.008;
    holeGroup.add(holeBottom);
    this.holeRimMesh = holeBottom;
    this.holeRimMesh.visible = false;

    // Generous double-sided invisible cylinder hitbox so clicking or aiming near the hole always works!
    this.holeHitCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 1.0, 16),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    this.holeHitCylinder.position.y = 0.5;
    this.holeHitCylinder.visible = false;
    holeGroup.add(this.holeHitCylinder);

    // Glowing emerald-gold EXIT portal beam when tunnel reaches 100% & Plane Pass is ready!
    const exitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.76, 0.96, 28),
      new THREE.MeshBasicMaterial({ color: '#4ade80', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.y = 0.03;
    const exitCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.82, 2.2, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#22c55e',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      })
    );
    exitCol.position.y = 1.1;
    this.exitBeamGroup.add(exitRing, exitCol);
    this.exitBeamGroup.visible = false;
    holeGroup.add(this.exitBeamGroup);

    // Floating 3D objective diamond beacon pointing at the next escape step!
    this.goalBeaconMat = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.92 });
    const beaconDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), this.goalBeaconMat);
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.26, 20),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    beaconRing.rotation.x = Math.PI / 2;
    beaconRing.position.y = -0.22;
    this.goalBeacon.add(beaconDiamond, beaconRing);
    this.scene.add(this.goalBeacon);

    this.dirtMound = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.34, 14),
      new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.95 })
    );
    this.dirtMound.position.set(0.95, 0.14, 0.55);
    this.dirtMound.scale.set(0.01, 0.01, 0.01);
    holeGroup.add(this.dirtMound);

    for (let r = 0; r < 6; r++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.06), woodMat);
      rung.position.set(0, -0.35 - r * 0.42, -0.58);
      this.ladderGroup.add(rung);
    }
    this.ladderGroup.visible = false;
    holeGroup.add(this.ladderGroup);

    const holeOutline = this.addGlowOutline(holeGroup, [1.7, 0.25, 1.7], [0, 0.12, 0]);
    this.scene.add(holeGroup);

    this.interactables.push({
      id: 'tunnel',
      hitMeshes: [this.holeRimMesh, this.holeMesh, this.holeHitCylinder],
      outline: holeOutline,
      getPrompt: () => {
        if (!this.state.rugOpen) return null;
        if (this.state.tunnelPercent >= 100) {
          if (this.state.verifiedClues.length < WALL_CLUES.length) {
            return `🖼️ Tunnel 100%! Check all 4 Wall Photos first (${this.state.verifiedClues.length}/4)!`;
          }
          return this.state.hasFlightPass
            ? '🚀 [F / Click] CRAWL OUT & FLY TO CHENGDU!'
            : '🔐 Tunnel 100%! Open the Wall Safe (Right Back) to get the Plane Pass!';
        }
        if (this.state.toolLevel === 0) return '⚠️ Look LEFT at the Bed to get Small Spoon first!';
        const layer = Math.min(3, Math.floor(this.state.tunnelPercent / 25));
        const chapterClue = WALL_CLUES[layer];
        if (!this.state.verifiedClues.includes(chapterClue.id)) {
          return `🖼️ Check the ${chapterClue.lesson} Wall Photo first to dig Layer ${layer + 1}!`;
        }
        const neededTool = layer + 1;
        if (this.state.toolLevel < neededTool) {
          return `🧱 Too hard! Go to TOOL DESK (Right) for FREE ${TOOLS[neededTool].name}!`;
        }
        return `⛏️ [F / Click] DIG TUNNEL (${Math.floor(this.state.tunnelPercent)}% · ${TUNNEL_CHAPTERS[layer].layerName})`;
      }
    });

    this.rugGroup.position.set(0, 0.025, -0.15);
    const rugMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.035, 1.65),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 })
    );
    rugMesh.receiveShadow = true;
    this.rugGroup.add(rugMesh);
    const rugOutline = this.addGlowOutline(this.rugGroup, [2.18, 0.14, 1.72], [0, 0.05, 0]);
    this.scene.add(this.rugGroup);

    this.interactables.push({
      id: 'rug',
      hitMeshes: [rugMesh],
      outline: rugOutline,
      getPrompt: () =>
        this.state.rugOpen
          ? '🧶 [F / R] Cover the Hole with the Rug! (Hide from Guard)'
          : '🧶 [F / R] Roll Up Panda Rug to Reveal Floor!'
    });

    // ===== 3. TRADE DESK =====
    const deskGroup = new THREE.Group();
    deskGroup.position.set(2.0, 0, -1.15);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.9), woodMat);
    deskTop.position.y = 0.85;
    deskTop.castShadow = true;
    deskGroup.add(deskTop);
    for (const [lx, lz] of [
      [-0.65, -0.36],
      [0.65, -0.36],
      [-0.65, 0.36],
      [0.65, 0.36]
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.85, 0.09), woodMat);
      leg.position.set(lx, 0.425, lz);
      deskGroup.add(leg);
    }
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.7 })
    );
    lantern.position.set(0.42, 1.04, -0.15);
    deskGroup.add(lantern);

    const deskOutline = this.addGlowOutline(deskGroup, [1.65, 1.25, 1.05], [0, 0.62, 0]);
    this.scene.add(deskGroup);
    this.occluderMeshes.push(deskTop);
    this.interactables.push({
      id: 'shop',
      hitMeshes: [deskTop, lantern],
      outline: deskOutline,
      getPrompt: () => {
        if (this.state.toolLevel === 0) return '🛠️ [F / Click] TOOL DESK (Get Small Spoon under Bed first!)';
        const next = TOOLS[this.state.toolLevel + 1];
        return next
          ? `🛠️ [F / Click] FREE TOOL DESK → Unlock ${next.name} (Learn 1 Word!)`
          : '🛠️ [F / Click] TOOL DESK (Max Tool: Super Laser Drill!)';
      }
    });

    this.traderMesh = new THREE.Group();
    this.traderMesh.position.set(2.15, 0, -3.25);
    const tBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.75, 6, 12),
      new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.75 })
    );
    tBody.position.y = 0.85;
    this.traderMesh.add(tBody);
    const tHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshStandardMaterial({ color: '#fed7aa', roughness: 0.7 })
    );
    tHead.position.y = 1.58;
    this.traderMesh.add(tHead);
    const tCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: '#1e293b' })
    );
    tCap.position.y = 1.76;
    this.traderMesh.add(tCap);
    this.scene.add(this.traderMesh);

    // ===== 4. SECRET WALL SAFE =====
    const safeGroup = new THREE.Group();
    safeGroup.position.set(2.74, 1.18, 2.2);
    const safeBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.35 })
    );
    safeGroup.add(safeBody);
    this.safeDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.54, 0.54),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.28 })
    );
    this.safeDoor.position.set(-0.24, 0, 0);
    safeGroup.add(this.safeDoor);
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.2 })
    );
    dial.rotation.z = Math.PI / 2;
    dial.position.set(-0.29, 0, 0);
    safeGroup.add(dial);

    const safeOutline = this.addGlowOutline(safeGroup, [0.6, 0.78, 0.78], [0, 0, 0]);
    this.scene.add(safeGroup);
    this.interactables.push({
      id: 'safe',
      hitMeshes: [safeBody, this.safeDoor, dial],
      outline: safeOutline,
      getPrompt: () => {
        if (this.state.safeCracked) return null;
        if (this.state.tunnelPercent < 100 || this.state.verifiedClues.length < WALL_CLUES.length) {
          return `🔒 Wall Safe unlocks at 100% Tunnel (Photos ${this.state.verifiedClues.length}/4 · Tunnel ${Math.floor(this.state.tunnelPercent)}%)`;
        }
        return '🔐 [F / Click] Unlock Wall Safe → Get ✈️ Chengdu Plane Pass!';
      }
    });
  }

  private buildHeldTools(): void {
    this.toolPivot.position.set(0.42, -0.34, -0.62);
    this.camera.add(this.toolPivot);

    const silverMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.9,
      roughness: 0.18,
      emissive: '#b45309',
      emissiveIntensity: 0.25
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#06b6d4',
      emissiveIntensity: 0.85,
      metalness: 0.6,
      roughness: 0.2
    });

    this.toolMeshes.push(new THREE.Group());

    const spoon = new THREE.Group();
    const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.38, 8), silverMat);
    const sBowl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), silverMat);
    sBowl.scale.set(0.9, 1.35, 0.45);
    sBowl.position.y = 0.22;
    spoon.add(sHandle, sBowl);
    spoon.rotation.set(-0.35, -0.2, 0.25);
    this.toolMeshes.push(spoon);

    const shovel = new THREE.Group();
    const shHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.65, 10), woodMat);
    const shBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.03), silverMat);
    shBlade.position.y = 0.36;
    shovel.add(shHandle, shBlade);
    shovel.rotation.set(-0.4, -0.25, 0.2);
    this.toolMeshes.push(shovel);

    const pick = new THREE.Group();
    const pHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.68, 10), woodMat);
    const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.06), goldMat);
    pHead.position.y = 0.32;
    const pTipL = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 6), goldMat);
    pTipL.rotation.z = Math.PI / 2;
    pTipL.position.set(-0.28, 0.31, 0);
    const pTipR = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 6), goldMat);
    pTipR.rotation.z = -Math.PI / 2;
    pTipR.position.set(0.28, 0.31, 0);
    pick.add(pHandle, pHead, pTipL, pTipR);
    pick.rotation.set(-0.32, -0.45, 0.15);
    this.toolMeshes.push(pick);

    const drill = new THREE.Group();
    const dBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 0.34),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.3 })
    );
    const dCone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 10), cyanMat);
    dCone.rotation.x = -Math.PI / 2;
    dCone.position.z = -0.32;
    drill.add(dBody, dCone);
    drill.rotation.set(-0.1, -0.15, 0);
    this.toolMeshes.push(drill);

    for (const m of this.toolMeshes) {
      m.visible = false;
      this.toolPivot.add(m);
    }
    this.refreshToolViewmodel();
  }

  private buildPatrolGuard(): void {
    this.guardGroup.position.set(-8.5, 0, -4.1);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.05, 0.45),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.65, roughness: 0.35 })
    );
    body.position.y = 1.05;
    this.guardGroup.add(body);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.4, 0.4),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 })
    );
    head.position.y = 1.82;
    this.guardGroup.add(head);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.12, 0.08),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    visor.position.set(0, 1.84, 0.2);
    this.guardGroup.add(visor);

    for (const lx of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.55, 0.24),
        new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.5 })
      );
      leg.position.set(lx, 0.28, 0);
      this.guardGroup.add(leg);
    }

    this.guardBeamCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 4.6, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.guardBeamCone.rotation.x = -Math.PI / 2;
    this.guardBeamCone.position.set(0, 1.25, 2.45);
    this.guardGroup.add(this.guardBeamCone);

    this.guardSpotLight = new THREE.SpotLight('#fef08a', 4.5, 9, 0.45, 0.5);
    this.guardSpotLight.position.set(0, 1.45, 0.3);
    this.guardSpotLight.target.position.set(0, 0.4, 4.2);
    this.guardGroup.add(this.guardSpotLight, this.guardSpotLight.target);

    this.scene.add(this.guardGroup);
  }

  private bindInput(): void {
    const dom = this.renderer.domElement;
    const { signal } = this.abortController;

    window.addEventListener(
      'resize',
      () => {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      },
      { signal }
    );

    window.addEventListener(
      'keydown',
      (e) => {
        if (this.state.screen !== 'playing') return;
        this.keys.add(e.code);
        sfx.unlock();

        if (e.repeat) return;
        if (e.code === 'KeyF' || e.code === 'Space') {
          e.preventDefault();
          this.triggerPrimaryInteract();
        } else if (e.code === 'KeyR') {
          this.toggleRugQuick();
        } else if (e.code === 'KeyH') {
          this.toggleStowTool();
        }
      },
      { signal }
    );

    window.addEventListener(
      'keyup',
      (e) => {
        this.keys.delete(e.code);
      },
      { signal }
    );

    window.addEventListener(
      'blur',
      () => {
        this.keys.clear();
        this.draggingLook = false;
      },
      { signal }
    );

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.hasPointerPos = true;
    };

    dom.addEventListener(
      'mousedown',
      (e) => {
        if (this.state.screen !== 'playing') return;
        sfx.unlock();
        if (e.button === 0) {
          if (document.pointerLockElement === dom) {
            this.triggerPrimaryInteract();
          } else {
            updatePointerNdc(e.clientX, e.clientY);
            // Start drag-look; decide on mouseup whether it was a click (<14px) or drag!
            this.draggingLook = true;
            this.lastPointer = { x: e.clientX, y: e.clientY };
            this.pointerDownTime = performance.now();
            this.pointerMovedDist = 0;
          }
        }
      },
      { signal }
    );

    window.addEventListener(
      'mouseup',
      (e) => {
        if (e.button !== 0 || !this.draggingLook) return;
        this.draggingLook = false;
        const dur = performance.now() - this.pointerDownTime;
        if (this.state.screen === 'playing' && this.pointerMovedDist < 14 && dur < 500) {
          updatePointerNdc(e.clientX, e.clientY);
          this.updateRaycast();
          if (this.state.interactTarget) {
            this.triggerPrimaryInteract();
          }
        }
      },
      { signal }
    );

    window.addEventListener(
      'mousemove',
      (e) => {
        if (this.state.screen !== 'playing') return;
        if (document.pointerLockElement === dom) {
          this.yaw -= e.movementX * 0.0019;
          this.pitch = Math.max(-1.15, Math.min(0.85, this.pitch - e.movementY * 0.0018));
        } else {
          updatePointerNdc(e.clientX, e.clientY);
          if (this.draggingLook) {
            const dx = e.clientX - this.lastPointer.x;
            const dy = e.clientY - this.lastPointer.y;
            this.lastPointer = { x: e.clientX, y: e.clientY };
            this.pointerMovedDist += Math.hypot(dx, dy);
            this.yaw -= dx * 0.0034;
            this.pitch = Math.max(-1.15, Math.min(0.85, this.pitch - dy * 0.0031));
          }
        }
      },
      { signal }
    );
  }

  public requestPointerLock(): void {
    if (this.state.screen === 'playing') {
      this.renderer.domElement.requestPointerLock?.();
    }
  }

  public releasePointerLock(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  public applyRemoteMove(moveX: number, moveY: number, lookDX: number, lookDY: number): void {
    this.remoteMove.x = moveX;
    this.remoteMove.y = moveY;
    this.remoteMoveLastAt = performance.now();
    if (this.state.screen === 'playing') {
      this.yaw -= lookDX * 0.006;
      this.pitch = Math.max(-1.15, Math.min(0.85, this.pitch - lookDY * 0.005));
    }
  }

  public clearRemoteMove(): void {
    this.remoteMove.x = 0;
    this.remoteMove.y = 0;
    this.remoteMoveLastAt = 0;
  }

  public setScreen(screen: GameScreen): void {
    const prevScreen = this.state.screen;
    this.state.screen = screen;
    if (screen !== 'playing') {
      if (prevScreen === 'playing') {
        this.wasPointerLocked = document.pointerLockElement === this.renderer.domElement;
      }
      this.releasePointerLock();
      this.keys.clear();
      this.draggingLook = false;
      this.clearRemoteMove();
    }
    this.emitState();
  }

  /** Restore FPS pointer lock only when called from a host click/key gesture */
  public restorePointerLockIfNeeded(): void {
    if (this.wasPointerLocked && this.state.screen === 'playing') {
      this.wasPointerLocked = false;
      this.requestPointerLock();
    }
  }

  public cancelPendingEscapeTimer(): void {
    if (this.escapeVictoryTimeout !== null) {
      window.clearTimeout(this.escapeVictoryTimeout);
      this.escapeVictoryTimeout = null;
    }
    this.escapeAnimTimer = 0;
  }

  public startNewGame(): void {
    sfx.unlock();
    this.cancelPendingEscapeTimer();
    this.clearRemoteMove();
    this.keys.clear();
    this.draggingLook = false;
    this.wasPointerLocked = false;

    this.playerPos.set(0, 1.62, 1.35);
    this.yaw = 0.25;
    this.pitch = -0.14;
    this.unlockedLayer = 0;
    for (const frame of this.clueVerifiedFrames.values()) frame.visible = false;
    this.state = {
      screen: 'playing',
      day: 1,
      minutes: 9 * 60,
      energy: 50,
      maxEnergy: 50,
      verifiedClues: [],
      tunnelPercent: 0,
      toolLevel: 0,
      toolStowed: false,
      rugOpen: false,
      safeCracked: false,
      hasFlightPass: false,
      guardStatus: 'safe',
      guardDistance: 16,
      digCritPhase: 0,
      interactTarget: null,
      interactPrompt: null,
      toastText: 'Chapter 1: Click the Lesson 15 Panda Photo on the left wall (follow the blue beacon)!',
      toastColor: '#38bdf8',
      dialogueSpeaker: '🐼 Chapter 1 · Lesson 15',
      dialogueText: 'Start easy! Learn 2 words (panda · Chengdu), grab the Spoon, and dig to 25%!',
      dialogueAccent: '#4ade80'
    };
    this.toastTimer = 5.5;
    this.dialogueTimer = 6.5;
    this.guardPatrolTimer = 26;
    this.guardStopTimer = 0;
    this.guardGraceTimer = 0;
    this.guardDistractTimer = 0;
    this.guardBustedCooldown = 0;
    this.guardRewardedPass = false;
    this.guardSpokeThisPass = false;
    this.guardPassCount = 0;
    this.guardGroup.position.set(-8.5, 0, -4.1);
    this.safeDoor.rotation.y = 0;
    this.rugOpenLerp = 0;
    this.refreshToolViewmodel();
    this.refreshTunnelVisuals();
    speech.speakAmbient('We will see the pandas in Chengdu.', 0.82, 500);
    this.emitState();
  }

  public showToast(text: string, color = '#34d399', seconds = 4.2): void {
    this.state.toastText = text;
    this.state.toastColor = color;
    this.toastTimer = seconds;
    this.emitState();
  }

  public showDialogue(speaker: string, text: string, accent = '#38bdf8', seconds = 5.5): void {
    this.state.dialogueSpeaker = speaker;
    this.state.dialogueText = text;
    this.state.dialogueAccent = accent;
    this.dialogueTimer = seconds;
    this.emitState();
  }

  private refreshToolViewmodel(): void {
    this.toolMeshes.forEach((m, idx) => {
      m.visible = !this.state.toolStowed && idx === this.state.toolLevel;
    });
  }

  private refreshTunnelVisuals(): void {
    const pct = this.state.tunnelPercent;
    const hasHole = this.state.rugOpen && pct > 0;
    this.holeMesh.visible = hasHole;
    this.holeRimMesh.visible = this.state.rugOpen;
    this.holeHitCylinder.visible = this.state.rugOpen;
    this.ladderGroup.visible = hasHole && pct >= 35;
    this.exitBeamGroup.visible =
      this.state.rugOpen &&
      pct >= 100 &&
      this.state.hasFlightPass &&
      this.state.verifiedClues.length >= WALL_CLUES.length;

    const moundScale = Math.min(1.2, (pct / 100) * 1.15);
    this.dirtMound.scale.set(moundScale, moundScale, moundScale);
    this.dirtMound.visible = this.state.rugOpen && pct > 2;
  }

  public toggleRugQuick(): void {
    if (this.state.screen !== 'playing') return;
    if (this.playerPos.distanceTo(new THREE.Vector3(0, 1.62, 0)) > 2.95) {
      this.showToast('Walk closer to the Panda Rug first!', '#fbbf24', 1.8);
      return;
    }
    this.state.rugOpen = !this.state.rugOpen;
    sfx.playRug();
    this.refreshTunnelVisuals();
    this.showToast(
      this.state.rugOpen ? 'Rug rolled up! Look down at the hole & DIG!' : 'Rug closed! Hole safely hidden!',
      this.state.rugOpen ? '#38bdf8' : '#34d399',
      2.0
    );
  }

  public toggleStowTool(): void {
    if (this.state.toolLevel === 0) return;
    this.state.toolStowed = !this.state.toolStowed;
    this.refreshToolViewmodel();
    this.showToast(
      this.state.toolStowed ? 'Tool hidden behind your back!' : `${TOOLS[this.state.toolLevel].name} ready!`,
      '#93c5fd',
      1.6
    );
  }

  public triggerPrimaryInteract(): void {
    if (this.state.screen !== 'playing') return;
    const target = this.state.interactTarget;
    if (!target) return;

    if (target === 'bed') {
      if (this.state.toolLevel === 0) {
        this.state.toolLevel = 1;
        this.state.toolStowed = false;
        this.refreshToolViewmodel();
        sfx.playUpgrade();
        this.showToast('Got SMALL SPOON! Now lift the PANDA RUG & DIG!', '#fde047', 4.6);
      } else {
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
        this.advanceClock(45);
        sfx.playCoin();
        this.showToast('Nice rest! +12 Energy ⚡', '#34d399', 3.4);
      }
      this.emitState();
      return;
    }

    const wallClue = WALL_CLUES.find((c) => c.id === target);
    if (wallClue) {
      if (this.state.tunnelPercent < wallClue.unlockAtPercent) {
        sfx.playError();
        this.showToast(
          `🔒 Dig the tunnel to ${wallClue.unlockAtPercent}% to unlock ${wallClue.lesson}!`,
          '#fb923c',
          4.0
        );
        return;
      }
      this.setScreen('clue');
      this.callbacks.onInspectClue(wallClue);
      return;
    }

    if (target === 'rug') {
      this.toggleRugQuick();
      return;
    }

    if (target === 'tunnel') {
      if (this.state.tunnelPercent >= 100) {
        if (this.state.verifiedClues.length < WALL_CLUES.length) {
          this.showToast(
            `Check all 4 Wall Photos first (${this.state.verifiedClues.length}/4) to unlock the Safe!`,
            '#fbbf24',
            4.5
          );
          return;
        }
        if (!this.state.hasFlightPass) {
          this.showToast('Tunnel 100%! Unlock the Wall Safe (Right Back) to get the Chengdu Plane Pass!', '#fbbf24', 4.5);
          return;
        }
        this.callbacks.onTriggerWordBoost('final_escape', '✈️ BUILD THE FINAL SENTENCE TO FLY TO CHENGDU!');
        return;
      }
      this.performDig();
      return;
    }

    if (target === 'shop') {
      this.setScreen('shop');
      this.callbacks.onOpenShop();
      return;
    }

    if (target === 'safe' && !this.state.safeCracked) {
      if (this.state.tunnelPercent < 100 || this.state.verifiedClues.length < WALL_CLUES.length) {
        sfx.playError();
        this.showToast(
          `🔒 Dig to 100% & finish all 4 Chapters first! (Photos ${this.state.verifiedClues.length}/4 · Tunnel ${Math.floor(this.state.tunnelPercent)}%)`,
          '#fb923c',
          4.5
        );
        return;
      }
      this.callbacks.onTriggerWordBoost('safe', '🔐 UNLOCK WALL SAFE → ✈️ CHENGDU PLANE PASS!', 4);
      return;
    }
  }

  public getUnlockedChapter(): number {
    return Math.min(4, Math.floor(this.state.tunnelPercent / 25) + 1);
  }

  private performDig(): void {
    const prevPercent = this.state.tunnelPercent;
    const layer = Math.min(3, Math.floor(prevPercent / 25));
    const chapterClue = WALL_CLUES[layer];
    if (!this.state.verifiedClues.includes(chapterClue.id)) {
      sfx.playError();
      this.showToast(
        `🖼️ First check the ${chapterClue.lesson} Wall Photo (follow the blue beacon) to learn 2 new words!`,
        '#38bdf8',
        4.6
      );
      return;
    }
    if (this.state.toolLevel === 0) {
      this.showToast('🛏️ Look LEFT at the Bed to get your Small Spoon first!', '#fbbf24', 3.8);
      return;
    }
    const neededTool = layer + 1;
    if (this.state.toolLevel < neededTool) {
      sfx.playError();
      const next = TOOLS[neededTool];
      this.showToast(
        `🧱 ${TUNNEL_CHAPTERS[layer].layerName} is too hard! Go to TOOL DESK (Right) for FREE ${next.name}!`,
        '#fb923c',
        5.0
      );
      this.showDialogue(
        '🛠️ Free Tool Upgrade!',
        `Click the FREE TOOL DESK on the right to get ${next.name} by reviewing your English words!`,
        '#fbbf24',
        5.5
      );
      return;
    }

    if (this.state.toolStowed) {
      this.state.toolStowed = false;
      this.refreshToolViewmodel();
    }

    const tool = TOOLS[this.state.toolLevel];
    if (this.state.energy < tool.energyCost) {
      sfx.playError();
      this.showToast('Out of Energy! Quick 1-word check for FREE FULL ENERGY!', '#fb923c', 3.5);
      this.callbacks.onTriggerWordBoost('energy', '⚡ FREE FULL ENERGY!', this.getUnlockedChapter());
      return;
    }

    this.state.energy = Math.max(0, this.state.energy - tool.energyCost);
    this.advanceClock(12);
    this.swingTimer = 0.28;
    this.recoilOffset = 0.06;

    const isCrit = this.state.digCritPhase >= 0.34 && this.state.digCritPhase <= 0.66;
    const rawGain = Math.max(4, Math.round(tool.power * (isCrit ? 1.7 : 1)));
    // Cap each dig at the next 25% lesson boundary so Lesson 15 -> 16 -> 17 -> 18 never get skipped!
    const nextMilestone = Math.min(100, (this.unlockedLayer + 1) * 25);
    const cappedTarget = prevPercent < nextMilestone ? Math.min(nextMilestone, prevPercent + rawGain) : prevPercent + rawGain;
    this.state.tunnelPercent = Math.min(100, cappedTarget);
    const gain = this.state.tunnelPercent - prevPercent;

    sfx.playDig(layer, this.state.toolLevel, isCrit);
    this.spawnDirtBurst(layer, isCrit ? 14 : 8);
    this.refreshTunnelVisuals();

    // Story Layer Milestones (Lesson 15 -> 16 -> 17 -> 18)
    let triggeredMilestone = false;
    const reachedTier =
      this.state.tunnelPercent >= 100
        ? 4
        : this.state.tunnelPercent >= 75
          ? 3
          : this.state.tunnelPercent >= 50
            ? 2
            : this.state.tunnelPercent >= 25
              ? 1
              : 0;
    if (reachedTier > this.unlockedLayer) {
      this.unlockedLayer = reachedTier;
      const chap = TUNNEL_CHAPTERS[reachedTier - 1];
      if (chap) {
        triggeredMilestone = true;
        sfx.playUpgrade();
        this.showDialogue(chap.clearSpeaker, chap.clearLine, '#fde047', 6.5);
        speech.speak(chap.clearSpeak, 0.82);
        if (reachedTier < 4) {
          const nextClue = WALL_CLUES[reachedTier];
          this.showToast(
            `🎉 Chapter ${reachedTier + 1} Unlocked! Check the ${nextClue.lesson} Wall Photo (${nextClue.wordsLabel})!`,
            '#38bdf8',
            5.5
          );
        } else {
          this.showToast(
            '🎉 TUNNEL 100%! Now open the Wall Safe (Right Back) for your Chengdu Plane Pass!',
            '#4ade80',
            5.5
          );
        }
      }
    }

    // Celebratory Unit 5 Word Sticker discovery (zero backpack clutter!)
    const findChance = isCrit ? 0.75 : 0.45;
    if (!triggeredMilestone && Math.random() < findChance) {
      const pool = LOOT_TABLE[layer];
      const loot = pool[Math.floor(Math.random() * pool.length)];
      sfx.playTreasure();
      this.showToast(
        `${isCrit ? '⚡ SUPER DIG! ' : ''}Found ${loot.emoji} ${loot.name} [${loot.wordEn}]!`,
        '#fde047',
        4.2
      );
      this.showDialogue(`🔊 Word Found: "${loot.wordEn}"`, `“${loot.clueSentence}”`, '#67e8f9', 4.8);
      speech.speakAmbient(loot.wordEn, 0.82, 1300);
    } else if (isCrit && !triggeredMilestone) {
      this.showToast(`⚡ SUPER DIG! Tunnel +${gain}%!`, '#34d399', 2.8);
    }

    this.emitState();
  }

  private spawnDirtBurst(layer: number, count: number): void {
    const mat = this.dirtParticleMats[layer] || this.dirtParticleMats[0];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set((Math.random() - 0.5) * 0.5, 0.12, -0.15 + (Math.random() - 0.5) * 0.5);
      this.scene.add(m);
      this.dirtParticles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 2.6,
        vy: 1.8 + Math.random() * 2.2,
        vz: (Math.random() - 0.5) * 2.6,
        life: 0.65 + Math.random() * 0.3
      });
    }
  }

  private advanceClock(mins: number): void {
    this.state.minutes += mins;
    if (this.state.minutes >= 24 * 60) {
      this.state.minutes -= 24 * 60;
      this.state.day += 1;
    }
  }

  public applyWordReward(rewardType: BoostRewardType, wordEn: string, clueId?: string): void {
    sfx.playUpgrade();
    if (rewardType === 'clue_verify' && clueId) {
      if (!this.state.verifiedClues.includes(clueId)) {
        this.state.verifiedClues.push(clueId);
        const frame = this.clueVerifiedFrames.get(clueId);
        if (frame) frame.visible = true;
      }
      const clue = WALL_CLUES.find((c) => c.id === clueId);
      const count = this.state.verifiedClues.length;
      if (clue && clue.chapter === 1 && this.state.toolLevel === 0) {
        this.showToast(`✅ Chapter 1 Clear! Now grab the Small Spoon under the Bed (Left)!`, '#4ade80', 5.0);
      } else if (clue && clue.chapter > 1 && this.state.toolLevel < clue.chapter) {
        const nextTool = TOOLS[clue.chapter];
        this.showToast(
          `✅ Chapter ${clue.chapter} Clear! Go to TOOL DESK (Right) for FREE ${nextTool.name}!`,
          '#4ade80',
          5.2
        );
      } else {
        this.showToast(`✅ Wall Photo Verified (${count}/${WALL_CLUES.length})!`, '#4ade80', 4.5);
      }
      this.refreshTunnelVisuals();
    } else if (rewardType === 'energy') {
      this.state.energy = this.state.maxEnergy;
      this.showToast(`⚡ "${wordEn}" -> FULL ENERGY (${this.state.maxEnergy}/${this.state.maxEnergy})!`, '#34d399', 3.6);
    } else if (rewardType === 'safe') {
      if (!this.state.safeCracked) {
        this.state.safeCracked = true;
        this.state.hasFlightPass = true;
        this.safeDoor.rotation.y = -1.6;
        this.refreshTunnelVisuals();
        this.showToast(`✈️ WALL SAFE OPENED! Got CHENGDU PLANE PASS!`, '#4ade80', 5.2);
        this.showDialogue(
          '✈️ Chengdu Plane Pass Ready!',
          this.state.tunnelPercent >= 100
            ? 'Tunnel is 100%! Open the Panda Rug [R] & click the green portal to fly to Chengdu!'
            : 'Plane Pass is in your pocket! Now get the Small Spoon under the Bed & dig to 100%!',
          '#4ade80',
          6.0
        );
      }
    } else if (rewardType === 'tool_boost') {
      if (this.state.toolLevel >= 1 && this.state.toolLevel < TOOLS.length - 1) {
        this.state.toolLevel += 1;
        this.state.toolStowed = false;
        this.refreshToolViewmodel();
        this.showToast(`⛏️ FREE UPGRADE! Unlocked ${TOOLS[this.state.toolLevel].name}!`, '#fde047', 4.2);
      }
    } else if (rewardType === 'escape_guard') {
      this.guardBustedCooldown = 8;
      this.guardStopTimer = 0;
      this.guardGraceTimer = 0;
      this.guardPatrolTimer = 28;
      this.guardSpokeThisPass = false;
      this.guardGroup.position.x = -9;
      this.state.guardStatus = 'safe';
      this.state.rugOpen = false;
      this.refreshTunnelVisuals();
      this.showToast(`😎 "${wordEn}" -> Guard walked away! You are safe!`, '#34d399', 4.5);
    } else if (rewardType === 'distract_guard') {
      this.guardDistractTimer = 14;
      this.guardStopTimer = 0;
      this.guardGraceTimer = 0;
      this.showToast('📢 Partner called the Guard away (+14s safe)!', '#fbbf24', 4.5);
    } else if (rewardType === 'final_escape') {
      this.cancelPendingEscapeTimer();
      this.escapeAnimTimer = 1.25;
      sfx.playUpgrade();
      this.showToast('🕳️ Crawling out of the tunnel... Boarding the Chengdu Plane! ✈️', '#fde047', 3.0);
      this.escapeVictoryTimeout = window.setTimeout(() => {
        this.escapeVictoryTimeout = null;
        if (this.destroyed) return;
        this.setScreen('victory');
        this.callbacks.onStartFlightCutscene();
      }, 1250);
      return;
    }
    this.setScreen('playing');
  }

  public getClockText(): string {
    const h = Math.floor(this.state.minutes / 60) % 24;
    const m = this.state.minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  private emitState(): void {
    this.callbacks.onStateChange({ ...this.state, verifiedClues: [...this.state.verifiedClues] });
  }

  // ==================== MAIN 60FPS LOOP ====================
  private loop = (): void => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0 && this.state.toastText) {
        this.state.toastText = '';
        this.emitState();
      }
    }

    if (this.dialogueTimer > 0) {
      this.dialogueTimer = Math.max(0, this.dialogueTimer - dt);
      if (this.dialogueTimer === 0 && this.state.dialogueText) {
        this.state.dialogueSpeaker = '';
        this.state.dialogueText = '';
        this.emitState();
      }
    }

    if (this.escapeAnimTimer > 0) {
      this.escapeAnimTimer = Math.max(0, this.escapeAnimTimer - dt);
      this.camera.position.y -= dt * 1.4;
      this.camera.position.z -= dt * 2.5;
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.traderMesh.position.y = Math.sin(performance.now() * 0.003) * 0.04;
    this.updateGoalBeacon();

    if (this.state.screen === 'playing') {
      this.updateMovement(dt);
      this.updateRugAnim(dt);
      this.updateToolAnim(dt);
      this.updatePatrolGuard(dt);
      this.updateRaycast();
    }

    this.updateParticles(dt);

    this.camera.position.copy(this.playerPos);
    this.camera.position.y += Math.sin(this.bobPhase) * 0.028 - this.recoilOffset;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    this.renderer.render(this.scene, this.camera);

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.14 && this.state.screen === 'playing') {
      this.hudThrottle = 0;
      this.emitState();
    }
  };

  private updateMovement(dt: number): void {
    // Safety dead-man timeout: if remote phone disconnects/backgrounds while holding stick, stop walking!
    if (
      (this.remoteMove.x !== 0 || this.remoteMove.y !== 0) &&
      this.remoteMoveLastAt > 0 &&
      performance.now() - this.remoteMoveLastAt > 650
    ) {
      this.clearRemoteMove();
    }

    if (this.keys.has('KeyQ')) this.yaw += 1.65 * dt;
    if (this.keys.has('KeyE')) this.yaw -= 1.65 * dt;

    let fwd = 0;
    let strafe = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;

    if (Math.hypot(this.remoteMove.x, this.remoteMove.y) > 0.12) {
      strafe = this.remoteMove.x;
      fwd = -this.remoteMove.y;
    }

    const len = Math.hypot(fwd, strafe);
    if (len > 0.05) {
      if (len > 1) {
        fwd /= len;
        strafe /= len;
      }
      const speed = 2.75;
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      const dx = (-sin * fwd + cos * strafe) * speed * dt;
      const dz = (-cos * fwd - sin * strafe) * speed * dt;

      this.playerPos.x = Math.max(-2.48, Math.min(2.48, this.playerPos.x + dx));
      this.playerPos.z = Math.max(-2.12, Math.min(2.48, this.playerPos.z + dz));

      // Smooth circle-vs-AABB obstacle resolution for Bed & Desk (no teleport snapping!)
      for (const box of OBSTACLE_BOXES) {
        resolveCircleAABB(this.playerPos, 0.34, box);
      }

      this.bobPhase += dt * 8.2;
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.48;
        sfx.playStep();
      }
    }

    // Calm, easy-to-time gold sweet-spot needle!
    this.state.digCritPhase = 0.5 + Math.sin(performance.now() * 0.003) * 0.5;
  }

  private updateRugAnim(dt: number): void {
    const target = this.state.rugOpen ? 1 : 0;
    this.rugOpenLerp += (target - this.rugOpenLerp) * Math.min(1, dt * 10);
    // Rolls cleanly toward back wall (z = 2.05) well clear of the tunnel opening at z = -0.15!
    this.rugGroup.position.z = -0.15 + this.rugOpenLerp * 2.2;
    this.rugGroup.scale.z = 1 - this.rugOpenLerp * 0.78;
    this.rugGroup.position.y = 0.025 + this.rugOpenLerp * 0.09;
  }

  private updateToolAnim(dt: number): void {
    this.recoilOffset = Math.max(0, this.recoilOffset - dt * 0.3);
    if (this.swingTimer > 0) {
      this.swingTimer = Math.max(0, this.swingTimer - dt);
      const t = Math.sin((this.swingTimer / 0.28) * Math.PI);
      this.toolPivot.rotation.x = -t * 1.15;
      this.toolPivot.position.z = -0.62 - t * 0.16;
    } else {
      this.toolPivot.rotation.x *= 0.85;
      this.toolPivot.position.z = -0.62;
    }

    const drill = this.toolMeshes[4];
    if (drill && drill.visible) {
      drill.children[1].rotation.y += dt * 14;
    }
  }

  private updatePatrolGuard(dt: number): void {
    if (this.guardBustedCooldown > 0) this.guardBustedCooldown = Math.max(0, this.guardBustedCooldown - dt);
    if (this.guardDistractTimer > 0) {
      this.guardDistractTimer -= dt;
      this.guardGroup.position.x += (-8.5 - this.guardGroup.position.x) * dt * 2;
      this.state.guardStatus = 'safe';
      this.state.guardDistance = Math.round(Math.abs(this.guardGroup.position.x));
      return;
    }

    if (this.guardStopTimer > 0) {
      this.guardStopTimer -= dt;
      if (this.guardGraceTimer > 0) {
        this.guardGraceTimer = Math.max(0, this.guardGraceTimer - dt);
      }
      this.guardGroup.rotation.y = Math.sin(performance.now() * 0.002) * 0.52;
      this.state.guardStatus = 'watching';
      this.state.guardDistance = 0;

      const caught = this.state.rugOpen || (this.state.toolLevel > 0 && !this.state.toolStowed);
      if (caught && this.guardGraceTimer <= 0 && this.guardBustedCooldown <= 0) {
        this.state.guardStatus = 'alert';
        this.guardBustedCooldown = 5;
        sfx.playAlarm();
        this.setScreen('busted');
        this.callbacks.onCaughtByGuard();
        return;
      }

      if (this.guardStopTimer <= 0 && !this.guardRewardedPass) {
        this.guardRewardedPass = true;
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 10);
        sfx.playCoin();
        const line = GUARD_LEAVE_LINES[this.guardPassCount % GUARD_LEAVE_LINES.length];
        this.showDialogue('🤖 Guard Robot', `“${line.text}”`, '#34d399', 4.8);
        speech.speakAmbient(line.speak, 0.84, 1000);
        this.showToast('👀 Nice hiding! Guard passed (+10 Energy ⚡)', '#34d399', 3.6);
      }
      return;
    }

    this.guardPatrolTimer -= dt;
    if (this.guardPatrolTimer <= 0) {
      // Calm walk speed (1.55 m/s) gives kids plenty of time to press R & H!
      this.guardGroup.position.x += dt * 1.55;
      this.guardGroup.rotation.y = Math.PI / 2;

      const distToCenter = Math.abs(this.guardGroup.position.x);
      this.state.guardDistance = Math.round(distToCenter);

      this.guardStepTimer -= dt;
      if (this.guardStepTimer <= 0 && distToCenter < 7.5) {
        this.guardStepTimer = 0.65;
        sfx.playGuardStep(1 - distToCenter / 7.5);
      }

      if (distToCenter < 6.2 && !this.guardSpokeThisPass && !this.guardRewardedPass) {
        this.guardSpokeThisPass = true;
        const line = GUARD_APPROACH_LINES[this.guardPassCount % GUARD_APPROACH_LINES.length];
        this.showDialogue('🤖 Guard Robot (Coming!)', `“${line.text}”`, '#fbbf24', 5.2);
        speech.speakAmbient(line.speak, 0.84, 900);
      }

      if (distToCenter < 0.25 && !this.guardRewardedPass) {
        this.guardStopTimer = 3.8;
        this.guardGraceTimer = 0.95;
        this.guardGroup.rotation.y = 0;
        this.state.guardStatus = 'watching';
        return;
      }

      if (this.guardGroup.position.x > 8.5) {
        this.guardGroup.position.x = -8.5;
        this.guardPatrolTimer = 28;
        this.guardRewardedPass = false;
        this.guardSpokeThisPass = false;
        this.guardPassCount += 1;
        this.state.guardStatus = 'safe';
      } else if (distToCenter < 6.2 && !this.guardRewardedPass) {
        this.state.guardStatus = 'coming';
      } else {
        this.state.guardStatus = 'safe';
      }
    } else {
      this.state.guardStatus = 'safe';
      this.state.guardDistance = Math.round(8 + this.guardPatrolTimer * 0.4);
    }
  }

  private pickInteractableFromNdc(ndc: THREE.Vector2): { id: string; prompt: string } | null {
    this.raycaster.setFromCamera(ndc, this.camera);
    this.raycaster.far = 4.8;

    const occHits = this.raycaster.intersectObjects(this.occluderMeshes, false);
    const nearestOccluderDist = occHits.length > 0 ? occHits[0].distance : Infinity;

    let bestId: string | null = null;
    let bestPrompt: string | null = null;
    let bestScore = Infinity;

    for (const item of this.interactables) {
      const prompt = item.getPrompt();
      if (!prompt) continue;

      const visibleTargets = item.hitMeshes.filter((m) => m.visible);
      if (visibleTargets.length === 0) continue;

      const hits = this.raycaster.intersectObjects(visibleTargets, false);
      if (hits.length === 0) continue;

      const hitDist = hits[0].distance;
      if (hitDist > nearestOccluderDist + 0.08) continue;

      const score = item.id === 'tunnel' && this.state.rugOpen ? hitDist - 0.55 : hitDist;
      if (score < bestScore) {
        bestScore = score;
        bestId = item.id;
        bestPrompt = prompt;
      }
    }

    return bestId && bestPrompt ? { id: bestId, prompt: bestPrompt } : null;
  }

  private updateRaycast(): void {
    for (const item of this.interactables) {
      item.outline.visible = false;
    }

    const isLocked = document.pointerLockElement === this.renderer.domElement;
    // In normal cursor mode, check directly under the mouse pointer first, then fall back to center crosshair!
    let picked: { id: string; prompt: string } | null = null;
    if (!isLocked && this.hasPointerPos) {
      picked = this.pickInteractableFromNdc(this.pointerNdc);
    }
    if (!picked) {
      picked = this.pickInteractableFromNdc(new THREE.Vector2(0, 0));
    }

    // Proximity convenience: if standing right next to the open tunnel and nothing else is targeted, allow easy dig/escape!
    if (!picked && this.state.rugOpen) {
      const distToHole = Math.hypot(this.playerPos.x - 0, this.playerPos.z - -0.15);
      if (distToHole < 1.85) {
        const tunnelItem = this.interactables.find((i) => i.id === 'tunnel');
        const prompt = tunnelItem?.getPrompt();
        if (tunnelItem && prompt) {
          picked = { id: 'tunnel', prompt };
        }
      }
    }

    const bestId = picked?.id ?? null;
    const bestPrompt = picked?.prompt ?? null;

    if (bestId) {
      const found = this.interactables.find((i) => i.id === bestId);
      if (found) found.outline.visible = true;
    }

    this.renderer.domElement.style.cursor = isLocked
      ? 'none'
      : this.draggingLook
        ? 'grabbing'
        : bestId
          ? 'pointer'
          : 'grab';

    if (bestId !== this.state.interactTarget || bestPrompt !== this.state.interactPrompt) {
      this.state.interactTarget = bestId;
      this.state.interactPrompt = bestPrompt;
      this.emitState();
    }
  }

  private updateGoalBeacon(): void {
    const t = performance.now() * 0.003;
    const bob = Math.sin(t) * 0.1;
    this.goalBeacon.rotation.y = t * 0.9;

    const st = this.state;
    if (st.screen !== 'playing' && st.screen !== 'shop' && st.screen !== 'clue') {
      this.goalBeacon.visible = false;
      return;
    }
    this.goalBeacon.visible = true;

    const clueBeaconPos: Record<string, [number, number, number]> = {
      clue_l15: [-2.45, 2.55, -1.18],
      clue_l16: [-2.45, 2.55, 0.95],
      clue_l17: [-1.25, 2.52, 2.45],
      clue_l18: [1.25, 2.52, 2.45]
    };

    const curLayer = Math.min(3, Math.floor(st.tunnelPercent / 25));
    const currentChapterClue = WALL_CLUES[curLayer];
    const needChapterClue =
      st.tunnelPercent < 100 && !st.verifiedClues.includes(currentChapterClue.id);
    const needToolUpgrade =
      st.toolLevel > 0 && st.tunnelPercent < 100 && !needChapterClue && st.toolLevel < curLayer + 1;

    if (needChapterClue) {
      // Current chapter's 2-word Wall Photo comes first (gradual 1 chapter at a time!)
      const p = clueBeaconPos[currentChapterClue.id];
      this.goalBeacon.position.set(p[0], p[1] + bob, p[2]);
      this.goalBeaconMat.color.set('#38bdf8');
    } else if (st.toolLevel === 0) {
      // Chapter 1: Grab Small Spoon under the Bed!
      this.goalBeacon.position.set(-2.05, 1.48 + bob, 0.65);
      this.goalBeaconMat.color.set('#fde047');
    } else if (needToolUpgrade) {
      // Chapters 2-4: Visit Free Tool Desk to spiral-review & unlock next tool!
      this.goalBeacon.position.set(2.0, 1.62 + bob, -1.15);
      this.goalBeaconMat.color.set('#fb923c');
    } else if (st.tunnelPercent >= 100 && !st.hasFlightPass) {
      // Finale Step A: Unlock Wall Safe for the Chengdu Plane Pass!
      this.goalBeacon.position.set(2.35, 1.85 + bob, 2.2);
      this.goalBeaconMat.color.set('#fde047');
    } else if (st.tunnelPercent >= 100 && st.hasFlightPass) {
      // Finale Step B: Escape out the glowing green tunnel!
      this.goalBeacon.position.set(0, 1.32 + bob, -0.15);
      this.goalBeaconMat.color.set('#4ade80');
    } else {
      // Digging current chapter's 25% slice!
      this.goalBeacon.position.set(0, 0.95 + bob, -0.15);
      this.goalBeaconMat.color.set(st.rugOpen ? '#fde047' : '#38bdf8');
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.dirtParticles.length - 1; i >= 0; i--) {
      const p = this.dirtParticles[i];
      p.vy -= 9.8 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      p.life -= dt;
      if (p.life <= 0 || p.mesh.position.y < -0.5) {
        this.scene.remove(p.mesh);
        this.dirtParticles.splice(i, 1);
      }
    }
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.cancelPendingEscapeTimer();
    this.abortController.abort();
    this.releasePointerLock();

    for (const p of this.dirtParticles) this.scene.remove(p.mesh);
    this.dirtParticles = [];
    this.particleGeo.dispose();
    for (const m of this.dirtParticleMats) m.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        for (const m of mat) {
          if ('map' in m && m.map) (m.map as THREE.Texture).dispose();
          m.dispose();
        }
      } else if (mat) {
        if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
        mat.dispose();
      }
    });

    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
