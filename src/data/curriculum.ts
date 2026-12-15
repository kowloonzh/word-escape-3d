// Central Primary School English Curriculum Registry
// Plug in future units (G3–G6) simply by adding a CurriculumUnitDef to ALL_UNITS!

import type { CurriculumUnitDef, EscapeLevelDef, LevelClueDef, LevelId, UnitId, UnitWord } from './types.js';
import { UNIT5_DEF } from './unit5.js';
import { UNIT6_DEF } from './unit6.js';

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

export const ALL_UNITS: CurriculumUnitDef[] = [UNIT5_DEF, UNIT6_DEF];

export const ALL_WORDS: UnitWord[] = ALL_UNITS.flatMap((u) => u.words);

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
