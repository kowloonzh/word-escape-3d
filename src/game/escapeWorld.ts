import * as THREE from 'three';
import type { BoostRewardType, GameScreen } from '../../shared/protocol.js';
import {
  getUnitDef,
  getUnitLevelClues,
  getUnitLevelDef,
  type GameplayMode,
  type LevelClueDef,
  type LevelId,
  type ToolDef,
  type UnitId
} from '../data/curriculum.js';
import { UNIT5_TOOLS } from '../data/unit5.js';
import { speech } from '../learning/wordEngine.js';
import { animateHeldTool, buildAllHeldTools, type HeldToolSets } from './heldTools.js';
import { sfx } from './sfx.js';
import {
  createAirportFloorTexture,
  createAirportWallTexture,
  createArenaFloorTexture,
  createArenaWallTexture,
  createBambooCabinWallTexture,
  createBambooFloorTexture,
  createBigBenFloorTexture,
  createBigBenWallTexture,
  createCampFloorTexture,
  createCampWallTexture,
  createChengduPosterTexture,
  createConcreteWallTexture,
  createDojoFloorTexture,
  createDojoWallTexture,
  createFestivalFloorTexture,
  createFestivalWallTexture,
  createFloorTexture,
  createMuseumFloorTexture,
  createMuseumWallTexture,
  createObservatoryFloorTexture,
  createObservatoryWallTexture,
  createPandaRugTexture,
  createParisFloorTexture,
  createParisWallTexture,
  createRoom2DoorSignTexture,
  createStarVaultFloorTexture,
  createStarVaultWallTexture,
  createStargateFloorTexture,
  createStargateWallTexture,
  createTradeDeskSignTexture,
  createTunnelDirtTexture,
  createUNHallFloorTexture,
  createUNHallWallTexture,
  createWallCluePosterTexture,
  createWoodTexture
} from './textures.js';

export type { ToolDef };

export const TOOLS: ToolDef[] = UNIT5_TOOLS;

export type WallClueDef = LevelClueDef;

export function getLevelClues(unitId: UnitId, levelId: LevelId): LevelClueDef[] {
  return getUnitLevelClues(unitId, levelId);
}

export type SceneKey = `${UnitId}_${LevelId}`;

export interface SceneThemeDef {
  unitId: UnitId;
  levelId: LevelId;
  sceneNameZh: string;
  sceneNameEn: string;
  room2Name: string;
  consoleName?: string;
  bgColor: string;
  fogColor: string;
  ceilingColor: string;
  barColor: string;
  cellLightColor: string;
  room2LightColor: string;
  corrLightColor: string;
  doorColor: string;
  showGlassPane: boolean;
}

export const SCENE_THEMES: Partial<Record<SceneKey, SceneThemeDef>> = {
  g5a_u5_1: {
    unitId: 'g5a_u5',
    levelId: 1,
    sceneNameZh: '经典牢房 + 秘密杂物间',
    sceneNameEn: 'Classic Cell + Secret Storage',
    room2Name: 'SECRET STORAGE',
    bgColor: '#0c111b',
    fogColor: '#0c111b',
    ceilingColor: '#334155',
    barColor: '#1f2937',
    cellLightColor: '#fffbeb',
    room2LightColor: '#fde68a',
    corrLightColor: '#93c5fd',
    doorColor: '#334155',
    showGlassPane: false
  },
  g5a_u5_2: {
    unitId: 'g5a_u5',
    levelId: 2,
    sceneNameZh: '午夜机场候机厅 + 登机控制室',
    sceneNameEn: 'Midnight Airport Lounge + Control Room',
    room2Name: 'CONTROL ROOM',
    bgColor: '#071529',
    fogColor: '#071529',
    ceilingColor: '#1e3a5f',
    barColor: '#94a3b8',
    cellLightColor: '#e0f2fe',
    room2LightColor: '#7dd3fc',
    corrLightColor: '#38bdf8',
    doorColor: '#0284c7',
    showGlassPane: true
  },
  g5a_u5_3: {
    unitId: 'g5a_u5',
    levelId: 3,
    sceneNameZh: '古蜀博物馆展厅 + 地下宝库',
    sceneNameEn: 'Ancient Shu Museum + Artifact Vault',
    room2Name: 'ARTIFACT VAULT',
    bgColor: '#1a1109',
    fogColor: '#1a1109',
    ceilingColor: '#3b2112',
    barColor: '#b45309',
    cellLightColor: '#fef3c7',
    room2LightColor: '#fbbf24',
    corrLightColor: '#f59e0b',
    doorColor: '#78350f',
    showGlassPane: false
  },
  g5a_u5_4: {
    unitId: 'g5a_u5',
    levelId: 4,
    sceneNameZh: '熊猫竹林木屋 + 山顶观景台',
    sceneNameEn: 'Bamboo Cabin + Sunrise Lookout',
    room2Name: 'LOOKOUT DECK',
    bgColor: '#163547',
    fogColor: '#1b3b4b',
    ceilingColor: '#5c3d24',
    barColor: '#15803d',
    cellLightColor: '#fef9c3',
    room2LightColor: '#bbf7d0',
    corrLightColor: '#67e8f9',
    doorColor: '#166534',
    showGlassPane: false
  },
  g5a_u6_1: {
    unitId: 'g5a_u6',
    levelId: 1,
    sceneNameZh: '环球地理天文馆 + 立体星图密室',
    sceneNameEn: 'World Observatory + Star Chart Room',
    room2Name: 'STAR CHART ROOM',
    consoleName: 'World Map Console',
    bgColor: '#09122e',
    fogColor: '#09122e',
    ceilingColor: '#172554',
    barColor: '#d97706',
    cellLightColor: '#e0f2fe',
    room2LightColor: '#fde68a',
    corrLightColor: '#38bdf8',
    doorColor: '#1d4ed8',
    showGlassPane: true
  },
  g5a_u6_2: {
    unitId: 'g5a_u6',
    levelId: 2,
    sceneNameZh: '巴黎左岸书房 + 铁塔广播控制室',
    sceneNameEn: 'Paris Salon + Eiffel Radio Room',
    room2Name: 'EIFFEL RADIO ROOM',
    consoleName: 'Paris Signal Tower',
    bgColor: '#1c192b',
    fogColor: '#1c192b',
    ceilingColor: '#3b2c20',
    barColor: '#ca8a04',
    cellLightColor: '#fffbeb',
    room2LightColor: '#fde68a',
    corrLightColor: '#93c5fd',
    doorColor: '#1e3a8a',
    showGlassPane: false
  },
  g5a_u6_3: {
    unitId: 'g5a_u6',
    levelId: 3,
    sceneNameZh: '大本钟塔楼底层 + 齿轮钟顶观景台',
    sceneNameEn: 'Big Ben Tower + Clock Top Deck',
    room2Name: 'CLOCK TOP DECK',
    consoleName: 'Big Ben Clock Gears',
    bgColor: '#1c1610',
    fogColor: '#1c1610',
    ceilingColor: '#422006',
    barColor: '#b45309',
    cellLightColor: '#fef3c7',
    room2LightColor: '#fcd34d',
    corrLightColor: '#fbbf24',
    doorColor: '#78350f',
    showGlassPane: false
  },
  g5a_u6_4: {
    unitId: 'g5a_u6',
    levelId: 4,
    sceneNameZh: '世界奇观档案室 + 联合国圆桌大厅',
    sceneNameEn: 'World Wonders Archive + UN Hall',
    room2Name: 'UN ASSEMBLY HALL',
    consoleName: 'UN World Console',
    bgColor: '#082036',
    fogColor: '#082036',
    ceilingColor: '#0c4a6e',
    barColor: '#38bdf8',
    cellLightColor: '#f0f9ff',
    room2LightColor: '#bae6fd',
    corrLightColor: '#38bdf8',
    doorColor: '#0284c7',
    showGlassPane: true
  },
  // ===== UNIT 1: JOURNEY & KUNG FU DOJO (targets mode) =====
  g5a_u1_1: {
    unitId: 'g5a_u1', levelId: 1, sceneNameZh: '西游山门演武场 + 藏经石室', sceneNameEn: 'Journey Dojo + Scroll Vault',
    room2Name: 'SCROLL VAULT', consoleName: 'Rune Targets', bgColor: '#1f100b', fogColor: '#1f100b',
    ceilingColor: '#451a03', barColor: '#b45309', cellLightColor: '#fef3c7', room2LightColor: '#fde047', corrLightColor: '#fb923c', doorColor: '#7f1d1d', showGlassPane: false
  },
  g5a_u1_2: {
    unitId: 'g5a_u1', levelId: 2, sceneNameZh: '国风魔法教室 + 书法秘阁', sceneNameEn: 'Magic Classroom + Ink Hall',
    room2Name: 'INK HALL', consoleName: 'Rune Targets', bgColor: '#1a1625', fogColor: '#1a1625',
    ceilingColor: '#3b1d14', barColor: '#ca8a04', cellLightColor: '#fffbeb', room2LightColor: '#bae6fd', corrLightColor: '#fbbf24', doorColor: '#991b1b', showGlassPane: false
  },
  g5a_u1_3: {
    unitId: 'g5a_u1', levelId: 3, sceneNameZh: '青山画院凉亭 + 云顶观画室', sceneNameEn: 'Green Hill Studio + Cloud Deck',
    room2Name: 'CLOUD DECK', consoleName: 'Rune Targets', bgColor: '#112622', fogColor: '#112622',
    ceilingColor: '#3f2e18', barColor: '#15803d', cellLightColor: '#fef9c3', room2LightColor: '#86efac', corrLightColor: '#38bdf8', doorColor: '#166534', showGlassPane: false
  },
  g5a_u1_4: {
    unitId: 'g5a_u1', levelId: 4, sceneNameZh: '中华功夫大殿 + 汉字篆刻阁', sceneNameEn: 'Kung Fu Hall + Character Vault',
    room2Name: 'CHARACTER VAULT', consoleName: 'Rune Targets', bgColor: '#260d0d', fogColor: '#260d0d',
    ceilingColor: '#450a0a', barColor: '#f59e0b', cellLightColor: '#fde68a', room2LightColor: '#fca5a5', corrLightColor: '#f59e0b', doorColor: '#991b1b', showGlassPane: false
  },
  // ===== UNIT 2: TRADITIONAL FESTIVALS COURTYARD (lanterns mode) =====
  g5a_u2_1: {
    unitId: 'g5a_u2', levelId: 1, sceneNameZh: '中秋月影庭院 + 桂花赏月阁', sceneNameEn: 'Mid-Autumn Court + Moon Pavilion',
    room2Name: 'MOON PAVILION', consoleName: 'Sky Lantern Wheel', bgColor: '#160b24', fogColor: '#160b24',
    ceilingColor: '#2e1065', barColor: '#f59e0b', cellLightColor: '#fef08a', room2LightColor: '#fde68a', corrLightColor: '#c084fc', doorColor: '#881337', showGlassPane: false
  },
  g5a_u2_2: {
    unitId: 'g5a_u2', levelId: 2, sceneNameZh: '重阳登高菊院 + 敬老茶室', sceneNameEn: 'Double Ninth Yard + Tea Room',
    room2Name: 'TEA ROOM', consoleName: 'Sky Lantern Wheel', bgColor: '#21130d', fogColor: '#21130d',
    ceilingColor: '#451a03', barColor: '#d97706', cellLightColor: '#fef3c7', room2LightColor: '#fcd34d', corrLightColor: '#fb923c', doorColor: '#9a3412', showGlassPane: false
  },
  g5a_u2_3: {
    unitId: 'g5a_u2', levelId: 3, sceneNameZh: '清明春雨长廊 + 江南青团坊', sceneNameEn: 'Spring Rain Hall + Rice Ball Room',
    room2Name: 'SPRING HALL', consoleName: 'Sky Lantern Wheel', bgColor: '#0d2224', fogColor: '#0d2224',
    ceilingColor: '#134e4a', barColor: '#34d399', cellLightColor: '#d1fae5', room2LightColor: '#6ee7b7', corrLightColor: '#2dd4bf', doorColor: '#0f766e', showGlassPane: true
  },
  g5a_u2_4: {
    unitId: 'g5a_u2', levelId: 4, sceneNameZh: '二十四节气殿 + 丰收粮仓阁', sceneNameEn: 'Solar Terms Hall + Harvest Loft',
    room2Name: 'HARVEST LOFT', consoleName: 'Sky Lantern Wheel', bgColor: '#1c1509', fogColor: '#1c1509',
    ceilingColor: '#422006', barColor: '#eab308', cellLightColor: '#fef9c3', room2LightColor: '#fde047', corrLightColor: '#facc15', doorColor: '#854d0e', showGlassPane: false
  },
  // ===== UNIT 3: FOREST ECO CAMP & SORTING BASE (sorting mode) =====
  g5a_u3_1: {
    unitId: 'g5a_u3', levelId: 1, sceneNameZh: '森林露营木屋 + 蔬菜储藏室', sceneNameEn: 'Forest Camp + Veggie Room',
    room2Name: 'VEGGIE ROOM', consoleName: 'Eco Sorting Bins', bgColor: '#0b2215', fogColor: '#0b2215',
    ceilingColor: '#14532d', barColor: '#4ade80', cellLightColor: '#ecfdf5', room2LightColor: '#bbf7d0', corrLightColor: '#34d399', doorColor: '#166534', showGlassPane: false
  },
  g5a_u3_2: {
    unitId: 'g5a_u3', levelId: 2, sceneNameZh: '阳光家庭厨房 + 整洁收纳间', sceneNameEn: 'Family Kitchen + Tidy Room',
    room2Name: 'TIDY ROOM', consoleName: 'Eco Sorting Bins', bgColor: '#122620', fogColor: '#122620',
    ceilingColor: '#166534', barColor: '#38bdf8', cellLightColor: '#fef9c3', room2LightColor: '#bae6fd', corrLightColor: '#38bdf8', doorColor: '#0e7490', showGlassPane: true
  },
  g5a_u3_3: {
    unitId: 'g5a_u3', levelId: 3, sceneNameZh: '社区志愿大厅 + 环保海报墙室', sceneNameEn: 'Helper Center + Poster Hall',
    room2Name: 'POSTER HALL', consoleName: 'Eco Sorting Bins', bgColor: '#0d241c', fogColor: '#0d241c',
    ceilingColor: '#155e31', barColor: '#22c55e', cellLightColor: '#f0fdf4', room2LightColor: '#fde68a', corrLightColor: '#4ade80', doorColor: '#15803d', showGlassPane: false
  },
  g5a_u3_4: {
    unitId: 'g5a_u3', levelId: 4, sceneNameZh: '未来环保分拣站 + 绿色能源室', sceneNameEn: 'Eco Station + Green Vault',
    room2Name: 'GREEN VAULT', consoleName: 'Eco Sorting Bins', bgColor: '#072227', fogColor: '#072227',
    ceilingColor: '#0f766e', barColor: '#2dd4bf', cellLightColor: '#ecfeff', room2LightColor: '#86efac', corrLightColor: '#22d3ee', doorColor: '#047857', showGlassPane: true
  },
  // ===== UNIT 7: OLYMPIC SPORTS ARENA (sports mode) =====
  g5a_u7_1: {
    unitId: 'g5a_u7', levelId: 1, sceneNameZh: '羽球竞技主馆 + 冠军装备室', sceneNameEn: 'Badminton Arena + Gear Room',
    room2Name: 'GEAR ROOM', consoleName: 'Olympic Goal', bgColor: '#081a38', fogColor: '#081a38',
    ceilingColor: '#1e3a8a', barColor: '#38bdf8', cellLightColor: '#f0f9ff', room2LightColor: '#fde047', corrLightColor: '#38bdf8', doorColor: '#1d4ed8', showGlassPane: true
  },
  g5a_u7_2: {
    unitId: 'g5a_u7', levelId: 2, sceneNameZh: '网球橄榄球场 + 战术分析室', sceneNameEn: 'Tennis Court + Team Room',
    room2Name: 'TEAM ROOM', consoleName: 'Olympic Goal', bgColor: '#0a261c', fogColor: '#0a261c',
    ceilingColor: '#14532d', barColor: '#4ade80', cellLightColor: '#f0fdf4', room2LightColor: '#86efac', corrLightColor: '#22c55e', doorColor: '#15803d', showGlassPane: true
  },
  g5a_u7_3: {
    unitId: 'g5a_u7', levelId: 3, sceneNameZh: '冬奥冰雪冰球馆 + 滑雪休息厅', sceneNameEn: 'Winter Ice Rink + Ski Lounge',
    room2Name: 'SKI LOUNGE', consoleName: 'Olympic Goal', bgColor: '#072038', fogColor: '#072038',
    ceilingColor: '#0c4a6e', barColor: '#7dd3fc', cellLightColor: '#e0f2fe', room2LightColor: '#bae6fd', corrLightColor: '#67e8f9', doorColor: '#0369a1', showGlassPane: true
  },
  g5a_u7_4: {
    unitId: 'g5a_u7', levelId: 4, sceneNameZh: '奥运五环决赛殿 + 金牌荣耀厅', sceneNameEn: 'Olympic Finals + Gold Hall',
    room2Name: 'GOLD HALL', consoleName: 'Olympic Goal', bgColor: '#1b1408', fogColor: '#1b1408',
    ceilingColor: '#451a03', barColor: '#fbbf24', cellLightColor: '#fef9c3', room2LightColor: '#fde047', corrLightColor: '#fbbf24', doorColor: '#b45309', showGlassPane: true
  },
  // ===== UNIT 4: MIDTERM STAR VAULT (crystals mode · Revision I) =====
  g5a_u4_1: {
    unitId: 'g5a_u4', levelId: 1, sceneNameZh: '期中星辰前哨密室 + 古卷星盘室', sceneNameEn: 'Midterm Star Vault + Scroll Room',
    room2Name: 'SCROLL ROOM', consoleName: 'Star Crystals', bgColor: '#0c1033', fogColor: '#0c1033',
    ceilingColor: '#1e1b4b', barColor: '#a78bfa', cellLightColor: '#e0e7ff', room2LightColor: '#fde047', corrLightColor: '#818cf8', doorColor: '#4338ca', showGlassPane: true
  },
  g5a_u4_2: {
    unitId: 'g5a_u4', levelId: 2, sceneNameZh: '期中 Boss 星辰大殿 + 错词净化厅', sceneNameEn: 'Midterm Boss Hall + Crystal Vault',
    room2Name: 'CRYSTAL VAULT', consoleName: 'Star Crystals', bgColor: '#130b2e', fogColor: '#130b2e',
    ceilingColor: '#2e1065', barColor: '#c084fc', cellLightColor: '#f3e8ff', room2LightColor: '#fde047', corrLightColor: '#c084fc', doorColor: '#6b21a8', showGlassPane: true
  },
  // ===== UNIT 8: GRAND VICTORY STARGATE (portal mode · Revision II) =====
  g5a_u8_1: {
    unitId: 'g5a_u8', levelId: 1, sceneNameZh: '下半册黄金星门厅 + 宝石密藏室', sceneNameEn: 'Golden Stargate + Gem Chamber',
    room2Name: 'GEM CHAMBER', consoleName: 'Golden Stargate', bgColor: '#141008', fogColor: '#141008',
    ceilingColor: '#292524', barColor: '#fbbf24', cellLightColor: '#fef3c7', room2LightColor: '#fde047', corrLightColor: '#f59e0b', doorColor: '#92400e', showGlassPane: true
  },
  g5a_u8_2: {
    unitId: 'g5a_u8', levelId: 2, sceneNameZh: '五上全册王者星门殿 + 冠军皇冠厅', sceneNameEn: 'Grand Final Stargate + Crown Hall',
    room2Name: 'CROWN HALL', consoleName: 'Golden Stargate', bgColor: '#090910', fogColor: '#090910',
    ceilingColor: '#1c1917', barColor: '#facc15', cellLightColor: '#fef9c3', room2LightColor: '#67e8f9', corrLightColor: '#fbbf24', doorColor: '#b45309', showGlassPane: true
  }
};

