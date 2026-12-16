// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 7: Sports Around the World — All 21 official words across Lesson 23, 24, 25, 26!

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { makeWord } from './wordBuilder.js';

const IMG = '/art/u7-sports.jpg';

export const UNIT7_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Badminton Racket on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Badminton Racket', emoji: '🏸', power: 6, energyCost: 5, desc: 'Scores Ring 1 (0%–25%)', layerUnlock: 'Ring 1 · Warm-up' },
  { level: 2, name: 'Pro Tennis Racket', emoji: '🎾', power: 9, energyCost: 6, desc: 'Scores Ring 2 (25%–50%)!', layerUnlock: 'Ring 2 · Match Point' },
  { level: 3, name: 'Ice Hockey Stick', emoji: '🏒', power: 12, energyCost: 6, desc: 'Scores Ring 3 (50%–75%)!', layerUnlock: 'Ring 3 · Winter Ice' },
  { level: 4, name: 'Olympic Gold Torch', emoji: '🏅', power: 16, energyCost: 5, desc: 'Lights All 5 Rings (75%–100%)!', layerUnlock: 'Ring 4 · Gold Medal' }
];

export const UNIT7_WORDS: UnitWord[] = [
  // ==================== LEVEL 1 · LESSON 23 (6 words) ====================
  makeWord('g5a_u7', 1, 1, 'Lesson 23', IMG, {
    id: 'u7_popular', en: 'popular', zh: '流行的；受欢迎的', syllables: 'po · pu · lar', phonetic: '/ˈpɒpjələ(r)/', emoji: '🔥',
    simpleClue: 'Loved and played by lots of people',
    exampleSentence: 'Badminton is a very popular sport in China.',
    exampleZh: '羽毛球在中国是一项非常受欢迎的运动。',
    distractors: ['exciting', 'British'], usageTip: '💡 popular = 受欢迎的/流行的（po·pu·lar，结尾 ar！）',
    sentenceAudioUrl: '/audio/u7_l23_1.mp3'
  }),
  makeWord('g5a_u7', 1, 1, 'Lesson 23', IMG, {
    id: 'u7_badminton', en: 'badminton', zh: '羽毛球', syllables: 'bad · min · ton', phonetic: '/ˈbædmɪntən/', emoji: '🏸',
    simpleClue: 'Fast racket sport hitting a shuttlecock over a net',
    exampleSentence: 'Badminton is a very popular sport in China.',
    exampleZh: '羽毛球在中国是一项非常受欢迎的运动。',
    distractors: ['tennis', 'rugby'], usageTip: '💡 badminton = 羽毛球（bad + min + ton）',
    sentenceAudioUrl: '/audio/u7_l23_1.mp3'
  }),
  makeWord('g5a_u7', 1, 2, 'Lesson 23', IMG, {
    id: 'u7_hit', en: 'hit', zh: '击打；击中', syllables: 'h · it', phonetic: '/hɪt/', emoji: '💥',
    simpleClue: 'Strike the ball cleanly with your racket',
    exampleSentence: 'Hit the ball hard and do not miss!',
    exampleZh: '用力击球，不要失手！',
    distractors: ['miss', 'much'], usageTip: '💡 hit = 击打/击中（h-i-t，和 miss 错过正好相反！）',
    sentenceAudioUrl: '/audio/u7_l23_2.mp3'
  }),
  makeWord('g5a_u7', 1, 2, 'Lesson 23', IMG, {
    id: 'u7_miss', en: 'miss', zh: '错过；没击中', syllables: 'm · iss', phonetic: '/mɪs/', emoji: '💨',
    simpleClue: 'Swing and fail to touch the ball',
    exampleSentence: 'Hit the ball hard and do not miss!',
    exampleZh: '用力击球，不要失手！',
    distractors: ['hit', 'news'], usageTip: '💡 miss = 没击中/错过（m-i-s-s，两个 s！）',
    sentenceAudioUrl: '/audio/u7_l23_2.mp3'
  }),
  makeWord('g5a_u7', 1, 3, 'Lesson 23', IMG, {
    id: 'u7_another', en: 'another', zh: '另一个；再一个', syllables: 'an · o · ther', phonetic: '/əˈnʌðə(r)/', emoji: '➕',
    simpleClue: 'One more of the same kind (an + other)',
    exampleSentence: 'Let us try another British game!',
    exampleZh: '让我们再试一个英国运动项目吧！',
    distractors: ['really', 'single'], usageTip: '💡 another = an + other（再一个/另一个）',
    sentenceAudioUrl: '/audio/u7_l23_3.mp3'
  }),
  makeWord('g5a_u7', 1, 3, 'Lesson 23', IMG, {
    id: 'u7_british', en: 'British', zh: '英国的；英国人的', syllables: 'Bri · tish', phonetic: '/ˈbrɪtɪʃ/', emoji: '🇬🇧',
    simpleClue: 'From the UK / Britain',
    exampleSentence: 'Let us try another British game!',
    exampleZh: '让我们再试一个英国运动项目吧！',
    distractors: ['popular', 'double'], usageTip: '💡 British = 英国的（首字母大写！Bri + tish）',
    sentenceAudioUrl: '/audio/u7_l23_3.mp3'
  }),

  // ==================== LEVEL 2 · LESSON 24 (5 words) ====================
  makeWord('g5a_u7', 2, 1, 'Lesson 24', IMG, {
    id: 'u7_much', en: 'much', zh: '很；非常；许多', syllables: 'm · uch', phonetic: '/mʌtʃ/', emoji: '🌟',
    simpleClue: 'A whole lot (so much fun!)',
    exampleSentence: 'I like tennis and rugby very much.',
    exampleZh: '我非常喜欢网球和橄榄球。',
    distractors: ['age', 'news'], usageTip: '💡 very much = 非常（m-u-c-h）',
    sentenceAudioUrl: '/audio/u7_l24_1.mp3'
  }),
  makeWord('g5a_u7', 2, 1, 'Lesson 24', IMG, {
    id: 'u7_tennis', en: 'tennis', zh: '网球', syllables: 'ten · nis', phonetic: '/ˈtenɪs/', emoji: '🎾',
    simpleClue: 'Racket game with a bouncy yellow ball',
    exampleSentence: 'I like tennis and rugby very much.',
    exampleZh: '我非常喜欢网球和橄榄球。',
    distractors: ['rugby', 'badminton'], usageTip: '💡 tennis = 网球（ten + nis，两个 n！）',
    sentenceAudioUrl: '/audio/u7_l24_1.mp3'
  }),
  makeWord('g5a_u7', 2, 2, 'Lesson 24', IMG, {
    id: 'u7_rugby', en: 'rugby', zh: '橄榄球', syllables: 'rug · by', phonetic: '/ˈrʌɡbi/', emoji: '🏉',
    simpleClue: 'Fast team game carrying an oval ball',
    exampleSentence: 'I like tennis and rugby very much.',
    exampleZh: '我非常喜欢网球和橄榄球。',
    distractors: ['tennis', 'skiing'], usageTip: '💡 rugby = 橄榄球（rug + by）',
    sentenceAudioUrl: '/audio/u7_l24_1.mp3'
  }),
  makeWord('g5a_u7', 2, 2, 'Lesson 24', IMG, {
    id: 'u7_lesson', en: 'lesson', zh: '课；课程', syllables: 'les · son', phonetic: '/ˈlesn/', emoji: '📘',
    simpleClue: 'A class where a coach teaches you skills',
    exampleSentence: 'Our team has a great tennis lesson today.',
    exampleZh: '我们队今天有一节很棒的网球课。',
    distractors: ['medal', 'news'], usageTip: '💡 lesson = 课程（les + son，两个 s！）',
    sentenceAudioUrl: '/audio/u7_l24_2.mp3'
  }),
  makeWord('g5a_u7', 2, 3, 'Lesson 24', IMG, {
    id: 'u7_team', en: 'team', zh: '队；团队', syllables: 't · eam', phonetic: '/tiːm/', emoji: '👥',
    simpleClue: 'Players working together to win',
    exampleSentence: 'Our team has a great tennis lesson today.',
    exampleZh: '我们队今天有一节很棒的网球课。',
    distractors: ['age', 'hit'], usageTip: '💡 team = 团队/队（t + eam）',
    sentenceAudioUrl: '/audio/u7_l24_2.mp3'
  }),

  // ==================== LEVEL 3 · LESSON 25 (5 words) ====================
  makeWord('g5a_u7', 3, 1, 'Lesson 25', IMG, {
    id: 'u7_really', en: 'really', zh: '真正地；非常', syllables: 're · al · ly', phonetic: '/ˈriːəli/', emoji: '🤩',
    simpleClue: 'Truly! Very much!',
    exampleSentence: 'Did you hear the really cool winter sports news?',
    exampleZh: '你听到那条超酷的冬季运动新闻了吗？',
    distractors: ['another', 'much'], usageTip: '💡 really = 真正地/非常（real + ly，两个 l！）',
    sentenceAudioUrl: '/audio/u7_l25_1.mp3'
  }),
  makeWord('g5a_u7', 3, 1, 'Lesson 25', IMG, {
    id: 'u7_news', en: 'news', zh: '新闻；消息', syllables: 'n · ews', phonetic: '/njuːz/', emoji: '📰',
    simpleClue: 'Fresh stories from around the world',
    exampleSentence: 'Did you hear the really cool winter sports news?',
    exampleZh: '你听到那条超酷的冬季运动新闻了吗？',
    distractors: ['team', 'age'], usageTip: '💡 news = 新闻（不可数名词，结尾自带 s！）',
    sentenceAudioUrl: '/audio/u7_l25_1.mp3'
  }),
  makeWord('g5a_u7', 3, 2, 'Lesson 25', IMG, {
    id: 'u7_skiing', en: 'skiing', zh: '滑雪', syllables: 'ski · ing', phonetic: '/ˈskiːɪŋ/', emoji: '⛷️',
    simpleClue: 'Gliding fast down a snowy mountain',
    exampleSentence: 'Kids of any age love skiing and ice hockey!',
    exampleZh: '任何年龄的孩子都喜欢滑雪和冰球！',
    distractors: ['tennis', 'rugby'], usageTip: '💡 skiing = ski + ing（注意有两个 i：s-k-i-i-n-g！）',
    sentenceAudioUrl: '/audio/u7_l25_2.mp3'
  }),
  makeWord('g5a_u7', 3, 2, 'Lesson 25', IMG, {
    id: 'u7_ice_hockey', en: 'ice hockey', zh: '冰球', spellPrefix: 'ice ', spellTarget: 'hockey',
    syllables: 'ice hock · ey', phonetic: '/ˈaɪs hɒki/', emoji: '🏒',
    simpleClue: 'Fast team game on ice with sticks and a puck',
    exampleSentence: 'Kids of any age love skiing and ice hockey!',
    exampleZh: '任何年龄的孩子都喜欢滑雪和冰球！',
    distractors: ['badminton', 'tennis'], usageTip: '💡 ice hockey = 冰球（hock + ey！）',
    sentenceAudioUrl: '/audio/u7_l25_2.mp3'
  }),
  makeWord('g5a_u7', 3, 3, 'Lesson 25', IMG, {
    id: 'u7_age', en: 'age', zh: '年龄', syllables: 'a · ge', phonetic: '/eɪdʒ/', emoji: '🎂',
    simpleClue: 'How many years old someone is',
    exampleSentence: 'Kids of any age love skiing and ice hockey!',
    exampleZh: '任何年龄的孩子都喜欢滑雪和冰球！',
    distractors: ['news', 'team'], usageTip: '💡 age = 年龄（a-g-e）',
    sentenceAudioUrl: '/audio/u7_l25_2.mp3'
  }),

  // ==================== LEVEL 4 · LESSON 26 (5 words) ====================
  makeWord('g5a_u7', 4, 1, 'Lesson 26', IMG, {
    id: 'u7_medal', en: 'medal', zh: '奖牌；勋章', syllables: 'me · dal', phonetic: '/ˈmedl/', emoji: '🏅',
    simpleClue: 'Gold, silver, or bronze prize for winners',
    exampleSentence: 'Winning a gold medal at the Olympics is exciting!',
    exampleZh: '在奥运会上赢得金牌真是太激动人心了！',
    distractors: ['lesson', 'team'], usageTip: '💡 medal = 奖牌（gold medal = 金牌，me + dal）',
    sentenceAudioUrl: '/audio/u7_l26_1.mp3'
  }),
  makeWord('g5a_u7', 4, 1, 'Lesson 26', IMG, {
    id: 'u7_olympics', en: 'Olympics', zh: '奥运会', syllables: 'O · lym · pics', phonetic: '/əˈlɪmpɪks/', emoji: '🏆',
    simpleClue: 'The biggest world sports games every 4 years',
    exampleSentence: 'Winning a gold medal at the Olympics is exciting!',
    exampleZh: '在奥运会上赢得金牌真是太激动人心了！',
    distractors: ['badminton', 'skiing'], usageTip: '💡 Olympics = 奥运会（首字母大写，记住 O-l-y-m-p-i-c-s！）',
    sentenceAudioUrl: '/audio/u7_l26_1.mp3'
  }),
  makeWord('g5a_u7', 4, 2, 'Lesson 26', IMG, {
    id: 'u7_exciting', en: 'exciting', zh: '令人激动的', syllables: 'ex · ci · ting', phonetic: '/ɪkˈsaɪtɪŋ/', emoji: '⚡',
    simpleClue: 'Super thrilling and full of energy!',
    exampleSentence: 'Winning a gold medal at the Olympics is exciting!',
    exampleZh: '在奥运会上赢得金牌真是太激动人心了！',
    distractors: ['popular', 'really'], usageTip: '💡 exciting = 令人激动的（ex·ci·ting）',
    sentenceAudioUrl: '/audio/u7_l26_1.mp3'
  }),
  makeWord('g5a_u7', 4, 2, 'Lesson 26', IMG, {
    id: 'u7_single', en: 'single', zh: '单打的；单个的', syllables: 'sin · gle', phonetic: '/ˈsɪŋɡl/', emoji: '1️⃣',
    simpleClue: 'One player vs one player (1v1)',
    exampleSentence: 'You can play a single match or a double match.',
    exampleZh: '你可以打单打比赛或双打比赛。',
    distractors: ['double', 'another'], usageTip: '💡 single = 单打/单个（sin + gle）',
    sentenceAudioUrl: '/audio/u7_l26_2.mp3'
  }),
  makeWord('g5a_u7', 4, 3, 'Lesson 26', IMG, {
    id: 'u7_double', en: 'double', zh: '双打的；双倍的', syllables: 'dou · ble', phonetic: '/ˈdʌbl/', emoji: '2️⃣',
    simpleClue: 'Two players per team (2v2)',
    exampleSentence: 'You can play a single match or a double match.',
    exampleZh: '你可以打单打比赛或双打比赛。',
    distractors: ['single', 'much'], usageTip: '💡 double = 双打/双倍（dou + ble）',
    sentenceAudioUrl: '/audio/u7_l26_2.mp3'
  })
];

