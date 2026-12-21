// Rampage Rush (狂暴大冲关 / Vampire-Survivors style) 2D Canvas Roguelike Engine
// Auto-aiming horde combat + PAUSED Level-Up 3-Choice ("Take All 3" / "Reroll Epic" / "Nova" / "Revive" = Learn English!)

import type { BoostRewardType } from '../../shared/protocol.js';
import { getUnitDef, getUnitLevelDef, type LevelId, type UnitId } from '../data/curriculum.js';
import { speech } from '../learning/wordEngine.js';
import { sfx } from './sfx.js';

export type RogueSkillId = 'blaster' | 'orbit' | 'lightning' | 'frost' | 'magnet' | 'vitality';

export interface RogueUpgradeChoice {
  skillId: RogueSkillId;
  emoji: string;
  nameZh: string;
  nameEn: string;
  nextLevel: number;
  levelsGained: number;
  rarity: 'common' | 'rare' | 'epic';
  descZh: string;
}

interface RogueTheme {
  heroNameZh: string;
  heroEmoji: string;
  heroColor: string;
  capeColor: string;
  weaponNameZh: string;
  backdropUrl: string;
  arenaBg: string;
  arenaGrid: string;
  borderColor: string;
  bossNameZh: string;
  enemyColors: [string, string, string];
  propEmoji: string;
}

interface EnemyEntity {
  id: number;
  kind: 'minion' | 'fast' | 'elite' | 'boss';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  speed: number;
  dmg: number;
  xpValue: number;
  hitFlash: number;
  slowTimer: number;
  animPhase: number;
  wordId?: string;
  wordEn?: string;
  wordZh?: string;
  bossDashCooldown?: number;
  bossTelegraphTimer?: number;
  bossDashDirX?: number;
  bossDashDirY?: number;
}

interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  pierce: number;
  life: number;
  color: string;
  hitIds: Set<number>;
}

interface XpGemEntity {
  id: number;
  x: number;
  y: number;
  value: number;
  color: string;
  magnetized: boolean;
}

interface ChestEntity {
  id: number;
  x: number;
  y: number;
  pulse: number;
  retriggerCooldown: number;
  awaitWalkOff?: boolean;
  wordId?: string;
  wordEn?: string;
  wordZh?: string;
}

interface RingFx {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

interface BoltFx {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  color: string;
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

export interface RogueHudSnapshot {
  unitId: UnitId;
  levelId: LevelId;
  lessonTitle: string;
  heroNameZh: string;
  hp: number;
  maxHp: number;
  heroLevel: number;
  xp: number;
  xpNext: number;
  kills: number;
  elapsedSec: number;
  bossSpawnSec: number;
  bossActive: boolean;
  bossNameZh: string;
  bossHp: number;
  bossMaxHp: number;
  novaCooldown: number;
  skills: Record<RogueSkillId, number>;
  levelUpChoices: RogueUpgradeChoice[] | null;
  revivePromptOpen: boolean;
  bannerText: string;
  bannerColor: string;
  paused: boolean;
}

export interface RogueCallbacks {
  onHudUpdate: (hud: RogueHudSnapshot) => void;
  onRequestWordBoost: (rewardType: BoostRewardType, label: string, maxChapter?: number, forcedWordId?: string) => void;
  onLevelComplete: () => void;
}

const LOGICAL_W = 1120;
const LOGICAL_H = 630;
const ARENA_W = 2100;
const ARENA_H = 1400;
const ROGUE_BACKDROP_CACHE = new Map<string, HTMLImageElement>();

const SKILL_META: Record<
  RogueSkillId,
  { emoji: string; nameZh: string; nameEn: string; descByLv: (lv: number) => string }
> = {
  blaster: {
    emoji: '🔱',
    nameZh: '连发圣弹',
    nameEn: 'Multi-Blaster',
    descByLv: (lv) => `自动连射 +${Math.min(6, lv)} 发，伤害与穿透大幅提升`
  },
  orbit: {
    emoji: '🔥',
    nameZh: '风火圣环',
    nameEn: 'Orbit Blades',
    descByLv: (lv) => `${Math.min(6, 1 + lv)} 颗火轮高速环绕护身，近身秒怪`
  },
  lightning: {
    emoji: '⚡',
    nameZh: '九霄神雷',
    nameEn: 'Sky Thunder',
    descByLv: (lv) => `定时召唤 ${Math.min(6, 1 + lv)} 道天雷范围劈怪`
  },
  frost: {
    emoji: '❄️',
    nameZh: '寒冰冲击波',
    nameEn: 'Frost Nova',
    descByLv: (lv) => `周期爆发冰霜环，减速怪物 50% (Lv.${lv})`
  },
  magnet: {
    emoji: '🧲',
    nameZh: '超能磁铁·疾风',
    nameEn: 'Turbo Magnet',
    descByLv: (lv) => `经验吸取范围 +35%，移动速度更快 (Lv.${lv})`
  },
  vitality: {
    emoji: '❤️',
    nameZh: '金刚不坏·回血',
    nameEn: 'Titan Heart',
    descByLv: (lv) => `生命上限 +35，立即回血 +50 并持续再生 (Lv.${lv})`
  }
};

function getRogueTheme(unitId: UnitId, levelId: LevelId): RogueTheme {
  if (unitId === 'g5a_u3') {
    const bgPalette = ['#113026', '#16382b', '#0f2d2e', '#1a3628'];
    return {
      heroNameZh: '环保超人',
      heroEmoji: '♻️',
      heroColor: '#34d399',
      capeColor: '#059669',
      weaponNameZh: '净化飞镖',
      backdropUrl: '/art/rogue-arena-u3.jpg',
      arenaBg: bgPalette[(levelId - 1) % bgPalette.length],
      arenaGrid: 'rgba(110, 231, 183, 0.08)',
      borderColor: '#34d399',
      bossNameZh: '污染大魔王',
      enemyColors: ['#a855f7', '#84cc16', '#f97316'],
      propEmoji: '🌳'
    };
  }
  if (unitId === 'g5a_u7') {
    const bgPalette = ['#133b2e', '#1e3a5f', '#1c3454', '#262356'];
    return {
      heroNameZh: '奥运冠军',
      heroEmoji: '🏅',
      heroColor: '#38bdf8',
      capeColor: '#eab308',
      weaponNameZh: '冠军飞羽',
      backdropUrl: '/art/rogue-arena-u7.jpg',
      arenaBg: bgPalette[(levelId - 1) % bgPalette.length],
      arenaGrid: 'rgba(186, 230, 253, 0.09)',
      borderColor: '#38bdf8',
      bossNameZh: '冰雪巨兽王',
      enemyColors: ['#f43f5e', '#38bdf8', '#fb923c'],
      propEmoji: '🏆'
    };
  }
  // Default: Unit 1 西游功夫 (Wukong!)
  const bgPalette = ['#231942', '#3b1c24', '#1a2b34', '#2c1e16'];
  return {
    heroNameZh: '齐天大圣·悟空',
    heroEmoji: '🐒',
    heroColor: '#fbbf24',
    capeColor: '#ef4444',
    weaponNameZh: '金箍神弹',
    backdropUrl: '/art/rogue-arena-u1.jpg',
    arenaBg: bgPalette[(levelId - 1) % bgPalette.length],
    arenaGrid: 'rgba(253, 224, 71, 0.07)',
    borderColor: '#f59e0b',
    bossNameZh: '牛魔妖王 Boss',
    enemyColors: ['#a855f7', '#fb7185', '#f97316'],
    propEmoji: '🍑'
  };
}

export class RoguelikeGameEngine {
  private mount: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: RogueCallbacks;

  private unitId: UnitId = 'g5a_u1';
  private levelId: LevelId = 1;
  private theme: RogueTheme = getRogueTheme('g5a_u1', 1);

  private running = false;
  private paused = false;
  private completed = false;
  private revivePromptOpen = false;
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsed = 0;
  private hudSyncTimer = 0;
  private victoryDelayTimer = -1;

  private nextId = 1;
  private heroX = ARENA_W / 2;
  private heroY = ARENA_H / 2;
  private heroFacingX = 1;
  private heroFacingY = 0;
  private heroHp = 120;
  private heroMaxHp = 120;
  private heroInvuln = 0;
  private heroAnim = 0;

  private heroLevel = 1;
  private xp = 0;
  private xpNext = 24;
  private kills = 0;

  private bossSpawnSec = 105;
  private bossSpawned = false;
  private swarmRingTriggered = false;
  private eliteSpawnedCount = 0;
  private spawnTimer = 0.8;

  private fireTimer = 0;
  private lightningTimer = 2.6;
  private frostTimer = 3.8;
  private orbitAngle = 0;
  private orbitHitTick = 0;
  private novaCooldown = 0;

  private skills: Record<RogueSkillId, number> = {
    blaster: 1,
    orbit: 0,
    lightning: 0,
    frost: 0,
    magnet: 0,
    vitality: 0
  };

