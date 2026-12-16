// Central Primary School English Curriculum Registry
// Full 2025/2026 Revised Beijing Edition Grade 5 Book 1 (All 8 units: 6 content units [166 official words] + 2 Revision Boss units!)
// Plug in future grades/units simply by adding a CurriculumUnitDef to ALL_UNITS!

import type { CurriculumUnitDef, EscapeLevelDef, LevelClueDef, LevelId, UnitId, UnitWord } from './types.js';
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
