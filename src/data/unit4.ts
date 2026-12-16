// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 4: Revision I (Lesson 13–14) — Midterm Star Vault Boss Review of Units 1–3!
// Dynamically pulls mistakes & unmastered words from Units 1–3 while referencing canonical UnitWord IDs.

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { UNIT1_WORDS } from './unit1.js';
import { UNIT2_WORDS } from './unit2.js';
import { UNIT3_WORDS } from './unit3.js';

const IMG = '/art/u4-midterm.jpg';

const U1_3_POOL: UnitWord[] = [...UNIT1_WORDS, ...UNIT2_WORDS, ...UNIT3_WORDS];

function pickWord(id: string): UnitWord {
  const found = U1_3_POOL.find((w) => w.id === id);
  if (!found) throw new Error(`Unit 4 Revision missing source word: ${id}`);
  return found;
}

export const UNIT4_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Star Wand on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Jade Star Wand', emoji: '🪄', power: 6, energyCost: 5, desc: 'Charges Crystal 1 (0%–25%)', layerUnlock: 'Crystal 1 · Unit 1' },
  { level: 2, name: 'Ruby Moon Key', emoji: '🔑', power: 9, energyCost: 6, desc: 'Charges Crystal 2 (25%–50%)!', layerUnlock: 'Crystal 2 · Unit 2' },
  { level: 3, name: 'Eco Prism Rod', emoji: '💎', power: 12, energyCost: 6, desc: 'Charges Crystal 3 (50%–75%)!', layerUnlock: 'Crystal 3 · Unit 3' },
  { level: 4, name: 'Midterm Star Scepter', emoji: '🔮', power: 16, energyCost: 5, desc: 'Activates Compass (75%–100%)!', layerUnlock: 'Star Compass · Boss' }
];

const L1_WORDS: UnitWord[] = [
  pickWord('u1_journey'),
  pickWord('u1_important'),
  pickWord('u1_subject'),
  pickWord('u2_calendar'),
  pickWord('u2_usually'),
  pickWord('u2_month'),
  pickWord('u3_vegetable'),
  pickWord('u3_ourselves')
];

const L2_WORDS: UnitWord[] = [
  pickWord('u1_calligraphy'),
  pickWord('u1_character'),
  pickWord('u1_difficult'),
  pickWord('u1_delicious'),
  pickWord('u2_harvest'),
  pickWord('u2_something'),
  pickWord('u3_recyclable'),
  pickWord('u3_harmful')
];

export const UNIT4_WORDS: UnitWord[] = [...L1_WORDS, ...L2_WORDS];

function u4Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `MIDTERM U4 · ${lesson.toUpperCase()}`,
    fromLabel: '🔮 Star Vault',
    toLabel: '🌟 Midterm Badge!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '🔮 3 CRYSTALS CHARGED!',
    takeoffEn: `✨ “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '⭐ UNITS 1–3 MIDTERM MASTER!',
    cruiseEn: `🏆 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Midterm Star Badge Unlocked! 🔮',
    victorySpeak: s2
  };
}

