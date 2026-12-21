// Plants vs. Zombies style 2D Canvas Tower Defense Engine
// Shares 100% of curriculum words, neural audio, progressive learning & dictation exams!

import type { BoostRewardType } from '../../shared/protocol.js';
import { getUnitDef, getUnitLevelDef, type LevelId, type UnitId } from '../data/curriculum.js';
import { speech } from '../learning/wordEngine.js';
import { sfx } from './sfx.js';

export type PlantKind = 'sunflower' | 'peashooter' | 'wallnut' | 'snowpea' | 'cherrybomb' | 'repeater';
export type ZombieKind = 'normal' | 'cone' | 'bucket' | 'flag' | 'boss';

export interface PlantCardDef {
  kind: PlantKind;
  nameEn: string;
  nameZh: string;
  emoji: string;
  cost: number;
  cooldown: number;
  maxHp: number;
  unlockLevel: number;
  accent: string;
  descZh: string;
}

export const PLANT_CARDS: PlantCardDef[] = [
  {
    kind: 'sunflower',
    nameEn: 'Sunflower',
    nameZh: '向日葵',
    emoji: '🌻',
    cost: 50,
    cooldown: 5.5,
    maxHp: 110,
    unlockLevel: 1,
    accent: '#fbbf24',
    descZh: '定时产阳光 +25'
  },
  {
    kind: 'peashooter',
    nameEn: 'Peashooter',
    nameZh: '豌豆射手',
    emoji: '🟢',
    cost: 100,
    cooldown: 4.5,
    maxHp: 120,
    unlockLevel: 1,
    accent: '#22c55e',
    descZh: '发射豌豆打僵尸'
  },
  {
    kind: 'wallnut',
    nameEn: 'Wall-nut',
    nameZh: '坚果墙',
    emoji: '🥔',
    cost: 50,
    cooldown: 11,
    maxHp: 460,
    unlockLevel: 1,
    accent: '#d97706',
    descZh: '超高血量挡前排'
  },
  {
    kind: 'snowpea',
    nameEn: 'Snow Pea',
    nameZh: '寒冰射手',
    emoji: '❄️',
    cost: 175,
    cooldown: 6,
    maxHp: 130,
    unlockLevel: 2,
    accent: '#38bdf8',
    descZh: '冰豆减速僵尸50%'
  },
  {
    kind: 'cherrybomb',
    nameEn: 'Cherry Bomb',
    nameZh: '樱桃炸弹',
    emoji: '🍒',
    cost: 150,
    cooldown: 16,
    maxHp: 999,
    unlockLevel: 3,
    accent: '#f43f5e',
    descZh: '3×3 范围核爆清场'
  },
  {
    kind: 'repeater',
    nameEn: 'Repeater',
    nameZh: '双发豌豆',
    emoji: '🔥',
    cost: 200,
    cooldown: 6.5,
    maxHp: 140,
    unlockLevel: 4,
    accent: '#fb923c',
    descZh: '双倍攻速超强火力'
  }
];

interface PlantEntity {
  id: number;
  kind: PlantKind;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  actionTimer: number;
  recoil: number;
  animPhase: number;
  frenzyShots: number;
  frenzyFireCooldown: number;
  plantFoodFlash: number;
  armored: boolean;
  explodeTimer?: number;
}

interface ZombieEntity {
  id: number;
  kind: ZombieKind;
  row: number;
  x: number; // grid column space: 9.4 -> -0.35
  hp: number;
  maxHp: number;
  speed: number; // cols per sec
  dps: number;
  slowTimer: number;
  stunTimer: number;
  hitFlash: number;
  shielded: boolean;
  wordId?: string;
  wordEn?: string;
  wordZh?: string;
  wordEmoji?: string;
  showZhTag?: boolean;
  animPhase: number;
  biting: boolean;
  chompCooldown: number;
}

interface PeaEntity {
  id: number;
  row: number;
  x: number;
  speed: number;
  dmg: number;
  icy: boolean;
  fire: boolean;
  radius: number;
}

interface SunEntity {
  id: number;
  x: number; // canvas logical x (0..1000)
  y: number; // canvas logical y (0..600)
  targetY: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
  collecting: boolean;
  radius: number;
}

interface LawnMower {
  row: number;
  x: number; // cols
  active: boolean;
  used: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  text?: string;
}

interface LightningFx {
  x: number;
  y: number;
  life: number;
}

interface LawnTheme {
  nameZh: string;
  backdropUrl: string;
  gridLeft: number;
  gridTop: number;
  cellW: number;
  cellH: number;
  skyTop: string;
  skyBottom: string;
  grassA: string;
  grassB: string;
  grassDarkA: string;
  grassDarkB: string;
  porchColor: string;
  roadColor: string;
  ambientKind: 'firefly' | 'petal' | 'rain' | 'star';
  ambientColor: string;
}

export interface PvzHudSnapshot {
  unitId: UnitId;
  levelId: LevelId;
  lessonTitle: string;
  themeNameZh: string;
  sun: number;
  waveIndex: number;
  totalWaves: number;
  progress01: number;
  zombiesDefeated: number;
  zombiesTotal: number;
  selectedPlant: PlantKind | null;
  shovelActive: boolean;
  plantFoodTargeting: boolean;
  hasShieldedZombie: boolean;
  sunBoostCooldown: number;
  plantFoodCooldown: number;
  unlockedPlants: PlantKind[];
  cardCooldowns: Record<PlantKind, number>;
  bannerText: string;
  bannerColor: string;
  toastText: string;
  paused: boolean;
  hasAnyPlant: boolean;
  revivePromptOpen: boolean;
}

export interface PvzCallbacks {
  onHudUpdate: (hud: PvzHudSnapshot) => void;
  onRequestWordBoost: (rewardType: BoostRewardType, label: string, maxChapter?: number, forcedWordId?: string) => void;
  onLevelComplete: () => void;
}

const ROWS = 5;
const COLS = 9;

// Logical canvas coordinate system (scaled cleanly to any viewport!)
const LOGICAL_W = 1120;
const LOGICAL_H = 630;
const PVZ_BACKDROP_CACHE = new Map<string, HTMLImageElement>();

function getLawnTheme(unitId: UnitId, levelId: LevelId): LawnTheme {
  if (unitId === 'g5a_u4') {
    return {
      nameZh: '星辰期中花园',
      backdropUrl: '/art/pvz-lawn-starlight.jpg',
      gridLeft: 162,
      gridTop: 158,
      cellW: 87,
      cellH: 85,
      skyTop: '#162749',
      skyBottom: '#234473',
      grassA: '#2f9e66',
      grassB: '#3cb371',
      grassDarkA: '#268454',
      grassDarkB: '#2f9e66',
      porchColor: '#6d4c3d',
      roadColor: '#475569',
      ambientKind: 'star',
      ambientColor: '#fde68a'
    };
  }
  if (unitId === 'g5a_u8') {
    return {
      nameZh: '黄金圣殿草坪',
      backdropUrl: '/art/pvz-lawn-starlight.jpg',
      gridLeft: 162,
      gridTop: 158,
      cellW: 87,
      cellH: 85,
      skyTop: '#1e1b4b',
      skyBottom: '#312e81',
      grassA: '#15803d',
      grassB: '#16a34a',
      grassDarkA: '#166534',
      grassDarkB: '#15803d',
      porchColor: '#78350f',
      roadColor: '#475569',
      ambientKind: 'star',
      ambientColor: '#fef08a'
    };
  }
  if (levelId === 1) {
    return {
      nameZh: '中秋月夜草坪',
      backdropUrl: '/art/pvz-lawn-moon.jpg',
      gridLeft: 162,
      gridTop: 192,
      cellW: 88,
      cellH: 80,
      skyTop: '#0f2942',
      skyBottom: '#1e4e68',
      grassA: '#2f855a',
      grassB: '#38a169',
      grassDarkA: '#276749',
      grassDarkB: '#2f855a',
      porchColor: '#7c4a2d',
      roadColor: '#5c5346',
      ambientKind: 'firefly',
      ambientColor: '#fef08a'
    };
  }
  if (levelId === 2) {
    return {
      nameZh: '重阳秋日庭院',
      backdropUrl: '/art/pvz-lawn-autumn.jpg',
      gridLeft: 162,
      gridTop: 162,
      cellW: 87,
      cellH: 84,
      skyTop: '#7c2d12',
      skyBottom: '#c2410c',
      grassA: '#65a30d',
      grassB: '#84cc16',
      grassDarkA: '#4d7c0f',
      grassDarkB: '#65a30d',
      porchColor: '#78350f',
      roadColor: '#78716c',
      ambientKind: 'petal',
      ambientColor: '#fdba74'
    };
  }
  if (levelId === 3) {
    return {
      nameZh: '清明烟雨青院',
      backdropUrl: '/art/pvz-lawn-autumn.jpg',
      gridLeft: 162,
      gridTop: 162,
      cellW: 87,
      cellH: 84,
      skyTop: '#1e3a5f',
      skyBottom: '#3b6b88',
      grassA: '#15803d',
      grassB: '#22c55e',
      grassDarkA: '#166534',
      grassDarkB: '#15803d',
      porchColor: '#57534e',
      roadColor: '#64748b',
      ambientKind: 'rain',
      ambientColor: '#bae6fd'
    };
  }
  return {
    nameZh: '二十四节气丰收夜',
    backdropUrl: '/art/pvz-lawn-moon.jpg',
    gridLeft: 162,
    gridTop: 192,
    cellW: 88,
    cellH: 80,
    skyTop: '#1e1b4b',
    skyBottom: '#3730a3',
    grassA: '#3f7d20',
    grassB: '#4d9a2a',
    grassDarkA: '#2e6115',
    grassDarkB: '#3f7d20',
    porchColor: '#713f12',
    roadColor: '#57534e',
    ambientKind: 'firefly',
    ambientColor: '#fde047'
  };
}