  private levelUpChoices: RogueUpgradeChoice[] | null = null;
  private pendingChest: ChestEntity | null = null;

  private enemies: EnemyEntity[] = [];
  private bullets: BulletEntity[] = [];
  private gems: XpGemEntity[] = [];
  private chests: ChestEntity[] = [];
  private rings: RingFx[] = [];
  private bolts: BoltFx[] = [];
  private particles: Particle[] = [];
  private props: Array<{ x: number; y: number; s: number }> = [];
  private wordCycleIdx = 0;

  private keys = new Set<string>();
  private pointerTarget: { x: number; y: number; active: boolean } = { x: 0, y: 0, active: false };
  private shakeTimer = 0;
  private bannerText = '';
  private bannerColor = '#fde047';
  private bannerTimer = 0;

  private handleResizeBound: () => void;
  private handleKeyDownBound: (e: KeyboardEvent) => void;
  private handleKeyUpBound: (e: KeyboardEvent) => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerUpBound: () => void;

  constructor(mount: HTMLElement, cb: RogueCallbacks) {
    this.mount = mount;
    this.cb = cb;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'arcade-canvas rogue-canvas';
    this.ctx = this.canvas.getContext('2d')!;
    this.mount.innerHTML = '';
    this.mount.appendChild(this.canvas);

    this.handleResizeBound = () => this.resize();
    this.handleKeyDownBound = (e) => {
      if (!this.running || this.paused) return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this.keys.add(e.code);
      }
      if (e.code === 'Space' && !this.levelUpChoices && !this.revivePromptOpen) {
        e.preventDefault();
        this.triggerNovaBlast();
      }
    };
    this.handleKeyUpBound = (e) => {
      this.keys.delete(e.code);
    };
    this.handlePointerDownBound = (e) => {
      if (!this.running || this.paused || e.button !== 0) return;
      sfx.unlock();
      this.pointerTarget.active = true;
      this.updatePointerPos(e);
    };
    this.handlePointerMoveBound = (e) => {
      if (!this.pointerTarget.active) return;
      this.updatePointerPos(e);
    };
    this.handlePointerUpBound = () => {
      this.pointerTarget.active = false;
    };

    window.addEventListener('resize', this.handleResizeBound);
    window.addEventListener('keydown', this.handleKeyDownBound);
    window.addEventListener('keyup', this.handleKeyUpBound);
    this.canvas.addEventListener('pointerdown', this.handlePointerDownBound);
    window.addEventListener('pointermove', this.handlePointerMoveBound);
    window.addEventListener('pointerup', this.handlePointerUpBound);
    this.resize();
  }

