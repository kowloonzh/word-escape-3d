// Central Primary School English Curriculum Registry
// Full 2025/2026 Revised Beijing Edition Grade 5 Book 1 (All 8 units: 6 content units [166 official words] + 2 Revision Boss units!)
// Plug in future grades/units simply by adding a CurriculumUnitDef to ALL_UNITS!

import type { CurriculumUnitDef, EscapeLevelDef, GameEngineType, LevelClueDef, LevelId, UnitId, UnitWord } from './types.js';
import { UNIT1_DEF } from './unit1.js';
import { UNIT2_DEF } from './unit2.js';
import { UNIT3_DEF } from './unit3.js';
import { UNIT4_DEF } from './unit4.js';
import { UNIT5_DEF } from './unit5.js';
import { UNIT6_DEF } from './unit6.js';
import { UNIT7_DEF } from './unit7.js';
import { UNIT8_DEF } from './unit8.js';

export type {
  CurriculumUnitDef,
  EscapeLevelDef,
  FlightCutsceneDef,
  GameEngineType,
  GameplayMode,
  GuardDialogueLine,
  LevelClueDef,
  LevelId,
  ToolDef,
  UnitId,
  UnitSentence,
  UnitWord
} from './types.js';

export const ALL_UNITS: CurriculumUnitDef[] = [
  UNIT1_DEF,
  UNIT2_DEF,
  UNIT3_DEF,
  UNIT4_DEF,
  UNIT5_DEF,
  UNIT6_DEF,
  UNIT7_DEF,
  UNIT8_DEF
];

// Unique official words across all content units (Revision units reuse canonical UnitWord IDs so mastery & mistake notebook stay 100% synced!)
export const ALL_WORDS: UnitWord[] = ALL_UNITS.filter((u) => !u.isRevision).flatMap((u) => u.words);

export function isValidUnitId(raw: string | null): raw is UnitId {
  return ALL_UNITS.some((u) => u.id === raw);
}

export function getUnitDef(unitId: UnitId): CurriculumUnitDef {
  return ALL_UNITS.find((u) => u.id === unitId) || UNIT5_DEF;
}

export function getUnitLevelDef(unitId: UnitId, levelId: LevelId): EscapeLevelDef {
  const unit = getUnitDef(unitId);
  return unit.levels.find((l) => l.id === levelId) || unit.levels[0];
}

export function getUnitLevelClues(unitId: UnitId, levelId: LevelId): LevelClueDef[] {
  return getUnitLevelDef(unitId, levelId).clues;
}

export function findWordById(wordId: string): UnitWord | undefined {
  return ALL_WORDS.find((w) => w.id === wordId);
}

/**
 * Unified single-campaign mapping across 3 polished flagship engines:
 * - roguelike (⚡ 狂暴大冲关): Unit 1 (西游功夫), Unit 3 (劳动环保), Unit 7 (奥运体育)
 * - pvz       (🌻 植物大战僵尸): Unit 2 (节日节气), Unit 4 (期中复习), Unit 8 (期末总复习)
 * - escape3d  (🏛️ 3D 密室逃脱): Unit 5 (畅游中国), Unit 6 (环游世界) — preserved classics!
 */
const UNIT_ENGINE_MAP: Record<UnitId, GameEngineType> = {
  g5a_u1: 'roguelike',
  g5a_u2: 'pvz',
  g5a_u3: 'roguelike',
  g5a_u4: 'pvz',
  g5a_u5: 'escape3d',
  g5a_u6: 'escape3d',
  g5a_u7: 'roguelike',
  g5a_u8: 'pvz'
};

export function getUnitGameEngine(unitId: UnitId): GameEngineType {
  const unit = getUnitDef(unitId);
  return unit.gameEngine || UNIT_ENGINE_MAP[unitId] || 'escape3d';
}

export interface GameEngineMeta {
  id: GameEngineType;
  icon: string;
  shortLabelZh: string;
  badgeText: string;
  controlsHtml: string;
}

export function getGameEngineMeta(engine: GameEngineType): GameEngineMeta {
  if (engine === 'pvz') {
    return {
      id: 'pvz',
      icon: '🌻',
      shortLabelZh: '植物塔防',
      badgeText: '🌻 植物大战僵尸 · 单词塔防',
      controlsHtml:
        '<span class="ctrl-pill"><code>Click</code> 选植物 / 种草坪</span>' +
        '<span class="ctrl-pill"><code>Click ☀️</code> 收阳光</span>' +
        '<span class="ctrl-pill"><code>⚡ 能量豆</code> 背词放大招</span>' +
        '<span class="ctrl-pill"><code>🛡️ 词盾</code> 点击拼词破盾</span>' +
        '<span class="ctrl-pill"><code>A-Z</code> 键盘拼写</span>'
    };
  }
  if (engine === 'roguelike') {
    return {
      id: 'roguelike',
      icon: '⚡',
      shortLabelZh: '狂暴冲关',
      badgeText: '⚡ 狂暴大冲关 · 肉鸽割草',
      controlsHtml:
        '<span class="ctrl-pill"><code>WASD / 方向键</code> 走位清怪</span>' +
        '<span class="ctrl-pill"><code>自动攻击</code> 爽快割草</span>' +
        '<span class="ctrl-pill"><code>升级三选一</code> 背词全都要!</span>' +
        '<span class="ctrl-pill"><code>Space</code> 背词清屏大招</span>' +
        '<span class="ctrl-pill"><code>A-Z</code> 键盘拼写</span>'
    };
  }
  return {
    id: 'escape3d',
    icon: '🏛️',
    shortLabelZh: '3D 密室',
    badgeText: '🏛️ 3D 单词密室逃脱',
    controlsHtml:
      '<span class="ctrl-pill"><code>WASD</code> Walk</span>' +
      '<span class="ctrl-pill"><code>Drag / Q-E</code> Look</span>' +
      '<span class="ctrl-pill"><code>F / Click</code> Dig & Read</span>' +
      '<span class="ctrl-pill"><code>R</code> Rug</span>' +
      '<span class="ctrl-pill"><code>H</code> Hide Tool</span>' +
      '<span class="ctrl-pill"><code>A-Z</code> Spell Words</span>'
  };
}
