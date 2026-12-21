// Extensible Primary School English Curriculum Types (Grades 3–6, multi-unit ready!)

export type UnitId =
  | 'g5a_u1'
  | 'g5a_u2'
  | 'g5a_u3'
  | 'g5a_u4'
  | 'g5a_u5'
  | 'g5a_u6'
  | 'g5a_u7'
  | 'g5a_u8';

export type LevelId = 1 | 2 | 3 | 4;

/**
 * 8 distinct 3D core interaction mechanics (zero repetition across units!):
 * - targets  (Unit 1): Strike floating glowing Journey/Kung Fu rune targets
 * - lanterns (Unit 2): Light & launch floating sky lanterns from a Solar-Term Wheel
 * - sorting  (Unit 3): Toss eco-bags into 3-color recycling bins (Recyclable/Harmful/Waste)
 * - crystals (Unit 4): Charge 3 floating Midterm Star Crystal Towers & Celestial Compass
 * - tunnel   (Unit 5): Lift Panda Rug & dig secret tunnel
 * - console  (Unit 6): Repair 4 bespoke 3D world landmark consoles
 * - sports   (Unit 7): Strike moving Olympic goal target & light the 5 Olympic rings
 * - portal   (Unit 8): Activate concentric Golden Victory Stargate & 6 Elemental Unit Gems
 */
export type GameplayMode = 'tunnel' | 'console' | 'targets' | 'lanterns' | 'sorting' | 'sports' | 'crystals' | 'portal';

/** Three flagship gameplay engines shared across all textbook units */
export type GameEngineType = 'escape3d' | 'pvz' | 'roguelike';

export interface ToolDef {
  level: number;
  name: string;
  emoji: string;
  power: number;
  energyCost: number;
  desc: string;
  layerUnlock: string;
}

export interface UnitWord {
  id: string;
  unitId: UnitId;
  levelId: LevelId;
  chapter: 1 | 2 | 3 | 4;
  en: string;
  zh: string;
  /** Pure A-Z letters that the kid spells in Stage 3 (Half-Spell) & Stage 4 (Full Spell) */
  spellTarget: string;
  /** Optional non-spelled prefix shown before slots for multi-word proper nouns (e.g. "River ") */
  spellPrefix?: string;
  /** Optional non-spelled suffix shown after slots for proper nouns (e.g. ", D. C.") */
  spellSuffix?: string;
  syllables: string;
  phonetic: string;
  emoji: string;
  imageUrl: string;
  lesson: string;
  simpleClue: string;
  exampleSentence: string;
  exampleZh: string;
  blankSentence: string;
  blankAnswer: string;
  distractors: [string, string];
  usageTip: string;
  /** Letter indices left blank in Stage 3 Half-Spell (gentle bridge to dictation!) */
  partialMask: number[];
  /** Letter positions after which to draw a syllable dot in spelling slots */
  syllableBreaks?: number[];
  audioUrl: string;
  sentenceAudioUrl: string;
}

export interface UnitSentence {
  id: string;
  levelId: LevelId;
  lesson: string;
  imageUrl: string;
  emoji: string;
  prompt: string;
  zh: string;
  fullSentence: string;
  tokens: string[];
  distractors: string[];
  audioUrl: string;
}

export interface LevelClueDef {
  id: string;
  chapter: 1 | 2 | 3 | 4;
  unlockAtPercent: number;
  lesson: string;
  imageUrl: string;
  /** 2–3 core word IDs introduced by this wall photo clue */
  wordIds: string[];
  wordsLabel: string;
  sentence: string;
  sentenceZh: string;
  sentenceAudioUrl: string;
  accentColor: string;
  tip: string;
}

export interface FlightCutsceneDef {
  flightCode: string;
  fromLabel: string;
  toLabel: string;
  windowImageUrl: string;
  victoryImageUrl: string;
  victoryTitle: string;
  takeoffBadge: string;
  takeoffEn: string;
  takeoffZh: string;
  takeoffSpeak: string;
  cruiseBadge: string;
  cruiseEn: string;
  cruiseZh: string;
  cruiseSpeak: string;
  landingText: string;
  victorySpeak: string;
}

export interface EscapeLevelDef {
  id: LevelId;
  unitId: UnitId;
  lesson: string;
  titleEn: string;
  titleZh: string;
  subtitle: string;
  emoji: string;
  imageUrl: string;
  words: UnitWord[];
  clues: LevelClueDef[];
  safeSentence: UnitSentence;
  finalSentence: UnitSentence;
  flight: FlightCutsceneDef;
}

export interface GuardDialogueLine {
  text: string;
  speak: string;
}

export interface CurriculumUnitDef {
  id: UnitId;
  gradeLabel: string;
  unitLabel: string;
  shortTitleZh: string;
  titleEn: string;
  titleZh: string;
  heroTitleHtml: string;
  heroSub: string;
  badgeText: string;
  emoji: string;
  mode: GameplayMode;
  gameEngine?: GameEngineType;
  /** True for textbook Revision units (e.g. Unit 4 & Unit 8) that dynamically test weak/mistake words from earlier units */
  isRevision?: boolean;
  /** Earlier units reviewed by this revision unit */
  reviewSourceUnitIds?: UnitId[];
  destinationName: string;
  passName: string;
  tools: ToolDef[];
  layerNames: [string, string, string, string];
  guardName: string;
  guardApproachLines: GuardDialogueLine[];
  guardLeaveLines: GuardDialogueLine[];
  words: UnitWord[];
  levels: EscapeLevelDef[];
}