  public destroy(): void {
    this.stop();
    window.removeEventListener('resize', this.handleResizeBound);
    window.removeEventListener('keydown', this.handleKeyDownBound);
    window.removeEventListener('keyup', this.handleKeyUpBound);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDownBound);
    window.removeEventListener('pointermove', this.handlePointerMoveBound);
    window.removeEventListener('pointerup', this.handlePointerUpBound);
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    this.keys.clear();
    this.pointerTarget.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.keys.clear();
      this.pointerTarget.active = false;
    } else {
      this.lastFrameMs = performance.now();
    }
    this.emitHud();
  }

  public resumeFromCancelledWordBoost(): void {
    if (this.pendingChest) {
      // P1-1 Fix: Restore the chest back onto the ground; require walking off it before re-triggering!
      this.pendingChest.retriggerCooldown = 1.2;
      this.pendingChest.awaitWalkOff = true;
      this.chests.push(this.pendingChest);
      this.pendingChest = null;
    }
    if (this.revivePromptOpen || this.levelUpChoices || this.completed) {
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

  public startLevel(unitId: UnitId, levelId: LevelId): void {
    this.stop();
    this.unitId = unitId;
    this.levelId = levelId;
    this.theme = getRogueTheme(unitId, levelId);
    this.running = true;
    this.paused = false;
    this.completed = false;
    this.revivePromptOpen = false;
    this.elapsed = 0;
    this.hudSyncTimer = 0;
    this.victoryDelayTimer = -1;

    this.heroX = ARENA_W / 2;
    this.heroY = ARENA_H / 2;
    this.heroFacingX = 1;
    this.heroFacingY = 0;
    this.heroMaxHp = 120;
    this.heroHp = 120;
    this.heroInvuln = 1.5;
    this.heroLevel = 1;
    this.xp = 0;
    this.xpNext = 22;
    this.kills = 0;

    // Punchy 2.5 - 3.5 minute arcade rush culminating in Boss showdown!
    this.bossSpawnSec = levelId >= 3 ? 115 : 95;
    this.bossSpawned = false;
    this.swarmRingTriggered = false;
    this.eliteSpawnedCount = 0;
    this.spawnTimer = 0.6;
    this.fireTimer = 0.2;
    this.lightningTimer = 2.5;
    this.frostTimer = 3.5;
    this.orbitAngle = 0;
    this.novaCooldown = 0;

    this.skills = {
      blaster: 1,
      orbit: 1, // Start with 2 mini orbit orbs too so it feels instantly juicy!
      lightning: 0,
      frost: 0,
      magnet: 0,
      vitality: 0
    };
    this.levelUpChoices = null;
    this.pendingChest = null;

    this.enemies = [];
    this.bullets = [];
    this.gems = [];
    this.chests = [];
    this.rings = [];
    this.bolts = [];
    this.particles = [];

    // Decorative landmark props around the arena
    this.props = Array.from({ length: 24 }, () => ({
      x: 160 + Math.random() * (ARENA_W - 320),
      y: 160 + Math.random() * (ARENA_H - 320),
      s: 0.8 + Math.random() * 0.5
    }));

    this.resize();
    this.preloadBackdrop(this.theme.backdropUrl);
    this.wordCycleIdx = 0;
    const lv = getUnitLevelDef(unitId, levelId);
    this.showBanner(`⚡ ${lv.titleZh} · WASD/鼠标走位，升级背词全都要！`, '#fde047', 3.4);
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

  // ==================== PLAYER LEVEL-UP & ZERO-AD LEARNING ACTIONS ====================

  public pickFreeUpgrade(index: number): void {
    if (!this.running || !this.levelUpChoices || this.victoryDelayTimer >= 0 || this.completed) return;
    const choice = this.levelUpChoices[index];
    if (!choice) return;
    this.applyUpgradeChoice(choice);
    this.levelUpChoices = null;
    this.paused = false;
    this.lastFrameMs = performance.now();
    sfx.playUpgrade();
    this.emitHud();
  }

  public triggerTakeAllUpgrades(): void {
    if (!this.running || !this.levelUpChoices || this.victoryDelayTimer >= 0 || this.completed) return;
    this.cb.onRequestWordBoost(
      'rogue_take_all',
      '🌟 TAKE ALL 3 UPGRADES! (1 WORD CHECK · FREE!)',
      Math.min(4, Math.ceil(this.heroLevel / 2))
    );
  }

  public triggerRerollEpicUpgrades(): void {
    if (!this.running || !this.levelUpChoices || this.victoryDelayTimer >= 0 || this.completed) return;
    this.cb.onRequestWordBoost(
      'rogue_reroll',
      '🎲 REROLL GOLDEN EPIC SKILLS! (1 WORD CHECK)',
      Math.min(4, Math.ceil(this.heroLevel / 2))
    );
  }

  public triggerNovaBlast(): void {
    if (!this.running || this.paused || this.levelUpChoices || this.revivePromptOpen || this.victoryDelayTimer >= 0 || this.completed) return;
    if (this.novaCooldown > 0) return;
    this.paused = true;
    this.keys.clear();
    this.emitHud();
    this.cb.onRequestWordBoost('rogue_nova', '💥 FULL-SCREEN NOVA BLAST! (1 WORD CHECK)', 4);
  }

  public triggerReviveWordCheck(): void {
    if (!this.running || !this.revivePromptOpen) return;
    this.cb.onRequestWordBoost('rogue_revive', '❤️ FULL HP REVIVE + 4s SHIELD! (1 WORD CHECK)', 4);
  }

  public applyWordReward(rewardType: BoostRewardType, wordEn: string): void {
    if (!this.running) return;

    if (rewardType === 'rogue_take_all' && this.levelUpChoices) {
      for (const ch of this.levelUpChoices) {
        this.applyUpgradeChoice(ch);
      }
      this.levelUpChoices = null;
      sfx.playVictory();
      this.shakeTimer = 0.25;
      this.rings.push({
        x: this.heroX,
        y: this.heroY,
        r: 20,
        maxR: 280,
        color: '#fde047',
        life: 0.55,
        maxLife: 0.55
      });
      this.showBanner(`🌟 ALL 3 SKILLS UNLOCKED! (${wordEn})`, '#fde047', 2.6);
      this.paused = false;
      this.lastFrameMs = performance.now();
      this.emitHud();
      return;
    }

    if (rewardType === 'rogue_reroll' && this.levelUpChoices) {
      // Reroll into supercharged EPIC (+2 levels) cards and stay in level-up picker!
      this.levelUpChoices = this.rollUpgradeChoices(true);
      sfx.playLevelUp();
      this.showBanner(`🎲 GOLDEN EPIC SKILLS ROLLED! (${wordEn})`, '#fbbf24', 2.2);
      this.paused = true;
      this.emitHud();
      return;
    }

    if (rewardType === 'rogue_chest') {
      this.pendingChest = null;
      // Super Evolution Chest: +1 to 2 skills + vacuum all XP gems + heal 45!
      const pool: RogueSkillId[] = ['blaster', 'orbit', 'lightning', 'frost'];
      pool.sort(() => Math.random() - 0.5);
      for (const sid of pool.slice(0, 2)) {
        this.skills[sid] = Math.min(8, this.skills[sid] + 1);
      }
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 50);
      for (const g of this.gems) g.magnetized = true;
      sfx.playVictory();
      this.shakeTimer = 0.3;
      this.rings.push({
        x: this.heroX,
        y: this.heroY,
        r: 24,
        maxR: 340,
        color: '#facc15',
        life: 0.6,
        maxLife: 0.6
      });
      this.showBanner(`🎁 SUPER CHEST EVOLUTION + MAGNET VACUUM! (${wordEn})`, '#facc15', 2.8);
      this.paused = false;
      this.lastFrameMs = performance.now();
      this.emitHud();
      return;
    }

    if (rewardType === 'rogue_nova') {
      this.novaCooldown = 8;
      sfx.playExplosion();
      this.shakeTimer = 0.45;
      this.rings.push({
        x: this.heroX,
        y: this.heroY,
        r: 28,
        maxR: 540,
        color: '#38bdf8',
        life: 0.65,
        maxLife: 0.65
      });
      for (const e of this.enemies) {
        const dx = e.x - this.heroX;
        const dy = e.y - this.heroY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 620) {
          const dmg = e.kind === 'boss' ? 240 : 320;
          e.hp -= dmg;
          e.hitFlash = 0.35;
          e.x += (dx / dist) * (e.kind === 'boss' ? 85 : 170);
          e.y += (dy / dist) * (e.kind === 'boss' ? 85 : 170);
          this.spawnFloatingText(e.x, e.y - 20, `💥 -${dmg}`, '#38bdf8');
        }
      }
      this.showBanner(`💥 NOVA BLAST CLEARED THE SCREEN! (${wordEn})`, '#38bdf8', 2.5);
      this.paused = false;
      this.lastFrameMs = performance.now();
      this.emitHud();
      return;
    }

    if (rewardType === 'rogue_revive') {
      this.revivePromptOpen = false;
      this.heroHp = this.heroMaxHp;
      this.heroInvuln = 4.2;
      sfx.playVictory();
      this.shakeTimer = 0.38;
      this.rings.push({
        x: this.heroX,
        y: this.heroY,
        r: 20,
        maxR: 420,
        color: '#4ade80',
        life: 0.6,
        maxLife: 0.6
      });
      for (const e of this.enemies) {
        const dx = e.x - this.heroX;
        const dy = e.y - this.heroY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 420) {
          e.x += (dx / dist) * 220;
          e.y += (dy / dist) * 220;
        }
      }
      this.showBanner(`❤️ FULL REVIVE + 4s GOLDEN SHIELD! (${wordEn})`, '#4ade80', 2.8);
      this.paused = false;
      this.lastFrameMs = performance.now();
      this.emitHud();
    }
  }

  private applyUpgradeChoice(choice: RogueUpgradeChoice): void {
    this.skills[choice.skillId] = Math.min(8, this.skills[choice.skillId] + choice.levelsGained);
    if (choice.skillId === 'vitality') {
      this.heroMaxHp += 35 * choice.levelsGained;
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 55 * choice.levelsGained);
    }
  }

  private rollUpgradeChoices(epicBoost = false): RogueUpgradeChoice[] {
    const allIds: RogueSkillId[] = ['blaster', 'orbit', 'lightning', 'frost', 'magnet', 'vitality'];
    const shuffled = [...allIds].sort(() => Math.random() - 0.5).slice(0, 3);
    return shuffled.map((sid, idx) => {
      const meta = SKILL_META[sid];
      const curLv = this.skills[sid];
      const gained = epicBoost ? 2 : idx === 0 && Math.random() < 0.35 ? 2 : 1;
      const rarity: 'common' | 'rare' | 'epic' = epicBoost ? 'epic' : gained >= 2 ? 'rare' : 'common';
      return {
        skillId: sid,
        emoji: meta.emoji,
        nameZh: meta.nameZh,
        nameEn: meta.nameEn,
        nextLevel: curLv + gained,
        levelsGained: gained,
        rarity,
        descZh: meta.descByLv(curLv + gained)
      };
    });
  }

  // ==================== SIMULATION LOOP ====================

  private update(dt: number): void {
    this.elapsed += dt;
    this.hudSyncTimer += dt;
    this.heroAnim += dt * 7;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.heroInvuln > 0) this.heroInvuln = Math.max(0, this.heroInvuln - dt);
    if (this.novaCooldown > 0) this.novaCooldown = Math.max(0, this.novaCooldown - dt);
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.bannerText = '';
    }

    // Passive vitality regen
    if (this.skills.vitality > 0 && this.heroHp < this.heroMaxHp) {
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + this.skills.vitality * 1.4 * dt);
    }

    // Victory fanfare delay -> Final Level Dictation Boss Exam!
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

    // 1. Hero Movement (WASD / Arrows / Optional Pointer Drag)
    let mx = 0;
    let my = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;

    if (mx === 0 && my === 0 && this.pointerTarget.active) {
      const dx = this.pointerTarget.x - LOGICAL_W / 2;
      const dy = this.pointerTarget.y - LOGICAL_H / 2;
      if (Math.hypot(dx, dy) > 18) {
        mx = dx;
        my = dy;
      }
    }

    const len = Math.hypot(mx, my);
    const speed = 250 + this.skills.magnet * 22;
    if (len > 0.01) {
      this.heroFacingX = mx / len;
      this.heroFacingY = my / len;
      this.heroX = Math.max(70, Math.min(ARENA_W - 70, this.heroX + this.heroFacingX * speed * dt));
      this.heroY = Math.max(70, Math.min(ARENA_H - 70, this.heroY + this.heroFacingY * speed * dt));
    }

    // 2. Enemy Spawning & Boss Event
    if (!this.bossSpawned && this.elapsed >= this.bossSpawnSec) {
      this.spawnBoss();
    } else {
      this.spawnTimer -= dt;
      const maxEnemies = this.bossSpawned ? 22 : 46;
      if (this.spawnTimer <= 0 && this.enemies.length < maxEnemies) {
        const pace = Math.max(0.32, 1.1 - this.elapsed * 0.007);
        this.spawnTimer = pace;
        const batch = this.elapsed > 55 ? 3 : this.elapsed > 25 ? 2 : 1;
        for (let i = 0; i < batch; i++) {
          this.spawnEnemy(Math.random() < 0.25 && this.elapsed > 20 ? 'fast' : 'minion');
        }
      }
      // Spawn Elite Chest-Bearer every 34s!
      const expectedElites = Math.floor((this.elapsed + 6) / 34);
      if (expectedElites > this.eliteSpawnedCount && !this.bossSpawned) {
        this.eliteSpawnedCount = expectedElites;
        this.spawnEnemy('elite');
        this.showBanner('💎 宝箱精英怪出现！击杀掉落超武进化宝箱！', '#facc15', 2.8);
      }
      // 56s dramatic encirclement swarm ring for real arcade excitement!
      if (!this.swarmRingTriggered && this.elapsed >= 56 && !this.bossSpawned) {
        this.swarmRingTriggered = true;
        const ringCount = 14;
        for (let i = 0; i < ringCount; i++) {
          const ang = (i * Math.PI * 2) / ringCount;
          const x = Math.max(60, Math.min(ARENA_W - 60, this.heroX + Math.cos(ang) * 340));
          const y = Math.max(60, Math.min(ARENA_H - 60, this.heroY + Math.sin(ang) * 340));
          this.enemies.push({
            id: this.nextId++,
            kind: i % 3 === 0 ? 'fast' : 'minion',
            x,
            y,
            vx: 0,
            vy: 0,
            r: i % 3 === 0 ? 17 : 21,
            hp: Math.round(62 + this.levelId * 14),
            maxHp: Math.round(62 + this.levelId * 14),
            speed: i % 3 === 0 ? 138 : 102,
            dmg: 14,
            xpValue: 8,
            hitFlash: 0,
            slowTimer: 0,
            animPhase: Math.random() * 6
          });
        }
        sfx.playBossSiren();
        this.showBanner('🔥 妖潮四面合围！走位突围或按 Space 清屏核爆！', '#fb923c', 3.2);
      }
    }

    // 3. Auto-Weapons
    this.updateAutoWeapons(dt);

    // 4. Bullets
    const nextBullets: BulletEntity[] = [];
    for (const b of this.bullets) {
      b.life -= dt;
      if (b.life <= 0) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      let alive = true;
      for (const e of this.enemies) {
        if (e.hp <= 0 || b.hitIds.has(e.id)) continue;
        const d = Math.hypot(e.x - b.x, e.y - b.y);
        if (d <= e.r + b.r) {
          b.hitIds.add(e.id);
          const isCrit = Math.random() < 0.22;
          const dmg = Math.round(b.dmg * (isCrit ? 1.6 : 1));
          this.damageEnemy(e, dmg, isCrit, b.vx * 0.08, b.vy * 0.08);
          b.pierce -= 1;
          if (b.pierce < 0) {
            alive = false;
            break;
          }
        }
      }
      if (alive) nextBullets.push(b);
    }
    this.bullets = nextBullets;

    // 5. Enemies (P1-2 Fix: commit filtered nextEnemies before triggering revive so dead enemies never double-settle!)
    const nextEnemies: EnemyEntity[] = [];
    let heroDied = false;
    for (const e of this.enemies) {
      if (e.hp <= 0) {
        this.onEnemyKilled(e);
        continue;
      }
      if (heroDied) {
        nextEnemies.push(e);
        continue;
      }
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      e.animPhase += dt * 6;

      const dx = this.heroX - e.x;
      const dy = this.heroY - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const slow = e.slowTimer > 0 ? 0.5 : 1;

      if (e.kind === 'boss') {
        e.bossDashCooldown = (e.bossDashCooldown ?? 4.5) - dt;
        if (e.bossTelegraphTimer && e.bossTelegraphTimer > 0) {
          e.bossTelegraphTimer -= dt;
          if (e.bossTelegraphTimer <= 0) {
            // Execute fair dash + shockwave AOE ring!
            e.vx = (e.bossDashDirX || 0) * 470;
            e.vy = (e.bossDashDirY || 0) * 470;
            this.shakeTimer = 0.25;
            sfx.playExplosion();
            this.rings.push({
              x: e.x,
              y: e.y,
              r: 20,
              maxR: 155,
              color: '#f43f5e',
              life: 0.45,
              maxLife: 0.45
            });
            if (dist < 150 && this.heroInvuln <= 0) {
              this.heroHp -= 20;
              this.heroInvuln = 0.8;
              this.spawnFloatingText(this.heroX, this.heroY - 34, '💥 -20', '#fb7185');
            }
          }
        } else if (e.bossDashCooldown <= 0 && dist < 460) {
          e.bossDashCooldown = 4.6;
          e.bossTelegraphTimer = 0.82;
          e.bossDashDirX = dx / dist;
          e.bossDashDirY = dy / dist;
          e.vx = 0;
          e.vy = 0;
        } else {
          e.vx = e.vx * 0.9 + (dx / dist) * e.speed * slow * 0.1;
          e.vy = e.vy * 0.9 + (dy / dist) * e.speed * slow * 0.1;
        }
      } else {
        e.vx = (dx / dist) * e.speed * slow;
        e.vy = (dy / dist) * e.speed * slow;
      }

      e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + e.vx * dt));
      e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + e.vy * dt));

      // Hero contact damage
      if (dist < e.r + 22 && this.heroInvuln <= 0) {
        this.heroHp -= e.dmg;
        this.heroInvuln = 0.72;
        this.shakeTimer = 0.22;
        sfx.playError();
        this.spawnFloatingText(this.heroX, this.heroY - 32, `-${e.dmg}`, '#fb7185');
      }
      if (this.heroHp <= 0) {
        this.heroHp = 0;
        heroDied = true;
      }

      nextEnemies.push(e);
    }
    this.enemies = nextEnemies;

    if (heroDied) {
      this.revivePromptOpen = true;
      this.paused = true;
      this.keys.clear();
      sfx.playAlarm();
      this.emitHud();
      return;
    }

    // 6. XP Gems & Level-Up Trigger!
    const magnetRange = 120 + this.skills.magnet * 55;
    const nextGems: XpGemEntity[] = [];
    for (const g of this.gems) {
      const dx = this.heroX - g.x;
      const dy = this.heroY - g.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < magnetRange) g.magnetized = true;
      if (g.magnetized) {
        const pull = 560 * dt;
        g.x += (dx / dist) * pull;
        g.y += (dy / dist) * pull;
      }
      if (dist < 26) {
        this.xp += g.value;
        sfx.playGem();
        continue;
      }
      nextGems.push(g);
    }
    this.gems = nextGems;

    if (this.xp >= this.xpNext && !this.levelUpChoices) {
      this.xp -= this.xpNext;
      this.heroLevel += 1;
      // Smooth arcade XP curve: snappy first 3 upgrades, then steeper so combat flows cleanly without 7s interruptions!
      this.xpNext =
        this.heroLevel <= 3
          ? Math.round(24 + this.heroLevel * 14)
          : Math.round(36 + this.heroLevel * this.heroLevel * 5.2 + this.heroLevel * 12);
      this.levelUpChoices = this.rollUpgradeChoices(false);
      this.paused = true;
      this.keys.clear();
      sfx.playLevelUp();
      this.emitHud();
      return;
    }

    // 7. Treasure Chest Pickup (P1-1 Fix: stash into pendingChest so cancel restores it!)
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      c.pulse += dt * 4;
      const dist = Math.hypot(this.heroX - c.x, this.heroY - c.y);
      if (c.awaitWalkOff) {
        if (dist > 68) c.awaitWalkOff = false;
        continue;
      }
      if (c.retriggerCooldown > 0) {
        c.retriggerCooldown = Math.max(0, c.retriggerCooldown - dt);
        continue;
      }
      if (dist < 42) {
        this.pendingChest = c;
        this.chests.splice(i, 1);
        this.paused = true;
        this.keys.clear();
        sfx.playTreasure();
        this.emitHud();
        const tag = c.wordEn ? ` · ${c.wordEn}` : '';
        this.cb.onRequestWordBoost('rogue_chest', `🎁 开启进化宝箱${tag}!`, 4, c.wordId);
        return;
      }
    }

    // 8. VFX
    this.rings = this.rings.filter((r) => {
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
      return r.life > 0;
    });
    this.bolts = this.bolts.filter((b) => {
      b.life -= dt;
      return b.life > 0;
    });
    this.updateParticles(dt);

    if (this.hudSyncTimer >= 0.14) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateAutoWeapons(dt: number): void {
    // A. Auto-Aiming Multi-Blaster
    this.fireTimer -= dt;
    if (this.fireTimer <= 0 && this.enemies.length > 0) {
      const blLv = Math.max(1, this.skills.blaster);
      this.fireTimer = Math.max(0.24, 0.62 - blLv * 0.055);
      // Find nearest enemy
      let nearest: EnemyEntity | null = null;
      let bestD = Infinity;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - this.heroX, e.y - this.heroY);
        if (d < bestD && d < 640) {
          bestD = d;
          nearest = e;
        }
      }
      if (nearest) {
        const baseAng = Math.atan2(nearest.y - this.heroY, nearest.x - this.heroX);
        const count = Math.min(6, blLv);
        const spread = 0.16;
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) / 2) * spread;
          const ang = baseAng + offset;
          this.bullets.push({
            id: this.nextId++,
            x: this.heroX,
            y: this.heroY,
            vx: Math.cos(ang) * 560,
            vy: Math.sin(ang) * 560,
            r: 8 + Math.min(4, blLv * 0.5),
            dmg: 22 + blLv * 7,
            pierce: blLv >= 4 ? 2 : blLv >= 2 ? 1 : 0,
            life: 1.35,
            color: this.theme.heroColor,
            hitIds: new Set<number>()
          });
        }
        sfx.playPop();
      }
    }

    // B. Orbiting Fire Wheels / Blades
    if (this.skills.orbit > 0) {
      const oLv = this.skills.orbit;
      this.orbitAngle += dt * (2.8 + oLv * 0.35);
      this.orbitHitTick -= dt;
      if (this.orbitHitTick <= 0) {
        this.orbitHitTick = 0.18;
        const orbCount = Math.min(6, 1 + oLv);
        const orbDist = 76 + oLv * 9;
        for (let i = 0; i < orbCount; i++) {
          const ang = this.orbitAngle + (i * Math.PI * 2) / orbCount;
          const ox = this.heroX + Math.cos(ang) * orbDist;
          const oy = this.heroY + Math.sin(ang) * orbDist;
          for (const e of this.enemies) {
            if (e.hp > 0 && Math.hypot(e.x - ox, e.y - oy) < e.r + 22) {
              this.damageEnemy(e, 16 + oLv * 7, false, Math.cos(ang) * 18, Math.sin(ang) * 18);
            }
          }
        }
      }
    }

    // C. Sky Lightning
    if (this.skills.lightning > 0) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0 && this.enemies.length > 0) {
        const lLv = this.skills.lightning;
        this.lightningTimer = Math.max(1.4, 3.2 - lLv * 0.25);
        const inRange = this.enemies.filter((e) => Math.hypot(e.x - this.heroX, e.y - this.heroY) < 520);
        const targets = [...inRange].sort(() => Math.random() - 0.5).slice(0, Math.min(6, 1 + lLv));
        if (targets.length > 0) {
          sfx.playLightning();
          for (const t of targets) {
            this.bolts.push({ x1: t.x + 15, y1: t.y - 260, x2: t.x, y2: t.y, life: 0.28, color: '#38bdf8' });
            this.rings.push({ x: t.x, y: t.y, r: 10, maxR: 72, color: '#38bdf8', life: 0.32, maxLife: 0.32 });
            this.damageEnemy(t, 44 + lLv * 14, true, 0, 0);
          }
        }
      }
    }

    // D. Frost Nova Pulse
    if (this.skills.frost > 0) {
      this.frostTimer -= dt;
      if (this.frostTimer <= 0) {
        const fLv = this.skills.frost;
        this.frostTimer = Math.max(2.4, 4.6 - fLv * 0.32);
        const maxR = 170 + fLv * 28;
        this.rings.push({ x: this.heroX, y: this.heroY, r: 16, maxR, color: '#7dd3fc', life: 0.5, maxLife: 0.5 });
        sfx.playFreeze();
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.heroX, e.y - this.heroY) <= maxR + e.r) {
            e.slowTimer = 3.5;
            this.damageEnemy(e, 24 + fLv * 9, false, 0, 0);
          }
        }
      }
    }
  }

  private damageEnemy(e: EnemyEntity, dmg: number, isCrit: boolean, pushX: number, pushY: number): void {
    e.hp -= dmg;
    e.hitFlash = 0.12;
    if (e.kind !== 'boss') {
      e.x += pushX;
      e.y += pushY;
    }
    sfx.playHit(isCrit);
    // Keep screen crisp & readable: always show big golden Crits & Boss hits; throttle plain white spam!
    if (isCrit || e.kind === 'boss' || e.kind === 'elite') {
      this.spawnFloatingText(
        e.x + (Math.random() - 0.5) * 18,
        e.y - e.r - 8,
        isCrit ? `⚡-${dmg}!` : `-${dmg}`,
        isCrit ? '#fde047' : '#e2e8f0',
        isCrit ? 22 : 15
      );
    }
  }

  private onEnemyKilled(e: EnemyEntity): void {
    this.kills += 1;
    this.spawnBurst(e.x, e.y, e.kind === 'boss' ? '#fde047' : '#fb7185', e.kind === 'boss' ? 42 : 10);

    if (e.kind === 'boss') {
      sfx.playExplosion();
      this.shakeTimer = 0.5;
      this.victoryDelayTimer = 1.5;
      this.showBanner(`🏆 ${this.theme.bossNameZh} DEFEATED! FINAL DICTATION CHECK!`, '#4ade80', 3.2);
      // Clear remaining minions dramatically
      for (const m of this.enemies) {
        if (m.id !== e.id) {
          m.hp = 0;
          this.spawnBurst(m.x, m.y, '#fde047', 6);
        }
      }
      this.emitHud();
      return;
    }

    if (e.kind === 'elite') {
      this.chests.push({
        id: this.nextId++,
        x: e.x,
        y: e.y,
        pulse: 0,
        retriggerCooldown: 0,
        wordId: e.wordId,
        wordEn: e.wordEn,
        wordZh: e.wordZh
      });
      this.spawnFloatingText(e.x, e.y - 24, `🎁 宝箱: ${e.wordEn || '进化!'}`, '#facc15', 19);
      if (e.wordEn) speech.speakAmbient(e.wordEn, 0.86, 900);
    } else if (this.kills % 10 === 0) {
      // Every 10 kills: celebratory non-blocking Lesson Word callout + native voice!
      const lv = getUnitLevelDef(this.unitId, this.levelId);
      const w = lv.words[this.wordCycleIdx % Math.max(1, lv.words.length)];
      this.wordCycleIdx += 1;
      if (w) {
        this.spawnFloatingText(this.heroX, this.heroY - 48, `✨ ${w.en} · ${w.zh}`, '#fef08a', 20);
        speech.speakAmbient(w.en, 0.86, 1500);
      }
    }

    this.gems.push({
      id: this.nextId++,
      x: e.x,
      y: e.y,
      value: e.xpValue,
      color: e.xpValue >= 14 ? '#facc15' : e.xpValue >= 8 ? '#c084fc' : '#38bdf8',
      magnetized: false
    });
  }

  private spawnEnemy(kind: 'minion' | 'fast' | 'elite'): void {
    const ang = Math.random() * Math.PI * 2;
    const dist = 560 + Math.random() * 140;
    const x = Math.max(60, Math.min(ARENA_W - 60, this.heroX + Math.cos(ang) * dist));
    const y = Math.max(60, Math.min(ARENA_H - 60, this.heroY + Math.sin(ang) * dist));
    const scale = 1 + this.elapsed * 0.012 + (this.levelId - 1) * 0.18;

    if (kind === 'elite') {
      const lv = getUnitLevelDef(this.unitId, this.levelId);
      const w = lv.words[this.wordCycleIdx % Math.max(1, lv.words.length)];
      this.wordCycleIdx += 1;
      this.enemies.push({
        id: this.nextId++,
        kind: 'elite',
        x,
        y,
        vx: 0,
        vy: 0,
        r: 30,
        hp: Math.round(240 * scale),
        maxHp: Math.round(240 * scale),
        speed: 98,
        dmg: 18,
        xpValue: 22,
        hitFlash: 0,
        slowTimer: 0,
        animPhase: Math.random() * 6,
        wordId: w?.id,
        wordEn: w?.en,
        wordZh: w?.zh
      });
      return;
    }

    const isFast = kind === 'fast';
    this.enemies.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      r: isFast ? 17 : 21,
      hp: Math.round((isFast ? 34 : 52) * scale),
      maxHp: Math.round((isFast ? 34 : 52) * scale),
      speed: isFast ? 132 : 88,
      dmg: isFast ? 10 : 12,
      xpValue: isFast ? 9 : 6,
      hitFlash: 0,
      slowTimer: 0,
      animPhase: Math.random() * 6
    });
  }

  private spawnBoss(): void {
    this.bossSpawned = true;
    const ang = Math.random() * Math.PI * 2;
    const x = Math.max(120, Math.min(ARENA_W - 120, this.heroX + Math.cos(ang) * 440));
    const y = Math.max(120, Math.min(ARENA_H - 120, this.heroY + Math.sin(ang) * 320));
    const hp = 1150 + this.levelId * 320;
    const lv = getUnitLevelDef(this.unitId, this.levelId);
    const bossWord = lv.words[lv.words.length - 1] || lv.words[0];
    this.enemies.push({
      id: this.nextId++,
      kind: 'boss',
      x,
      y,
      vx: 0,
      vy: 0,
      r: 48,
      hp,
      maxHp: hp,
      speed: 108,
      dmg: 22,
      xpValue: 50,
      hitFlash: 0,
      slowTimer: 0,
      animPhase: 0,
      wordId: bossWord?.id,
      wordEn: bossWord?.en,
      wordZh: bossWord?.zh,
      bossDashCooldown: 3.5
    });
    sfx.playBossSiren();
    this.shakeTimer = 0.4;
    const bossWordTag = bossWord ? ` (${bossWord.en})` : '';
    this.showBanner(`👑 ${this.theme.bossNameZh}${bossWordTag} 降临！击败它迎接终极默写！`, '#fb7185', 3.6);
    if (lv.finalSentence) {
      speech.speakAmbient(lv.finalSentence.fullSentence, 0.84, 600);
    }
    this.emitHud();
  }

  private preloadBackdrop(url: string): void {
    if (typeof Image === 'undefined' || ROGUE_BACKDROP_CACHE.has(url)) return;
    const img = new Image();
    img.src = url;
    ROGUE_BACKDROP_CACHE.set(url, img);
  }

  private updateParticles(dt: number): void {
    const next: Particle[] = [];
    for (const pt of this.particles) {
      pt.life -= dt;
      if (pt.life <= 0) continue;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      next.push(pt);
    }
    this.particles = next;
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 180;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, size = 17): void {
    if (this.particles.length > 75) return;
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 18,
      vy: -52,
      size,
      color,
      life: 0.72,
      maxLife: 0.72,
      text
    });
  }

  private showBanner(text: string, color = '#fde047', dur = 2.6): void {
    this.bannerText = text;
    this.bannerColor = color;
    this.bannerTimer = dur;
    this.emitHud();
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
    const scale = Math.max(cw / LOGICAL_W, ch / LOGICAL_H);
    const ox = (cw - LOGICAL_W * scale) / 2;
    const oy = (ch - LOGICAL_H * scale) / 2;
    return { scale, ox, oy };
  }

  private updatePointerPos(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const { scale, ox, oy } = this.getTransform();
    this.pointerTarget.x = (e.clientX - rect.left - ox) / scale;
    this.pointerTarget.y = (e.clientY - rect.top - oy) / scale;
  }

  private emitHud(): void {
    const unit = getUnitDef(this.unitId);
    const lv = getUnitLevelDef(this.unitId, this.levelId);
    const boss = this.enemies.find((e) => e.kind === 'boss');
    this.cb.onHudUpdate({
      unitId: this.unitId,
      levelId: this.levelId,
      lessonTitle: `${unit.unitLabel} · ${lv.lesson} ${lv.titleZh}`,
      heroNameZh: this.theme.heroNameZh,
      hp: Math.ceil(this.heroHp),
      maxHp: this.heroMaxHp,
      heroLevel: this.heroLevel,
      xp: this.xp,
      xpNext: this.xpNext,
      kills: this.kills,
      elapsedSec: Math.floor(this.elapsed),
      bossSpawnSec: this.bossSpawnSec,
      bossActive: Boolean(boss),
      bossNameZh: this.theme.bossNameZh,
      bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 1,
      novaCooldown: this.novaCooldown,
      skills: { ...this.skills },
      levelUpChoices: this.levelUpChoices ? [...this.levelUpChoices] : null,
      revivePromptOpen: this.revivePromptOpen,
      bannerText: this.bannerText,
      bannerColor: this.bannerColor,
      paused: this.paused
    });
  }

  // ==================== RICH 2D ARENA RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = this.theme.arenaBg;
    ctx.fillRect(0, 0, cw, ch);

    const { scale, ox, oy } = this.getTransform();
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;

    ctx.translate(ox + shakeX * scale, oy + shakeY * scale);
    ctx.scale(scale, scale);

    // Camera centered on hero
    const camX = this.heroX - LOGICAL_W / 2;
    const camY = this.heroY - LOGICAL_H / 2;
    ctx.save();
    ctx.translate(-camX, -camY);

    this.drawArenaFloor(ctx, camX, camY);
    this.drawGemsAndChests(ctx);
    this.drawRings(ctx);
    this.drawEnemies(ctx);
    this.drawHeroAndOrbit(ctx);
    this.drawBullets(ctx);
    this.drawBolts(ctx);
    this.drawParticles(ctx);

    ctx.restore();

    // Subtle cinematic edge vignette so the hero & glowing combat effects pop crisply
    const vig = ctx.createRadialGradient(LOGICAL_W / 2, LOGICAL_H / 2, 220, LOGICAL_W / 2, LOGICAL_H / 2, 680);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6, 10, 22, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.restore();
  }

  private drawArenaFloor(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const bgImg = ROGUE_BACKDROP_CACHE.get(this.theme.backdropUrl);
    const hasArt = Boolean(bgImg && bgImg.complete && bgImg.naturalWidth > 0);

    if (hasArt && bgImg) {
      if (this.unitId === 'g5a_u1') {
        // Unit 1 Stone Courtyard: 2x2 mirrored tiles (700px) -> crisp stone relief & mathematically ZERO seams!
        const tile = 700;
        const c0 = Math.max(0, Math.floor(camX / tile));
        const c1 = Math.min(Math.ceil(ARENA_W / tile), Math.ceil((camX + LOGICAL_W) / tile));
        const r0 = Math.max(0, Math.floor(camY / tile));
        const r1 = Math.min(Math.ceil(ARENA_H / tile), Math.ceil((camY + LOGICAL_H) / tile));
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, ARENA_W, ARENA_H);
        ctx.clip();
        for (let col = c0; col < c1; col++) {
          for (let row = r0; row < r1; row++) {
            const x = col * tile;
            const y = row * tile;
            const flipX = col % 2 === 1;
            const flipY = row % 2 === 1;
            ctx.save();
            ctx.translate(x + (flipX ? tile : 0), y + (flipY ? tile : 0));
            ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
            ctx.drawImage(bgImg, 0, 0, tile, tile);
            ctx.restore();
          }
        }
        ctx.restore();
      } else {
        // Unit 3 Eco Park & Unit 7 Olympic Stadium: Single full-arena cover draw -> ONE cohesive arena, ZERO seams, ZERO repeated court rings!
        const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
        const arenaAspect = ARENA_W / ARENA_H;
        let sx = 0;
        let sy = 0;
        let sw = bgImg.naturalWidth;
        let sh = bgImg.naturalHeight;
        if (arenaAspect > imgAspect) {
          sh = bgImg.naturalWidth / arenaAspect;
          sy = (bgImg.naturalHeight - sh) / 2;
        } else {
          sw = bgImg.naturalHeight * arenaAspect;
          sx = (bgImg.naturalWidth - sw) / 2;
        }
        ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, ARENA_W, ARENA_H);
      }
      // Subtle contrast veil so projectiles, gems & monsters pop crisply
      ctx.fillStyle = 'rgba(8, 12, 24, 0.14)';
      ctx.fillRect(Math.max(0, camX), Math.max(0, camY), LOGICAL_W + 40, LOGICAL_H + 40);
    } else {
      const tile = 90;
      const startX = Math.max(0, Math.floor(camX / tile) * tile);
      const endX = Math.min(ARENA_W, camX + LOGICAL_W + tile);
      const startY = Math.max(0, Math.floor(camY / tile) * tile);
      const endY = Math.min(ARENA_H, camY + LOGICAL_H + tile);
      ctx.strokeStyle = this.theme.arenaGrid;
      ctx.lineWidth = 2;
      for (let x = startX; x <= endX; x += tile) {
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
        ctx.stroke();
      }
      for (let y = startY; y <= endY; y += tile) {
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
      }
    }

    // Arena Glowing Ornamental Boundary (flush with painted arena edges — zero overhang!)
    ctx.strokeStyle = this.theme.borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, ARENA_W - 10, ARENA_H - 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(13, 13, ARENA_W - 26, ARENA_H - 26);
  }

  private drawGemsAndChests(ctx: CanvasRenderingContext2D): void {
    const isEco = this.unitId === 'g5a_u3';
    const isSports = this.unitId === 'g5a_u7';

    for (const g of this.gems) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.fillStyle = g.color;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isSports) {
        // Gleaming Olympic Medal drop!
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-3, -10, 6, 6);
        const mg = ctx.createRadialGradient(-2, -1, 1, 0, 1, 8);
        mg.addColorStop(0, '#fef9c3');
        mg.addColorStop(0.55, g.value >= 14 ? '#facc15' : '#38bdf8');
        mg.addColorStop(1, '#92400e');
        ctx.fillStyle = mg;
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 2, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (isEco) {
        // Faceted Emerald Green-Energy Crystal!
        const cg = ctx.createLinearGradient(-6, -8, 6, 8);
        cg.addColorStop(0, '#a7f3d0');
        cg.addColorStop(0.5, g.value >= 14 ? '#fde047' : '#34d399');
        cg.addColorStop(1, '#047857');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#064e3b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(6.5, -2);
        ctx.lineTo(4.5, 8);
        ctx.lineTo(-4.5, 8);
        ctx.lineTo(-6.5, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Unit 1: Glowing Immortal Peach Orb (仙桃灵珠)!
        const pg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9);
        pg.addColorStop(0, '#fef9c3');
        pg.addColorStop(0.5, g.value >= 14 ? '#facc15' : '#fb7185');
        pg.addColorStop(1, '#be123c');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(3, -6, 4, 2.2, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const c of this.chests) {
      ctx.save();
      ctx.translate(c.x, c.y);
      const sc = 1 + Math.sin(c.pulse) * 0.1;
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();

      // Themed Treasure Coffer / Eco Pod / Champion Trophy Chest
      const chestBg = isEco ? '#059669' : isSports ? '#0284c7' : '#b91c1c';
      const trimCol = isEco ? '#a7f3d0' : '#fde047';
      ctx.fillStyle = chestBg;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-22, -16, 44, 32, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trimCol;
      ctx.fillRect(-22, -3, 44, 5);
      ctx.fillRect(-6, -7, 12, 13);

      // Word-tagged chest pill!
      const label = c.wordEn ? `🎁 宝箱: ${c.wordEn}` : '🎁 进化宝箱';
      ctx.font = 'bold 12px system-ui, sans-serif';
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -39, tw, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, -25);
      ctx.restore();
    }
  }

  private drawHeroAndOrbit(ctx: CanvasRenderingContext2D): void {
    const isEco = this.unitId === 'g5a_u3';
    const isSports = this.unitId === 'g5a_u7';

    // 1. Themed Orbiting Weapons!
    if (this.skills.orbit > 0) {
      const oLv = this.skills.orbit;
      const orbCount = Math.min(6, 1 + oLv);
      const orbDist = 76 + oLv * 9;
      const ecoRingCols = ['#38bdf8', '#f43f5e', '#4ade80'];

      for (let i = 0; i < orbCount; i++) {
        const ang = this.orbitAngle + (i * Math.PI * 2) / orbCount;
        const ox = this.heroX + Math.cos(ang) * orbDist;
        const oy = this.heroY + Math.sin(ang) * orbDist;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(this.elapsed * 9);

        if (isEco) {
          // Tri-Color Eco Purification Orbs (Recyclable / Harmful / Organic)
          const col = ecoRingCols[i % ecoRingCols.length];
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (isSports) {
          // Blazing Olympic Flame Ring!
          ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Unit 1: Nezha Blazing Fire Wheels (风火轮)!
          ctx.fillStyle = 'rgba(249, 115, 22, 0.34)';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          // Spinning flame spikes
          ctx.fillStyle = '#f97316';
          for (let s = 0; s < 6; s++) {
            ctx.save();
            ctx.rotate((s * Math.PI * 2) / 6);
            ctx.beginPath();
            ctx.moveTo(-4, -10);
            ctx.lineTo(0, -19);
            ctx.lineTo(4, -10);
            ctx.fill();
            ctx.restore();
          }
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 2. Bespoke HD 3D-Shaded Hero Avatar!
    ctx.save();
    ctx.translate(this.heroX, this.heroY);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 25, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Invulnerability Golden Shield
    if (this.heroInvuln > 0) {
      ctx.strokeStyle = '#fde047';
      ctx.fillStyle = 'rgba(253, 224, 71, 0.18)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const bob = Math.sin(this.heroAnim) * 2.8;
    const faceSign = this.heroFacingX >= 0 ? 1 : -1;

    // Flowing Hero Cape with flutter
    ctx.fillStyle = this.theme.capeColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10 + bob);
    ctx.quadraticCurveTo(-this.heroFacingX * 18, 4 + bob, -this.heroFacingX * 30 - 10, 20 + bob);
    ctx.lineTo(-this.heroFacingX * 30 + 10, 20 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isEco) {
      // Unit 3: 环保超人 (Sleek white-emerald eco armor + glowing solar visor!)
      const suitGrad = ctx.createRadialGradient(-6, -8 + bob, 3, 0, bob, 24);
      suitGrad.addColorStop(0, '#ecfdf5');
      suitGrad.addColorStop(0.55, '#34d399');
      suitGrad.addColorStop(1, '#047857');
      ctx.fillStyle = suitGrad;
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, bob, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Gleaming cyan-gold hero visor
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -9 + bob, 28, 11, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(-10, -7 + bob, 9, 3);
      // Solar chest core
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 10 + bob, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isSports) {
      // Unit 7: 奥运冠军 (Electric blue-gold champion suit + golden laurel headband!)
      const cg = ctx.createRadialGradient(-6, -8 + bob, 3, 0, bob, 24);
      cg.addColorStop(0, '#e0f2fe');
      cg.addColorStop(0.55, '#0ea5e9');
      cg.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, bob, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Golden headband + flowing ribbon tail
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-19, -11 + bob, 38, 6);
      ctx.strokeRect(-19, -11 + bob, 38, 6);
      // Determined eyes + star badge
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-6, -1 + bob, 3.8, 0, Math.PI * 2);
      ctx.arc(6, -1 + bob, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6 + faceSign, -1 + bob, 2, 0, Math.PI * 2);
      ctx.arc(6 + faceSign, -1 + bob, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, 14 + bob);
    } else {
      // Unit 1: 齐天大圣·悟空 (Golden Armor + Phoenix Feathers + Spinning Golden Staff!)
      // Twin flowing crimson Phoenix Tail Feathers (凤翅紫金冠!)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 7, -19 + bob);
        ctx.quadraticCurveTo(dir * 26, -34 + bob, dir * 32, -16 + bob + Math.sin(this.heroAnim * 1.4) * 5);
        ctx.stroke();
      }
      // Golden Staff (金箍棒) gleaming at hero's side
      ctx.save();
      ctx.translate(faceSign * 18, 2 + bob);
      ctx.rotate(faceSign * 0.45 + Math.sin(this.heroAnim) * 0.12);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-3.5, -24, 7, 48);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-4.5, -24, 9, 10);
      ctx.fillRect(-4.5, 14, 9, 10);
      ctx.restore();

      // Golden armored body + Monkey face
      const wg = ctx.createRadialGradient(-6, -8 + bob, 3, 0, bob, 24);
      wg.addColorStop(0, '#fef08a');
      wg.addColorStop(0.55, '#f59e0b');
      wg.addColorStop(1, '#92400e');
      ctx.fillStyle = wg;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, bob, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Peach-tan monkey face mask
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(0, 2 + bob, 14, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // Golden Circlet (紧箍咒)
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -10 + bob, 14, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      // Fiery Golden Eyes (火眼金睛!)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-6, 0 + bob, 3.8, 0, Math.PI * 2);
      ctx.arc(6, 0 + bob, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-6 + faceSign, 0 + bob, 1.8, 0, Math.PI * 2);
      ctx.arc(6 + faceSign, 0 + bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compact overhead HP bar
    const bw = 50;
    const ratio = Math.max(0, this.heroHp / this.heroMaxHp);
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(-bw / 2, 31, bw, 6);
    ctx.fillStyle = ratio > 0.35 ? '#4ade80' : '#fb7185';
    ctx.fillRect(-bw / 2 + 1, 32, (bw - 2) * ratio, 4);
    ctx.restore();
  }

  private drawEnemies(ctx: CanvasRenderingContext2D): void {
    const isEco = this.unitId === 'g5a_u3';
    const isSports = this.unitId === 'g5a_u7';

    for (const e of this.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);

      // Boss Dash Telegraph Line + AOE Ring Preview
      if (e.kind === 'boss' && e.bossTelegraphTimer && e.bossTelegraphTimer > 0) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
        ctx.lineWidth = 6;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo((e.bossDashDirX || 0) * 340, (e.bossDashDirY || 0) * 340);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
        ctx.beginPath();
        ctx.arc(0, 0, 145, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(0, e.r * 0.9, e.r * 0.92, e.r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      const wobble = Math.sin(e.animPhase) * 2.8;
      const flash = e.hitFlash > 0;
      const frozen = e.slowTimer > 0;

      if (e.kind === 'boss') {
        this.drawUnitBoss(ctx, e, wobble, flash, frozen, isEco, isSports);
      } else if (e.kind === 'elite') {
        this.drawUnitElite(ctx, e, wobble, flash, frozen, isEco, isSports);
      } else if (e.kind === 'fast') {
        this.drawUnitFastMob(ctx, e, wobble, flash, frozen, isEco, isSports);
      } else {
        this.drawUnitMinion(ctx, e, wobble, flash, frozen, isEco, isSports);
      }

      // Enemy HP bar (for damaged / elite / boss)
      if (e.hp < e.maxHp || e.kind === 'elite' || e.kind === 'boss') {
        const bw = e.kind === 'boss' ? 104 : e.r * 2;
        const ratio = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(15,23,42,0.85)';
        ctx.fillRect(-bw / 2, e.r + 10, bw, 6);
        ctx.fillStyle = e.kind === 'boss' ? '#f43f5e' : '#fb923c';
        ctx.fillRect(-bw / 2 + 1, e.r + 11, (bw - 2) * ratio, 4);
      }

      ctx.restore();
    }
  }

  private drawUnitBoss(
    ctx: CanvasRenderingContext2D,
    e: EnemyEntity,
    wobble: number,
    flash: boolean,
    frozen: boolean,
    isEco: boolean,
    isSports: boolean
  ): void {
    const r = e.r;
    // Fiery / Toxic / Glacial Boss Aura
    ctx.strokeStyle = isEco ? 'rgba(163, 230, 53, 0.55)' : isSports ? 'rgba(56, 189, 248, 0.6)' : 'rgba(249, 115, 22, 0.6)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, wobble, r + 9 + Math.sin(this.elapsed * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();

    if (isEco) {
      // Unit 3 Boss: 污染大魔王 (Swirling Toxic Smog Overlord with smokestack crown!)
      const col = flash ? '#ffffff' : frozen ? '#38bdf8' : '#6b21a8';
      ctx.fillStyle = col;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 + this.elapsed * 0.8;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (r * 0.52), wobble + Math.sin(a) * (r * 0.45), r * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, wobble, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      // Smokestacks on top
      ctx.fillStyle = '#334155';
      ctx.fillRect(-24, wobble - r - 14, 14, 24);
      ctx.fillRect(10, wobble - r - 14, 14, 24);
      // Neon acid eyes & jagged grin
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.ellipse(-15, wobble - 6, 9, 6, 0.2, 0, Math.PI * 2);
      ctx.ellipse(15, wobble - 6, 9, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-18, wobble + 14);
      ctx.lineTo(-8, wobble + 20);
      ctx.lineTo(0, wobble + 12);
      ctx.lineTo(8, wobble + 20);
      ctx.lineTo(18, wobble + 14);
      ctx.stroke();
    } else if (isSports) {
      // Unit 7 Boss: 冰雪巨兽王 (Frost Titan King with jagged ice crown & crystal core!)
      const col = flash ? '#ffffff' : '#0284c7';
      ctx.fillStyle = col;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3.5;
      // Jagged crystal octagon torso
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
        const rad = i % 2 === 0 ? r * 1.06 : r * 0.88;
        const px = Math.cos(a) * rad;
        const py = wobble + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ice Crown Spikes
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-26, wobble - r + 6);
      ctx.lineTo(-20, wobble - r - 22);
      ctx.lineTo(-6, wobble - r - 4);
      ctx.lineTo(0, wobble - r - 28);
      ctx.lineTo(6, wobble - r - 4);
      ctx.lineTo(20, wobble - r - 22);
      ctx.lineTo(26, wobble - r + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing icy eyes
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-22, wobble - 10);
      ctx.lineTo(-6, wobble - 4);
      ctx.lineTo(-18, wobble + 2);
      ctx.closePath();
      ctx.moveTo(22, wobble - 10);
      ctx.lineTo(6, wobble - 4);
      ctx.lineTo(18, wobble + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      // Unit 1 Boss: 牛魔妖王 (Bull Demon King with crimson armor, curved white bull horns & battle axe!)
      // Swinging giant battle axe
      ctx.save();
      ctx.translate(r * 0.85, wobble);
      ctx.rotate(Math.sin(this.elapsed * 5) * 0.45);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 24);
      ctx.lineTo(0, -34);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.quadraticCurveTo(28, -22, 22, -4);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Massive Curved Bull Horns
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 20, wobble - r * 0.58);
        ctx.quadraticCurveTo(dir * (r + 24), wobble - r * 0.72, dir * (r + 12), wobble - r - 20);
        ctx.quadraticCurveTo(dir * (r + 2), wobble - r * 0.42, dir * 12, wobble - r * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Crimson Armored Body
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : '#b91c1c';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-r * 0.9, wobble - r * 0.85, r * 1.8, r * 1.7, 22);
      ctx.fill();
      ctx.stroke();

      // Golden armor chest trim & nose ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, wobble + 12);
      ctx.lineTo(0, wobble + 26);
      ctx.lineTo(r * 0.6, wobble + 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, wobble + 10, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Fierce glowing golden eyes & furrowed brow
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(-15, wobble - 10, 8, 5, 0.25, 0, Math.PI * 2);
      ctx.ellipse(15, wobble - 10, 8, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-15, wobble - 10, 3, 0, Math.PI * 2);
      ctx.arc(15, wobble - 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawUnitElite(
    ctx: CanvasRenderingContext2D,
    e: EnemyEntity,
    wobble: number,
    flash: boolean,
    frozen: boolean,
    isEco: boolean,
    isSports: boolean
  ): void {
    const r = e.r;
    ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : isEco ? '#ca8a04' : isSports ? '#0ea5e9' : '#d97706';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-r * 0.88, wobble - r * 0.88, r * 1.76, r * 1.76, 11);
    ctx.fill();
    ctx.stroke();
    // Shoulder pauldrons / hazard band
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-r * 0.88, wobble + 4, r * 1.76, 8);
    // Angry visor eyes
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-13, wobble - 9, 10, 6);
    ctx.fillRect(3, wobble - 9, 10, 6);
    // Floating Diamond Chest-Bearer + Lesson Word Tag!
    const tag = e.wordEn ? `💎 ${e.wordEn}${e.wordZh ? ` · ${e.wordZh}` : ''}` : '💎 宝箱精英';
    ctx.font = 'bold 12px system-ui, sans-serif';
    const tw = ctx.measureText(tag).width + 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-tw / 2, wobble - r - 28, tw, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(tag, 0, wobble - r - 14);
  }

  private drawUnitFastMob(
    ctx: CanvasRenderingContext2D,
    e: EnemyEntity,
    wobble: number,
    flash: boolean,
    frozen: boolean,
    isEco: boolean,
    isSports: boolean
  ): void {
    const r = e.r;
    if (isEco) {
      // Zapping Battery Bot
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : '#84cc16';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-r * 0.72, wobble - r * 0.95, r * 1.44, r * 1.9, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-6, wobble - r - 4, 12, 5);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡', 0, wobble + 5);
    } else if (isSports) {
      // Zipping Ice Puck Crystal
      ctx.fillStyle = flash ? '#ffffff' : '#38bdf8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, wobble - r);
      ctx.lineTo(r * 1.05, wobble);
      ctx.lineTo(0, wobble + r);
      ctx.lineTo(-r * 1.05, wobble);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-6, wobble - 3, 4, 4);
      ctx.fillRect(2, wobble - 3, 4, 4);
    } else {
      // Crimson Spider Demon (skittering legs + multi-eyes!)
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 3;
      const legWag = Math.sin(e.animPhase * 2) * 5;
      for (const dir of [-1, 1]) {
        for (const oy of [-6, 0, 6]) {
          ctx.beginPath();
          ctx.moveTo(dir * r * 0.6, wobble + oy);
          ctx.lineTo(dir * (r + 9), wobble + oy + (oy === 0 ? -legWag : legWag));
          ctx.stroke();
        }
      }
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : '#e11d48';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, wobble, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      for (const ex of [-6, -2, 2, 6]) {
        ctx.beginPath();
        ctx.arc(ex, wobble - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawUnitMinion(
    ctx: CanvasRenderingContext2D,
    e: EnemyEntity,
    wobble: number,
    flash: boolean,
    frozen: boolean,
    isEco: boolean,
    isSports: boolean
  ): void {
    const r = e.r;
    if (isEco) {
      // Grumpy Trash-Can Slime
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : '#9333ea';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-r * 0.82, wobble - r * 0.65, r * 1.64, r * 1.5, 8);
      ctx.fill();
      ctx.stroke();
      // Tilted metallic trash lid hat
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(-r * 0.95, wobble - r * 0.92, r * 1.9, 7, 3);
      ctx.fill();
      ctx.stroke();
    } else if (isSports) {
      // Rogue Sports Ball Drone
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#38bdf8' : '#f43f5e';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, wobble, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White sports seam arc
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-r * 0.55, wobble, r * 0.72, -0.7, 0.7);
      ctx.stroke();
    } else {
      // Pointy-Eared Goblin Imp (Unit 1 西游小妖 — vivid violet + bright rim so it pops on dark stone!)
      const col = flash ? '#ffffff' : frozen ? '#38bdf8' : '#a855f7';
      ctx.fillStyle = col;
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 2.4;
      // Pointy goblin ears & tiny horns
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, wobble - 4);
      ctx.lineTo(-r - 8, wobble - 12);
      ctx.lineTo(-r * 0.5, wobble + 5);
      ctx.closePath();
      ctx.moveTo(r * 0.7, wobble - 4);
      ctx.lineTo(r + 8, wobble - 12);
      ctx.lineTo(r * 0.5, wobble + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Little horns
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-9, wobble - r * 0.72);
      ctx.lineTo(-14, wobble - r - 7);
      ctx.lineTo(-3, wobble - r * 0.85);
      ctx.closePath();
      ctx.moveTo(9, wobble - r * 0.72);
      ctx.lineTo(14, wobble - r - 7);
      ctx.lineTo(3, wobble - r * 0.85);
      ctx.closePath();
      ctx.fill();
      // Head
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, wobble, r * 0.94, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Expressive eyes + fang
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, wobble - 3, 4.5, 0, Math.PI * 2);
    ctx.arc(6, wobble - 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-6, wobble - 3, 2.2, 0, Math.PI * 2);
    ctx.arc(6, wobble - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-4, wobble + 6);
    ctx.lineTo(-2, wobble + 10);
    ctx.lineTo(0, wobble + 6);
    ctx.fill();
  }

  private drawBullets(ctx: CanvasRenderingContext2D): void {
    const isEco = this.unitId === 'g5a_u3';
    const isSports = this.unitId === 'g5a_u7';

    for (const b of this.bullets) {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);

      // Luminous motion trail
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = b.r * 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-Math.cos(ang) * 24, -Math.sin(ang) * 24);
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (isEco) {
        // Spinning 3-blade Emerald Eco Boomerang!
        ctx.rotate(this.elapsed * 18);
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 3; k++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.ellipse(b.r * 0.75, 0, b.r * 0.9, b.r * 0.35, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (isSports) {
        // Streaking Golden Shuttlecock / Tennis Bolt!
        ctx.rotate(ang);
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(-b.r * 1.4, -b.r * 0.8);
        ctx.lineTo(0, 0);
        ctx.lineTo(-b.r * 1.4, b.r * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(b.r * 0.4, 0, b.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Unit 1: Golden Staff Crescent Slash Wave!
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(-3, 0, b.r * 1.15, -1.05, 1.05);
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(b.r * 0.35, 0, b.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawRings(ctx: CanvasRenderingContext2D): void {
    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawBolts(ctx: CanvasRenderingContext2D): void {
    for (const b of this.bolts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 4);
      ctx.strokeStyle = '#e0f2fe';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo((b.x1 + b.x2) / 2 - 14, (b.y1 + b.y2) / 2);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      if (pt.text) {
        ctx.font = `900 ${Math.round(pt.size)}px system-ui, sans-serif`;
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
