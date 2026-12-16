// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 8: Revision II (Lesson 27–28) — Grand Victory Stargate Final Review of Units 5–7 & Full Book!
// Dynamically pulls mistakes & unmastered words while referencing canonical UnitWord IDs.

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { UNIT1_WORDS } from './unit1.js';
import { UNIT2_WORDS } from './unit2.js';
import { UNIT3_WORDS } from './unit3.js';
import { UNIT5_WORDS } from './unit5.js';
import { UNIT6_WORDS } from './unit6.js';
import { UNIT7_WORDS } from './unit7.js';

const IMG = '/art/u8-final.jpg';

const ALL_CONTENT_POOL: UnitWord[] = [
  ...UNIT1_WORDS,
  ...UNIT2_WORDS,
  ...UNIT3_WORDS,
  ...UNIT5_WORDS,
  ...UNIT6_WORDS,
  ...UNIT7_WORDS
];

function pickWord(id: string): UnitWord {
  const found = ALL_CONTENT_POOL.find((w) => w.id === id);
  if (!found) throw new Error(`Unit 8 Revision missing source word: ${id}`);
  return found;
}

export const UNIT8_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Star Key on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Silver Star Key', emoji: '🗝️', power: 6, energyCost: 5, desc: 'Lights Gems 1–2 (0%–25%)', layerUnlock: 'Ring 1 · Gems 1–2' },
  { level: 2, name: 'Golden Compass', emoji: '🧭', power: 9, energyCost: 6, desc: 'Lights Gems 3–4 (25%–50%)!', layerUnlock: 'Ring 2 · Gems 3–4' },
  { level: 3, name: 'Royal Crown Rod', emoji: '👑', power: 12, energyCost: 6, desc: 'Lights Gems 5–6 (50%–75%)!', layerUnlock: 'Ring 3 · Gems 5–6' },
  { level: 4, name: 'Grand Stargate Core', emoji: '🌌', power: 16, energyCost: 5, desc: 'Opens Stargate (75%–100%)!', layerUnlock: 'Stargate · Final Boss' }
];

const L1_WORDS: UnitWord[] = [
  pickWord('amazing'),
  pickWord('hometown'),
  pickWord('convenient'),
  pickWord('history'),
  pickWord('u6_capital'),
  pickWord('u6_europe'),
  pickWord('u7_popular'),
  pickWord('u7_badminton')
];

const L2_WORDS: UnitWord[] = [
  pickWord('u1_calligraphy'),
  pickWord('u2_usually'),
  pickWord('u3_recyclable'),
  pickWord('convenient'),
  pickWord('u6_north_america'),
  pickWord('u6_washington_dc'),
  pickWord('u7_olympics'),
  pickWord('u7_exciting')
];

export const UNIT8_WORDS: UnitWord[] = [...L1_WORDS, ...L2_WORDS];

function u8Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `FINAL U8 · ${lesson.toUpperCase()}`,
    fromLabel: '🌌 Stargate Hall',
    toLabel: '👑 Grade 5A Crown!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '🌌 GOLDEN STARGATE OPEN!',
    takeoffEn: `✨ “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '👑 GRADE 5 BOOK 1 CHAMPION!',
    cruiseEn: `🏆 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Grade 5 Book 1 Grand Champion! 👑',
    victorySpeak: s2
  };
}