function u7Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `OLYMPIC U7 · ${lesson.toUpperCase()}`,
    fromLabel: '🏟️ Arena',
    toLabel: '🏅 Gold Podium!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '🏅 OLYMPIC RINGS LIT!',
    takeoffEn: `🏆 “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '⚡ CHAMPION VICTORY LAP!',
    cruiseEn: `🏅 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Gold Medal Winner! 🏅',
    victorySpeak: s2
  };
}

export const UNIT7_LEVELS: EscapeLevelDef[] = [
  {
    id: 1, unitId: 'g5a_u7', lesson: 'Lesson 23', titleEn: 'Badminton Arena', titleZh: '第1关 · 羽球竞技场 (6词)',
    subtitle: 'popular · badminton · hit · miss · another · British', emoji: '🏸', imageUrl: IMG,
    words: UNIT7_WORDS.filter((w) => w.levelId === 1),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 23 · Part 1', imageUrl: IMG, wordIds: ['u7_popular', 'u7_badminton'], wordsLabel: 'popular · badminton', sentence: 'Badminton is a very popular sport in China.', sentenceZh: '羽毛球在中国是一项非常受欢迎的运动。', sentenceAudioUrl: '/audio/u7_l23_1.mp3', accentColor: '#4ade80', tip: 'popular = 受欢迎的，badminton = 羽毛球！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 23 · Part 2', imageUrl: IMG, wordIds: ['u7_hit', 'u7_miss'], wordsLabel: 'hit · miss', sentence: 'Hit the ball hard and do not miss!', sentenceZh: '用力击球，不要失手！', sentenceAudioUrl: '/audio/u7_l23_2.mp3', accentColor: '#38bdf8', tip: 'hit = 击中，miss = 没击中！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 23 · Part 3', imageUrl: IMG, wordIds: ['u7_another', 'u7_british'], wordsLabel: 'another · British', sentence: 'Let us try another British game!', sentenceZh: '让我们再试一个英国运动项目吧！', sentenceAudioUrl: '/audio/u7_l23_3.mp3', accentColor: '#fbbf24', tip: 'another = 另一个，British = 英国的！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 23 · Boss Review', imageUrl: IMG, wordIds: ['u7_badminton', 'u7_popular'], wordsLabel: 'badminton · popular', sentence: 'Badminton is a very popular sport in China.', sentenceZh: '巩固 badminton 和 popular！', sentenceAudioUrl: '/audio/u7_l23_1.mp3', accentColor: '#f472b6', tip: '重点巩固 badminton 和 popular！' }
    ],
    safeSentence: { id: 'u7_l23_safe', levelId: 1, lesson: 'Lesson 23', imageUrl: IMG, emoji: '🏸', prompt: '解锁奖杯保险箱：用力击球，不要失手！', zh: '用力击球，不要失手！', fullSentence: 'Hit the ball hard and do not miss!', tokens: ['Hit', 'the ball', 'hard', 'and', 'do not miss!'], distractors: ['another'], audioUrl: '/audio/u7_l23_2.mp3' },
    finalSentence: { id: 'u7_l23_final', levelId: 1, lesson: 'Lesson 23', imageUrl: IMG, emoji: '🏅', prompt: '羽毛球在中国是一项非常受欢迎的运动。', zh: '羽毛球在中国是一项非常受欢迎的运动。', fullSentence: 'Badminton is a very popular sport in China.', tokens: ['Badminton', 'is', 'a very popular', 'sport', 'in China.'], distractors: ['miss'], audioUrl: '/audio/u7_l23_1.mp3' },
    flight: u7Flight('Lesson 23', 'BADMINTON ACE! 🏸', 'Badminton is a very popular sport in China.', '羽球扣杀满分！', 'Hit the ball hard and do not miss!', '已掌握 Lesson 23 全部词汇！')
  },
  {
    id: 2, unitId: 'g5a_u7', lesson: 'Lesson 24', titleEn: 'Tennis & Rugby', titleZh: '第2关 · 网球橄榄球 (5词)',
    subtitle: 'much · tennis · rugby · lesson · team', emoji: '🎾', imageUrl: IMG,
    words: UNIT7_WORDS.filter((w) => w.levelId === 2),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 24 · Part 1', imageUrl: IMG, wordIds: ['u7_much', 'u7_tennis'], wordsLabel: 'much · tennis', sentence: 'I like tennis and rugby very much.', sentenceZh: '我非常喜欢网球和橄榄球。', sentenceAudioUrl: '/audio/u7_l24_1.mp3', accentColor: '#4ade80', tip: 'much = 非常/许多，tennis = 网球！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 24 · Part 2', imageUrl: IMG, wordIds: ['u7_rugby', 'u7_lesson'], wordsLabel: 'rugby · lesson', sentence: 'Our team has a great tennis lesson today.', sentenceZh: '我们队今天有一节很棒的网球课。', sentenceAudioUrl: '/audio/u7_l24_2.mp3', accentColor: '#38bdf8', tip: 'rugby = 橄榄球，lesson = 课！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 24 · Part 3', imageUrl: IMG, wordIds: ['u7_team', 'u7_tennis'], wordsLabel: 'team · tennis', sentence: 'Our team has a great tennis lesson today.', sentenceZh: '我们队今天有一节很棒的网球课。', sentenceAudioUrl: '/audio/u7_l24_2.mp3', accentColor: '#fbbf24', tip: 'team = 团队/队，复习 tennis！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 24 · Boss Review', imageUrl: IMG, wordIds: ['u7_rugby', 'u7_lesson'], wordsLabel: 'rugby · lesson', sentence: 'I like tennis and rugby very much.', sentenceZh: '巩固 rugby 和 lesson！', sentenceAudioUrl: '/audio/u7_l24_1.mp3', accentColor: '#f472b6', tip: '重点巩固 rugby 和 lesson！' }
    ],
    safeSentence: { id: 'u7_l24_safe', levelId: 2, lesson: 'Lesson 24', imageUrl: IMG, emoji: '🎾', prompt: '解锁赛场保险箱：我非常喜欢网球和橄榄球。', zh: '我非常喜欢网球和橄榄球。', fullSentence: 'I like tennis and rugby very much.', tokens: ['I like', 'tennis', 'and rugby', 'very', 'much.'], distractors: ['team'], audioUrl: '/audio/u7_l24_1.mp3' },
    finalSentence: { id: 'u7_l24_final', levelId: 2, lesson: 'Lesson 24', imageUrl: IMG, emoji: '🏉', prompt: '我们队今天有一节很棒的网球课。', zh: '我们队今天有一节很棒的网球课。', fullSentence: 'Our team has a great tennis lesson today.', tokens: ['Our team', 'has', 'a great tennis', 'lesson', 'today.'], distractors: ['rugby'], audioUrl: '/audio/u7_l24_2.mp3' },
    flight: u7Flight('Lesson 24', 'TEAM CAPTAIN! 🎾', 'I like tennis and rugby very much.', '网球与橄榄球双料冠军！', 'Our team has a great tennis lesson today.', '已掌握 Lesson 24 全部词汇！')
  },
  {
    id: 3, unitId: 'g5a_u7', lesson: 'Lesson 25', titleEn: 'Winter Ice Rink', titleZh: '第3关 · 冰雪冰球馆 (5词)',
    subtitle: 'really · news · skiing · ice hockey · age', emoji: '🏒', imageUrl: IMG,
    words: UNIT7_WORDS.filter((w) => w.levelId === 3),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 25 · Part 1', imageUrl: IMG, wordIds: ['u7_really', 'u7_news'], wordsLabel: 'really · news', sentence: 'Did you hear the really cool winter sports news?', sentenceZh: '你听到那条超酷的冬季运动新闻了吗？', sentenceAudioUrl: '/audio/u7_l25_1.mp3', accentColor: '#4ade80', tip: 'really = 非常/真正地，news = 新闻！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 25 · Part 2', imageUrl: IMG, wordIds: ['u7_skiing', 'u7_ice_hockey'], wordsLabel: 'skiing · ice hockey', sentence: 'Kids of any age love skiing and ice hockey!', sentenceZh: '任何年龄的孩子都喜欢滑雪和冰球！', sentenceAudioUrl: '/audio/u7_l25_2.mp3', accentColor: '#38bdf8', tip: 'skiing = 滑雪（双 i），ice hockey = 冰球！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 25 · Part 3', imageUrl: IMG, wordIds: ['u7_age', 'u7_skiing'], wordsLabel: 'age · skiing', sentence: 'Kids of any age love skiing and ice hockey!', sentenceZh: '任何年龄的孩子都喜欢滑雪和冰球！', sentenceAudioUrl: '/audio/u7_l25_2.mp3', accentColor: '#fbbf24', tip: 'age = 年龄，巩固 skiing！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 25 · Boss Review', imageUrl: IMG, wordIds: ['u7_ice_hockey', 'u7_really'], wordsLabel: 'ice hockey · really', sentence: 'Did you hear the really cool winter sports news?', sentenceZh: '巩固 ice hockey 和 really！', sentenceAudioUrl: '/audio/u7_l25_1.mp3', accentColor: '#f472b6', tip: '重点巩固 ice hockey 和 really！' }
    ],
    safeSentence: { id: 'u7_l25_safe', levelId: 3, lesson: 'Lesson 25', imageUrl: IMG, emoji: '⛷️', prompt: '解锁冰雪保险箱：任何年龄的孩子都喜欢滑雪和冰球！', zh: '任何年龄的孩子都喜欢滑雪和冰球！', fullSentence: 'Kids of any age love skiing and ice hockey!', tokens: ['Kids of any age', 'love', 'skiing', 'and', 'ice hockey!'], distractors: ['news'], audioUrl: '/audio/u7_l25_2.mp3' },
    finalSentence: { id: 'u7_l25_final', levelId: 3, lesson: 'Lesson 25', imageUrl: IMG, emoji: '🏒', prompt: '你听到那条超酷的冬季运动新闻了吗？', zh: '你听到那条超酷的冬季运动新闻了吗？', fullSentence: 'Did you hear the really cool winter sports news?', tokens: ['Did you hear', 'the really cool', 'winter sports', 'news?'], distractors: ['age'], audioUrl: '/audio/u7_l25_1.mp3' },
    flight: u7Flight('Lesson 25', 'WINTER ICE STAR! 🏒', 'Kids of any age love skiing and ice hockey!', '冰球射门连连得分！', 'Did you hear the really cool winter sports news?', '已掌握 Lesson 25 冰雪词汇！')
  },
  {
    id: 4, unitId: 'g5a_u7', lesson: 'Lesson 26', titleEn: 'Olympic Gold', titleZh: '第4关 · 奥运金牌殿 (5词)',
    subtitle: 'medal · Olympics · exciting · single · double', emoji: '🏅', imageUrl: IMG,
    words: UNIT7_WORDS.filter((w) => w.levelId === 4),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 26 · Part 1', imageUrl: IMG, wordIds: ['u7_medal', 'u7_olympics'], wordsLabel: 'medal · Olympics', sentence: 'Winning a gold medal at the Olympics is exciting!', sentenceZh: '在奥运会上赢得金牌真是太激动人心了！', sentenceAudioUrl: '/audio/u7_l26_1.mp3', accentColor: '#4ade80', tip: 'medal = 奖牌，Olympics = 奥运会！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 26 · Part 2', imageUrl: IMG, wordIds: ['u7_exciting', 'u7_single'], wordsLabel: 'exciting · single', sentence: 'You can play a single match or a double match.', sentenceZh: '你可以打单打比赛或双打比赛。', sentenceAudioUrl: '/audio/u7_l26_2.mp3', accentColor: '#38bdf8', tip: 'exciting = 令人激动的，single = 单打！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 26 · Part 3', imageUrl: IMG, wordIds: ['u7_double', 'u7_medal'], wordsLabel: 'double · medal', sentence: 'You can play a single match or a double match.', sentenceZh: '你可以打单打比赛或双打比赛。', sentenceAudioUrl: '/audio/u7_l26_2.mp3', accentColor: '#fbbf24', tip: 'double = 双打，巩固 medal！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 26 · Boss Review', imageUrl: IMG, wordIds: ['u7_olympics', 'u7_exciting'], wordsLabel: 'Olympics · exciting', sentence: 'Winning a gold medal at the Olympics is exciting!', sentenceZh: '攻克长词：Olympics 和 exciting！', sentenceAudioUrl: '/audio/u7_l26_1.mp3', accentColor: '#f472b6', tip: '重点攻克 Olympics 和 exciting！' }
    ],
    safeSentence: { id: 'u7_l26_safe', levelId: 4, lesson: 'Lesson 26', imageUrl: IMG, emoji: '🏅', prompt: '解锁奥运保险箱：你可以打单打比赛或双打比赛。', zh: '你可以打单打比赛或双打比赛。', fullSentence: 'You can play a single match or a double match.', tokens: ['You can play', 'a single match', 'or', 'a double', 'match.'], distractors: ['medal'], audioUrl: '/audio/u7_l26_2.mp3' },
    finalSentence: { id: 'u7_l26_final', levelId: 4, lesson: 'Lesson 26', imageUrl: IMG, emoji: '🏆', prompt: '在奥运会上赢得金牌真是太激动人心了！', zh: '在奥运会上赢得金牌真是太激动人心了！', fullSentence: 'Winning a gold medal at the Olympics is exciting!', tokens: ['Winning', 'a gold medal', 'at the Olympics', 'is', 'exciting!'], distractors: ['single'], audioUrl: '/audio/u7_l26_1.mp3' },
    flight: u7Flight('Lesson 26', 'OLYMPIC CHAMPION! 🏅', 'Winning a gold medal at the Olympics is exciting!', '奥运五环全部点亮！', 'You can play a single match or a double match.', '恭喜通关北京版五年级上册全部 6 个单元！')
  }
];

