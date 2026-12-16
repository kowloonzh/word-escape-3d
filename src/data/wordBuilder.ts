// Compact, bug-proof curriculum builder helpers for Primary School English units!

import type { LevelId, UnitId, UnitWord } from './types.js';

export interface CompactWordSpec {
  id: string;
  en: string;
  zh: string;
  spellTarget?: string;
  spellPrefix?: string;
  spellSuffix?: string;
  syllables: string;
  phonetic: string;
  emoji: string;
  simpleClue: string;
  exampleSentence: string;
  exampleZh: string;
  blankAnswer?: string;
  distractors: [string, string];
  usageTip: string;
  sentenceAudioUrl: string;
}

function autoPartialMask(target: string): number[] {
  const len = target.length;
  if (len <= 2) return len === 2 ? [0, 1] : [0];
  if (len === 3) return [1, 2];
  if (len === 4) return [1, 3];
  const a = Math.max(1, Math.floor(len * 0.3));
  const b = Math.min(len - 1, Math.max(a + 1, Math.floor(len * 0.72)));
  return [a, b];
}

function autoSyllableBreaks(target: string, syllables: string, prefix?: string, suffix?: string): number[] {
  let clean = syllables;
  if (prefix) clean = clean.replace(new RegExp(`^${prefix.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*`, 'i'), '');
  if (suffix) clean = clean.replace(new RegExp(`\\s*${suffix.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'), '');
  const parts = clean
    .split('·')
    .map((p) => p.replace(/[^a-zA-Z]/g, ''))
    .filter(Boolean);
  if (parts.length <= 1) return [];
  const joined = parts.join('').toLowerCase();
  if (joined !== target.toLowerCase()) return [];
  const breaks: number[] = [];
  let acc = 0;
  for (let i = 0; i < parts.length - 1; i++) {
    acc += parts[i].length;
    if (acc > 0 && acc < target.length) breaks.push(acc);
  }
  return breaks;
}

export function makeWord(
  unitId: UnitId,
  levelId: LevelId,
  chapter: 1 | 2 | 3 | 4,
  lesson: string,
  imageUrl: string,
  s: CompactWordSpec
): UnitWord {
  const spellTarget = (s.spellTarget || s.en.replace(/[^a-zA-Z]/g, '')).toLowerCase();
  const blankAnswer = s.blankAnswer || s.en;
  const escaped = blankAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blankSentence = s.exampleSentence.replace(new RegExp(`\\b${escaped}\\b`, 'i'), '______');
  return {
    id: s.id,
    unitId,
    levelId,
    chapter,
    en: s.en,
    zh: s.zh,
    spellTarget,
    spellPrefix: s.spellPrefix,
    spellSuffix: s.spellSuffix,
    syllables: s.syllables,
    phonetic: s.phonetic,
    emoji: s.emoji,
    imageUrl,
    lesson,
    simpleClue: s.simpleClue,
    exampleSentence: s.exampleSentence,
    exampleZh: s.exampleZh,
    blankSentence: blankSentence === s.exampleSentence ? s.exampleSentence.replace(blankAnswer, '______') : blankSentence,
    blankAnswer,
    distractors: s.distractors,
    usageTip: s.usageTip,
    partialMask: autoPartialMask(spellTarget),
    syllableBreaks: autoSyllableBreaks(spellTarget, s.syllables, s.spellPrefix, s.spellSuffix),
    audioUrl: `/audio/${s.id}.mp3`,
    sentenceAudioUrl: s.sentenceAudioUrl
  };
}