interface SpawnEvent {
  time: number;
  kind: ZombieKind;
  row?: number;
  shielded?: boolean;
  banner?: string;
}

export class PvzGameEngine {
  private mount: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: PvzCallbacks;

  private unitId: UnitId = 'g5a_u2';
  private levelId: LevelId = 1;
  private theme: LawnTheme = getLawnTheme('g5a_u2', 1);

  private running = false;
  private paused = false;
  private completed = false;
  private revivePromptOpen = false;
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsed = 0;
  private hudSyncTimer = 0;

  private nextId = 1;
  private sun = 150;
  private selectedPlant: PlantKind | null = 'sunflower';
  private shovelActive = false;
  private plantFoodTargeting = false;
  private pendingPlantFoodTargetId: number | null = null;
  private pendingShieldTargetId: number | null = null;

  private sunBoostCooldown = 0;
  private plantFoodCooldown = 0;
  private skySunTimer = 3.5;

  private cardCooldowns: Record<PlantKind, number> = {
    sunflower: 0,
    peashooter: 0,
    wallnut: 0,
    snowpea: 0,
    cherrybomb: 0,
    repeater: 0
  };

  private plants: PlantEntity[] = [];
  private zombies: ZombieEntity[] = [];
  private peas: PeaEntity[] = [];
  private suns: SunEntity[] = [];
  private mowers: LawnMower[] = [];
  private particles: Particle[] = [];
  private lightnings: LightningFx[] = [];
  private ambientDots: Array<{ x: number; y: number; r: number; sp: number; ph: number }> = [];

  private spawnQueue: SpawnEvent[] = [];
  private zombiesTotal = 0;
  private zombiesSpawned = 0;
  private zombiesDefeated = 0;
  private waveIndex = 1;
  private totalWaves = 3;

  private hoverRow = -1;
  private hoverCol = -1;
  private shakeTimer = 0;
  private screenFlashTimer = 0;
  private screenFlashColor = '#4ade80';
  private bannerText = '';
  private bannerColor = '#fbbf24';
  private bannerTimer = 0;
  private toastText = '';
  private toastTimer = 0;
  private victoryDelayTimer = -1;

  private handleResizeBound: () => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handleContextMenuBound: (e: MouseEvent) => void;

  constructor(mount: HTMLElement, cb: PvzCallbacks) {
    this.mount = mount;
    this.cb = cb;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'arcade-canvas pvz-canvas';
    this.ctx = this.canvas.getContext('2d')!;
    this.mount.innerHTML = '';
    this.mount.appendChild(this.canvas);

    this.handleResizeBound = () => this.resize();
    this.handlePointerMoveBound = (e) => this.onPointerMove(e);
    this.handlePointerDownBound = (e) => this.onPointerDown(e);
    this.handleContextMenuBound = (e) => {
      e.preventDefault();
      this.selectedPlant = null;
      this.shovelActive = false;
      this.plantFoodTargeting = false;
      this.emitHud();
    };

    window.addEventListener('resize', this.handleResizeBound);
    this.canvas.addEventListener('pointermove', this.handlePointerMoveBound);
    this.canvas.addEventListener('pointerdown', this.handlePointerDownBound);
    this.canvas.addEventListener('contextmenu', this.handleContextMenuBound);
    this.resize();
  }