export const UNIT8_LEVELS: EscapeLevelDef[] = [
  {
    id: 1,
    unitId: 'g5a_u8',
    lesson: 'Lesson 27',
    titleEn: 'Stargate Semifinal',
    titleZh: '第1关 · 下半册复习殿 (U5-7核心词+错词)',
    subtitle: 'amazing · hometown · convenient · history · capital · Europe · popular · badminton',
    emoji: '🌌',
    imageUrl: IMG,
    words: L1_WORDS,
    clues: [
      {
        id: 'clue_l15',
        chapter: 1,
        unlockAtPercent: 0,
        lesson: 'Unit 5 Review',
        imageUrl: '/art/scene-panda.jpg',
        wordIds: ['amazing', 'hometown'],
        wordsLabel: 'amazing · hometown',
        sentence: 'Chengdu is a famous hometown of amazing pandas.',
        sentenceZh: '复习 Unit 5：amazing（惊艳的）、hometown（家乡）！',
        sentenceAudioUrl: '/audio/l15_2.mp3',
        accentColor: '#4ade80',
        tip: 'Unit 5 核心词：amazing = 惊艳的，hometown = 家乡！'
      },
      {
        id: 'clue_l16',
        chapter: 2,
        unlockAtPercent: 25,
        lesson: 'Unit 5 Travel',
        imageUrl: '/art/scene-plan.jpg',
        wordIds: ['convenient', 'history'],
        wordsLabel: 'convenient · history',
        sentence: 'Sure, it takes only one hour and is very convenient.',
        sentenceZh: '复习 Unit 5 难词：convenient（方便的）、history（历史）！',
        sentenceAudioUrl: '/audio/l16_3.mp3',
        accentColor: '#38bdf8',
        tip: 'convenient (con·ve·ni·ent) & history (his·to·ry)！'
      },
      {
        id: 'clue_l17',
        chapter: 3,
        unlockAtPercent: 50,
        lesson: 'Unit 6 World',
        imageUrl: '/art/u6-worldmap.jpg',
        wordIds: ['u6_capital', 'u6_europe'],
        wordsLabel: 'capital · Europe',
        sentence: 'The UK is a famous island country in Europe.',
        sentenceZh: '复习 Unit 6：capital（首都）、Europe（欧洲）！',
        sentenceAudioUrl: '/audio/u6_l19_3.mp3',
        accentColor: '#fbbf24',
        tip: 'capital (ca·pi·tal) & Europe（Eu·rope，首字母大写）！'
      },
      {
        id: 'clue_l18',
        chapter: 4,
        unlockAtPercent: 75,
        lesson: 'Unit 7 Sports',
        imageUrl: '/art/u7-sports.jpg',
        wordIds: ['u7_popular', 'u7_badminton'],
        wordsLabel: 'popular · badminton',
        sentence: 'Badminton is a very popular sport in China.',
        sentenceZh: '复习 Unit 7：popular（受欢迎的）、badminton（羽毛球）！',
        sentenceAudioUrl: '/audio/u7_l23_1.mp3',
        accentColor: '#f472b6',
        tip: '关底默写会优先抽查 Unit 5–7 的错词本和薄弱词！'
      }
    ],
    safeSentence: {
      id: 'u8_l27_safe',
      levelId: 1,
      lesson: 'Lesson 27',
      imageUrl: IMG,
      emoji: '🌌',
      prompt: '解锁星门保险箱：从成都到世界首都与奥运赛场！',
      zh: '从成都到世界首都与奥运赛场！',
      fullSentence: 'We travel from Chengdu to world capitals and Olympic games!',
      tokens: ['We travel', 'from Chengdu', 'to world capitals', 'and Olympic games!'],
      distractors: ['slow'],
      audioUrl: '/audio/u8_l27_safe.mp3'
    },
    finalSentence: {
      id: 'u8_l27_final',
      levelId: 1,
      lesson: 'Lesson 27',
      imageUrl: IMG,
      emoji: '🏅',
      prompt: '你已经征服下半册全部三个单元！',
      zh: '你已经征服下半册全部三个单元！',
      fullSentence: 'Awesome! You conquered Units five, six, and seven!',
      tokens: ['Awesome!', 'You conquered', 'Units five, six,', 'and seven!'],
      distractors: ['miss'],
      audioUrl: '/audio/u8_l27_final.mp3'
    },
    flight: u8Flight(
      'Lesson 27',
      'UNITS 5–7 MASTERED! 🌌',
      'We travel from Chengdu to world capitals and Olympic games!',
      '下半学期 Unit 5–7 复习通关！',
      'Awesome! You conquered Units five, six, and seven!',
      '终极挑战就在下一关：Lesson 28 全册 166 词王者星门！'
    )
  },
  {
    id: 2,
    unitId: 'g5a_u8',
    lesson: 'Lesson 28',
    titleEn: 'Grand Final Stargate',
    titleZh: '第2关 · 五上全册终极殿 (全册166词+错词Boss)',
    subtitle: '全册 6 单元终极 Boss 词 + 自动优先抽查全部错词本！',
    emoji: '👑',
    imageUrl: IMG,
    words: L2_WORDS,
    clues: [
      {
        id: 'clue_l15',
        chapter: 1,
        unlockAtPercent: 0,
        lesson: 'Gems 1 & 2 (U1–2)',
        imageUrl: '/art/u1-journey.jpg',
        wordIds: ['u1_calligraphy', 'u2_usually'],
        wordsLabel: 'calligraphy · usually',
        sentence: 'We usually eat moon cakes in the middle of autumn.',
        sentenceZh: '点亮第 1、2 颗单元宝石：calligraphy & usually！',
        sentenceAudioUrl: '/audio/u2_l5_2.mp3',
        accentColor: '#4ade80',
        tip: '点亮 Unit 1 & Unit 2 星门宝石！'
      },
      {
        id: 'clue_l16',
        chapter: 2,
        unlockAtPercent: 25,
        lesson: 'Gems 3 & 4 (U3–5)',
        imageUrl: '/art/u3-labour.jpg',
        wordIds: ['u3_recyclable', 'convenient'],
        wordsLabel: 'recyclable · convenient',
        sentence: 'A helpful kid sorts recyclable and harmful waste.',
        sentenceZh: '点亮第 3、4 颗单元宝石：recyclable & convenient！',
        sentenceAudioUrl: '/audio/u3_l12_1.mp3',
        accentColor: '#38bdf8',
        tip: '点亮 Unit 3 & Unit 5 星门宝石！'
      },
      {
        id: 'clue_l17',
        chapter: 3,
        unlockAtPercent: 50,
        lesson: 'Gem 5 (Unit 6)',
        imageUrl: '/art/u6-un.jpg',
        wordIds: ['u6_north_america', 'u6_washington_dc'],
        wordsLabel: 'North America · Washington, D. C.',
        sentence: 'Washington, D. C. is the capital city of the USA.',
        sentenceZh: '点亮第 5 颗世界宝石：North America & Washington, D. C.！',
        sentenceAudioUrl: '/audio/u6_l22_3.mp3',
        accentColor: '#fbbf24',
        tip: '注意拼写 America 和 Washington（前后缀已自动锁定）！'
      },
      {
        id: 'clue_l18',
        chapter: 4,
        unlockAtPercent: 75,
        lesson: 'Gem 6 (Unit 7)',
        imageUrl: '/art/u7-sports.jpg',
        wordIds: ['u7_olympics', 'u7_exciting'],
        wordsLabel: 'Olympics · exciting',
        sentence: 'Winning a gold medal at the Olympics is exciting!',
        sentenceZh: '点亮第 6 颗奥运宝石：Olympics & exciting！',
        sentenceAudioUrl: '/audio/u7_l26_1.mp3',
        accentColor: '#f472b6',
        tip: '六颗宝石齐聚！迎接全册终极默写验收！'
      }
    ],
    safeSentence: {
      id: 'u8_l28_safe',
      levelId: 2,
      lesson: 'Lesson 28',
      imageUrl: IMG,
      emoji: '👑',
      prompt: '解锁终极王者保险箱：六颗单元宝石一起点亮黄金星门！',
      zh: '六颗单元宝石一起点亮黄金星门！',
      fullSentence: 'Six golden unit gems open the grand victory stargate!',
      tokens: ['Six golden', 'unit gems', 'open', 'the grand victory', 'stargate!'],
      distractors: ['harmful'],
      audioUrl: '/audio/u8_l28_safe.mp3'
    },
    finalSentence: {
      id: 'u8_l28_final',
      levelId: 2,
      lesson: 'Lesson 28',
      imageUrl: IMG,
      emoji: '🏆',
      prompt: '祝贺你！你是北京版五年级上册英语总冠军！',
      zh: '祝贺你！你是北京版五年级上册英语总冠军！',
      fullSentence: 'Congratulations! You are the Grade Five English Champion!',
      tokens: ['Congratulations!', 'You are', 'the Grade Five', 'English Champion!'],
      distractors: ['difficult'],
      audioUrl: '/audio/u8_l28_final.mp3'
    },
    flight: u8Flight(
      'Lesson 28',
      'GRADE 5A GRAND CHAMPION! 👑',
      'Six golden unit gems open the grand victory stargate!',
      '六颗单元宝石全部归位，王者星门开启！',
      'Congratulations! You are the Grade Five English Champion!',
      '🎉 恭喜通关北京版五年级上册全部 8 个单元（166 词全掌握）！'
    )
  }
];