export function getSceneTheme(unitId: UnitId, levelId: LevelId): SceneThemeDef {
  return SCENE_THEMES[`${unitId}_${levelId}`] || SCENE_THEMES[`${unitId}_1`] || SCENE_THEMES.g5a_u5_1!;
}

export const TUNNEL_LAYER_NAMES = ['Soft Dirt', 'Clay Layer', 'Hard Rock', 'Plane Gate'];

export interface EscapeState {
  screen: GameScreen;
  unitId: UnitId;
  mode: GameplayMode;
  levelId: LevelId;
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
  getOutline?: () => THREE.LineSegments;
  getPrompt: () => string | null;
}

type SortingBinIndex = 0 | 1 | 2;

const SORTING_BINS: ReadonlyArray<{
  index: SortingBinIndex;
  id: 'bin_0' | 'bin_1' | 'bin_2';
  name: string;
  emoji: string;
  category: string;
  items: ReadonlyArray<string>;
  color: string;
  bagColor: string;
  emissive: string;
  x: number;
}> = [
  {
    index: 0,
    id: 'bin_0',
    name: 'BLUE',
    emoji: '♻️',
    category: 'Recyclable',
    items: ['newspaper', 'plastic bottle', 'tin can'],
    color: '#0284c7',
    bagColor: '#38bdf8',
    emissive: '#0284c7',
    x: -0.46
  },
  {
    index: 1,
    id: 'bin_1',
    name: 'RED',
    emoji: '☢️',
    category: 'Harmful',
    items: ['old battery', 'broken bulb', 'paint can'],
    color: '#dc2626',
    bagColor: '#f87171',
    emissive: '#dc2626',
    x: 0
  },
  {
    index: 2,
    id: 'bin_2',
    name: 'GREEN',
    emoji: '🌿',
    category: 'Eco Waste',
    items: ['banana peel', 'apple core', 'dry leaves'],
    color: '#16a34a',
    bagColor: '#4ade80',
    emissive: '#16a34a',
    x: 0.46
  }
];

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
  { minX: 1.22, maxX: 2.8, minZ: -1.65, maxZ: -0.65 },
  // Room B decorative prop corner (back-left x=-1.95, z=5.75)
  { minX: -2.65, maxX: -1.25, minZ: 5.15, maxZ: 6.4 }
];

// Partition wall segments flanking the 1.7m doorway at z = 3.0 (active when Room B is unlocked!)
const PARTITION_BOXES: Box2D[] = [
  { minX: -3.1, maxX: -0.86, minZ: 2.84, maxZ: 3.16 },
  { minX: 0.86, maxX: 3.1, minZ: 2.84, maxZ: 3.16 }
];