  public destroy(): void {
    this.stop();
    window.removeEventListener('resize', this.handleResizeBound);
    this.canvas.removeEventListener('pointermove', this.handlePointerMoveBound);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDownBound);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenuBound);
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused) {
      this.lastFrameMs = performance.now();
    }
    this.emitHud();
  }

  public resumeFromCancelledWordBoost(): void {
    this.pendingPlantFoodTargetId = null;
    this.pendingShieldTargetId = null;
    this.plantFoodTargeting = false;
    if (this.revivePromptOpen || this.completed) {
      this.paused = true;
      this.emitHud();
      return;
    }
    this.paused = false;
    this.lastFrameMs = performance.now();
    this.emitHud();
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getUnlockedPlants(): PlantKind[] {
    const isBossUnit = this.unitId === 'g5a_u4' || this.unitId === 'g5a_u8';
    const effLevel = isBossUnit ? 4 : this.levelId;
    return PLANT_CARDS.filter((c) => c.unlockLevel <= effLevel).map((c) => c.kind);
  }

  public selectPlantCard(kind: PlantKind): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed) return;
    const unlocked = this.getUnlockedPlants();
    if (!unlocked.includes(kind)) return;
    const card = PLANT_CARDS.find((c) => c.kind === kind)!;
    if (this.cardCooldowns[kind] > 0) {
      this.showToast(`⏳ ${card.nameZh} 冷却中 (${Math.ceil(this.cardCooldowns[kind])}s)`);
      sfx.playError();
      return;
    }
    if (this.sun < card.cost) {
      this.showToast(`☀️ 阳光不足！点上方「免费领阳光」答1词立刻 +200 阳光！`);
      sfx.playError();
      return;
    }
    this.shovelActive = false;
    this.plantFoodTargeting = false;
    this.selectedPlant = this.selectedPlant === kind ? null : kind;
    this.emitHud();
  }

  public toggleShovel(): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed) return;
    this.shovelActive = !this.shovelActive;
    if (this.shovelActive) {
      this.selectedPlant = null;
      this.plantFoodTargeting = false;
      this.showToast('⛏️ 铲子已拿起：点击草坪上的植物即可铲除');
    }
    this.emitHud();
  }

  public triggerSunBoost(): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed) return;
    if (this.sunBoostCooldown > 0) {
      this.showToast(`⏳ 免费阳光冷却中 (${Math.ceil(this.sunBoostCooldown)}s)`);
      return;
    }
    this.paused = true;
    this.emitHud();
    this.cb.onRequestWordBoost('pvz_sun', '☀️ FREE +200 SUN! (1 WORD CHECK)', Math.min(4, this.waveIndex + 1));
  }

  public togglePlantFoodTargeting(): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed) return;
    if (this.plantFoodCooldown > 0) {
      this.showToast(`⏳ 能量豆冷却中 (${Math.ceil(this.plantFoodCooldown)}s)`);
      return;
    }
    if (this.plants.length === 0) {
      this.showToast('🌱 先在草坪上种一棵植物，再喂能量豆放大招！');
      sfx.playError();
      return;
    }
    this.plantFoodTargeting = !this.plantFoodTargeting;
    if (this.plantFoodTargeting) {
      this.selectedPlant = null;
      this.shovelActive = false;
      this.showToast('⚡ 请点击草坪上任意植物，答1词立即释放超级大招！');
    }
    this.emitHud();
  }

  public triggerShieldBreak(zombieId?: number): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed) return;
    const target =
      (zombieId !== undefined ? this.zombies.find((z) => z.id === zombieId && z.shielded) : undefined) ||
      this.zombies.find((z) => z.shielded);
    if (!target) {
      this.showToast('🛡️ 当前场上没有带单词护盾的僵尸！');
      return;
    }
    this.pendingShieldTargetId = target.id;
    this.paused = true;
    this.emitHud();
    const wordHint = target.wordEn ? ` · ${target.wordEn}` : '';
    const label = target.kind === 'boss' ? `⚡ 破BOSS护盾${wordHint}!` : `⚡ 闪电破盾${wordHint}!`;
    this.cb.onRequestWordBoost('pvz_shield', label, 4, target.wordId);
  }

  public triggerReviveWordCheck(): void {
    if (!this.running || !this.revivePromptOpen) return;
    this.cb.onRequestWordBoost('pvz_revive', '🚜 PASS 1 WORD CHECK → BLAST ZOMBIES BACK!', 4);
  }

  public applyWordReward(rewardType: BoostRewardType, wordEn: string): void {
    if (!this.running) return;

    if (rewardType === 'pvz_sun') {
      this.sunBoostCooldown = 3;
      sfx.playSun();
      // Credit the full +200 immediately & launch 4 celebratory golden suns arcing to the sun counter!
      this.sun += 200;
      for (let i = 0; i < 4; i++) {
        this.suns.push({
          id: this.nextId++,
          x: this.gridLeft + 140 + i * 200 + (Math.random() - 0.5) * 40,
          y: 120 + (i % 2) * 55,
          targetY: 44,
          vx: 0,
          vy: 0,
          value: 50,
          life: 4,
          collecting: true,
          radius: 28
        });
      }
      this.spawnFloatingText(120, 96, '+200 ☀️!', '#fde047');
      this.screenFlashTimer = 0.25;
      this.screenFlashColor = '#fde047';
      this.showBanner(`☀️ +200 阳光已到账! (${wordEn})`, '#fbbf24', 2.4);
    } else if (rewardType === 'pvz_plantfood') {
      this.plantFoodCooldown = 14;
      const target =
        this.plants.find((p) => p.id === this.pendingPlantFoodTargetId) ||
        this.plants.find((p) => p.kind === 'repeater' || p.kind === 'snowpea' || p.kind === 'peashooter') ||
        this.plants[0];
      this.pendingPlantFoodTargetId = null;
      this.plantFoodTargeting = false;
      if (target) {
        sfx.playUpgrade();
        target.plantFoodFlash = 0.75;
        this.screenFlashTimer = 0.32;
        this.screenFlashColor = '#4ade80';
        this.shakeTimer = 0.22;
        const pos = this.cellCenter(target.row, target.col);
        this.spawnBurst(pos.x, pos.y, '#4ade80', 28);
        this.spawnBurst(pos.x, pos.y, '#fde047', 16);
        if (target.kind === 'sunflower') {
          this.sun += 250;
          this.spawnFloatingText(pos.x, pos.y - 20, '+250 ☀️!', '#fde047');
          this.showBanner(`🌻 向日葵大爆发！+250 阳光 (${wordEn})`, '#fde047', 2.5);
        } else if (target.kind === 'wallnut') {
          target.armored = true;
          target.maxHp = 950;
          target.hp = 950;
          this.spawnFloatingText(pos.x, pos.y - 20, '🛡️ 黄金铁甲!', '#fbbf24');
          this.showBanner(`🥔 坚果黄金铁甲已装备! (${wordEn})`, '#fbbf24', 2.5);
        } else {
          target.frenzyShots = target.kind === 'repeater' ? 34 : 24;
          target.frenzyFireCooldown = 0;
          this.spawnFloatingText(pos.x, pos.y - 20, '⚡ 机枪狂射!', '#4ade80');
          this.showBanner(`⚡ 能量豆机枪狂射! (${wordEn})`, '#4ade80', 2.5);
        }
      }
    } else if (rewardType === 'pvz_shield') {
      const target =
        this.zombies.find((z) => z.id === this.pendingShieldTargetId && z.shielded) ||
        this.zombies.find((z) => z.shielded);
      this.pendingShieldTargetId = null;
      if (target) {
        target.shielded = false;
        target.stunTimer = 1.6;
        target.hitFlash = 0.45;
        target.hp -= 240;
        const pos = this.zombieScreenPos(target);
        this.lightnings.push({ x: pos.x, y: pos.y, life: 0.55 });
        this.shakeTimer = 0.35;
        sfx.playLightning();
        this.spawnBurst(pos.x, pos.y - 16, '#38bdf8', 28);
        this.spawnFloatingText(pos.x, pos.y - 46, '⚡ SHIELD BROKEN! -240', '#38bdf8');
        this.showBanner(`⚡ LIGHTNING SHATTERED SHIELD! (${wordEn})`, '#38bdf8', 2.4);
      }
    } else if (rewardType === 'pvz_revive') {
      this.revivePromptOpen = false;
      sfx.playExplosion();
      this.shakeTimer = 0.45;
      // Blast every zombie back to the right + deal heavy damage + restore mowers & plant HP!
      for (const z of this.zombies) {
        z.x = Math.min(9.2, Math.max(z.x + 3.4, 6.4));
        z.hp -= 90;
        z.stunTimer = 2.0;
        z.hitFlash = 0.4;
      }
      for (const p of this.plants) {
        p.hp = p.maxHp;
      }
      this.mowers = Array.from({ length: ROWS }, (_, row) => ({ row, x: -0.42, active: false, used: false }));
      this.sun += 125;
      this.showBanner(`🚜 TIME REWIND! ZOMBIES BLASTED BACK! (${wordEn})`, '#34d399', 2.8);
    }

    this.paused = false;
    this.lastFrameMs = performance.now();
    this.emitHud();
  }

  public startLevel(unitId: UnitId, levelId: LevelId): void {
    this.stop();
    this.unitId = unitId;
    this.levelId = levelId;
    this.theme = getLawnTheme(unitId, levelId);
    this.running = true;
    this.paused = false;
    this.completed = false;
    this.revivePromptOpen = false;
    this.elapsed = 0;
    this.hudSyncTimer = 0;
    this.victoryDelayTimer = -1;

    const isBossUnit = unitId === 'g5a_u4' || unitId === 'g5a_u8';
    this.sun = isBossUnit || levelId >= 3 ? 200 : 150;
    this.selectedPlant = 'sunflower';
    this.shovelActive = false;
    this.plantFoodTargeting = false;
    this.pendingPlantFoodTargetId = null;
    this.pendingShieldTargetId = null;
    this.sunBoostCooldown = 0;
    this.plantFoodCooldown = 0;
    this.skySunTimer = 1.8;
    this.screenFlashTimer = 0;

    this.cardCooldowns = {
      sunflower: 0,
      peashooter: 0,
      wallnut: 0,
      snowpea: 0,
      cherrybomb: 0,
      repeater: 0
    };

    this.plants = [];
    this.zombies = [];
    this.peas = [];
    this.suns = [];
    this.particles = [];
    this.lightnings = [];
    this.mowers = Array.from({ length: ROWS }, (_, row) => ({ row, x: -0.42, active: false, used: false }));

    this.ambientDots = Array.from({ length: 28 }, () => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * LOGICAL_H,
      r: 1.5 + Math.random() * 2.8,
      sp: 12 + Math.random() * 26,
      ph: Math.random() * Math.PI * 2
    }));

    this.buildWavePlan();
    this.resize();

    const lv = getUnitLevelDef(unitId, levelId);
    const unlockMsg =
      !isBossUnit && levelId === 2
        ? '✨ 新植物解锁：❄️ 寒冰射手（减速僵尸）！'
        : !isBossUnit && levelId === 3
          ? '✨ 新植物解锁：🍒 樱桃炸弹（3×3 核爆）！'
          : !isBossUnit && levelId === 4
            ? '✨ 新植物解锁：🔥 双发豌豆（火力翻倍）！'
            : `🌻 ${lv.titleZh} · 种向日葵收阳光，守住草坪！`;
    this.showBanner(unlockMsg, '#fde047', 3.4);
    this.showToast('👉 点击绿色草坪种下向日葵或豌豆射手！');
    if (lv.words[0]) {
      speech.speakAmbient(`${lv.words[0].en}. ${lv.words[0].exampleSentence}`, 0.84, 500);
    }

    this.lastFrameMs = performance.now();
    this.emitHud();
    const tick = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      if (!this.paused) {
        this.update(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private buildWavePlan(): void {
    const isBossUnit = this.unitId === 'g5a_u4' || this.unitId === 'g5a_u8';
    const hard = isBossUnit ? 4 : this.levelId;
    const queue: SpawnEvent[] = [];

    // Tight, joyful 3.5-5 minute wave cadence!
    // Wave 1 (Friendly 10.5s prep time so kids can plant Sunflowers first!)
    queue.push({ time: 10.5, kind: 'normal', row: 2 });
    queue.push({ time: 19, kind: 'normal', row: 1 });
    queue.push({ time: 27, kind: hard >= 2 ? 'cone' : 'normal', row: 3 });
    queue.push({ time: 34, kind: 'normal', row: 0 });
    queue.push({ time: 40, kind: hard >= 2 ? 'cone' : 'normal', row: 4 });

    // Wave 2 (First Huge Wave! 48s - 84s)
    queue.push({
      time: 48,
      kind: 'flag',
      row: 2,
      banner: '🚩 WAVE 2 · A HUGE WAVE OF ZOMBIES IS APPROACHING!'
    });
    queue.push({ time: 50, kind: 'normal', row: 0 });
    queue.push({ time: 52, kind: 'cone', row: 4 });
    queue.push({ time: 56, kind: hard >= 3 ? 'bucket' : 'cone', row: 1, shielded: hard >= 3 });
    queue.push({ time: 62, kind: 'normal', row: 3 });
    queue.push({ time: 67, kind: 'cone', row: 2 });
    queue.push({ time: 73, kind: hard >= 2 ? 'bucket' : 'cone', row: 0, shielded: hard >= 2 });
    queue.push({ time: 79, kind: 'normal', row: 4 });

    if (hard >= 3) {
      // Wave 3 (Escalation: 92s - 122s)
      queue.push({
        time: 92,
        kind: 'flag',
        row: 1,
        banner: '🔥 WAVE 3 · SHIELDED IRON ZOMBIES INCOMING!'
      });
      queue.push({ time: 94, kind: 'cone', row: 3 });
      queue.push({ time: 97, kind: 'bucket', row: 2, shielded: true });
      queue.push({ time: 102, kind: 'normal', row: 0 });
      queue.push({ time: 106, kind: 'cone', row: 4 });
      queue.push({ time: 112, kind: 'bucket', row: 1 });
      queue.push({ time: 117, kind: 'normal', row: 3 });

      // Wave 4 (Final Boss Wave: 130s)
      this.totalWaves = 4;
      queue.push({
        time: 129,
        kind: 'boss',
        row: 2,
        shielded: true,
        banner: '👑 FINAL WAVE! CLICK THE BOSS SHIELD TO STRIKE WITH LIGHTNING!'
      });
      queue.push({ time: 132, kind: 'cone', row: 0 });
      queue.push({ time: 134, kind: 'cone', row: 4 });
      queue.push({ time: 138, kind: 'bucket', row: 1 });
      queue.push({ time: 141, kind: 'normal', row: 3 });
    } else {
      // Wave 3 (Final Boss Wave for L1/L2: 92s)
      this.totalWaves = 3;
      queue.push({
        time: 92,
        kind: 'boss',
        row: 2,
        shielded: true,
        banner: '👑 FINAL WAVE! CLICK BOSS SHIELD TO BREAK IT WITH ENGLISH!'
      });
      queue.push({ time: 95, kind: 'normal', row: 1 });
      queue.push({ time: 98, kind: 'cone', row: 3 });
      queue.push({ time: 103, kind: 'normal', row: 0 });
      queue.push({ time: 106, kind: 'normal', row: 4 });
    }

    this.spawnQueue = queue.sort((a, b) => a.time - b.time);
    this.zombiesTotal = this.spawnQueue.length;
    this.zombiesSpawned = 0;
    this.zombiesDefeated = 0;
    this.waveIndex = 1;
    this.preloadBackdrop(this.theme.backdropUrl);
  }

  private preloadBackdrop(url: string): void {
    if (typeof Image === 'undefined' || PVZ_BACKDROP_CACHE.has(url)) return;
    const img = new Image();
    img.src = url;
    PVZ_BACKDROP_CACHE.set(url, img);
  }

  private resize(): void {
    const rect = this.mount.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(240, rect.height || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  private getTransform(): { scale: number; ox: number; oy: number } {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;
    const scale = Math.min(cw / LOGICAL_W, ch / LOGICAL_H);
    const ox = (cw - LOGICAL_W * scale) / 2;
    const oy = (ch - LOGICAL_H * scale) / 2;
    return { scale, ox, oy };
  }

  private toLogical(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { scale, ox, oy } = this.getTransform();
    return { x: (px - ox) / scale, y: (py - oy) / scale };
  }

  private get gridLeft(): number {
    return this.theme.gridLeft;
  }

  private get gridTop(): number {
    return this.theme.gridTop;
  }

  private get cellW(): number {
    return this.theme.cellW;
  }

  private get cellH(): number {
    return this.theme.cellH;
  }

  private get gridW(): number {
    return COLS * this.theme.cellW;
  }

  private get gridH(): number {
    return ROWS * this.theme.cellH;
  }

  private cellCenter(row: number, col: number): { x: number; y: number } {
    return {
      x: this.gridLeft + col * this.cellW + this.cellW / 2,
      y: this.gridTop + row * this.cellH + this.cellH / 2
    };
  }

  private zombieScreenPos(z: ZombieEntity): { x: number; y: number } {
    return {
      x: this.gridLeft + z.x * this.cellW + this.cellW / 2,
      y: this.gridTop + z.row * this.cellH + this.cellH / 2
    };
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.running || this.paused) return;
    const pt = this.toLogical(e.clientX, e.clientY);
    const col = Math.floor((pt.x - this.gridLeft) / this.cellW);
    const row = Math.floor((pt.y - this.gridTop) / this.cellH);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
      this.hoverRow = row;
      this.hoverCol = col;
    } else {
      this.hoverRow = -1;
      this.hoverCol = -1;
    }
  }

  private onPointerDown(e: PointerEvent): void {
    if (!this.running || this.paused || this.victoryDelayTimer >= 0 || this.completed || e.button !== 0) return;
    sfx.unlock();
    const pt = this.toLogical(e.clientX, e.clientY);

    // 1. Collect Suns first (generous hit radius so kids never miss a sun!)
    for (const s of this.suns) {
      if (s.collecting) continue;
      const dx = pt.x - s.x;
      const dy = pt.y - s.y;
      if (dx * dx + dy * dy <= (s.radius + 18) * (s.radius + 18)) {
        s.collecting = true;
        sfx.playSun();
        this.sun += s.value;
        this.spawnFloatingText(s.x, s.y - 10, `+${s.value} ☀️`, '#fde047');
        this.emitHud();
        return;
      }
    }

    // 2. Click a Shielded Zombie (or its overhead badge) directly to trigger Lightning Word Break!
    for (const z of this.zombies) {
      if (!z.shielded) continue;
      const zp = this.zombieScreenPos(z);
      const hitR = z.kind === 'boss' ? 76 : 56;
      const badgeX = Math.min(LOGICAL_W - 68, Math.max(80, zp.x));
      const badgeY = zp.y - (z.kind === 'boss' ? 86 : 64);
      const hitBody = Math.hypot(pt.x - zp.x, pt.y - (zp.y - 14)) <= hitR;
      const hitBadge = Math.abs(pt.x - badgeX) <= 72 && Math.abs(pt.y - badgeY) <= 18;
      if (hitBody || hitBadge) {
        this.triggerShieldBreak(z.id);
        return;
      }
    }

    // 3. Grid Cell Actions (Plant Food / Shovel / Planting)
    const col = Math.floor((pt.x - this.gridLeft) / this.cellW);
    const row = Math.floor((pt.y - this.gridTop) / this.cellH);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

    const existing = this.plants.find((p) => p.row === row && p.col === col);

    if (this.plantFoodTargeting) {
      if (!existing) {
        this.showToast('⚡ 请点击一棵已经种好的植物来喂能量豆！');
        sfx.playError();
        return;
      }
      this.pendingPlantFoodTargetId = existing.id;
      this.paused = true;
      this.emitHud();
      const card = PLANT_CARDS.find((c) => c.kind === existing.kind)!;
      this.cb.onRequestWordBoost('pvz_plantfood', `⚡ PLANT FOOD ON ${card.nameEn.toUpperCase()}!`, 4);
      return;
    }

    if (this.shovelActive) {
      if (existing) {
        this.plants = this.plants.filter((p) => p.id !== existing.id);
        const pos = this.cellCenter(row, col);
        this.spawnBurst(pos.x, pos.y, '#a16207', 12);
        sfx.playPlant();
        this.shovelActive = false;
        this.emitHud();
      }
      return;
    }

    if (this.selectedPlant) {
      if (existing) {
        this.showToast('🌱 这个格子已经种了植物啦！');
        sfx.playError();
        return;
      }
      const card = PLANT_CARDS.find((c) => c.kind === this.selectedPlant)!;
      if (this.cardCooldowns[card.kind] > 0) {
        this.showToast(`⏳ ${card.nameZh} 冷却中...`);
        sfx.playError();
        return;
      }
      if (this.sun < card.cost) {
        this.showToast(`☀️ 需要 ${card.cost} 阳光！点上方「免费阳光」答1词立刻 +200！`);
        sfx.playError();
        return;
      }

      this.sun -= card.cost;
      this.cardCooldowns[card.kind] = card.cooldown;
      const plant: PlantEntity = {
        id: this.nextId++,
        kind: card.kind,
        row,
        col,
        hp: card.maxHp,
        maxHp: card.maxHp,
        actionTimer: card.kind === 'sunflower' ? 4.2 : 0.7,
        recoil: 0,
        animPhase: Math.random() * Math.PI * 2,
        frenzyShots: 0,
        frenzyFireCooldown: 0,
        plantFoodFlash: 0,
        armored: false,
        explodeTimer: card.kind === 'cherrybomb' ? 0.65 : undefined
      };
      this.plants.push(plant);
      const pos = this.cellCenter(row, col);
      this.spawnBurst(pos.x, pos.y + 12, '#86efac', 12);
      sfx.playPlant();
      this.selectedPlant = null;
      this.emitHud();
    }
  }

  private update(dt: number): void {
    this.elapsed += dt;
    this.hudSyncTimer += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.screenFlashTimer > 0) this.screenFlashTimer = Math.max(0, this.screenFlashTimer - dt);
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.bannerText = '';
    }
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = '';
    }
    if (this.sunBoostCooldown > 0) this.sunBoostCooldown = Math.max(0, this.sunBoostCooldown - dt);
    if (this.plantFoodCooldown > 0) this.plantFoodCooldown = Math.max(0, this.plantFoodCooldown - dt);

    for (const key of Object.keys(this.cardCooldowns) as PlantKind[]) {
      if (this.cardCooldowns[key] > 0) {
        this.cardCooldowns[key] = Math.max(0, this.cardCooldowns[key] - dt);
      }
    }

    // Ambient particles
    for (const d of this.ambientDots) {
      if (this.theme.ambientKind === 'rain') {
        d.y += d.sp * 11 * dt;
        d.x -= d.sp * 2.2 * dt;
        if (d.y > LOGICAL_H) {
          d.y = -10;
          d.x = Math.random() * (LOGICAL_W + 140);
        }
      } else {
        d.ph += dt * 1.8;
        d.y += (this.theme.ambientKind === 'petal' ? d.sp : Math.sin(d.ph) * 8) * dt;
        d.x += Math.cos(d.ph * 0.7) * 14 * dt;
        if (d.y > LOGICAL_H + 10) d.y = -10;
      }
    }

    // Victory fanfare delay -> launch Final Level Dictation Boss Exam!
    if (this.victoryDelayTimer >= 0) {
      this.victoryDelayTimer -= dt;
      this.updateParticles(dt);
      if (this.victoryDelayTimer <= 0 && !this.completed) {
        this.completed = true;
        this.paused = true;
        this.emitHud();
        this.cb.onLevelComplete();
      }
      return;
    }

    // Sky Sun drops
    this.skySunTimer -= dt;
    if (this.skySunTimer <= 0) {
      this.skySunTimer = 7.2 + Math.random() * 2.4;
      this.suns.push({
        id: this.nextId++,
        x: this.gridLeft + 70 + Math.random() * (this.gridW - 140),
        y: 36,
        targetY: this.gridTop + 55 + Math.random() * (this.gridH - 110),
        vx: (Math.random() - 0.5) * 10,
        vy: 56,
        value: 25,
        life: 14,
        collecting: false,
        radius: 26
      });
    }

    // Spawn Zombies on schedule
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].time <= this.elapsed) {
      const ev = this.spawnQueue.shift()!;
      this.spawnZombie(ev);
    }

    // Update Plants
    const survivingPlants: PlantEntity[] = [];
    for (const p of this.plants) {
      p.animPhase += dt * 3.2;
      if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 5);
      if (p.plantFoodFlash > 0) p.plantFoodFlash = Math.max(0, p.plantFoodFlash - dt);

      if (p.kind === 'cherrybomb' && p.explodeTimer !== undefined) {
        p.explodeTimer -= dt;
        if (p.explodeTimer <= 0) {
          this.detonateCherryBomb(p);
          continue;
        }
        survivingPlants.push(p);
        continue;
      }

      if (p.hp <= 0) continue;

      // Plant Food Gatling Frenzy!
      if (p.frenzyShots > 0) {
        p.frenzyFireCooldown -= dt;
        if (p.frenzyFireCooldown <= 0) {
          p.frenzyFireCooldown = 0.08;
          p.frenzyShots -= 1;
          p.recoil = 1;
          const isFire = p.kind === 'repeater' && p.frenzyShots === 0;
          this.peas.push({
            id: this.nextId++,
            row: p.row,
            x: p.col + 0.45,
            speed: 7.4,
            dmg: isFire ? 95 : 26,
            icy: p.kind === 'snowpea',
            fire: isFire,
            radius: isFire ? 16 : 10
          });
          if (p.frenzyShots % 3 === 0) sfx.playPop();
        }
      } else if (p.kind === 'sunflower') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) {
          p.actionTimer = 11.5;
          const pos = this.cellCenter(p.row, p.col);
          this.suns.push({
            id: this.nextId++,
            x: pos.x + (Math.random() - 0.5) * 24,
            y: pos.y - 18,
            targetY: pos.y + 18,
            vx: (Math.random() - 0.5) * 44,
            vy: -95,
            value: 25,
            life: 14,
            collecting: false,
            radius: 26
          });
          sfx.playSun();
        }
      } else if (p.kind === 'peashooter' || p.kind === 'snowpea' || p.kind === 'repeater') {
        const hasZombieInRow = this.zombies.some((z) => z.row === p.row && z.x > p.col - 0.15 && z.x < COLS + 0.5);
        p.actionTimer -= dt;
        if (hasZombieInRow && p.actionTimer <= 0) {
          p.actionTimer = p.kind === 'repeater' ? 1.35 : 1.5;
          p.recoil = 1;
          this.peas.push({
            id: this.nextId++,
            row: p.row,
            x: p.col + 0.42,
            speed: 5.8,
            dmg: p.kind === 'snowpea' ? 25 : 24,
            icy: p.kind === 'snowpea',
            fire: false,
            radius: 9.5
          });
          if (p.kind === 'repeater') {
            this.peas.push({
              id: this.nextId++,
              row: p.row,
              x: p.col + 0.12,
              speed: 5.8,
              dmg: 24,
              icy: false,
              fire: false,
              radius: 9.5
            });
          }
          sfx.playPop();
        }
      }

      survivingPlants.push(p);
    }
    this.plants = survivingPlants;

    // Update Peas & Collisions
    const nextPeas: PeaEntity[] = [];
    for (const pea of this.peas) {
      pea.x += pea.speed * dt;
      if (pea.x > COLS + 0.8) continue;

      let hitZombie: ZombieEntity | null = null;
      for (const z of this.zombies) {
        if (z.row !== pea.row || z.hp <= 0) continue;
        if (Math.abs(z.x - pea.x) < 0.38) {
          if (!hitZombie || z.x < hitZombie.x) hitZombie = z;
        }
      }

      if (hitZombie) {
        const effectiveDmg = hitZombie.shielded ? Math.max(4, Math.round(pea.dmg * 0.25)) : pea.dmg;
        hitZombie.hp -= effectiveDmg;
        hitZombie.hitFlash = 0.15;
        if (pea.icy && !hitZombie.shielded) {
          hitZombie.slowTimer = 4.2;
          sfx.playFreeze();
        }
        const zp = this.zombieScreenPos(hitZombie);
        this.spawnBurst(
          zp.x - 16,
          zp.y - 10,
          hitZombie.shielded ? '#38bdf8' : pea.fire ? '#fb923c' : pea.icy ? '#7dd3fc' : '#4ade80',
          hitZombie.shielded ? 6 : 8
        );
        if (hitZombie.shielded && Math.random() < 0.35) {
          this.spawnFloatingText(zp.x, zp.y - 44, '🛡️ 点我破盾!', '#38bdf8');
        }
        continue;
      }
      nextPeas.push(pea);
    }
    this.peas = nextPeas;

    // Update Lawn Mowers
    for (const m of this.mowers) {
      if (!m.active) continue;
      m.x += 7.5 * dt;
      for (const z of this.zombies) {
        if (z.row === m.row && z.hp > 0 && Math.abs(z.x - m.x) < 0.55) {
          z.shielded = false;
          z.hp = 0;
          const zp = this.zombieScreenPos(z);
          this.spawnBurst(zp.x, zp.y, '#ef4444', 18);
          this.spawnFloatingText(zp.x, zp.y - 24, '🚜 MOWED!', '#fbbf24');
        }
      }
      if (m.x > COLS + 1.2) {
        m.active = false;
        m.used = true;
      }
    }

    // Update Zombies (commit filtered array before triggering breach pause so dead zombies never double-settle!)
    const nextZombies: ZombieEntity[] = [];
    let houseBreached = false;
    for (const z of this.zombies) {
      if (z.hp <= 0) {
        this.zombiesDefeated += 1;
        const zp = this.zombieScreenPos(z);
        this.spawnBurst(zp.x, zp.y, '#86efac', z.kind === 'boss' ? 36 : 14);
        if (z.kind === 'boss') {
          sfx.playExplosion();
          this.shakeTimer = 0.4;
          this.spawnFloatingText(zp.x, zp.y - 30, `👑 BOSS DEFEATED! ${z.wordEn || ''}`, '#fde047');
        } else if (z.wordEn) {
          this.spawnFloatingText(zp.x, zp.y - 26, `✨ ${z.wordEn}!`, '#fde047');
          speech.speakAmbient(z.wordEn, 0.86, 1300);
        }
        continue;
      }

      if (houseBreached) {
        nextZombies.push(z);
        continue;
      }

      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.slowTimer > 0) z.slowTimer = Math.max(0, z.slowTimer - dt);
      if (z.stunTimer > 0) {
        z.stunTimer = Math.max(0, z.stunTimer - dt);
        nextZombies.push(z);
        continue;
      }

      const slowFactor = z.slowTimer > 0 ? 0.5 : 1;
      z.animPhase += dt * (z.biting ? 9 : 4.6 * slowFactor);

      // Check plant directly ahead in same row
      const blockingPlant = this.plants.find(
        (p) => p.row === z.row && p.hp > 0 && p.kind !== 'cherrybomb' && z.x - p.col > 0.05 && z.x - p.col < 0.62
      );

      if (blockingPlant) {
        z.biting = true;
        blockingPlant.hp -= z.dps * slowFactor * dt;
        z.chompCooldown -= dt;
        if (z.chompCooldown <= 0) {
          z.chompCooldown = 0.55;
          sfx.playChomp();
        }
      } else {
        z.biting = false;
        z.x -= z.speed * slowFactor * dt;
      }

      // Check Lawn Mower trigger or House Breach!
      if (z.x <= -0.15) {
        const mower = this.mowers[z.row];
        if (mower && !mower.used && !mower.active) {
          mower.active = true;
          sfx.playExplosion();
          this.shakeTimer = 0.25;
          this.showBanner(`🚜 ROW ${z.row + 1} LAWN MOWER LAUNCHED!`, '#fbbf24', 2.0);
        } else if (z.x <= -0.45 && (!mower || mower.used)) {
          houseBreached = true;
        }
      }

      nextZombies.push(z);
    }
    this.zombies = nextZombies;

    if (houseBreached) {
      // Breached! Pause and offer 1-Word Learning Revive!
      this.revivePromptOpen = true;
      this.paused = true;
      sfx.playAlarm();
      this.emitHud();
      return;
    }

    // Update Suns
    const nextSuns: SunEntity[] = [];
    for (const s of this.suns) {
      if (s.collecting) {
        s.x += (96 - s.x) * Math.min(1, dt * 11);
        s.y += (44 - s.y) * Math.min(1, dt * 11);
        if (Math.hypot(s.x - 96, s.y - 44) < 22) continue;
        nextSuns.push(s);
        continue;
      }
      s.life -= dt;
      if (s.life <= 0) continue;
      if (s.y < s.targetY || s.vy < 0) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.vy < 90) s.vy += 240 * dt;
        if (s.y >= s.targetY && s.vy > 0) {
          s.y = s.targetY;
          s.vx = 0;
          s.vy = 0;
        }
      }
      nextSuns.push(s);
    }
    this.suns = nextSuns;

    // Update Lightnings & Particles
    this.lightnings = this.lightnings.filter((l) => {
      l.life -= dt;
      return l.life > 0;
    });
    this.updateParticles(dt);

    // Check All Waves Cleared!
    if (this.spawnQueue.length === 0 && this.zombies.length === 0 && this.victoryDelayTimer < 0) {
      this.victoryDelayTimer = 1.4;
      sfx.playVictory();
      this.showBanner('🏆 LAWN DEFENDED! NOW FINAL DICTATION CHECK!', '#4ade80', 3.0);
      this.emitHud();
    }

    if (this.hudSyncTimer >= 0.14) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateParticles(dt: number): void {
    const next: Particle[] = [];
    for (const pt of this.particles) {
      pt.life -= dt;
      if (pt.life <= 0) continue;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (!pt.text) pt.vy += 260 * dt;
      next.push(pt);
    }
    this.particles = next;
  }

  private spawnZombie(ev: SpawnEvent): void {
    const row = ev.row !== undefined ? ev.row : Math.floor(Math.random() * ROWS);
    const lv = getUnitLevelDef(this.unitId, this.levelId);
    const wordSample = lv.words[this.zombiesSpawned % Math.max(1, lv.words.length)];
    this.zombiesSpawned += 1;

    let maxHp = 120;
    let speed = 0.25;
    let dps = 28;
    if (ev.kind === 'cone') {
      maxHp = 235;
      speed = 0.24;
    } else if (ev.kind === 'bucket') {
      maxHp = 350;
      speed = 0.23;
      dps = 34;
    } else if (ev.kind === 'flag') {
      maxHp = 170;
      speed = 0.29;
      this.waveIndex = Math.min(this.totalWaves, this.waveIndex + 1);
      sfx.playBossSiren();
      if (wordSample) speech.speakAmbient(wordSample.exampleSentence, 0.84, 1000);
    } else if (ev.kind === 'boss') {
      maxHp = this.unitId === 'g5a_u8' ? 760 : 580;
      speed = 0.17;
      dps = 58;
      this.waveIndex = this.totalWaves;
      sfx.playBossSiren();
      if (wordSample) speech.speakAmbient(wordSample.exampleSentence, 0.84, 600);
    }

    this.zombies.push({
      id: this.nextId++,
      kind: ev.kind,
      row,
      x: COLS + 0.35,
      hp: maxHp,
      maxHp,
      speed,
      dps,
      slowTimer: 0,
      stunTimer: 0,
      hitFlash: 0,
      shielded: Boolean(ev.shielded),
      wordId: wordSample?.id,
      wordEn: wordSample?.en,
      wordZh: wordSample?.zh,
      wordEmoji: wordSample?.emoji,
      showZhTag: this.waveIndex <= 1,
      animPhase: Math.random() * Math.PI * 2,
      biting: false,
      chompCooldown: 0
    });

    if (ev.banner) {
      this.showBanner(ev.banner, ev.kind === 'boss' ? '#fb7185' : '#fbbf24', 3.4);
    }
    this.emitHud();
  }

  private detonateCherryBomb(p: PlantEntity): void {
    const center = this.cellCenter(p.row, p.col);
    sfx.playExplosion();
    this.shakeTimer = 0.42;
    this.spawnBurst(center.x, center.y, '#fb7185', 34);
    this.spawnBurst(center.x, center.y, '#fde047', 22);
    this.spawnFloatingText(center.x, center.y - 18, '💥 POW!!', '#fde047');

    for (const z of this.zombies) {
      if (Math.abs(z.row - p.row) <= 1 && Math.abs(z.x - p.col) <= 1.65) {
        if (z.shielded) {
          z.shielded = false;
          z.hp -= 180;
        } else {
          z.hp -= 520;
        }
        z.hitFlash = 0.35;
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: -42,
      size: 16,
      color,
      life: 1.15,
      maxLife: 1.15,
      text
    });
  }

  private showBanner(text: string, color = '#fbbf24', dur = 2.6): void {
    this.bannerText = text;
    this.bannerColor = color;
    this.bannerTimer = dur;
    this.emitHud();
  }

  private showToast(text: string, dur = 2.4): void {
    this.toastText = text;
    this.toastTimer = dur;
    this.emitHud();
  }

  private emitHud(): void {
    const unit = getUnitDef(this.unitId);
    const lv = getUnitLevelDef(this.unitId, this.levelId);
    const progress01 = this.zombiesTotal > 0 ? Math.min(1, this.zombiesDefeated / this.zombiesTotal) : 0;
    this.cb.onHudUpdate({
      unitId: this.unitId,
      levelId: this.levelId,
      lessonTitle: `${unit.unitLabel} · ${lv.lesson} ${lv.titleZh}`,
      themeNameZh: this.theme.nameZh,
      sun: this.sun,
      waveIndex: this.waveIndex,
      totalWaves: this.totalWaves,
      progress01,
      zombiesDefeated: this.zombiesDefeated,
      zombiesTotal: this.zombiesTotal,
      selectedPlant: this.selectedPlant,
      shovelActive: this.shovelActive,
      plantFoodTargeting: this.plantFoodTargeting,
      hasShieldedZombie: this.zombies.some((z) => z.shielded),
      sunBoostCooldown: this.sunBoostCooldown,
      plantFoodCooldown: this.plantFoodCooldown,
      unlockedPlants: this.getUnlockedPlants(),
      cardCooldowns: { ...this.cardCooldowns },
      bannerText: this.bannerText,
      bannerColor: this.bannerColor,
      toastText: this.toastText,
      paused: this.paused,
      hasAnyPlant: this.plants.length > 0,
      revivePromptOpen: this.revivePromptOpen
    });
  }

  // ==================== RICH 2D CARTOON RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Seamless full-viewport painted backdrop (matches exact horizontal scale of logical canvas so bottom edge continues cleanly with zero seam!)
    const { scale, ox, oy } = this.getTransform();
    const bgImg = PVZ_BACKDROP_CACHE.get(this.theme.backdropUrl);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const covScale = Math.max(cw / bgImg.naturalWidth, ch / bgImg.naturalHeight);
      const dw = bgImg.naturalWidth * covScale;
      const dh = bgImg.naturalHeight * covScale;
      ctx.drawImage(bgImg, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
      bgGrad.addColorStop(0, this.theme.skyTop);
      bgGrad.addColorStop(1, this.theme.skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);
    }

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 12 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 12 : 0;
    ctx.translate(ox + shakeX * scale, oy + shakeY * scale);
    ctx.scale(scale, scale);

    this.drawBackgroundScenery(ctx);
    this.drawLawnGrid(ctx);
    this.drawLawnMowers(ctx);

    // Draw entities row-by-row for crisp depth layering
    for (let row = 0; row < ROWS; row++) {
      for (const p of this.plants) {
        if (p.row === row) this.drawPlant(ctx, p);
      }
      for (const z of this.zombies) {
        if (z.row === row) this.drawZombie(ctx, z);
      }
      for (const pea of this.peas) {
        if (pea.row === row) this.drawPea(ctx, pea);
      }
    }

    this.drawLightnings(ctx);
    this.drawSuns(ctx);
    this.drawParticles(ctx);

    if (this.screenFlashTimer > 0) {
      ctx.fillStyle = this.screenFlashColor;
      ctx.globalAlpha = Math.min(0.26, this.screenFlashTimer * 0.75);
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawBackgroundScenery(ctx: CanvasRenderingContext2D): void {
    const bgImg = PVZ_BACKDROP_CACHE.get(this.theme.backdropUrl);
    const hasArt = Boolean(bgImg && bgImg.complete && bgImg.naturalWidth > 0);

    ctx.save();
    if (hasArt && bgImg) {
      // Draw hand-painted PopCap/Pixar garden backdrop filling the full logical stage!
      ctx.drawImage(bgImg, 0, 0, LOGICAL_W, LOGICAL_H);
      // Gentle vignette around edges so plants & zombies stand out sharply
      const vig = ctx.createRadialGradient(LOGICAL_W * 0.5, LOGICAL_H * 0.54, 240, LOGICAL_W * 0.5, LOGICAL_H * 0.54, 680);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(10,16,28,0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle cozy Home porch marker on left edge
      ctx.fillStyle = 'rgba(30, 18, 10, 0.52)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(10, this.gridTop + this.gridH / 2 - 34, 58, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏠', 39, this.gridTop + this.gridH / 2 - 2);
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('HOME', 39, this.gridTop + this.gridH / 2 + 20);
    } else {
      // Fallback painted scenery while image loads
      ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.arc(1015, 64, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(1015, 64, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#14532d';
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.arc(150 + i * 62, this.gridTop - 8, 28 + (i % 2) * 8, Math.PI, 0);
        ctx.fill();
      }

      ctx.fillStyle = this.theme.porchColor;
      ctx.fillRect(0, this.gridTop - 16, this.gridLeft, this.gridH + 36);
      ctx.fillStyle = this.theme.roadColor;
      ctx.fillRect(this.gridLeft + this.gridW, this.gridTop - 10, LOGICAL_W - (this.gridLeft + this.gridW), this.gridH + 24);
    }

    // Ambient fireflies / petals / rain
    for (const d of this.ambientDots) {
      ctx.fillStyle = this.theme.ambientColor;
      ctx.globalAlpha = this.theme.ambientKind === 'rain' ? 0.38 : 0.48 + 0.35 * Math.sin(d.ph);
      if (this.theme.ambientKind === 'rain') {
        ctx.strokeStyle = this.theme.ambientColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + 14);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawLawnGrid(ctx: CanvasRenderingContext2D): void {
    const bgImg = PVZ_BACKDROP_CACHE.get(this.theme.backdropUrl);
    const hasArt = Boolean(bgImg && bgImg.complete && bgImg.naturalWidth > 0);

    ctx.save();
    // Wooden garden frame around the 5x9 planting lawn
    ctx.strokeStyle = hasArt ? 'rgba(254, 240, 138, 0.42)' : 'rgba(15, 23, 42, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(this.gridLeft - 3, this.gridTop - 3, this.gridW + 6, this.gridH + 6, 10);
    ctx.stroke();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = this.gridLeft + c * this.cellW;
        const y = this.gridTop + r * this.cellH;
        const even = (r + c) % 2 === 0;
        if (hasArt) {
          // Subtle alternating translucent grass tiles so painted garden shines through while keeping exact tile precision!
          ctx.fillStyle = even ? 'rgba(255, 255, 255, 0.08)' : 'rgba(6, 48, 24, 0.17)';
          ctx.fillRect(x, y, this.cellW, this.cellH);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, this.cellW - 1, this.cellH - 1);
        } else {
          ctx.fillStyle =
            r % 2 === 0
              ? even
                ? this.theme.grassA
                : this.theme.grassB
              : even
                ? this.theme.grassDarkA
                : this.theme.grassDarkB;
          ctx.fillRect(x, y, this.cellW, this.cellH);
        }

        // Hover preview highlight
        if (r === this.hoverRow && c === this.hoverCol) {
          if (this.plantFoodTargeting) {
            ctx.fillStyle = 'rgba(74, 222, 128, 0.34)';
            ctx.fillRect(x, y, this.cellW, this.cellH);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 2, y + 2, this.cellW - 4, this.cellH - 4);
          } else if (this.shovelActive) {
            ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
            ctx.fillRect(x, y, this.cellW, this.cellH);
          } else if (this.selectedPlant) {
            const occupied = this.plants.some((p) => p.row === r && p.col === c);
            ctx.fillStyle = occupied ? 'rgba(239, 68, 68, 0.28)' : 'rgba(253, 224, 71, 0.28)';
            ctx.fillRect(x, y, this.cellW, this.cellH);
            ctx.strokeStyle = occupied ? '#ef4444' : '#fde047';
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 2, y + 2, this.cellW - 4, this.cellH - 4);
          }
        }
      }
    }
    ctx.restore();
  }

  private drawLawnMowers(ctx: CanvasRenderingContext2D): void {
    for (const m of this.mowers) {
      if (m.used) continue;
      const x = this.gridLeft + m.x * this.cellW + this.cellW / 2;
      const y = this.gridTop + m.row * this.cellH + this.cellH / 2 + 8;
      ctx.save();
      ctx.translate(x, y);
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Mower red body
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-22, -12, 42, 22, 7);
      ctx.fill();
      ctx.stroke();
      // Engine cap
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-10, -20, 18, 9);
      // Handle
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, -8);
      ctx.lineTo(-32, -26);
      ctx.stroke();
      // Wheels
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-12, 11, 8, 0, Math.PI * 2);
      ctx.arc(12, 11, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-12, 11, 3, 0, Math.PI * 2);
      ctx.arc(12, 11, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPlant(ctx: CanvasRenderingContext2D, p: PlantEntity): void {
    const pos = this.cellCenter(p.row, p.col);
    const bob = Math.sin(p.animPhase) * 3.5;
    const stretch = 1 + Math.sin(p.animPhase) * 0.04;

    ctx.save();
    ctx.translate(pos.x, pos.y + 8);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Plant Food glow ring & dramatic scale-up pulse!
    if (p.frenzyShots > 0 || p.plantFoodFlash > 0 || this.plantFoodTargeting) {
      const auraR = 36 + Math.sin(this.elapsed * 12) * 4 + p.plantFoodFlash * 16;
      if (p.frenzyShots > 0 || p.plantFoodFlash > 0) {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
        ctx.beginPath();
        ctx.arc(0, -6, auraR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = p.frenzyShots > 0 || p.plantFoodFlash > 0 ? '#fde047' : '#4ade80';
      ctx.lineWidth = p.plantFoodFlash > 0 ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(0, -6, auraR, 0, Math.PI * 2);
      ctx.stroke();
    }

    const boostScale = p.frenzyShots > 0 ? 1.18 : 1 + p.plantFoodFlash * 0.34;
    ctx.scale((1 / stretch) * boostScale, stretch * boostScale);

    if (p.kind === 'sunflower') {
      // Shaded Stem & lush veined leaves
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(5, 2, 0, -14 + bob);
      ctx.stroke();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 5;
      ctx.stroke();

      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(dir * 14, 15, 14, 7, dir * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(dir * 5, 13);
        ctx.lineTo(dir * 20, 17);
        ctx.stroke();
      }

      // Golden dual-ring petals with radial warmth
      ctx.save();
      ctx.translate(0, -16 + bob);
      const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 34);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(p.animPhase * 0.6) * 0.12);
      for (let i = 0; i < 14; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 14);
        const pg = ctx.createLinearGradient(0, -12, 0, -32);
        pg.addColorStop(0, i % 2 === 0 ? '#f59e0b' : '#ea580c');
        pg.addColorStop(1, i % 2 === 0 ? '#fef08a' : '#facc15');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -21, 6.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Shaded warm brown face + rosy cheeks + glossy eyes
      const fg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 17);
      fg.addColorStop(0, '#b45309');
      fg.addColorStop(1, '#5c2408');
      ctx.fillStyle = fg;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rosy cheeks
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-9, 3, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 3, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glossy eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-5, -3, 3.1, 0, Math.PI * 2);
      ctx.arc(5, -3, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-6, -4, 1.3, 0, Math.PI * 2);
      ctx.arc(4, -4, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Happy smile
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'peashooter' || p.kind === 'snowpea' || p.kind === 'repeater') {
      const hiCol = p.kind === 'snowpea' ? '#e0f2fe' : '#bbf7d0';
      const midCol = p.kind === 'snowpea' ? '#38bdf8' : p.kind === 'repeater' ? '#22c55e' : '#4ade80';
      const deepCol = p.kind === 'snowpea' ? '#0369a1' : p.kind === 'repeater' ? '#14532d' : '#15803d';
      const darkCol = p.kind === 'snowpea' ? '#0c4a6e' : '#052e16';
      const recoilX = -p.recoil * 7.5;

      // Lush leafy base + curved shaded stem
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(dir * 15, 17, 15, 7, dir * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 9.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 19);
      ctx.quadraticCurveTo(-5, 4, recoilX * 0.4, -9 + bob);
      ctx.stroke();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 5.5;
      ctx.stroke();

      // 3D Shaded Head
      ctx.save();
      ctx.translate(recoilX, -17 + bob);
      // Back leaf crest / frost crystal spikes
      if (p.kind === 'snowpea') {
        ctx.fillStyle = '#bae6fd';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.8;
        for (const oy of [-9, 0, 8]) {
          ctx.beginPath();
          ctx.moveTo(-14, oy - 3);
          ctx.lineTo(-30, oy - 6);
          ctx.lineTo(-16, oy + 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-18, -7, 11, 5.5, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (p.kind === 'repeater') {
          ctx.beginPath();
          ctx.ellipse(-19, 3, 11, 5.5, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Spherical radial head gradient
      const hg = ctx.createRadialGradient(-7, -8, 3, -2, 0, 21);
      hg.addColorStop(0, hiCol);
      hg.addColorStop(0.55, midCol);
      hg.addColorStop(1, deepCol);
      ctx.fillStyle = hg;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-2, 0, 18.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flared trumpet snout cannon with rim lip
      const sg = ctx.createLinearGradient(10, -11, 10, 11);
      sg.addColorStop(0, hiCol);
      sg.addColorStop(0.45, midCol);
      sg.addColorStop(1, deepCol);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(10, -8);
      ctx.lineTo(27, -12);
      ctx.lineTo(27, 12);
      ctx.lineTo(10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.ellipse(26.5, 0, 4.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hiCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glossy highlight arc on top-left of head
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(-8, -9, 6, 3.5, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Expressive glossy eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(4, -5, 4.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(2.8, -7, 1.8, 0, Math.PI * 2);
      ctx.fill();
      if (p.kind === 'repeater') {
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, -13);
        ctx.lineTo(11, -8);
        ctx.stroke();
      }
      ctx.restore();
    } else if (p.kind === 'wallnut') {
      const hpRatio = p.hp / p.maxHp;
      ctx.save();
      ctx.translate(0, -4 + bob * 0.4);
      const wg = ctx.createRadialGradient(-9, -12, 4, 0, 0, 32);
      if (p.armored) {
        wg.addColorStop(0, '#fef08a');
        wg.addColorStop(0.55, '#f59e0b');
        wg.addColorStop(1, '#92400e');
      } else {
        wg.addColorStop(0, '#f59e0b');
        wg.addColorStop(0.55, '#b45309');
        wg.addColorStop(1, '#6b2e07');
      }
      ctx.fillStyle = wg;
      ctx.strokeStyle = p.armored ? '#fef08a' : '#451a03';
      ctx.lineWidth = p.armored ? 3.8 : 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy shell highlight & organic nut dimples
      ctx.fillStyle = 'rgba(255,255,255,0.26)';
      ctx.beginPath();
      ctx.ellipse(-8, -12, 7, 12, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Cracks + Band-aid when damaged
      if (hpRatio < 0.65) {
        ctx.strokeStyle = '#3b1502';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(10, -20);
        ctx.lineTo(3, -10);
        ctx.lineTo(11, -3);
        ctx.lineTo(6, 5);
        ctx.stroke();
      }
      if (hpRatio < 0.38) {
        ctx.save();
        ctx.translate(-9, -15);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#fde68a';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-8, -3.5, 16, 7);
        ctx.strokeRect(-8, -3.5, 16, 7);
        ctx.restore();
      }
      // Expressive PopCap eyes
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-7, -3, 5, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(7, -3, 5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6, -3, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-7, -4.2, 1, 0, Math.PI * 2);
      ctx.arc(7, -4.2, 1, 0, Math.PI * 2);
      ctx.fill();
      // Mouth changes with HP
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (hpRatio > 0.5) {
        ctx.arc(0, 8, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      } else {
        ctx.arc(0, 15, 6, 1.15 * Math.PI, 1.85 * Math.PI);
      }
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'cherrybomb') {
      const pulse = 1 + (0.65 - (p.explodeTimer || 0)) * 0.72;
      ctx.save();
      ctx.scale(pulse, pulse);
      // Red explosion danger ring
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 2, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -2);
      ctx.quadraticCurveTo(0, -32, 13, 0);
      ctx.stroke();
      for (const cx of [-13, 13]) {
        const cg = ctx.createRadialGradient(cx - 4, 1, 2, cx, 6, 16);
        cg.addColorStop(0, '#fda4af');
        cg.addColorStop(0.45, '#e11d48');
        cg.addColorStop(1, '#881337');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, 6, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Fierce eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx - 4, 4, 3.2, 0, Math.PI * 2);
        ctx.arc(cx + 4, 4, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx - 4, 4, 1.6, 0, Math.PI * 2);
        ctx.arc(cx + 4, 4, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Plant HP bar (only when damaged)
    if (p.hp < p.maxHp && p.kind !== 'cherrybomb') {
      const bw = 46;
      const ratio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      ctx.fillRect(-bw / 2, 24, bw, 6);
      ctx.fillStyle = ratio > 0.45 ? '#22c55e' : '#ef4444';
      ctx.fillRect(-bw / 2 + 1, 25, (bw - 2) * ratio, 4);
    }

    ctx.restore();
  }

  private drawZombie(ctx: CanvasRenderingContext2D, z: ZombieEntity): void {
    const pos = this.zombieScreenPos(z);
    const isBoss = z.kind === 'boss';
    const sc = isBoss ? 1.48 : 1;
    const wobble = Math.sin(z.animPhase) * 0.09;
    const stepY = Math.abs(Math.sin(z.animPhase)) * 4;

    ctx.save();
    ctx.translate(pos.x, pos.y + 8 - stepY);
    ctx.scale(sc, sc);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 24 + stepY / sc, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(wobble);

    // Legs
    const legSwing = Math.sin(z.animPhase) * 7;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(-7 - legSwing, 23);
    ctx.moveTo(5, 6);
    ctx.lineTo(7 + legSwing, 23);
    ctx.stroke();

    // Boss Royal Cape
    if (isBoss) {
      ctx.fillStyle = '#7e22ce';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.quadraticCurveTo(28, 4, 24, 22);
      ctx.lineTo(4, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Coat / Torso with 3D gradient & collar lapels
    const coatGrad = ctx.createLinearGradient(-14, -14, 14, 12);
    if (z.hitFlash > 0) {
      coatGrad.addColorStop(0, '#ffffff');
      coatGrad.addColorStop(1, '#e2e8f0');
    } else if (z.slowTimer > 0) {
      coatGrad.addColorStop(0, '#7dd3fc');
      coatGrad.addColorStop(1, '#0284c7');
    } else if (isBoss) {
      coatGrad.addColorStop(0, '#7e22ce');
      coatGrad.addColorStop(1, '#3b0764');
    } else {
      coatGrad.addColorStop(0, '#64748b');
      coatGrad.addColorStop(1, '#334155');
    }
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 26, 7);
    ctx.fill();
    ctx.stroke();

    // White collar + crimson tie
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(0, -4);
    ctx.lineTo(8, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2.5, -10);
    ctx.lineTo(2.5, -10);
    ctx.lineTo(3.5, 5);
    ctx.lineTo(0, 9.5);
    ctx.lineTo(-3.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reaching arms with sleeve + zombie hand
    ctx.strokeStyle = z.slowTimer > 0 ? '#7dd3fc' : '#475569';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-22, -6 + Math.sin(z.animPhase * 1.3) * 4);
    ctx.stroke();
    ctx.fillStyle = z.slowTimer > 0 ? '#93c5fd' : '#86efac';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-25, -6 + Math.sin(z.animPhase * 1.3) * 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flag for Flag Leader
    if (z.kind === 'flag') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(-22, -54);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-22, -54);
      ctx.lineTo(4, -45);
      ctx.lineTo(-22, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Dimensional Shaded Head
    const headGrad = ctx.createRadialGradient(-5, -30, 3, 0, -25, 18);
    if (z.hitFlash > 0) {
      headGrad.addColorStop(0, '#ffffff');
      headGrad.addColorStop(1, '#e2e8f0');
    } else if (z.slowTimer > 0) {
      headGrad.addColorStop(0, '#e0f2fe');
      headGrad.addColorStop(1, '#38bdf8');
    } else {
      headGrad.addColorStop(0, '#bbf7d0');
      headGrad.addColorStop(0.6, '#86efac');
      headGrad.addColorStop(1, '#4d7c0f');
    }
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -25, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Goofy mismatched PopCap eyes + highlights
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-6, -27, 5.4, 0, Math.PI * 2);
    ctx.arc(4.5, -27, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isBoss ? '#ef4444' : '#0f172a';
    ctx.beginPath();
    ctx.arc(-7, -27, 2.4, 0, Math.PI * 2);
    ctx.arc(3.5, -27, 2, 0, Math.PI * 2);
    ctx.fill();

    // Animated mouth + tooth
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.roundRect(-8, -19, 13, z.biting ? 6 : 4, 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-5, -19, 3, 2.5);
    ctx.fillRect(0, -19, 3, 2.5);

    // Hat / Armor (Shaded Cone with stripe, Metallic Bucket with shine, Boss Jeweled Crown)
    if (z.kind === 'cone' && z.hp > z.maxHp * 0.45) {
      const cg = ctx.createLinearGradient(-14, -48, 14, -48);
      cg.addColorStop(0, '#fdba74');
      cg.addColorStop(0.5, '#f97316');
      cg.addColorStop(1, '#c2410c');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-15, -36);
      ctx.lineTo(15, -36);
      ctx.lineTo(2, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White reflective road-cone stripe
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.moveTo(-9, -45);
      ctx.lineTo(9, -45);
      ctx.lineTo(7, -51);
      ctx.lineTo(-6, -51);
      ctx.closePath();
      ctx.fill();
    } else if (z.kind === 'bucket' && z.hp > z.maxHp * 0.35) {
      const bg = ctx.createLinearGradient(-15, -45, 15, -45);
      bg.addColorStop(0, '#e2e8f0');
      bg.addColorStop(0.45, '#94a3b8');
      bg.addColorStop(1, '#475569');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-16, -55, 32, 23, 4);
      ctx.fill();
      ctx.stroke();
      // Specular metallic glint
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-10, -51, 4, 15);
    } else if (isBoss) {
      const crg = ctx.createLinearGradient(-16, -58, 16, -38);
      crg.addColorStop(0, '#fef08a');
      crg.addColorStop(0.5, '#facc15');
      crg.addColorStop(1, '#ca8a04');
      ctx.fillStyle = crg;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-16, -38);
      ctx.lineTo(-13, -55);
      ctx.lineTo(-5, -44);
      ctx.lineTo(0, -60);
      ctx.lineTo(5, -44);
      ctx.lineTo(13, -55);
      ctx.lineTo(16, -38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -44, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Glowing Word Shield bubble + overhead Lesson Word Tag on EVERY zombie!
    if (z.shielded) {
      ctx.save();
      const pulse = 0.72 + 0.25 * Math.sin(this.elapsed * 7);
      ctx.strokeStyle = isBoss ? `rgba(250, 204, 21, ${pulse})` : `rgba(56, 189, 248, ${pulse})`;
      ctx.fillStyle = isBoss ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y - 8, isBoss ? 58 : 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Clickable pill label featuring the zombie's exact lesson word (clamped width <= 185px!)
      const maxPillW = 185;
      const wLabel = z.wordEn ? ` ${z.wordEn}` : '';
      let label = isBoss ? `⚡ 破BOSS盾:${wLabel}` : `🛡️ 破盾:${wLabel}`;
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      while (ctx.measureText(label).width + 16 > maxPillW && label.length > 10) {
        label = `${label.slice(0, -2)}…`;
      }
      const tw = Math.min(maxPillW, ctx.measureText(label).width + 16);
      const lx = Math.min(LOGICAL_W - tw / 2 - 8, Math.max(tw / 2 + 8, pos.x));
      const ly = pos.y - (isBoss ? 88 : 64);
      ctx.fillStyle = isBoss ? '#b45309' : '#0284c7';
      ctx.strokeStyle = isBoss ? '#fef08a' : '#bae6fd';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx, ly + 4);
      ctx.restore();
    } else if (z.wordEn) {
      // Every non-shielded zombie wears a sleek, bounded Lesson Word Tag (max 176px to prevent row overlaps!)
      ctx.save();
      const maxTagW = 176;
      const emoji = z.wordEmoji || '📖';
      let tag = z.showZhTag && z.wordZh ? `${emoji} ${z.wordEn} · ${z.wordZh}` : `${emoji} ${z.wordEn}`;
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      if (ctx.measureText(tag).width + 14 > maxTagW) {
        tag = `${emoji} ${z.wordEn}`;
        ctx.font = 'bold 11px system-ui, sans-serif';
      }
      while (ctx.measureText(tag).width + 14 > maxTagW && tag.length > 8) {
        tag = `${tag.slice(0, -2)}…`;
      }
      const tw = Math.min(maxTagW, ctx.measureText(tag).width + 14);
      const lx = Math.min(LOGICAL_W - tw / 2 - 6, Math.max(tw / 2 + 6, pos.x));
      const ly = pos.y - (isBoss ? 86 : 60);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(lx - tw / 2, ly - 10, tw, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.textAlign = 'center';
      ctx.fillText(tag, lx, ly + 4);
      ctx.restore();
    }

    // HP Bar
    const bw = isBoss ? 78 : 44;
    const bh = isBoss ? 8 : 5;
    const by = pos.y - (isBoss ? 68 : 48);
    const ratio = Math.max(0, Math.min(1, z.hp / z.maxHp));
    ctx.fillStyle = 'rgba(15,23,42,0.8)';
    ctx.fillRect(pos.x - bw / 2, by, bw, bh);
    ctx.fillStyle = isBoss ? '#f43f5e' : '#fb923c';
    ctx.fillRect(pos.x - bw / 2 + 1, by + 1, (bw - 2) * ratio, bh - 2);
  }

  private drawPea(ctx: CanvasRenderingContext2D, pea: PeaEntity): void {
    const x = this.gridLeft + pea.x * this.cellW + this.cellW / 2;
    const y = this.gridTop + pea.row * this.cellH + this.cellH / 2 - 8;
    ctx.save();
    ctx.fillStyle = pea.fire ? '#fb923c' : pea.icy ? '#38bdf8' : '#4ade80';
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(x, y, pea.radius * 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, y, pea.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, pea.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSuns(ctx: CanvasRenderingContext2D): void {
    for (const s of this.suns) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(this.elapsed * 1.4);
      // Outer glowing rays
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, s.radius + 9 + Math.sin(this.elapsed * 6) * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 10);
        ctx.beginPath();
        ctx.moveTo(-6, -s.radius + 4);
        ctx.lineTo(0, -s.radius - 7);
        ctx.lineTo(6, -s.radius + 4);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius - 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(-this.elapsed * 1.4);
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`+${s.value}`, 0, 5);
      ctx.restore();
    }
  }

  private drawLightnings(ctx: CanvasRenderingContext2D): void {
    for (const l of this.lightnings) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, l.life * 2.2);
      ctx.strokeStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(l.x + 12, 0);
      ctx.lineTo(l.x - 18, l.y * 0.35);
      ctx.lineTo(l.x + 16, l.y * 0.65);
      ctx.lineTo(l.x, l.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      if (pt.text) {
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.strokeText(pt.text, pt.x, pt.y);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