export const UNIT4_LEVELS: EscapeLevelDef[] = [
  {
    id: 1,
    unitId: 'g5a_u4',
    lesson: 'Lesson 13',
    titleEn: 'Star Vault Trial',
    titleZh: '第1关 · 期中前哨密室 (U1-3核心词)',
    subtitle: 'journey · important · calendar · usually · vegetable · ourselves (+错词本)',
    emoji: '🔮',
    imageUrl: IMG,
    words: L1_WORDS,
    clues: [
      {
        id: 'clue_l15',
        chapter: 1,
        unlockAtPercent: 0,
        lesson: 'Unit 1 Review',
        imageUrl: '/art/u1-journey.jpg',
        wordIds: ['u1_journey', 'u1_important'],
        wordsLabel: 'journey · important',
        sentence: 'Which journey is difficult in this ancient book?',
        sentenceZh: '复习 Unit 1：journey（旅程）、important（重要的）！',
        sentenceAudioUrl: '/audio/u1_l1_1.mp3',
        accentColor: '#4ade80',
        tip: 'Unit 1 重点词：journey = 旅程，important = 重要的！'
      },
      {
        id: 'clue_l16',
        chapter: 2,
        unlockAtPercent: 25,
        lesson: 'Unit 2 Review',
        imageUrl: '/art/u2-festival.jpg',
        wordIds: ['u2_calendar', 'u2_usually'],
        wordsLabel: 'calendar · usually',
        sentence: 'We usually eat moon cakes in the middle of autumn.',
        sentenceZh: '复习 Unit 2：calendar（日历）、usually（通常）！',
        sentenceAudioUrl: '/audio/u2_l5_2.mp3',
        accentColor: '#38bdf8',
        tip: 'Unit 2 易错词：calendar（结尾 ar）、usually（u·su·al·ly）！'
      },
      {
        id: 'clue_l17',
        chapter: 3,
        unlockAtPercent: 50,
        lesson: 'Unit 3 Review',
        imageUrl: '/art/u3-labour.jpg',
        wordIds: ['u3_vegetable', 'u3_ourselves'],
        wordsLabel: 'vegetable · ourselves',
        sentence: 'We set up the tent and cook food by ourselves.',
        sentenceZh: '复习 Unit 3：vegetable（蔬菜）、ourselves（我们自己）！',
        sentenceAudioUrl: '/audio/u3_l9_2.mp3',
        accentColor: '#fbbf24',
        tip: 'Unit 3 长词：vegetable（ve·ge·ta·ble）、ourselves（our + selves）！'
      },
      {
        id: 'clue_l18',
        chapter: 4,
        unlockAtPercent: 75,
        lesson: 'Midterm Mix',
        imageUrl: IMG,
        wordIds: ['u1_subject', 'u2_month'],
        wordsLabel: 'subject · month',
        sentence: 'We review every subject, festival, and eco habit together!',
        sentenceZh: '期中融合复习：subject（学科）、month（月份）！',
        sentenceAudioUrl: '/audio/u4_l13_safe.mp3',
        accentColor: '#c084fc',
        tip: '关底默写会优先抽查 Unit 1–3 的错词本和薄弱词！'
      }
    ],
    safeSentence: {
      id: 'u4_l13_safe',
      levelId: 1,
      lesson: 'Lesson 13',
      imageUrl: IMG,
      emoji: '🔮',
      prompt: '解锁期中星盘保险箱：我们一起复习每个学科、节日和环保习惯！',
      zh: '我们一起复习每个学科、节日和环保习惯！',
      fullSentence: 'We review every subject, festival, and eco habit together!',
      tokens: ['We review', 'every subject,', 'festival,', 'and eco habit', 'together!'],
      distractors: ['month'],
      audioUrl: '/audio/u4_l13_safe.mp3'
    },
    finalSentence: {
      id: 'u4_l13_final',
      levelId: 1,
      lesson: 'Lesson 13',
      imageUrl: IMG,
      emoji: '🌟',
      prompt: '你已经准备好迎接期中大挑战啦！',
      zh: '你已经准备好迎接期中大挑战啦！',
      fullSentence: 'You are ready for the big midterm star challenge!',
      tokens: ['You are', 'ready for', 'the big midterm', 'star challenge!'],
      distractors: ['never'],
      audioUrl: '/audio/u4_l13_final.mp3'
    },
    flight: u4Flight(
      'Lesson 13',
      'MIDTERM TRIAL CLEARED! 🔮',
      'We review every subject, festival, and eco habit together!',
      'Unit 1–3 核心词热身通关！',
      'You are ready for the big midterm star challenge!',
      '下一关：Lesson 14 期中 Boss 长难词总验收！'
    )
  },
  {
    id: 2,
    unitId: 'g5a_u4',
    lesson: 'Lesson 14',
    titleEn: 'Midterm Boss Vault',
    titleZh: '第2关 · 期中 Boss 星辰殿 (U1-3长难词+错词)',
    subtitle: 'calligraphy · character · difficult · delicious · harvest · recyclable · harmful',
    emoji: '⭐',
    imageUrl: IMG,
    words: L2_WORDS,
    clues: [
      {
        id: 'clue_l15',
        chapter: 1,
        unlockAtPercent: 0,
        lesson: 'Unit 1 Boss Words',
        imageUrl: '/art/u1-journey.jpg',
        wordIds: ['u1_calligraphy', 'u1_character'],
        wordsLabel: 'calligraphy · character',
        sentence: 'We write each Chinese character carefully.',
        sentenceZh: '攻克 Unit 1 最难两词：calligraphy（书法）、character（汉字）！',
        sentenceAudioUrl: '/audio/u1_l4_3.mp3',
        accentColor: '#4ade80',
        tip: 'calligraphy (cal·li·gra·phy) & character (cha·rac·ter) 默写常考！'
      },
      {
        id: 'clue_l16',
        chapter: 2,
        unlockAtPercent: 25,
        lesson: 'Unit 1 & 2 Mix',
        imageUrl: '/art/u2-festival.jpg',
        wordIds: ['u1_difficult', 'u2_harvest'],
        wordsLabel: 'difficult · harvest',
        sentence: 'After harvest, we keep food fresh and store up grain.',
        sentenceZh: '攻克 difficult（困难的）与 harvest（丰收）！',
        sentenceAudioUrl: '/audio/u2_l8_3.mp3',
        accentColor: '#38bdf8',
        tip: 'difficult（两个 f！）& harvest（har + vest）！'
      },
      {
        id: 'clue_l17',
        chapter: 3,
        unlockAtPercent: 50,
        lesson: 'Unit 3 Boss Words',
        imageUrl: '/art/u3-labour.jpg',
        wordIds: ['u3_recyclable', 'u3_harmful'],
        wordsLabel: 'recyclable · harmful',
        sentence: 'A helpful kid sorts recyclable and harmful waste.',
        sentenceZh: '攻克 Unit 3 环保长词：recyclable（可回收的）与 harmful（有害的）！',
        sentenceAudioUrl: '/audio/u3_l12_1.mp3',
        accentColor: '#fbbf24',
        tip: 'recyclable (re·cy·cla·ble) & harmful (harm + ful)！'
      },
      {
        id: 'clue_l18',
        chapter: 4,
        unlockAtPercent: 75,
        lesson: 'Midterm Final Lock',
        imageUrl: IMG,
        wordIds: ['u1_delicious', 'u2_something'],
        wordsLabel: 'delicious · something',
        sentence: 'All three midterm star crystals shine bright in the vault!',
        sentenceZh: '最后冲刺：delicious（美味的）与 something（某事/某物）！',
        sentenceAudioUrl: '/audio/u4_l14_safe.mp3',
        accentColor: '#c084fc',
        tip: '准备好关底独立默写验收，把 U1–3 错词全部清零！'
      }
    ],
    safeSentence: {
      id: 'u4_l14_safe',
      levelId: 2,
      lesson: 'Lesson 14',
      imageUrl: IMG,
      emoji: '⭐',
      prompt: '解锁期中总保险箱：三座期中星辰水晶在密室中闪耀！',
      zh: '三座期中星辰水晶在密室中闪耀！',
      fullSentence: 'All three midterm star crystals shine bright in the vault!',
      tokens: ['All three', 'midterm star crystals', 'shine bright', 'in the vault!'],
      distractors: ['harmful'],
      audioUrl: '/audio/u4_l14_safe.mp3'
    },
    finalSentence: {
      id: 'u4_l14_final',
      levelId: 2,
      lesson: 'Lesson 14',
      imageUrl: IMG,
      emoji: '🏆',
      prompt: '恭喜完成上半册期中大复习！',
      zh: '恭喜完成上半册期中大复习！',
      fullSentence: 'Great job! You mastered Units one, two, and three!',
      tokens: ['Great job!', 'You mastered', 'Units one, two,', 'and three!'],
      distractors: ['difficult'],
      audioUrl: '/audio/u4_l14_final.mp3'
    },
    flight: u4Flight(
      'Lesson 14',
      'MIDTERM CHAMPION! 🔮',
      'All three midterm star crystals shine bright in the vault!',
      '三座水晶塔全部满能点亮！',
      'Great job! You mastered Units one, two, and three!',
      '上半学期 Unit 1–3 期中总验收圆满通关！'
    )
  }
];