export const UNIT8_DEF: CurriculumUnitDef = {
  id: 'g5a_u8',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 8',
  shortTitleZh: 'Unit 8 · 期末总复习 (全册)',
  titleEn: 'Revision II · Grand Stargate',
  titleZh: '第八单元 · 期末王者星门总复习',
  heroTitleHtml: 'GRAND<br />STARGATE!',
  heroSub: 'Revision II (Lesson 27–28): Light all 6 Unit Gems on the Golden Stargate, clear every mistake in Grade 5 Book 1, and claim your Crown!',
  badgeText: 'GRADE 5 · UNIT 8 FINAL BOSS REVISION',
  emoji: '👑',
  mode: 'portal',
  isRevision: true,
  reviewSourceUnitIds: ['g5a_u5', 'g5a_u6', 'g5a_u7'],
  destinationName: 'Victory Crown',
  passName: 'Grand Crown',
  tools: UNIT8_TOOLS,
  layerNames: ['Ring 1 · Gems 1–2', 'Ring 2 · Gems 3–4', 'Ring 3 · Gems 5–6', 'Grand Stargate'],
  guardName: '👑 Grand Exam Warden',
  guardApproachLines: [
    { text: 'Final exam patrol! Who is opening the STARGATE?', speak: 'Who is opening the stargate?' },
    { text: 'Only a true Grade Five champion may pass!', speak: 'Only a true Grade Five champion may pass!' }
  ],
  guardLeaveLines: [
    { text: 'Stargate calm. Crown hall clear.', speak: 'Stargate calm. Crown hall clear.' },
    { text: 'Returning to the royal gate.', speak: 'Returning to the royal gate.' }
  ],
  words: UNIT8_WORDS,
  levels: UNIT8_LEVELS
};