// Center 3D Landmark Repair Console footprint (active in Unit 6 'console' mode!)
const CONSOLE_BOX: Box2D = { minX: -0.58, maxX: 0.58, minZ: -0.72, maxZ: 0.42 };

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

  // Held 3D Tool Viewmodel attached to camera (unique 4-tier sculpted sets per unit mode!)
  private toolPivot = new THREE.Group();
  private toolOffsetGroup = new THREE.Group();
  private toolSets!: HeldToolSets;
  private toolBounds = new Map<THREE.Group, { center: THREE.Vector3; radius: number }>();
  private showcaseHalo = new THREE.Group();
  private showcaseRingOuter!: THREE.Mesh;
  private showcaseRingInner!: THREE.Mesh;
  private showcaseLight!: THREE.PointLight;
  private toolShowcaseTimer = 0;
  private readonly toolShowcaseDuration = 2.4;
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
  private clueMeshes = new Map<string, THREE.Mesh>();
  private ladderGroup = new THREE.Group();
  private dirtMound!: THREE.Mesh;
  private safeDoor!: THREE.Mesh;
  private traderMesh!: THREE.Group;

  // Dynamic Theme & Dual-Room Connected Architecture (Room A + Room B!)
  private themeWallTextures!: Partial<Record<SceneKey, THREE.CanvasTexture>>;
  private themeFloorTextures!: Partial<Record<SceneKey, THREE.CanvasTexture>>;
  private wallMat!: THREE.MeshStandardMaterial;
  private floorMat!: THREE.MeshStandardMaterial;
  private ceilingMat!: THREE.MeshStandardMaterial;
  private barMat!: THREE.MeshStandardMaterial;
  private doorMat!: THREE.MeshStandardMaterial;
  private cellLight!: THREE.PointLight;
  private room2Light!: THREE.PointLight;
  private corrLight1!: THREE.PointLight;
  private corrLight2!: THREE.PointLight;
  private airportGlassPane!: THREE.Mesh;
  private room2Door!: THREE.Mesh;
  private room2DoorSign!: THREE.Mesh;
  private room2DoorOpenLerp = 0;
  private room2DoorSignUnlocked = false;
  private room2PropGroups = new Map<LevelId, THREE.Group>();

  // Unit 6 Bespoke 3D Landmark Repair Consoles + 4 Brand-New Non-Repeating Unit Modes (U1/U2/U3/U7)!
  private consoleRoot = new THREE.Group();
  private holeOutline!: THREE.LineSegments;
  private consoleOutline!: THREE.LineSegments;
  private lanternsOutline!: THREE.LineSegments;
  private crystalsOutline!: THREE.LineSegments;
  private portalOutline!: THREE.LineSegments;
  private consoleModeHitMeshes: THREE.Object3D[] = [];
  private lanternsHitMeshes: THREE.Object3D[] = [];
  private crystalsHitMeshes: THREE.Object3D[] = [];
  private portalHitMeshes: THREE.Object3D[] = [];
  private consoleGroups = new Map<LevelId, THREE.Group>();
  private consoleSpinners: THREE.Object3D[] = [];
  private consolePillars: THREE.Mesh[] = [];
  private consoleExitRing!: THREE.Mesh;

  private targetsRoot = new THREE.Group();
  private targetOrbs: THREE.Mesh[] = [];
  private targetOrbPopTimers: number[] = [0, 0, 0];
  private targetsOrbitAngle = 0;
  private lanternsRoot = new THREE.Group();
  private solarWheel!: THREE.Object3D;
  private skyLanterns: THREE.Group[] = [];
  private sortingRoot = new THREE.Group();
  private sortingBinGroups: THREE.Group[] = [];
  private sortingBinBodyMats: THREE.MeshStandardMaterial[] = [];
  private sortingTargetBin: SortingBinIndex = 0;
  private sortingCurrentItem = 'newspaper';
  private sortingWrongBinIndex = -1;
  private sortingWrongTimer = 0;
  private sortingSuccessTimer = 0;
  private ecoBagMesh!: THREE.Mesh;
  private ecoBagRing!: THREE.Mesh;
  private ecoBarFill!: THREE.Mesh;
  private sportsRoot = new THREE.Group();
  private sportsBullseye!: THREE.Object3D;
  private sportsBullseyeOuterMat!: THREE.MeshStandardMaterial;
  private sportsHitFlashTimer = 0;
  private sportsMovePhase = 0;
  private olympicRings: THREE.Mesh[] = [];
  private crystalsRoot = new THREE.Group();
  private crystalTowers: THREE.Mesh[] = [];
  private crystalCore!: THREE.Mesh;
  private crystalsOrbitAngle = 0;
  private portalRoot = new THREE.Group();
  private portalRings: THREE.Mesh[] = [];
  private portalGems: THREE.Mesh[] = [];
  private portalVortex!: THREE.Mesh;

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
    unitId: 'g5a_u5',
    mode: 'tunnel',
    levelId: 1,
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
    const hemi = new THREE.HemisphereLight('#c7d2fe', '#334155', 0.9);
    this.scene.add(hemi);

    this.cellLight = new THREE.PointLight('#fffbeb', 2.4, 11, 1.3);
    this.cellLight.position.set(0, 2.9, 0.2);
    this.cellLight.castShadow = true;
    this.scene.add(this.cellLight);

    this.room2Light = new THREE.PointLight('#fde68a', 2.2, 10, 1.3);
    this.room2Light.position.set(0, 2.85, 4.8);
    this.scene.add(this.room2Light);

    const deskLamp = new THREE.PointLight('#fbbf24', 1.2, 5, 1.5);
    deskLamp.position.set(2.1, 1.35, -0.6);
    this.scene.add(deskLamp);

    this.corrLight1 = new THREE.PointLight('#93c5fd', 2.2, 14, 1.2);
    this.corrLight1.position.set(-3.2, 2.9, -4.4);
    this.scene.add(this.corrLight1);

    this.corrLight2 = new THREE.PointLight('#93c5fd', 2.2, 14, 1.2);
    this.corrLight2.position.set(3.2, 2.9, -4.4);
    this.scene.add(this.corrLight2);
  }

  private addGlowOutline(
    obj: THREE.Object3D,
    boxSize: [number, number, number],
    offset: [number, number, number] = [0, 0, 0],
    color = '#22ff66'
  ): THREE.LineSegments {
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]));
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2 });
    const lines = new THREE.LineSegments(geo, mat);
    lines.position.set(offset[0], offset[1], offset[2]);
    lines.visible = false;
    obj.add(lines);
    return lines;
  }

  private buildEnvironment(): void {
    const dojoW = createDojoWallTexture();
    const dojoF = createDojoFloorTexture();
    const festW = createFestivalWallTexture();
    const festF = createFestivalFloorTexture();
    const campW = createCampWallTexture();
    const campF = createCampFloorTexture();
    const arenaW = createArenaWallTexture();
    const arenaF = createArenaFloorTexture();
    const starW = createStarVaultWallTexture();
    const starF = createStarVaultFloorTexture();
    const gateW = createStargateWallTexture();
    const gateF = createStargateFloorTexture();

    this.themeWallTextures = {
      g5a_u5_1: createConcreteWallTexture(),
      g5a_u5_2: createAirportWallTexture(),
      g5a_u5_3: createMuseumWallTexture(),
      g5a_u5_4: createBambooCabinWallTexture(),
      g5a_u6_1: createObservatoryWallTexture(),
      g5a_u6_2: createParisWallTexture(),
      g5a_u6_3: createBigBenWallTexture(),
      g5a_u6_4: createUNHallWallTexture(),
      g5a_u1_1: dojoW, g5a_u1_2: dojoW, g5a_u1_3: dojoW, g5a_u1_4: dojoW,
      g5a_u2_1: festW, g5a_u2_2: festW, g5a_u2_3: festW, g5a_u2_4: festW,
      g5a_u3_1: campW, g5a_u3_2: campW, g5a_u3_3: campW, g5a_u3_4: campW,
      g5a_u4_1: starW, g5a_u4_2: starW,
      g5a_u7_1: arenaW, g5a_u7_2: arenaW, g5a_u7_3: arenaW, g5a_u7_4: arenaW,
      g5a_u8_1: gateW, g5a_u8_2: gateW
    };
    this.themeFloorTextures = {
      g5a_u5_1: createFloorTexture(),
      g5a_u5_2: createAirportFloorTexture(),
      g5a_u5_3: createMuseumFloorTexture(),
      g5a_u5_4: createBambooFloorTexture(),
      g5a_u6_1: createObservatoryFloorTexture(),
      g5a_u6_2: createParisFloorTexture(),
      g5a_u6_3: createBigBenFloorTexture(),
      g5a_u6_4: createUNHallFloorTexture(),
      g5a_u1_1: dojoF, g5a_u1_2: dojoF, g5a_u1_3: dojoF, g5a_u1_4: dojoF,
      g5a_u2_1: festF, g5a_u2_2: festF, g5a_u2_3: festF, g5a_u2_4: festF,
      g5a_u3_1: campF, g5a_u3_2: campF, g5a_u3_3: campF, g5a_u3_4: campF,
      g5a_u4_1: starF, g5a_u4_2: starF,
      g5a_u7_1: arenaF, g5a_u7_2: arenaF, g5a_u7_3: arenaF, g5a_u7_4: arenaF,
      g5a_u8_1: gateF, g5a_u8_2: gateF
    };
    const woodTex = createWoodTexture();
    const rugTex = createPandaRugTexture();
    const dirtTex = createTunnelDirtTexture();
    const posterTex = createChengduPosterTexture();

    this.wallMat = new THREE.MeshStandardMaterial({ map: this.themeWallTextures.g5a_u5_1, roughness: 0.84 });
    this.floorMat = new THREE.MeshStandardMaterial({ map: this.themeFloorTextures.g5a_u5_1, roughness: 0.82 });
    this.ceilingMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.92 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
    this.barMat = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.72, roughness: 0.35 });
    this.doorMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 });
    const wallMat = this.wallMat;
    const floorMat = this.floorMat;
    const ironMat = this.barMat;

    // Extended floor & ceiling covering Corridor + Room A + Connected Room B (z from -7 to +7)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), this.ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.2, 0);
    this.scene.add(ceiling);

    const lampFixture = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.08, 0.28),
      new THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    lampFixture.position.set(0, 3.15, 0.2);
    this.scene.add(lampFixture);

    const lampFixture2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.08, 0.28),
      new THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    lampFixture2.position.set(0, 3.15, 4.8);
    this.scene.add(lampFixture2);

    // Side walls span BOTH Room A & Room B (z = -2.6 .. +6.7, length 9.4, center z = 2.05)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 9.4), wallMat);
    leftWall.position.set(-3.0, 1.6, 2.05);
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 9.4), wallMat);
    rightWall.position.set(3.0, 1.6, 2.05);
    this.scene.add(rightWall);

    // Partition wall between Room A and Room B at z = 3.0 with a 1.72m doorway in the center!
    const partLeft = new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.2, 0.22), wallMat);
    partLeft.position.set(-1.93, 1.6, 3.0);
    this.scene.add(partLeft);

    const partRight = new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.2, 0.22), wallMat);
    partRight.position.set(1.93, 1.6, 3.0);
    this.scene.add(partRight);

    const partHeader = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.22), wallMat);
    partHeader.position.set(0, 2.775, 3.0);
    this.scene.add(partHeader);

    // Far back wall of Room B at z = 6.6
    const room2BackWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 0.2), wallMat);
    room2BackWall.position.set(0, 1.6, 6.6);
    this.scene.add(room2BackWall);

    // Sliding Security Door separating Room A & Room B (opens smoothly at 50% Tunnel!)
    this.room2Door = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.36, 0.14), this.doorMat);
    this.room2Door.position.set(0, 1.18, 3.0);
    const doorOutline = this.addGlowOutline(this.room2Door, [1.78, 2.4, 0.18], [0, 0, 0]);
    this.scene.add(this.room2Door);

    // Glowing sign above Room 2 Doorway
    this.room2DoorSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.72, 0.44),
      new THREE.MeshStandardMaterial({
        map: createRoom2DoorSignTexture(getSceneTheme('g5a_u5', 1).room2Name, false),
        roughness: 0.45
      })
    );
    this.room2DoorSign.rotation.y = Math.PI;
    this.room2DoorSign.position.set(0, 2.74, 2.86);
    this.scene.add(this.room2DoorSign);

    this.occluderMeshes.push(ceiling, leftWall, rightWall, partLeft, partRight, partHeader, room2BackWall, this.room2Door);

    this.interactables.push({
      id: 'room2_door',
      hitMeshes: [this.room2Door],
      outline: doorOutline,
      getPrompt: () => {
        if (this.state.tunnelPercent >= 50) return null;
        return `🔒 Opens at 50%! (${Math.floor(this.state.tunnelPercent)}%)`;
      }
    });

    // Themed centerpiece props in Room B back-left corner (-1.95, 0, 5.75)
    this.buildRoom2ThemeProps(woodMat);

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

    // Translucent airport terminal glass pane (visible on Level 2!)
    this.airportGlassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.9, 2.95),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.airportGlassPane.position.set(0, 1.55, -2.56);
    this.airportGlassPane.visible = false;
    this.scene.add(this.airportGlassPane);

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

    // ===== 4 ILLUSTRATED WALL CLUE PHOTOS (Part 1 & 2 in Room A; Part 3 & 4 in Connected Room B!) =====
    const initClues = getLevelClues('g5a_u5', 1);
    const cluePlacements: Array<{
      slotIdx: number;
      id: string;
      pos: [number, number, number];
      rotY: number;
    }> = [
      { slotIdx: 0, id: 'clue_l15', pos: [-2.88, 1.86, -1.18], rotY: Math.PI / 2 },
      { slotIdx: 1, id: 'clue_l16', pos: [-2.88, 1.86, 0.95], rotY: Math.PI / 2 },
      { slotIdx: 2, id: 'clue_l17', pos: [-2.88, 1.84, 4.55], rotY: Math.PI / 2 },
      { slotIdx: 3, id: 'clue_l18', pos: [0.35, 1.84, 6.48], rotY: Math.PI }
    ];
    for (const cp of cluePlacements) {
      const initClue = initClues[cp.slotIdx];
      const clueGroup = new THREE.Group();
      clueGroup.position.set(cp.pos[0], cp.pos[1], cp.pos[2]);
      clueGroup.rotation.y = cp.rotY;

      const clueTex = createWallCluePosterTexture(
        initClue.imageUrl,
        initClue.lesson,
        initClue.wordsLabel,
        initClue.sentence,
        initClue.accentColor
      );
      const clueMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.52, 1.14),
        new THREE.MeshStandardMaterial({ map: clueTex, roughness: 0.52 })
      );
      this.clueMeshes.set(cp.id, clueMesh);
      clueGroup.add(clueMesh);
      const clueOutline = this.addGlowOutline(clueGroup, [1.6, 1.22, 0.08], [0, 0, 0.02]);
      // Persistent green border shown once this Wall Photo Clue passes verification!
      const verifiedGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.56, 1.18, 0.04));
      const verifiedMat = new THREE.LineBasicMaterial({ color: '#4ade80' });
      const verifiedFrame = new THREE.LineSegments(verifiedGeo, verifiedMat);
      verifiedFrame.position.set(0, 0, 0.015);
      verifiedFrame.visible = false;
      clueGroup.add(verifiedFrame);
      this.clueVerifiedFrames.set(cp.id, verifiedFrame);

      this.scene.add(clueGroup);

      this.interactables.push({
        id: cp.id,
        hitMeshes: [clueMesh],
        outline: clueOutline,
        getPrompt: () => {
          const clue = getLevelClues(this.state.unitId, this.state.levelId)[cp.slotIdx];
          if (this.state.tunnelPercent < clue.unlockAtPercent) {
            return `🔒 Opens at ${clue.unlockAtPercent}%!`;
          }
          const done = this.state.verifiedClues.includes(clue.id);
          return done
            ? `✅ [Click] Photo ${clue.chapter} (${clue.wordsLabel})`
            : `🖼️ [Click] Photo ${clue.chapter} (${clue.wordsLabel})`;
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
      getPrompt: () => {
        const t1 = getUnitDef(this.state.unitId).tools[1];
        return this.state.toolLevel === 0
          ? `${t1.emoji} [Click] Get ${t1.name}`
          : '🛏️ [Click] Rest (+12⚡)';
      }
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

    // Compact double-sided invisible cylinder hitbox fitted tightly to the floor tunnel opening
    this.holeHitCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 0.45, 16),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    this.holeHitCylinder.position.y = 0.22;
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
    this.holeOutline = holeOutline;
    this.scene.add(holeGroup);

    // ===== 2B. UNIT 6 BESPOKE 3D LANDMARK REPAIR CONSOLES & MODE-SPECIFIC 3D PROPS =====
    this.buildLandmarkConsoles();

    this.interactables.push({
      id: 'tunnel',
      hitMeshes: [
        this.holeRimMesh,
        this.holeMesh,
        this.holeHitCylinder,
        ...this.consoleModeHitMeshes,
        ...this.lanternsHitMeshes,
        ...this.crystalsHitMeshes,
        ...this.portalHitMeshes
      ],
      outline: holeOutline,
      getOutline: () => {
        if (this.state.mode === 'console') return this.consoleOutline;
        if (this.state.mode === 'lanterns') return this.lanternsOutline;
        if (this.state.mode === 'crystals') return this.crystalsOutline;
        if (this.state.mode === 'portal') return this.portalOutline;
        return this.holeOutline;
      },
      getPrompt: () => {
        const mode = this.state.mode;
        // targets, sorting, and sports have their own dedicated interactive 3D targets!
        if (mode === 'targets' || mode === 'sorting' || mode === 'sports') return null;
        if (mode === 'tunnel' && !this.state.rugOpen) return null;
        const prereq = this.getCenterPrereqOrExitPrompt();
        if (prereq) return prereq;
        const theme = getSceneTheme(this.state.unitId, this.state.levelId);
        const pct = Math.floor(this.state.tunnelPercent);
        if (mode === 'lanterns') return `🏮 [Click] LIGHT LANTERN! (${pct}%)`;
        if (mode === 'crystals') return `🔮 [Click] CHARGE CRYSTAL! (${pct}%)`;
        if (mode === 'portal') return `🌌 [Click] POWER STARGATE! (${pct}%)`;
        return mode === 'console'
          ? `⚙️ [Click] FIX ${theme.consoleName || 'CONSOLE'} (${pct}%)`
          : `⛏️ [Click] DIG! (${pct}%)`;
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
      getPrompt: () => {
        if (this.state.mode !== 'tunnel') return null;
        return this.state.rugOpen ? '🧶 [R] Hide Rug' : '🧶 [R] Open Rug';
      }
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
        const tools = getUnitDef(this.state.unitId).tools;
        if (this.state.toolLevel === 0) {
          return `⬅️ Get ${tools[1].name} on Left first!`;
        }
        const next = tools[this.state.toolLevel + 1];
        return next ? `🛠️ [Click] Free ${next.name}` : `🛠️ Max Tool Ready!`;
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

    // ===== 4. SECRET WALL SAFE (Inside Connected Room B!) =====
    const safeGroup = new THREE.Group();
    safeGroup.position.set(2.74, 1.22, 4.75);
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
        const unit = getUnitDef(this.state.unitId);
        const total = getLevelClues(this.state.unitId, this.state.levelId).length;
        if (this.state.tunnelPercent < 100 || this.state.verifiedClues.length < total) {
          return `🔒 Need 100% + 4 Photos (${this.state.verifiedClues.length}/${total})`;
        }
        return `🔐 [Click] Open Safe (${unit.passName})`;
      }
    });
  }

  private buildLandmarkConsoles(): void {
    this.consoleRoot.position.set(0, 0, -0.15);
    this.consoleRoot.visible = false;

    const makeHitMat = () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      });

    this.consoleOutline = this.addGlowOutline(this.consoleRoot, [1.5, 2.02, 1.5], [0, 1.01, 0]);

    this.consoleExitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.76, 0.96, 28),
      new THREE.MeshBasicMaterial({ color: '#4ade80', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    this.consoleExitRing.rotation.x = -Math.PI / 2;
    this.consoleExitRing.position.y = 0.04;
    this.consoleExitRing.visible = false;
    this.consoleRoot.add(this.consoleExitRing);

    const brassMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.25 });
    const slateMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });
    const cyanGlow = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
      roughness: 0.25
    });

    // Level 1 (Lesson 19): 3D Holographic World Map Pedestal
    const c1 = new THREE.Group();
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.82, 16), slateMat);
    base1.position.y = 0.41;
    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.04, 10, 24), brassMat);
    rim1.rotation.x = Math.PI / 2;
    rim1.position.y = 0.84;
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0369a1', emissiveIntensity: 0.55, roughness: 0.35 })
    );
    globe.position.y = 1.24;
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 8, 28), brassMat);
    orbit1.position.y = 1.24;
    orbit1.rotation.x = 1.05;
    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    orbit2.position.y = 1.24;
    orbit2.rotation.y = 0.7;
    orbit2.rotation.x = 0.5;
    const c1Hit = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.8, 16), makeHitMat());
    c1Hit.position.y = 0.9;
    c1.add(base1, rim1, globe, orbit1, orbit2, c1Hit);
    this.consoleModeHitMeshes.push(c1Hit);
    this.consoleSpinners.push(globe, orbit1, orbit2);
    this.consoleRoot.add(c1);
    this.consoleGroups.set(1, c1);

    // Level 2 (Lesson 20): 3D Paris Eiffel Signal Tower
    const c2 = new THREE.Group();
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.55, 0.86), slateMat);
    base2.position.y = 0.275;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.35, 4), brassMat);
    spire.position.y = 1.22;
    spire.rotation.y = Math.PI / 4;
    const ringBlue = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 8, 24), cyanGlow);
    ringBlue.rotation.x = Math.PI / 2;
    ringBlue.position.y = 1.05;
    const ringWhite = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.024, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#f8fafc' })
    );
    ringWhite.rotation.x = Math.PI / 2;
    ringWhite.position.y = 1.35;
    const ringRed = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.024, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#f43f5e' })
    );
    ringRed.rotation.x = Math.PI / 2;
    ringRed.position.y = 1.64;
    const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), cyanGlow);
    beaconTop.position.y = 1.92;
    const c2Hit = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.0, 16), makeHitMat());
    c2Hit.position.y = 1.0;
    c2.add(base2, spire, ringBlue, ringWhite, ringRed, beaconTop, c2Hit);
    this.consoleModeHitMeshes.push(c2Hit);
    this.consoleSpinners.push(spire, ringBlue, ringWhite, ringRed);
    c2.visible = false;
    this.consoleRoot.add(c2);
    this.consoleGroups.set(2, c2);

    // Level 3 (Lesson 21): 3D Big Ben Giant Clockwork Gears
    const c3 = new THREE.Group();
    const base3 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.78, 0.78), slateMat);
    base3.position.y = 0.39;
    const dialFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#f59e0b', emissiveIntensity: 0.4 })
    );
    dialFace.rotation.x = Math.PI / 2;
    dialFace.position.set(0, 1.22, -0.1);
    const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 12), brassMat);
    gear1.position.set(0, 1.22, 0.05);
    const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 10), brassMat);
    gear2.position.set(0.34, 0.96, 0.08);
    const gear3 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 10), cyanGlow);
    gear3.position.set(-0.32, 0.96, 0.08);
    const c3Hit = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.68, 16), makeHitMat());
    c3Hit.position.y = 0.84;
    c3.add(base3, dialFace, gear1, gear2, gear3, c3Hit);
    this.consoleModeHitMeshes.push(c3Hit);
    this.consoleSpinners.push(gear1, gear2, gear3);
    c3.visible = false;
    this.consoleRoot.add(c3);
    this.consoleGroups.set(3, c3);

    // Level 4 (Lesson 22): 3D UN World Report & Earth Hologram Console
    const c4 = new THREE.Group();
    const base4 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.72, 0.76, 16),
      new THREE.MeshStandardMaterial({ color: '#0369a1', metalness: 0.55, roughness: 0.3 })
    );
    base4.position.y = 0.38;
    const unOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), cyanGlow);
    unOrb.position.y = 1.28;
    const pillarColors = ['#fbbf24', '#4ade80', '#38bdf8'];
    const pillarOffsets: Array<[number, number]> = [
      [-0.36, -0.22],
      [0.36, -0.22],
      [0, 0.38]
    ];
    for (let i = 0; i < 3; i++) {
      const pil = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.55, 0.14),
        new THREE.MeshStandardMaterial({
          color: pillarColors[i],
          emissive: pillarColors[i],
          emissiveIntensity: 0.45,
          roughness: 0.25
        })
      );
      pil.position.set(pillarOffsets[i][0], 0.85, pillarOffsets[i][1]);
      c4.add(pil);
      this.consolePillars.push(pil);
    }
    const c4Hit = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.68, 16), makeHitMat());
    c4Hit.position.y = 0.84;
    c4.add(base4, unOrb, c4Hit);
    this.consoleModeHitMeshes.push(c4Hit);
    this.consoleSpinners.push(unOrb);
    c4.visible = false;
    this.consoleRoot.add(c4);
    this.consoleGroups.set(4, c4);

    // ===== UNIT 1 (targets): Floating Glowing Journey/Kung Fu Rune Targets =====
    const altarBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.65 })
    );
    altarBase.position.y = 0.12;
    const altarRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.04, 8, 24), brassMat);
    altarRing.rotation.x = Math.PI / 2;
    altarRing.position.y = 0.26;
    const altarOutline = this.addGlowOutline(this.targetsRoot, [1.6, 0.34, 1.6], [0, 0.17, 0]);
    this.targetsRoot.add(altarBase, altarRing);
    const orbColors = ['#fbbf24', '#4ade80', '#f97316'];
    for (let i = 0; i < 3; i++) {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: orbColors[i],
          emissive: orbColors[i],
          emissiveIntensity: 0.55,
          metalness: 0.4,
          roughness: 0.2
        })
      );
      orb.position.set((i - 1) * 0.46, 1.15 + (i === 1 ? 0.28 : 0), 0);
      // Compact kid-friendly invisible hit sphere (radius 0.28) orbiting with each rune orb so real aiming is required!
      const orbHit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), makeHitMat());
      orb.add(orbHit);
      const orbOutline = this.addGlowOutline(orb, [0.56, 0.56, 0.56], [0, 0, 0]);
      this.targetOrbs.push(orb);
      this.targetsRoot.add(orb);

      this.interactables.push({
        id: `rune_${i}`,
        hitMeshes: [orb, orbHit],
        outline: orbOutline,
        getPrompt: () => {
          if (this.state.mode !== 'targets') return null;
          const prereq = this.getCenterPrereqOrExitPrompt();
          if (prereq) return prereq;
          return `⚡ [Click] STRIKE RUNE! (${Math.floor(this.state.tunnelPercent)}%)`;
        }
      });
    }
    // Altar clickable: at 100% triggers exit; before 100% guides kid to aim at the flying runes above!
    this.interactables.push({
      id: 'targets_exit',
      hitMeshes: [altarBase, altarRing],
      outline: altarOutline,
      getPrompt: () => {
        if (this.state.mode !== 'targets') return null;
        const prereq = this.getCenterPrereqOrExitPrompt();
        if (prereq) return prereq;
        return '⚡ Aim at the flying runes above!';
      }
    });
    this.targetsRoot.visible = false;
    this.consoleRoot.add(this.targetsRoot);

    // ===== UNIT 2 (lanterns): Rotating Solar-Term Wheel + Rising Sky Lanterns =====
    const wheelStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 0.68, 12),
      new THREE.MeshStandardMaterial({ color: '#581c3a', roughness: 0.6 })
    );
    wheelStand.position.y = 0.34;
    const wheelDisc = new THREE.Group();
    wheelDisc.position.y = 0.72;
    const discBody = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.09, 24), brassMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 24), cyanGlow);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.06;
    wheelDisc.add(discBody, innerRing);
    this.solarWheel = wheelDisc;
    const lanternWheelHit = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.35, 16), makeHitMat());
    lanternWheelHit.position.y = 0.68;
    this.lanternsHitMeshes.push(wheelStand, discBody, lanternWheelHit);
    this.lanternsOutline = this.addGlowOutline(this.lanternsRoot, [1.5, 1.98, 1.5], [0, 0.99, 0]);
    this.lanternsRoot.add(wheelStand, wheelDisc, lanternWheelHit);
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#f59e0b',
      emissiveIntensity: 0.75,
      roughness: 0.35
    });
    for (let i = 0; i < 4; i++) {
      const lg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.28, 10), lanternMat);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 10), brassMat);
      cap.position.y = 0.16;
      const lHit = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), makeHitMat());
      lg.add(body, cap, lHit);
      const ang = (i * Math.PI) / 2;
      lg.position.set(Math.cos(ang) * 0.44, 1.0, Math.sin(ang) * 0.44);
      this.skyLanterns.push(lg);
      this.lanternsHitMeshes.push(body, lHit);
      this.lanternsRoot.add(lg);
    }
    this.lanternsRoot.visible = false;
    this.consoleRoot.add(this.lanternsRoot);

    // ===== UNIT 3 (sorting): Real 3-Color Recycling Bins + Glowing Target Eco Bag =====
    const deck3 = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.12, 0.74),
      new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 })
    );
    deck3.position.y = 0.06;
    this.sortingRoot.add(deck3);
    for (const def of SORTING_BINS) {
      const binGroup = new THREE.Group();
      binGroup.position.set(def.x, 0, 0);

      const binMat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.emissive,
        emissiveIntensity: 0.18,
        roughness: 0.42
      });
      const binBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.66, 0.4), binMat);
      binBody.position.y = 0.45;
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.08, 0.44),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
      );
      lid.position.y = 0.8;
      const topBadge = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.03, 0.28),
        new THREE.MeshStandardMaterial({
          color: def.bagColor,
          emissive: def.emissive,
          emissiveIntensity: 0.45,
          roughness: 0.3
        })
      );
      topBadge.position.y = 0.855;
      // Non-overlapping per-bin hitbox (width 0.42 < 0.46 bin spacing!)
      const binHit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.52), makeHitMat());
      binHit.position.y = 0.5;

      const binOutline = this.addGlowOutline(binGroup, [0.44, 0.9, 0.5], [0, 0.5, 0]);
      binGroup.add(binBody, lid, topBadge, binHit);
      this.sortingBinGroups.push(binGroup);
      this.sortingBinBodyMats.push(binMat);
      this.sortingRoot.add(binGroup);

      this.interactables.push({
        id: def.id,
        hitMeshes: [binBody, lid, topBadge, binHit],
        outline: binOutline,
        getPrompt: () => {
          if (this.state.mode !== 'sorting') return null;
          const prereq = this.getCenterPrereqOrExitPrompt();
          if (prereq) return prereq;
          const targetBin = SORTING_BINS[this.sortingTargetBin];
          const pct = Math.floor(this.state.tunnelPercent);
          const itemLabel = this.sortingCurrentItem;
          if (pct >= 50) {
            if (def.index === this.sortingTargetBin) {
              return `${targetBin.emoji} Toss "${itemLabel}" → ${targetBin.category}! (${pct}%)`;
            }
            return `${targetBin.emoji} Sort "${itemLabel}" (${targetBin.category})! (Here: ${def.category})`;
          }
          if (def.index === this.sortingTargetBin) {
            return `${targetBin.emoji} "${itemLabel}" → ${targetBin.name} Bin! (${pct}%)`;
          }
          return `${targetBin.emoji} "${itemLabel}" → ${targetBin.name} Bin! (This is ${def.name})`;
        }
      });
    }
    this.ecoBagMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.85, roughness: 0.25 })
    );
    this.ecoBagMesh.position.set(0, 1.3, 0);
    const ecoBagHit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), makeHitMat());
    this.ecoBagMesh.add(ecoBagHit);
    const ecoBagOutline = this.addGlowOutline(this.ecoBagMesh, [0.5, 0.5, 0.5], [0, 0, 0], '#fde047');

    this.ecoBagRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.028, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    this.ecoBagRing.position.set(0, 1.3, 0);

    this.interactables.push({
      id: 'eco_bag',
      hitMeshes: [this.ecoBagMesh, ecoBagHit],
      outline: ecoBagOutline,
      getPrompt: () => {
        if (this.state.mode !== 'sorting') return null;
        const prereq = this.getCenterPrereqOrExitPrompt();
        if (prereq) return prereq;
        const targetBin = SORTING_BINS[this.sortingTargetBin];
        const pct = Math.floor(this.state.tunnelPercent);
        return pct >= 50
          ? `${targetBin.emoji} Sort "${this.sortingCurrentItem}" (${targetBin.category})!`
          : `${targetBin.emoji} "${this.sortingCurrentItem}" → ${targetBin.name} Bin!`;
      }
    });

    this.ecoBarFill = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.12, 0.08),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    this.ecoBarFill.position.set(0, 1.72, -0.26);
    this.sortingRoot.add(this.ecoBagMesh, this.ecoBagRing, this.ecoBarFill);
    this.setSortingTargetBin(0);
    this.sortingRoot.visible = false;
    this.consoleRoot.add(this.sortingRoot);

    // ===== UNIT 7 (sports): Olympic Goal + Moving Bullseye + 5 Olympic Rings! =====
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.3 });
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.48, 10), whiteMat);
    postL.position.set(-0.68, 0.74, -0.18);
    const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.48, 10), whiteMat);
    postR.position.set(0.68, 0.74, -0.18);
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.42, 10), whiteMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, 1.48, -0.18);
    const netPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.4),
      new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    netPlane.position.set(0, 0.74, -0.22);
    const bullseyeGroup = new THREE.Group();
    this.sportsBullseyeOuterMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 0.55
    });
    const bOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), this.sportsBullseyeOuterMat);
    bOuter.rotation.x = Math.PI / 2;
    const bCenter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#eab308', emissiveIntensity: 0.75 })
    );
    bCenter.rotation.x = Math.PI / 2;
    // Tight kid-friendly invisible hit sphere (radius 0.28 vs 0.24 visual bullseye) so real aiming is required!
    const bullseyeHitSphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), makeHitMat());
    const bullseyeOutline = this.addGlowOutline(bullseyeGroup, [0.58, 0.58, 0.24], [0, 0, 0]);
    bullseyeGroup.add(bOuter, bCenter, bullseyeHitSphere);
    bullseyeGroup.position.set(0, 0.92, -0.05);
    this.sportsBullseye = bullseyeGroup;
    this.sportsRoot.add(postL, postR, crossbar, netPlane, bullseyeGroup);

    const ringSpecs: Array<[number, number, string]> = [
      [-0.44, 1.84, '#0284c7'],
      [0, 1.84, '#e2e8f0'],
      [0.44, 1.84, '#ef4444'],
      [-0.22, 1.66, '#facc15'],
      [0.22, 1.66, '#22c55e']
    ];
    for (const [rx, ry, rcol] of ringSpecs) {
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.025, 8, 22),
        new THREE.MeshStandardMaterial({ color: rcol, emissive: rcol, emissiveIntensity: 0.15, roughness: 0.3 })
      );
      rMesh.position.set(rx, ry, -0.16);
      this.olympicRings.push(rMesh);
      this.sportsRoot.add(rMesh);
    }

    const goalOutline = this.addGlowOutline(this.sportsRoot, [1.46, 2.02, 0.36], [0, 1.01, -0.18], '#fb923c');
    this.interactables.push({
      id: 'sports_bullseye',
      hitMeshes: [bOuter, bCenter, bullseyeHitSphere],
      outline: bullseyeOutline,
      getPrompt: () => {
        if (this.state.mode !== 'sports') return null;
        const prereq = this.getCenterPrereqOrExitPrompt();
        if (prereq) return prereq;
        return `🎯 [Click] SHOOT BULLSEYE! (${Math.floor(this.state.tunnelPercent)}%)`;
      }
    });
    this.interactables.push({
      id: 'sports_goal',
      hitMeshes: [postL, postR, crossbar, netPlane, ...this.olympicRings],
      outline: goalOutline,
      getPrompt: () => {
        if (this.state.mode !== 'sports') return null;
        const prereq = this.getCenterPrereqOrExitPrompt();
        if (prereq) return prereq;
        return '🎯 Aim at the moving bullseye!';
      }
    });
    this.sportsRoot.visible = false;
    this.consoleRoot.add(this.sportsRoot);

    // ===== UNIT 4 (crystals): Midterm Star Vault · 3 Orbiting Crystal Towers + Celestial Compass =====
    const vaultBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.86, 0.24, 18),
      new THREE.MeshStandardMaterial({ color: '#1e1b4b', metalness: 0.5, roughness: 0.35 })
    );
    vaultBase.position.y = 0.12;
    const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 8, 28), brassMat);
    compassRing.rotation.x = Math.PI / 2;
    compassRing.position.y = 0.27;
    this.crystalsOutline = this.addGlowOutline(this.crystalsRoot, [1.62, 1.98, 1.62], [0, 0.99, 0]);
    this.crystalsRoot.add(vaultBase, compassRing);
    this.crystalsHitMeshes.push(vaultBase);
    const crystalColors = ['#34d399', '#f43f5e', '#38bdf8'];
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const tower = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: crystalColors[i],
          emissive: crystalColors[i],
          emissiveIntensity: 0.25,
          metalness: 0.35,
          roughness: 0.18
        })
      );
      tower.scale.set(0.75, 1.65, 0.75);
      tower.position.set(Math.cos(ang) * 0.52, 0.92, Math.sin(ang) * 0.52);
      const tHit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), makeHitMat());
      tower.add(tHit);
      this.crystalTowers.push(tower);
      this.crystalsHitMeshes.push(tower, tHit);
      this.crystalsRoot.add(tower);
    }
    this.crystalCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f59e0b',
        emissiveIntensity: 0.5,
        metalness: 0.5,
        roughness: 0.2
      })
    );
    this.crystalCore.position.set(0, 1.32, 0);
    const coreHit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), makeHitMat());
    this.crystalCore.add(coreHit);
    // Compact central energy column hitbox filling the 0.3..1.5m gap between vault base and floating crystal core
    const crystalCenterHit = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.5, 14), makeHitMat());
    crystalCenterHit.position.y = 0.85;
    this.crystalsHitMeshes.push(this.crystalCore, coreHit, crystalCenterHit);
    this.crystalsRoot.add(this.crystalCore, crystalCenterHit);
    this.crystalsRoot.visible = false;
    this.consoleRoot.add(this.crystalsRoot);

    // ===== UNIT 8 (portal): Grand Victory Stargate · 3 Concentric Golden Rings + 6 Unit Gems + Vortex =====
    const gateBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.22, 0.56),
      new THREE.MeshStandardMaterial({ color: '#292524', metalness: 0.6, roughness: 0.35 })
    );
    gateBase.position.y = 0.11;
    this.portalRoot.add(gateBase);
    const ringRadii: Array<[number, number]> = [
      [0.82, 0.06],
      [0.64, 0.04],
      [0.46, 0.03]
    ];
    for (let i = 0; i < ringRadii.length; i++) {
      const [rad, tube] = ringRadii[i];
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rad, tube, 10, 32),
        i === 1 ? cyanGlow : brassMat
      );
      ring.position.set(0, 1.12, -0.05);
      this.portalRings.push(ring);
      this.portalRoot.add(ring);
    }
    const gemColors = ['#fbbf24', '#ef4444', '#22c55e', '#38bdf8', '#a855f7', '#f97316'];
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6 + Math.PI / 6;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.095, 0),
        new THREE.MeshStandardMaterial({
          color: gemColors[i],
          emissive: gemColors[i],
          emissiveIntensity: 0.12,
          roughness: 0.2,
          metalness: 0.4
        })
      );
      gem.position.set(Math.cos(ang) * 0.82, 1.12 + Math.sin(ang) * 0.82, 0.03);
      this.portalGems.push(gem);
      this.portalRoot.add(gem);
    }
    this.portalVortex = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 28),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide
      })
    );
    this.portalVortex.position.set(0, 1.12, -0.06);
    // Compact vertical hit disc tightly matching the 0.88m-radius Stargate rings (y = 0.22..2.02 <= 2.2m!)
    const portalHitDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.36, 20), makeHitMat());
    portalHitDisc.rotation.x = Math.PI / 2;
    portalHitDisc.position.set(0, 1.12, -0.05);
    this.portalOutline = this.addGlowOutline(this.portalRoot, [1.82, 2.02, 0.62], [0, 1.02, -0.03]);
    this.portalHitMeshes.push(gateBase, portalHitDisc);
    this.portalRoot.add(this.portalVortex, portalHitDisc);
    this.portalRoot.visible = false;
    this.consoleRoot.add(this.portalRoot);

    // 100% Exit ring, wood sorting deck & floating goal beacon clickable at 100% so kids can click any bright exit cue!
    // Note: consoleExitRing has rotation.x = -PI/2, so counter-rotate exitRingHit to stay flat on the floor!
    const exitRingHit = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.28, 20), makeHitMat());
    exitRingHit.rotation.x = Math.PI / 2;
    exitRingHit.position.set(0, 0, 0.12);
    this.consoleExitRing.add(exitRingHit);
    const beaconHit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), makeHitMat());
    this.goalBeacon.add(beaconHit);
    const centerExitOutline = this.addGlowOutline(this.consoleRoot, [1.85, 0.32, 1.85], [0, 0.16, 0], '#4ade80');
    this.interactables.push({
      id: 'center_exit',
      hitMeshes: [this.consoleExitRing, exitRingHit, deck3, ...this.goalBeacon.children],
      outline: centerExitOutline,
      getPrompt: () => {
        if (this.state.mode === 'tunnel' || this.state.tunnelPercent < 100) return null;
        return this.getCenterPrereqOrExitPrompt();
      }
    });

    this.scene.add(this.consoleRoot);
  }

  private setSortingTargetBin(idx: SortingBinIndex): void {
    this.sortingTargetBin = idx;
    const def = SORTING_BINS[idx];
    this.sortingCurrentItem = def.items[Math.floor(Math.random() * def.items.length)];
    if (this.ecoBagMesh) {
      const mat = this.ecoBagMesh.material as THREE.MeshStandardMaterial;
      mat.color.set(def.bagColor);
      mat.emissive.set(def.emissive);
      mat.emissiveIntensity = 0.85;
    }
    if (this.ecoBagRing) {
      const rMat = this.ecoBagRing.material as THREE.MeshBasicMaterial;
      rMat.color.set(def.bagColor);
    }
  }

  private buildRoom2ThemeProps(woodMat: THREE.Material): void {
    // Level 1: Storage crates
    const g1 = new THREE.Group();
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), woodMat);
    crate1.position.set(-1.95, 0.425, 5.75);
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), woodMat);
    crate2.position.set(-1.85, 1.16, 5.72);
    crate2.rotation.y = 0.35;
    g1.add(crate1, crate2);
    this.scene.add(g1);
    this.room2PropGroups.set(1, g1);

    // Level 2: Airport Flight Control Radar Console
    const g2 = new THREE.Group();
    const base2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.95, 0.72),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.6, roughness: 0.35 })
    );
    base2.position.set(-1.95, 0.475, 5.75);
    const screen2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.56, 0.08),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    screen2.position.set(-1.95, 1.24, 5.72);
    screen2.rotation.y = 0.4;
    g2.add(base2, screen2);
    g2.visible = false;
    this.scene.add(g2);
    this.room2PropGroups.set(2, g2);

    // Level 3: Ancient Shu Golden Museum Display Pedestal
    const g3 = new THREE.Group();
    const ped3 = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 1.05, 0.88),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.65 })
    );
    ped3.position.set(-1.95, 0.525, 5.75);
    const orb3 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.18, emissive: '#b45309', emissiveIntensity: 0.35 })
    );
    orb3.position.set(-1.95, 1.38, 5.75);
    g3.add(ped3, orb3);
    g3.visible = false;
    this.scene.add(g3);
    this.room2PropGroups.set(3, g3);

    // Level 4: Lush Green Panda Bamboo Grove Cluster
    const g4 = new THREE.Group();
    const bambooMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.55 });
    for (const [bx, bz, bh] of [
      [-2.15, 5.65, 2.7],
      [-1.8, 5.95, 2.9],
      [-1.65, 5.5, 2.4],
      [-2.2, 6.0, 2.5]
    ]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, bh, 10), bambooMat);
      stalk.position.set(bx, bh / 2, bz);
      g4.add(stalk);
    }
    g4.visible = false;
    this.scene.add(g4);
    this.room2PropGroups.set(4, g4);
  }

  private refreshRoom2DoorSign(unitId: UnitId, levelId: LevelId, unlocked: boolean): void {
    this.room2DoorSignUnlocked = unlocked;
    const mat = this.room2DoorSign.material as THREE.MeshStandardMaterial;
    if (mat.map) mat.map.dispose();
    const theme = getSceneTheme(unitId, levelId);
    const mode = getUnitDef(unitId).mode;
    const unlockHint = mode === 'tunnel' ? 'Dig Tunnel to 50% to Open Door!' : 'Reach 50% to Open Door!';
    mat.map = createRoom2DoorSignTexture(theme.room2Name, unlocked, unlockHint);
    mat.needsUpdate = true;
  }

  private applySceneTheme(unitId: UnitId, levelId: LevelId): void {
    const key: SceneKey = `${unitId}_${levelId}`;
    const theme = getSceneTheme(unitId, levelId);
    const mode = getUnitDef(unitId).mode;
    const isCenterProp = mode !== 'tunnel';
    this.scene.background = new THREE.Color(theme.bgColor);
    this.scene.fog = new THREE.Fog(theme.fogColor, 9, 24);
    this.wallMat.map = this.themeWallTextures[key] || this.themeWallTextures.g5a_u5_1!;
    this.wallMat.needsUpdate = true;
    this.floorMat.map = this.themeFloorTextures[key] || this.themeFloorTextures.g5a_u5_1!;
    this.floorMat.needsUpdate = true;
    this.ceilingMat.color.set(theme.ceilingColor);
    this.barMat.color.set(theme.barColor);
    this.doorMat.color.set(theme.doorColor);
    this.cellLight.color.set(theme.cellLightColor);
    this.room2Light.color.set(theme.room2LightColor);
    this.corrLight1.color.set(theme.corrLightColor);
    this.corrLight2.color.set(theme.corrLightColor);
    this.airportGlassPane.visible = theme.showGlassPane;

    this.rugGroup.visible = !isCenterProp;
    this.consoleRoot.visible = isCenterProp;
    for (const [lid, grp] of this.consoleGroups.entries()) {
      grp.visible = mode === 'console' && lid === levelId;
    }
    this.targetsRoot.visible = mode === 'targets';
    this.lanternsRoot.visible = mode === 'lanterns';
    this.sortingRoot.visible = mode === 'sorting';
    this.sportsRoot.visible = mode === 'sports';
    this.crystalsRoot.visible = mode === 'crystals';
    this.portalRoot.visible = mode === 'portal';

    for (const [lid, grp] of this.room2PropGroups.entries()) {
      grp.visible = lid === levelId;
    }
    this.refreshRoom2DoorSign(unitId, levelId, false);
  }

  private buildHeldTools(): void {
    this.toolPivot.position.set(0.42, -0.34, -0.62);
    this.toolPivot.add(this.toolOffsetGroup);
    this.camera.add(this.toolPivot);

    this.toolSets = buildAllHeldTools();
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    for (const list of Object.values(this.toolSets)) {
      for (const m of list) {
        m.updateMatrixWorld(true);
        tmpBox.setFromObject(m);
        if (!tmpBox.isEmpty()) {
          const center = tmpBox.getCenter(new THREE.Vector3());
          tmpBox.getSize(tmpSize);
          const radius = Math.max(0.14, tmpSize.length() * 0.5 + 0.02);
          this.toolBounds.set(m, { center, radius });
        }
        m.visible = false;
        this.toolOffsetGroup.add(m);
      }
    }

    // Golden spotlight halo attached directly to camera so it ALWAYS faces the viewer behind the spinning tool!
    this.showcaseRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.01, 8, 36),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.84 })
    );
    this.showcaseRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.29, 0.007, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.72 })
    );
    this.showcaseHalo.add(this.showcaseRingOuter, this.showcaseRingInner);
    const sparkleMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), sparkleMat);
      star.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0);
      this.showcaseRingOuter.add(star);
    }
    this.showcaseHalo.position.set(0, -0.04, -1.24);
    this.showcaseHalo.visible = false;
    this.showcaseLight = new THREE.PointLight('#fef08a', 0, 2.8);
    this.showcaseLight.position.set(0, 0.14, -0.35);
    this.camera.add(this.showcaseHalo, this.showcaseLight);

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
          e.stopImmediatePropagation();
          if (document.pointerLockElement === dom) {
            this.updateRaycast(false);
          } else {
            // Check pointer target first; if none, allow keyboard F/Space to interact with center crosshair target
            this.updateRaycast(true);
            if (!this.state.interactTarget) {
              this.updateRaycastCenterOnly();
            }
          }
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
            this.updateRaycast(false);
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
        if (this.state.screen === 'playing' && this.pointerMovedDist < 14 && dur < 800) {
          updatePointerNdc(e.clientX, e.clientY);
          this.updateRaycast(true);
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
      if (Math.abs(moveX) > 0.1 || Math.abs(moveY) > 0.1 || Math.abs(lookDX) > 0.1 || Math.abs(lookDY) > 0.1) {
        this.hasPointerPos = false;
      }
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

  private refreshWallPosterTextures(unitId: UnitId, levelId: LevelId): void {
    const clues = getLevelClues(unitId, levelId);
    for (const clue of clues) {
      const mesh = this.clueMeshes.get(clue.id);
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createWallCluePosterTexture(
        clue.imageUrl,
        clue.lesson,
        clue.wordsLabel,
        clue.sentence,
        clue.accentColor
      );
      mat.needsUpdate = true;
    }
  }

  public startNewGame(unitId: UnitId = this.state.unitId, levelId: LevelId = this.state.levelId): void {
    sfx.unlock();
    this.cancelPendingEscapeTimer();
    this.clearRemoteMove();
    this.keys.clear();
    this.draggingLook = false;
    this.wasPointerLocked = false;

    const unit = getUnitDef(unitId);
    const lv = getUnitLevelDef(unitId, levelId);
    const firstClue = lv.clues[0];
    this.applySceneTheme(unitId, levelId);
    this.refreshWallPosterTextures(unitId, levelId);
    this.room2DoorOpenLerp = 0;
    this.room2Door.position.x = 0;

    this.playerPos.set(0, 1.62, 1.45);
    this.yaw = 0.25;
    this.pitch = -0.12;
    this.unlockedLayer = 0;
    this.targetOrbPopTimers = [0, 0, 0];
    this.targetOrbs.forEach((orb) => orb.scale.set(1, 1, 1));
    this.sortingWrongBinIndex = -1;
    this.sortingWrongTimer = 0;
    this.sortingSuccessTimer = 0;
    this.sortingBinGroups.forEach((grp, idx) => {
      grp.position.x = SORTING_BINS[idx].x;
      if (this.sortingBinBodyMats[idx]) {
        this.sortingBinBodyMats[idx].emissive.set(SORTING_BINS[idx].emissive);
        this.sortingBinBodyMats[idx].emissiveIntensity = 0.18;
      }
    });
    this.setSortingTargetBin(Math.floor(Math.random() * 3) as SortingBinIndex);
    this.sportsHitFlashTimer = 0;
    if (this.sportsBullseye) this.sportsBullseye.scale.set(1, 1, 1);
    for (const frame of this.clueVerifiedFrames.values()) frame.visible = false;
    const introDialogue =
      unit.mode === 'tunnel'
        ? `Learn ${firstClue.wordsLabel}, grab ${unit.tools[1].name}, and dig to 25%!`
        : unit.mode === 'sorting'
          ? `Learn ${firstClue.wordsLabel}, grab ${unit.tools[1].name}, and match the glowing bag color to the bins!`
          : unit.mode === 'sports'
            ? `Learn ${firstClue.wordsLabel}, grab ${unit.tools[1].name}, and shoot the moving bullseye!`
            : unit.mode === 'targets'
              ? `Learn ${firstClue.wordsLabel}, grab ${unit.tools[1].name}, and strike the orbiting rune orbs!`
              : `Learn ${firstClue.wordsLabel}, grab ${unit.tools[1].name}, and power up to 25%!`;
    this.state = {
      screen: 'playing',
      unitId,
      mode: unit.mode,
      levelId,
      day: levelId,
      minutes: 9 * 60,
      energy: 50,
      maxEnergy: 50,
      verifiedClues: [],
      tunnelPercent: 0,
      toolLevel: 0,
      toolStowed: false,
      rugOpen: unit.mode !== 'tunnel',
      safeCracked: false,
      hasFlightPass: false,
      guardStatus: 'safe',
      guardDistance: 16,
      digCritPhase: 0,
      interactTarget: null,
      interactPrompt: null,
      toastText: `⬅️ Click Photo 1 (${firstClue.wordsLabel})!`,
      toastColor: '#38bdf8',
      dialogueSpeaker: `${lv.emoji} ${unit.unitLabel} · ${lv.lesson}`,
      dialogueText: introDialogue,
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
    speech.speakAmbient(firstClue.sentence, 0.82, 500);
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

  private triggerToolShowcase(tool: ToolDef): void {
    this.toolShowcaseTimer = this.toolShowcaseDuration;
    this.swingTimer = 0;
    sfx.playUpgrade();
    this.showDialogue(
      `✨ New Tool Unlocked! · Lv.${tool.level}`,
      `${tool.emoji} ${tool.name} — ${tool.desc}`,
      '#fde047',
      3.8
    );
  }

  private resetToolPivotPose(): void {
    this.toolPivot.position.set(0.42, -0.34, -0.62);
    this.toolPivot.rotation.set(0, 0, 0);
    this.toolPivot.scale.setScalar(1);
    this.toolOffsetGroup.position.set(0, 0, 0);
    if (this.showcaseHalo) this.showcaseHalo.visible = false;
    if (this.showcaseLight) this.showcaseLight.intensity = 0;
  }

  private refreshToolViewmodel(): void {
    const activeMode = this.state.mode;
    for (const [modeKey, list] of Object.entries(this.toolSets) as Array<[GameplayMode, THREE.Group[]]>) {
      const isMode = modeKey === activeMode;
      list.forEach((m, idx) => {
        m.visible = isMode && !this.state.toolStowed && idx === this.state.toolLevel;
      });
    }
    if (this.state.toolStowed || this.state.toolLevel === 0) {
      this.toolShowcaseTimer = 0;
      this.resetToolPivotPose();
    }
  }

  private refreshTunnelVisuals(): void {
    const pct = this.state.tunnelPercent;
    const isCenterProp = this.state.mode !== 'tunnel';
    const readyExit =
      pct >= 100 &&
      this.state.hasFlightPass &&
      this.state.verifiedClues.length >= getLevelClues(this.state.unitId, this.state.levelId).length;

    if (isCenterProp) {
      this.holeMesh.visible = false;
      this.holeRimMesh.visible = false;
      this.holeHitCylinder.visible = false;
      this.ladderGroup.visible = false;
      this.dirtMound.visible = false;
      this.exitBeamGroup.visible = readyExit;
      this.consoleExitRing.visible = readyExit;
      return;
    }

    this.consoleExitRing.visible = false;
    const hasHole = this.state.rugOpen && pct > 0;
    this.holeMesh.visible = hasHole;
    this.holeRimMesh.visible = this.state.rugOpen;
    this.holeHitCylinder.visible = this.state.rugOpen;
    this.ladderGroup.visible = hasHole && pct >= 35;
    this.exitBeamGroup.visible = this.state.rugOpen && readyExit;

    const moundScale = Math.min(1.2, (pct / 100) * 1.15);
    this.dirtMound.scale.set(moundScale, moundScale, moundScale);
    this.dirtMound.visible = this.state.rugOpen && pct > 2;
  }

  public toggleRugQuick(): void {
    if (this.state.screen !== 'playing' || this.state.mode !== 'tunnel') return;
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
    const tools = getUnitDef(this.state.unitId).tools;
    this.state.toolStowed = !this.state.toolStowed;
    this.refreshToolViewmodel();
    this.showToast(
      this.state.toolStowed ? 'Tool hidden behind your back!' : `${tools[this.state.toolLevel].name} ready!`,
      '#93c5fd',
      1.6
    );
  }

  private getCenterPrereqOrExitPrompt(): string | null {
    const unit = getUnitDef(this.state.unitId);
    const tools = unit.tools;
    const levelClues = getLevelClues(this.state.unitId, this.state.levelId);
    if (this.state.tunnelPercent >= 100) {
      if (this.state.verifiedClues.length < levelClues.length) {
        return `🖼️ Check 4 Photos first! (${this.state.verifiedClues.length}/4)`;
      }
      if (this.state.hasFlightPass) {
        return '🚀 [Click] FINAL TEST & FLY!';
      }
      return `🔐 Open Safe in Room 2 first!`;
    }
    if (this.state.toolLevel === 0) {
      return `⬅️ Get ${tools[1].name} on Left first!`;
    }
    const layer = Math.min(3, Math.floor(this.state.tunnelPercent / 25));
    const chapterClue = levelClues[layer];
    if (!this.state.verifiedClues.includes(chapterClue.id)) {
      return `🖼️ Check Photo ${layer + 1} first!`;
    }
    const neededTool = layer + 1;
    if (this.state.toolLevel < neededTool) {
      return `➡️ Tool Desk: Free ${tools[neededTool].name}!`;
    }
    return null;
  }

  private hasCenterActionPrereqs(): boolean {
    if (this.state.tunnelPercent >= 100 || this.state.toolLevel === 0) return false;
    const lv = getUnitLevelDef(this.state.unitId, this.state.levelId);
    const layer = Math.min(3, Math.floor(this.state.tunnelPercent / 25));
    const chapterClue = lv.clues[layer];
    if (!this.state.verifiedClues.includes(chapterClue.id)) return false;
    return this.state.toolLevel >= layer + 1;
  }

  private handleCenterExit(): void {
    const unit = getUnitDef(this.state.unitId);
    const theme = getSceneTheme(this.state.unitId, this.state.levelId);
    const levelClues = getLevelClues(this.state.unitId, this.state.levelId);
    if (this.state.verifiedClues.length < levelClues.length) {
      this.showToast(
        `Check all 4 Wall Photos first (${this.state.verifiedClues.length}/4) to unlock the Safe!`,
        '#fbbf24',
        4.5
      );
      return;
    }
    if (!this.state.hasFlightPass) {
      this.showToast(
        `100% Ready! Unlock the Wall Safe in ${theme.room2Name} to get your ${unit.passName}!`,
        '#fbbf24',
        4.5
      );
      return;
    }
    this.callbacks.onTriggerWordBoost(
      'final_escape',
      `🏆 关底词表默写验收 → ${unit.emoji} ${unit.destinationName}!`
    );
  }

  public triggerPrimaryInteract(): void {
    if (this.state.screen !== 'playing') return;
    const target = this.state.interactTarget;
    if (!target) return;

    const unit = getUnitDef(this.state.unitId);
    const tools = unit.tools;
    const theme = getSceneTheme(this.state.unitId, this.state.levelId);
    const isConsole = this.state.mode !== 'tunnel';

    if (target === 'bed') {
      if (this.state.toolLevel === 0) {
        this.state.toolLevel = 1;
        this.state.toolStowed = false;
        this.refreshToolViewmodel();
        this.triggerToolShowcase(tools[1]);
        const nextHint =
          this.state.mode === 'sorting'
            ? `Got ${tools[1].name}! Now click the bin matching the glowing eco bag!`
            : this.state.mode === 'sports'
              ? `Got ${tools[1].name}! Now aim & shoot the moving bullseye!`
              : this.state.mode === 'targets'
                ? `Got ${tools[1].name}! Now strike the floating orbiting rune orbs!`
                : isConsole
                  ? `Got ${tools[1].name}! Now click the ${theme.consoleName || 'Landmark Console'} to repair!`
                  : `Got ${tools[1].name}! Now lift the PANDA RUG & DIG!`;
        this.showToast(nextHint, '#fde047', 4.6);
      } else {
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
        this.advanceClock(45);
        sfx.playCoin();
        this.showToast('Nice rest! +12 Energy ⚡', '#34d399', 3.4);
      }
      this.emitState();
      return;
    }

    const levelClues = getLevelClues(this.state.unitId, this.state.levelId);
    const wallClue = levelClues.find((c) => c.id === target);
    if (wallClue) {
      if (this.state.tunnelPercent < wallClue.unlockAtPercent) {
        sfx.playError();
        this.showToast(
          isConsole
            ? `🔒 Repair the Console to ${wallClue.unlockAtPercent}% to unlock ${wallClue.lesson}!`
            : `🔒 Dig the tunnel to ${wallClue.unlockAtPercent}% to unlock ${wallClue.lesson}!`,
          '#fb923c',
          4.0
        );
        return;
      }
      this.setScreen('clue');
      this.callbacks.onInspectClue(wallClue);
      return;
    }

    if (target === 'room2_door') {
      sfx.playError();
      this.showToast(
        isConsole
          ? `🔒 ${theme.room2Name} Door opens at 50% Console Repair! Keep going!`
          : `🔒 ${theme.room2Name} Door opens at 50% Tunnel! Keep digging!`,
        '#fbbf24',
        4.2
      );
      return;
    }

    if (target === 'rug') {
      this.toggleRugQuick();
      return;
    }

    // Unit 1 (targets): Real floating rune orb striking
    if (target === 'center_exit') {
      if (this.state.tunnelPercent >= 100) this.handleCenterExit();
      return;
    }
    if (target === 'targets_exit') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
      } else if (!this.hasCenterActionPrereqs()) {
        this.performDig();
      } else {
        this.showToast('⚡ Aim at the floating runes above!', '#fbbf24', 2.2);
      }
      return;
    }
    if (target.startsWith('rune_')) {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
        return;
      }
      const orbIdx = Number(target.slice(5));
      const orb = this.targetOrbs[orbIdx];
      const worldPos = new THREE.Vector3(0, 1.15, -0.15);
      if (orb) orb.getWorldPosition(worldPos);
      if (this.performDig(worldPos)) {
        if (orbIdx >= 0 && orbIdx < this.targetOrbPopTimers.length) {
          this.targetOrbPopTimers[orbIdx] = 0.34;
        }
        sfx.playCoin();
      }
      return;
    }

    // Unit 3 (sorting): Real 3-bin color recycling
    if (target === 'eco_bag') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
        return;
      }
      if (!this.hasCenterActionPrereqs()) {
        this.performDig();
        return;
      }
      const targetBin = SORTING_BINS[this.sortingTargetBin];
      this.showToast(`${targetBin.emoji} Click the ${targetBin.name} Bin below!`, targetBin.bagColor, 2.4);
      return;
    }
    if (target === 'bin_0' || target === 'bin_1' || target === 'bin_2') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
        return;
      }
      if (!this.hasCenterActionPrereqs()) {
        this.performDig();
        return;
      }
      const binIdx = Number(target.slice(4)) as SortingBinIndex;
      if (binIdx === this.sortingTargetBin) {
        const grp = this.sortingBinGroups[binIdx];
        const worldPos = new THREE.Vector3(SORTING_BINS[binIdx].x, 0.85, -0.15);
        if (grp) {
          grp.getWorldPosition(worldPos);
          worldPos.y += 0.85;
        }
        if (this.performDig(worldPos)) {
          sfx.playCoin();
          this.spawnDirtBurst(3, 10, worldPos.y, worldPos.x, worldPos.z);
          const others = ([0, 1, 2] as const).filter((c) => c !== this.sortingTargetBin);
          const nextBin = others[Math.floor(Math.random() * others.length)];
          this.setSortingTargetBin(nextBin);
          this.sortingSuccessTimer = 0.35;
          this.updateRaycast(document.pointerLockElement !== this.renderer.domElement && this.hasPointerPos);
        }
      } else {
        sfx.playError();
        this.sortingWrongBinIndex = binIdx;
        this.sortingWrongTimer = 0.45;
        this.showToast('❌ Wrong bin! Match the bag color!', '#fb923c', 2.4);
      }
      return;
    }

    // Unit 7 (sports): Real moving-target bullseye shooting
    if (target === 'sports_bullseye') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
        return;
      }
      const worldPos = new THREE.Vector3(0, 0.96, -0.2);
      if (this.sportsBullseye) this.sportsBullseye.getWorldPosition(worldPos);
      if (this.performDig(worldPos)) {
        sfx.playCoin();
        this.spawnDirtBurst(3, 12, worldPos.y, worldPos.x, worldPos.z);
        this.sportsHitFlashTimer = 0.32;
      }
      return;
    }
    if (target === 'sports_goal') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
        return;
      }
      if (!this.hasCenterActionPrereqs()) {
        this.performDig();
        return;
      }
      this.swingTimer = 0.18;
      sfx.playError();
      this.showToast('💨 MISSED! Aim at the moving bullseye!', '#fb923c', 2.2);
      return;
    }

    if (target === 'tunnel') {
      if (this.state.tunnelPercent >= 100) {
        this.handleCenterExit();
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
      if (this.state.tunnelPercent < 100 || this.state.verifiedClues.length < levelClues.length) {
        sfx.playError();
        this.showToast(
          `🔒 Reach 100% & finish all 4 Chapters first! (Photos ${this.state.verifiedClues.length}/${levelClues.length} · ${Math.floor(this.state.tunnelPercent)}%)`,
          '#fb923c',
          4.5
        );
        return;
      }
      this.callbacks.onTriggerWordBoost('safe', `🔐 Unlock Wall Safe → ${unit.emoji} ${unit.passName}!`, 4);
      return;
    }
  }

  public getUnlockedChapter(): number {
    return Math.min(4, Math.floor(this.state.tunnelPercent / 25) + 1);
  }

  private performDig(spawnPos?: THREE.Vector3): boolean {
    const unit = getUnitDef(this.state.unitId);
    const tools = unit.tools;
    const isConsole = this.state.mode !== 'tunnel';
    const lv = getUnitLevelDef(this.state.unitId, this.state.levelId);
    const prevPercent = this.state.tunnelPercent;
    const layer = Math.min(3, Math.floor(prevPercent / 25));
    const chapterClue = lv.clues[layer];
    if (!this.state.verifiedClues.includes(chapterClue.id)) {
      sfx.playError();
      this.showToast(
        `🖼️ First check the ${chapterClue.lesson} Wall Photo (follow the blue beacon)!`,
        '#38bdf8',
        4.6
      );
      return false;
    }
    if (this.state.toolLevel === 0) {
      this.showToast(`🛏️ Look LEFT to grab your ${tools[1].name} first!`, '#fbbf24', 3.8);
      return false;
    }
    const neededTool = layer + 1;
    if (this.state.toolLevel < neededTool) {
      sfx.playError();
      const next = tools[neededTool];
      this.showToast(
        `🔧 ${unit.layerNames[layer]} needs an upgrade! Go to TOOL DESK (Right) for FREE ${next.name}!`,
        '#fb923c',
        5.0
      );
      this.showDialogue(
        '🛠️ Free Tool Upgrade!',
        `Click the FREE TOOL DESK on the right to get ${next.name} by reviewing your English words!`,
        '#fbbf24',
        5.5
      );
      return false;
    }

    if (this.state.toolStowed) {
      this.state.toolStowed = false;
      this.refreshToolViewmodel();
    }

    const tool = tools[this.state.toolLevel];
    if (this.state.energy < tool.energyCost) {
      sfx.playError();
      this.showToast('Out of Energy! Quick 1-word check for FREE FULL ENERGY!', '#fb923c', 3.5);
      this.callbacks.onTriggerWordBoost('energy', '⚡ FREE FULL ENERGY!', this.getUnlockedChapter());
      return false;
    }

    this.state.energy = Math.max(0, this.state.energy - tool.energyCost);
    this.advanceClock(12);
    this.swingTimer = 0.28;
    this.recoilOffset = 0.06;

    const isCrit = this.state.digCritPhase >= 0.34 && this.state.digCritPhase <= 0.66;
    const rawGain = Math.max(4, Math.round(tool.power * (isCrit ? 1.7 : 1)));
    // Cap each step at the next 25% chapter boundary so all 4 chapters unlock cleanly!
    const nextMilestone = Math.min(100, (this.unlockedLayer + 1) * 25);
    const cappedTarget = prevPercent < nextMilestone ? Math.min(nextMilestone, prevPercent + rawGain) : prevPercent + rawGain;
    this.state.tunnelPercent = Math.min(100, cappedTarget);
    const gain = this.state.tunnelPercent - prevPercent;

    sfx.playDig(isConsole ? 3 : layer, this.state.toolLevel, isCrit);
    this.spawnDirtBurst(
      isConsole ? 3 : layer,
      isCrit ? 14 : 8,
      spawnPos ? spawnPos.y : isConsole ? 1.05 : 0.12,
      spawnPos ? spawnPos.x : 0,
      spawnPos ? spawnPos.z : -0.15
    );
    this.refreshTunnelVisuals();

    // Story Layer Milestones (Chapter 1 -> 2 -> 3 -> 4)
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
      const clearedClue = lv.clues[reachedTier - 1];
      if (clearedClue) {
        triggeredMilestone = true;
        sfx.playUpgrade();
        this.showDialogue(
          `${lv.emoji} ${clearedClue.lesson} Clear!`,
          `“${clearedClue.sentence}” (${clearedClue.sentenceZh})`,
          '#fde047',
          6.5
        );
        speech.speak(clearedClue.sentence, 0.82);
        if (reachedTier < 4) {
          const nextClue = lv.clues[reachedTier];
          if (reachedTier === 2) {
            const theme = getSceneTheme(this.state.unitId, this.state.levelId);
            this.refreshRoom2DoorSign(this.state.unitId, this.state.levelId, true);
            this.showToast(
              `🔓 ${theme.room2Name} DOOR OPENED! Walk through the back doorway for Part 3 (${nextClue.wordsLabel})!`,
              '#4ade80',
              6.0
            );
          } else {
            this.showToast(
              `🎉 Part ${reachedTier + 1} Unlocked! Check ${nextClue.lesson} (${nextClue.wordsLabel})!`,
              '#38bdf8',
              5.5
            );
          }
        } else {
          const theme = getSceneTheme(this.state.unitId, this.state.levelId);
          this.showToast(
            `🎉 100% COMPLETE! Walk into ${theme.room2Name} to open the Wall Safe for your ${unit.passName}!`,
            '#4ade80',
            5.5
          );
        }
      }
    }

    // Celebratory Word Sticker discovery from current unlocked chapter words!
    const findChance = isCrit ? 0.72 : 0.44;
    const critTag = isConsole ? '⚡ SUPER REPAIR! ' : '⚡ SUPER DIG! ';
    if (!triggeredMilestone && Math.random() < findChance) {
      const unlockedWords = lv.words.filter((w) => w.chapter <= this.getUnlockedChapter());
      const word = unlockedWords[Math.floor(Math.random() * unlockedWords.length)] || lv.words[0];
      sfx.playTreasure();
      this.showToast(
        `${isCrit ? critTag : ''}Found ${word.emoji} ${word.en} (${word.zh})!`,
        '#fde047',
        4.2
      );
      this.showDialogue(`🔊 Word Found: "${word.en}" (${word.zh})`, `“${word.exampleSentence}”`, '#67e8f9', 4.8);
      speech.speakAmbient(word.en, 0.82, 1300);
    } else if (isCrit && !triggeredMilestone) {
      this.showToast(`${critTag}+${gain}%!`, '#34d399', 2.8);
    }

    this.emitState();
    return true;
  }

  private spawnDirtBurst(layer: number, count: number, spawnY = 0.12, spawnX = 0, spawnZ = -0.15): void {
    const mat = this.dirtParticleMats[layer] || this.dirtParticleMats[0];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(spawnX + (Math.random() - 0.5) * 0.45, spawnY, spawnZ + (Math.random() - 0.5) * 0.45);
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
    const unit = getUnitDef(this.state.unitId);
    const tools = unit.tools;
    const isConsole = this.state.mode !== 'tunnel';
    if (rewardType === 'clue_verify' && clueId) {
      const levelClues = getLevelClues(this.state.unitId, this.state.levelId);
      if (!this.state.verifiedClues.includes(clueId)) {
        this.state.verifiedClues.push(clueId);
        const frame = this.clueVerifiedFrames.get(clueId);
        if (frame) frame.visible = true;
      }
      const clue = levelClues.find((c) => c.id === clueId);
      const count = this.state.verifiedClues.length;
      if (clue && clue.chapter === 1 && this.state.toolLevel === 0) {
        this.showToast(`✅ Part 1 Clear! Now grab ${tools[1].name} on the Left!`, '#4ade80', 5.0);
      } else if (clue && clue.chapter > 1 && this.state.toolLevel < clue.chapter) {
        const nextTool = tools[clue.chapter];
        this.showToast(
          `✅ Part ${clue.chapter} Clear! Go to TOOL DESK (Right) for FREE ${nextTool.name}!`,
          '#4ade80',
          5.2
        );
      } else {
        this.showToast(`✅ Wall Photo Verified (${count}/${levelClues.length})!`, '#4ade80', 4.5);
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
        this.showToast(`${unit.emoji} Wall Safe Opened! Got ${unit.passName}!`, '#4ade80', 5.2);
        const theme = getSceneTheme(this.state.unitId, this.state.levelId);
        const targetObj = theme.consoleName || 'Center Device';
        this.showDialogue(
          `${unit.emoji} ${unit.passName} Ready!`,
          isConsole
            ? `Go back to ${targetObj} in Room 1 to start your Final Test for ${unit.destinationName}!`
            : this.state.tunnelPercent >= 100
              ? 'Tunnel is 100%! Open the Panda Rug [R] & click the green portal to fly to Chengdu!'
              : 'Plane Pass is in your pocket! Now grab your tool & dig to 100%!',
          '#4ade80',
          6.0
        );
      }
    } else if (rewardType === 'tool_boost') {
      if (this.state.toolLevel >= 1 && this.state.toolLevel < tools.length - 1) {
        this.state.toolLevel += 1;
        this.state.toolStowed = false;
        this.refreshToolViewmodel();
        const unlockedTool = tools[this.state.toolLevel];
        this.triggerToolShowcase(unlockedTool);
        this.showToast(`🛠️ Free Upgrade! Unlocked ${unlockedTool.emoji} ${unlockedTool.name}!`, '#fde047', 4.2);
      }
    } else if (rewardType === 'escape_guard') {
      this.guardBustedCooldown = 8;
      this.guardStopTimer = 0;
      this.guardGraceTimer = 0;
      this.guardPatrolTimer = 28;
      this.guardSpokeThisPass = false;
      this.guardGroup.position.x = -9;
      this.state.guardStatus = 'safe';
      if (!isConsole) this.state.rugOpen = false;
      this.state.toolStowed = true;
      this.refreshToolViewmodel();
      this.refreshTunnelVisuals();
      this.showToast(`😎 "${wordEn}" -> Patrol moved away! You are safe!`, '#34d399', 4.5);
    } else if (rewardType === 'distract_guard') {
      this.guardDistractTimer = 14;
      this.guardStopTimer = 0;
      this.guardGraceTimer = 0;
      this.showToast('📢 Partner distracted the Patrol (+14s safe)!', '#fbbf24', 4.5);
    } else if (rewardType === 'final_escape') {
      this.cancelPendingEscapeTimer();
      this.escapeAnimTimer = 1.25;
      sfx.playUpgrade();
      this.showToast(
        isConsole
          ? `🌍 Landmark Restored! Boarding ${unit.destinationName} Flight! ✈️`
          : '🕳️ Crawling out of the tunnel... Boarding the Chengdu Plane! ✈️',
        '#fde047',
        3.0
      );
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

  private suspended = false;

  public setSuspended(suspended: boolean): void {
    this.suspended = suspended;
    if (!suspended) this.clock.getDelta();
  }

  // ==================== MAIN 60FPS LOOP ====================
  private loop = (): void => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (this.suspended) return;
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
    const nowT = performance.now() * 0.001;
    const prog = this.state.tunnelPercent / 100;
    if (this.state.mode === 'console') {
      const spinMult = 0.55 + prog * 2.4;
      this.consoleSpinners.forEach((obj, idx) => {
        obj.rotation.y += dt * (idx % 2 === 0 ? 1 : -1.25) * spinMult;
        if (this.state.levelId === 3) obj.rotation.z += dt * (idx % 2 === 0 ? 1.1 : -1.4) * spinMult;
      });
      const rise = 0.72 + prog * 0.42;
      for (const pil of this.consolePillars) pil.position.y = rise;
    } else if (this.state.mode === 'targets') {
      this.targetsOrbitAngle += dt * (1.05 + prog * 1.45);
      this.targetOrbs.forEach((orb, i) => {
        const ang = this.targetsOrbitAngle + (i * Math.PI * 2) / 3;
        orb.position.x = Math.cos(ang) * 0.62;
        orb.position.z = Math.sin(ang) * 0.44;
        orb.position.y = 1.18 + Math.sin(this.targetsOrbitAngle * 1.6 + i * 2.1) * 0.24;
        orb.rotation.y += dt * 2.2;
        orb.rotation.x += dt * 1.4;
        const mat = orb.material as THREE.MeshStandardMaterial;
        if (this.targetOrbPopTimers[i] > 0) {
          this.targetOrbPopTimers[i] = Math.max(0, this.targetOrbPopTimers[i] - dt);
          const p = Math.sin((this.targetOrbPopTimers[i] / 0.34) * Math.PI);
          const s = 1 + p * 0.48;
          orb.scale.set(s, s, s);
          mat.emissiveIntensity = 0.55 + p * 1.65;
        } else {
          orb.scale.set(1, 1, 1);
          mat.emissiveIntensity = 0.55;
        }
      });
    } else if (this.state.mode === 'lanterns') {
      if (this.solarWheel) this.solarWheel.rotation.y += dt * (0.45 + prog * 1.4);
      this.skyLanterns.forEach((lg, i) => {
        const active = this.state.tunnelPercent >= (i + 1) * 25;
        const targetY = active ? 1.82 + Math.sin(nowT * 1.4 + i) * 0.1 : 1.0 + prog * 0.45 + Math.sin(nowT * 1.8 + i) * 0.06;
        lg.position.y += (targetY - lg.position.y) * Math.min(1, dt * 3.0);
        lg.rotation.y = Math.sin(nowT + i) * 0.3;
      });
    } else if (this.state.mode === 'sorting') {
      if (this.sortingSuccessTimer > 0) {
        this.sortingSuccessTimer = Math.max(0, this.sortingSuccessTimer - dt);
      }
      if (this.ecoBagMesh) {
        const pop = this.sortingSuccessTimer > 0 ? Math.sin((this.sortingSuccessTimer / 0.35) * Math.PI) * 0.35 : 0;
        const bagY = 1.28 + Math.sin(nowT * 3.0) * 0.1 + pop * 0.22;
        this.ecoBagMesh.position.set(0, bagY, 0);
        this.ecoBagMesh.scale.setScalar(1 + pop);
        this.ecoBagMesh.rotation.y += dt * 2.2;
        if (this.ecoBagRing) {
          this.ecoBagRing.position.set(0, bagY, 0);
          this.ecoBagRing.rotation.x = Math.PI / 2 + Math.sin(nowT * 2.2) * 0.25;
          this.ecoBagRing.rotation.y += dt * 1.8;
          this.ecoBagRing.scale.setScalar(1 + pop * 0.8);
        }
      }
      if (this.sortingWrongTimer > 0 && this.sortingWrongBinIndex >= 0) {
        this.sortingWrongTimer = Math.max(0, this.sortingWrongTimer - dt);
        const idx = this.sortingWrongBinIndex;
        const grp = this.sortingBinGroups[idx];
        const mat = this.sortingBinBodyMats[idx];
        const baseDef = SORTING_BINS[idx];
        if (grp && mat && baseDef) {
          if (this.sortingWrongTimer > 0) {
            grp.position.x = baseDef.x + Math.sin(this.sortingWrongTimer * 56) * 0.06;
            const flash = Math.sin(this.sortingWrongTimer * 28) > 0;
            mat.emissive.set(flash ? '#ffffff' : '#ef4444');
            mat.emissiveIntensity = 0.85;
          } else {
            grp.position.x = baseDef.x;
            mat.emissive.set(baseDef.emissive);
            mat.emissiveIntensity = 0.18;
            this.sortingWrongBinIndex = -1;
          }
        }
      }
      if (this.ecoBarFill) {
        this.ecoBarFill.scale.x = Math.max(0.08, prog);
      }
    } else if (this.state.mode === 'sports') {
      if (this.sportsBullseye) {
        this.sportsMovePhase += dt * (1.35 + prog * 0.95);
        this.sportsBullseye.position.x = Math.sin(this.sportsMovePhase) * 0.62;
        this.sportsBullseye.position.y = 0.88 + Math.cos(this.sportsMovePhase * 0.82) * 0.16;
        if (this.sportsHitFlashTimer > 0) {
          this.sportsHitFlashTimer = Math.max(0, this.sportsHitFlashTimer - dt);
          const p = Math.sin((this.sportsHitFlashTimer / 0.32) * Math.PI);
          this.sportsBullseye.scale.setScalar(1 + p * 0.42);
          if (this.sportsBullseyeOuterMat) {
            this.sportsBullseyeOuterMat.emissive.set(p > 0.25 ? '#fde047' : '#dc2626');
            this.sportsBullseyeOuterMat.emissiveIntensity = 0.55 + p * 1.4;
          }
        } else {
          this.sportsBullseye.scale.setScalar(1);
          if (this.sportsBullseyeOuterMat) {
            this.sportsBullseyeOuterMat.emissive.set('#dc2626');
            this.sportsBullseyeOuterMat.emissiveIntensity = 0.55;
          }
        }
      }
      this.olympicRings.forEach((r, idx) => {
        const mat = r.material as THREE.MeshStandardMaterial;
        const lit = this.state.tunnelPercent >= (idx + 1) * 20;
        mat.emissiveIntensity = lit ? 0.95 : 0.12;
      });
    } else if (this.state.mode === 'crystals') {
      this.crystalsOrbitAngle += dt * (0.55 + prog * 1.45);
      this.crystalTowers.forEach((tower, idx) => {
        const ang = this.crystalsOrbitAngle + (idx * Math.PI * 2) / 3;
        const lit = this.state.tunnelPercent >= (idx + 1) * 25;
        tower.position.x = Math.cos(ang) * 0.54;
        tower.position.z = Math.sin(ang) * 0.54;
        tower.position.y = (lit ? 1.38 : 0.92) + Math.sin(this.crystalsOrbitAngle * 1.8 + idx * 2) * 0.12;
        tower.rotation.y += dt * (lit ? 2.4 : 0.9);
        const mat = tower.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = lit ? 1.05 : 0.22;
      });
      if (this.crystalCore) {
        this.crystalCore.rotation.y -= dt * (1.2 + prog * 2.4);
        this.crystalCore.rotation.x += dt * 0.8;
        this.crystalCore.position.y = 1.24 + prog * 0.42 + Math.sin(nowT * 3) * 0.06;
        const mat = this.crystalCore.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.45 + prog * 1.1;
      }
    } else if (this.state.mode === 'portal') {
      const spinBase = 0.5 + prog * 2.6;
      this.portalRings.forEach((ring, idx) => {
        ring.rotation.z += dt * (idx % 2 === 0 ? spinBase : -spinBase * 1.35);
        if (idx === 1) ring.rotation.x = Math.sin(nowT * 1.4) * 0.25 * (0.3 + prog);
      });
      this.portalGems.forEach((gem, idx) => {
        const lit = this.state.tunnelPercent >= Math.round(((idx + 1) * 100) / 6);
        const mat = gem.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = lit ? 1.2 : 0.1;
        gem.rotation.y += dt * (lit ? 3.2 : 0.6);
      });
      if (this.portalVortex) {
        this.portalVortex.rotation.z -= dt * (1.5 + prog * 3.0);
        const mat = this.portalVortex.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.1 + prog * 0.72;
        const s = 0.55 + prog * 0.55 + Math.sin(nowT * 4) * 0.04;
        this.portalVortex.scale.set(s, s, 1);
      }
    }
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
      const room2Open = this.state.tunnelPercent >= 50;
      const maxZ = room2Open ? 6.12 : 2.52;
      this.playerPos.z = Math.max(-2.12, Math.min(maxZ, this.playerPos.z + dz));

      // Smooth circle-vs-AABB obstacle resolution for Bed, Desk, Console & Room B props
      for (const box of OBSTACLE_BOXES) {
        resolveCircleAABB(this.playerPos, 0.34, box);
      }
      if (this.state.mode !== 'tunnel') {
        resolveCircleAABB(this.playerPos, 0.34, CONSOLE_BOX);
      }
      if (room2Open) {
        for (const box of PARTITION_BOXES) {
          resolveCircleAABB(this.playerPos, 0.34, box);
        }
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
    // Rolls neatly toward z = 1.65 well clear of both the tunnel (-0.15) and Room 2 doorway (3.0)!
    this.rugGroup.position.z = -0.15 + this.rugOpenLerp * 1.8;
    this.rugGroup.scale.z = 1 - this.rugOpenLerp * 0.78;
    this.rugGroup.position.y = 0.025 + this.rugOpenLerp * 0.09;

    // Smoothly slide Room 2 Security Door open once progress hits 50%!
    const doorOpenTarget = this.state.tunnelPercent >= 50 ? 1 : 0;
    this.room2DoorOpenLerp += (doorOpenTarget - this.room2DoorOpenLerp) * Math.min(1, dt * 3.5);
    this.room2Door.position.x = -this.room2DoorOpenLerp * 1.68;
    if (doorOpenTarget === 1 && !this.room2DoorSignUnlocked) {
      this.refreshRoom2DoorSign(this.state.unitId, this.state.levelId, true);
    }
  }

  private updateToolAnim(dt: number): void {
    this.recoilOffset = Math.max(0, this.recoilOffset - dt * 0.3);
    const nowSec = performance.now() * 0.001;

    const activeList = this.toolSets?.[this.state.mode];
    const activeTool = activeList?.[this.state.toolLevel];

    if (this.toolShowcaseTimer > 0 && !this.state.toolStowed && this.state.toolLevel > 0) {
      this.toolShowcaseTimer = Math.max(0, this.toolShowcaseTimer - dt);
      const elapsed = this.toolShowcaseDuration - this.toolShowcaseTimer;
      const enterDur = 0.38;
      const holdEnd = 1.94;
      const exitDur = this.toolShowcaseDuration - holdEnd;

      // Smooth cubic ease-in-out blend: 0 = hand pose, 1 = center-screen spotlight pose
      let blend = 1;
      if (elapsed < enterDur) {
        const u = elapsed / enterDur;
        blend = 1 - Math.pow(1 - u, 3);
      } else if (elapsed > holdEnd) {
        const u = Math.min(1, (elapsed - holdEnd) / exitDur);
        blend = 1 - u * u * (3 - 2 * u);
      }

      // Auto-frame every tool by its exact 3D bounding sphere so tall staffs & wide props NEVER clip!
      const bounds = activeTool ? this.toolBounds.get(activeTool) : undefined;
      const targetScale = bounds ? Math.max(0.54, Math.min(1.45, 0.27 / bounds.radius)) : 1.0;
      const floatY = Math.sin(elapsed * 4.2) * 0.02 * blend;

      this.toolPivot.position.set(
        0.42 * (1 - blend),
        -0.34 + 0.3 * blend + floatY,
        -0.62 - 0.3 * blend
      );
      this.toolPivot.scale.setScalar(1 + (targetScale - 1) * blend);
      if (bounds) {
        this.toolOffsetGroup.position.set(
          -bounds.center.x * blend,
          -bounds.center.y * blend,
          -bounds.center.z * blend
        );
      } else {
        this.toolOffsetGroup.position.set(0, 0, 0);
      }

      // Full graceful 360° hero spin around the tool's true geometric center
      const spinProgress = Math.max(0, Math.min(1, (elapsed - enterDur * 0.4) / (holdEnd - enterDur * 0.2)));
      const smoothSpin = spinProgress * spinProgress * (3 - 2 * spinProgress);
      this.toolPivot.rotation.set(0.06 * blend, smoothSpin * Math.PI * 2, 0.05 * Math.sin(elapsed * 3.2) * blend);

      this.showcaseHalo.visible = blend > 0.05;
      this.showcaseHalo.position.set(0, -0.04 + floatY * 0.5, -1.24);
      this.showcaseHalo.scale.setScalar(Math.max(0.01, blend));
      this.showcaseRingOuter.rotation.z += dt * 1.8;
      this.showcaseRingInner.rotation.z -= dt * 2.6;
      this.showcaseLight.intensity = 2.8 * blend;

      if (this.toolShowcaseTimer <= 0) {
        this.resetToolPivotPose();
      }
    } else {
      if (this.showcaseHalo.visible) this.resetToolPivotPose();
      if (this.swingTimer > 0) {
        this.swingTimer = Math.max(0, this.swingTimer - dt);
        const t = Math.sin((this.swingTimer / 0.28) * Math.PI);
        this.toolPivot.rotation.x = -t * 1.15;
        this.toolPivot.position.z = -0.62 - t * 0.16;
      } else {
        this.toolPivot.rotation.x *= 0.85;
        this.toolPivot.position.z = -0.62;
      }
      this.toolPivot.rotation.y *= 0.85;
      this.toolPivot.rotation.z *= 0.85;
      this.toolPivot.position.x = 0.42;
      this.toolPivot.position.y = -0.34;
      this.toolPivot.scale.setScalar(1);
      this.toolOffsetGroup.position.set(0, 0, 0);
    }

    animateHeldTool(activeTool, dt, nowSec);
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

      // P2-4: Guard outside Room 1's front bars cannot unfairly bust a kid hiding in Room 2 (z > 2.2) for an open rug!
      const inRoom1 = this.playerPos.z <= 2.2;
      const visibleToGuard = this.playerPos.z < 3.1;
      const toolExposed = this.state.toolLevel > 0 && !this.state.toolStowed;
      const rugExposed = this.state.mode === 'tunnel' && this.state.rugOpen;
      const caught = (inRoom1 && rugExposed) || (visibleToGuard && toolExposed);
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
        const unit = getUnitDef(this.state.unitId);
        const line = unit.guardLeaveLines[this.guardPassCount % unit.guardLeaveLines.length];
        this.showDialogue(unit.guardName, `“${line.text}”`, '#34d399', 4.8);
        speech.speakAmbient(line.speak, 0.84, 1000);
        this.showToast('👀 Nice hiding! Patrol passed (+10 Energy ⚡)', '#34d399', 3.6);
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
        const unit = getUnitDef(this.state.unitId);
        const line = unit.guardApproachLines[this.guardPassCount % unit.guardApproachLines.length];
        this.showDialogue(`${unit.guardName} (Coming!)`, `“${line.text}”`, '#fbbf24', 5.2);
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

  private isObjectVisibleInScene(obj: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  private pickInteractableFromNdc(ndc: THREE.Vector2): { id: string; prompt: string } | null {
    if (this.consoleRoot.visible) {
      this.consoleRoot.updateMatrixWorld(true);
    }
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

      const visibleTargets = item.hitMeshes.filter((m) => this.isObjectVisibleInScene(m));
      if (visibleTargets.length === 0) continue;

      const hits = this.raycaster.intersectObjects(visibleTargets, false);
      if (hits.length === 0) continue;

      const hitDist = hits[0].distance;
      if (hitDist > nearestOccluderDist + 0.08) continue;

      let score = hitDist;
      if (item.id === 'tunnel' && this.state.rugOpen) {
        score = hitDist - 0.35;
      } else if (item.id === 'sports_bullseye') {
        score = hitDist - 0.45;
      }
      if (score < bestScore) {
        bestScore = score;
        bestId = item.id;
        bestPrompt = prompt;
      }
    }

    return bestId && bestPrompt ? { id: bestId, prompt: bestPrompt } : null;
  }

  private applyRaycastResult(picked: { id: string; prompt: string } | null, isLocked: boolean): void {
    for (const item of this.interactables) {
      item.outline.visible = false;
    }
    this.holeOutline.visible = false;
    this.consoleOutline.visible = false;
    this.lanternsOutline.visible = false;
    this.crystalsOutline.visible = false;
    this.portalOutline.visible = false;

    const bestId = picked?.id ?? null;
    const bestPrompt = picked?.prompt ?? null;

    if (bestId) {
      const found = this.interactables.find((i) => i.id === bestId);
      if (found) {
        const outline = found.getOutline ? found.getOutline() : found.outline;
        outline.visible = true;
      }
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

  private updateRaycastCenterOnly(): void {
    const isLocked = document.pointerLockElement === this.renderer.domElement;
    const picked = this.pickInteractableFromNdc(new THREE.Vector2(0, 0));
    this.applyRaycastResult(picked, isLocked);
  }

  private updateRaycast(pointerOnly = false): void {
    const isLocked = document.pointerLockElement === this.renderer.domElement;
    // Strict real-3D raycast: pointer click/hover checks ONLY under cursor; FPS/keyboard/phone checks center crosshair.
    // Never fall back to center crosshair on a mouse click or blind proximity!
    let picked: { id: string; prompt: string } | null = null;
    if (isLocked) {
      picked = this.pickInteractableFromNdc(new THREE.Vector2(0, 0));
    } else if (pointerOnly || this.hasPointerPos) {
      picked = this.pickInteractableFromNdc(this.pointerNdc);
    } else {
      picked = this.pickInteractableFromNdc(new THREE.Vector2(0, 0));
    }
    this.applyRaycastResult(picked, isLocked);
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
      clue_l17: [-2.45, 2.52, 4.55],
      clue_l18: [0.35, 2.52, 6.05]
    };

    const curLayer = Math.min(3, Math.floor(st.tunnelPercent / 25));
    const currentChapterClue = getLevelClues(st.unitId, st.levelId)[curLayer];
    const needChapterClue =
      st.tunnelPercent < 100 && !st.verifiedClues.includes(currentChapterClue.id);
    const needToolUpgrade =
      st.toolLevel > 0 && st.tunnelPercent < 100 && !needChapterClue && st.toolLevel < curLayer + 1;
    const inRoomA = this.playerPos.z < 2.8;

    if (needChapterClue) {
      const p = clueBeaconPos[currentChapterClue.id];
      // If the needed photo is in Room B and player is still in Room A, guide them right through the open doorway!
      if (p[2] > 3.0 && inRoomA) {
        this.goalBeacon.position.set(0, 1.72 + bob, 2.85);
      } else {
        this.goalBeacon.position.set(p[0], p[1] + bob, p[2]);
      }
      this.goalBeaconMat.color.set('#38bdf8');
    } else if (st.toolLevel === 0) {
      this.goalBeacon.position.set(-2.05, 1.48 + bob, 0.65);
      this.goalBeaconMat.color.set('#fde047');
    } else if (needToolUpgrade) {
      this.goalBeacon.position.set(2.0, 1.62 + bob, -1.15);
      this.goalBeaconMat.color.set('#fb923c');
    } else if (st.tunnelPercent >= 100 && !st.hasFlightPass) {
      // Safe is inside Room B! Guide through doorway if still in Room A
      if (inRoomA) {
        this.goalBeacon.position.set(0, 1.72 + bob, 2.85);
      } else {
        this.goalBeacon.position.set(2.35, 1.85 + bob, 4.75);
      }
      this.goalBeaconMat.color.set('#fde047');
    } else if (st.tunnelPercent >= 100 && st.hasFlightPass) {
      this.goalBeacon.position.set(0, st.mode !== 'tunnel' ? 2.15 + bob : 1.32 + bob, -0.15);
      this.goalBeaconMat.color.set('#4ade80');
    } else {
      this.goalBeacon.position.set(0, st.mode !== 'tunnel' ? 2.05 + bob : 0.95 + bob, -0.15);
      this.goalBeaconMat.color.set(st.mode !== 'tunnel' || st.rugOpen ? '#fde047' : '#38bdf8');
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
    for (const t of Object.values(this.themeWallTextures)) t.dispose();
    for (const t of Object.values(this.themeFloorTextures)) t.dispose();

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