export const UNIT7_DEF: CurriculumUnitDef = {
  id: 'g5a_u7',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 7',
  shortTitleZh: 'Unit 7 · 奥运体育 (21词)',
  titleEn: 'Sports Around the World',
  titleZh: '第七单元 · 世界体育运动',
  heroTitleHtml: 'OLYMPIC<br />STRIKE!',
  heroSub: 'Hit the moving Olympic Goal Target, light all 5 Olympic Rings, unlock the Gold Trophy Room, and master all 21 Unit 7 sports words!',
  badgeText: 'GRADE 5 · UNIT 7 OLYMPIC SPORTS',
  emoji: '🏅',
  mode: 'sports',
  destinationName: 'Gold Podium',
  passName: 'Gold Medal',
  tools: UNIT7_TOOLS,
  layerNames: ['Ring 1 · Warm-up', 'Ring 2 · Match', 'Ring 3 · Ice', 'Ring 4 · Gold'],
  guardName: '🤖 Arena Referee',
  guardApproachLines: [
    { text: 'Whistle check! Who is shooting GOALS?', speak: 'Who is shooting goals?' },
    { text: 'No practice after stadium closing!', speak: 'No practice after stadium closing!' }
  ],
  guardLeaveLines: [
    { text: 'Arena clear! Great sportsmanship.', speak: 'Arena clear! Great sportsmanship.' },
    { text: 'Back to the scoreboard.', speak: 'Back to the scoreboard.' }
  ],
  words: UNIT7_WORDS,
  levels: UNIT7_LEVELS
};