export const UNIT4_DEF: CurriculumUnitDef = {
  id: 'g5a_u4',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 4',
  shortTitleZh: 'Unit 4 · 期中复习 (U1-3)',
  titleEn: 'Revision I · Star Vault',
  titleZh: '第四单元 · 期中综合复习密室',
  heroTitleHtml: 'MIDTERM<br />STAR VAULT!',
  heroSub: 'Revision I (Lesson 13–14): Charge 3 glowing Crystal Towers, clear your Units 1–3 mistake notebook, and earn the Midterm Star Badge!',
  badgeText: 'GRADE 5 · UNIT 4 MIDTERM REVISION (U1–3)',
  emoji: '🔮',
  mode: 'crystals',
  isRevision: true,
  reviewSourceUnitIds: ['g5a_u1', 'g5a_u2', 'g5a_u3'],
  destinationName: 'Star Observatory',
  passName: 'Star Badge',
  tools: UNIT4_TOOLS,
  layerNames: ['Crystal 1 · Unit 1', 'Crystal 2 · Unit 2', 'Crystal 3 · Unit 3', 'Star Compass'],
  guardName: '🧙‍♂️ Midterm Sphinx',
  guardApproachLines: [
    { text: 'Riddle check! Who is charging the STAR CRYSTALS?', speak: 'Who is charging the star crystals?' },
    { text: 'Show me your midterm words!', speak: 'Show me your midterm words!' }
  ],
  guardLeaveLines: [
    { text: 'Vault quiet. Stars aligned.', speak: 'Vault quiet. Stars aligned.' },
    { text: 'Back to the library hall.', speak: 'Back to the library hall.' }
  ],
  words: UNIT4_WORDS,
  levels: UNIT4_LEVELS
};
