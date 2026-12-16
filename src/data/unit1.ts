// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 1: My Favourite Things — All 24 official words across Lesson 1, 2, 3, 4!

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { makeWord } from './wordBuilder.js';

const IMG = '/art/u1-journey.jpg';

export const UNIT1_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Wooden Staff on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Wooden Staff', emoji: '🪵', power: 6, energyCost: 5, desc: 'Strikes Rune Ring 1 (0%–25%)', layerUnlock: 'Ring 1 · Stone Seal' },
  { level: 2, name: 'Ink Brush Wand', emoji: '🖌️', power: 9, energyCost: 6, desc: 'Strikes Rune Ring 2 (25%–50%)!', layerUnlock: 'Ring 2 · Scroll Seal' },
  { level: 3, name: 'Golden Cudgel', emoji: '🥢', power: 12, energyCost: 6, desc: 'Smashes Rune Ring 3 (50%–75%)!', layerUnlock: 'Ring 3 · Cloud Seal' },
  { level: 4, name: 'Dragon Star Staff', emoji: '⚡', power: 16, energyCost: 5, desc: 'Opens the Sky Gate (75%–100%)!', layerUnlock: 'Ring 4 · Sky Gate' }
];

export const UNIT1_WORDS: UnitWord[] = [
  // ==================== LEVEL 1 · LESSON 1 (6 words) ====================
  makeWord('g5a_u1', 1, 1, 'Lesson 1', IMG, {
    id: 'u1_which', en: 'which', zh: '哪一个', syllables: 'wh · ich', phonetic: '/wɪtʃ/', emoji: '🤔',
    simpleClue: 'Ask to pick one from two choices',
    exampleSentence: 'Which story about an ancient journey do you like?',
    exampleZh: '你喜欢哪一个关于古代旅程的故事？',
    distractors: ['when', 'where'], usageTip: '💡 which = 哪一个（Which one do you like better?）',
    sentenceAudioUrl: '/audio/u1_l1_1.mp3'
  }),
  makeWord('g5a_u1', 1, 1, 'Lesson 1', IMG, {
    id: 'u1_journey', en: 'journey', zh: '旅程；旅行', syllables: 'jour · ney', phonetic: '/ˈdʒɜːni/', emoji: '🧭',
    simpleClue: 'A long adventure trip to a far place',
    exampleSentence: 'Which story about an ancient journey do you like?',
    exampleZh: '你喜欢哪一个关于古代旅程的故事？',
    distractors: ['subject', 'place'], usageTip: '💡 Journey to the West = 《西游记》！（jour + ney）',
    sentenceAudioUrl: '/audio/u1_l1_1.mp3'
  }),
  makeWord('g5a_u1', 1, 2, 'Lesson 1', IMG, {
    id: 'u1_difficult', en: 'difficult', zh: '困难的', syllables: 'dif · fi · cult', phonetic: '/ˈdɪfɪkəlt/', emoji: '⛰️',
    simpleClue: 'Hard to do, not easy',
    exampleSentence: 'The journey to ancient India was very difficult.',
    exampleZh: '去古印度的旅程非常困难。',
    distractors: ['quiet', 'delicious'], usageTip: '💡 difficult = 困难的（dif·fi·cult，两个 f！）',
    sentenceAudioUrl: '/audio/u1_l1_2.mp3'
  }),
  makeWord('g5a_u1', 1, 2, 'Lesson 1', IMG, {
    id: 'u1_ancient', en: 'ancient', zh: '古代的', syllables: 'an · cient', phonetic: '/ˈeɪnʃənt/', emoji: '🏯',
    simpleClue: 'From thousands of years ago',
    exampleSentence: 'The journey to ancient India was very difficult.',
    exampleZh: '去古印度的旅程非常困难。',
    distractors: ['important', 'every'], usageTip: '💡 ancient = 古代的（an + cient）',
    sentenceAudioUrl: '/audio/u1_l1_2.mp3'
  }),
  makeWord('g5a_u1', 1, 3, 'Lesson 1', IMG, {
    id: 'u1_india', en: 'India', zh: '印度', syllables: 'In · di · a', phonetic: '/ˈɪndiə/', emoji: '🕌',
    simpleClue: 'The ancient land in Journey to the West',
    exampleSentence: 'Pigsy walked all the way to India.',
    exampleZh: '猪八戒一路走到了印度。',
    distractors: ['hill', 'music'], usageTip: '💡 India = 印度（国家名首字母大写！）',
    sentenceAudioUrl: '/audio/u1_l1_3.mp3'
  }),
  makeWord('g5a_u1', 1, 3, 'Lesson 1', IMG, {
    id: 'u1_pigsy', en: 'Pigsy', zh: '猪八戒', syllables: 'Pig · sy', phonetic: '/ˈpɪɡzi/', emoji: '🐷',
    simpleClue: 'The funny pig hero in Journey to the West',
    exampleSentence: 'Pigsy walked all the way to India.',
    exampleZh: '猪八戒一路走到了印度。',
    distractors: ['PE', 'us'], usageTip: '💡 Pigsy = 猪八戒（Pig + sy，首字母大写！）',
    sentenceAudioUrl: '/audio/u1_l1_3.mp3'
  }),

  // ==================== LEVEL 2 · LESSON 2 (6 words) ====================
  makeWord('g5a_u1', 2, 1, 'Lesson 2', IMG, {
    id: 'u1_subject', en: 'subject', zh: '学科；科目', syllables: 'sub · ject', phonetic: '/ˈsʌbdʒɪkt/', emoji: '📚',
    simpleClue: 'A school class like maths or music',
    exampleSentence: 'My favourite subject at school is maths.',
    exampleZh: '我在学校最喜欢的学科是数学。',
    distractors: ['journey', 'place'], usageTip: '💡 subject = 学科（sub + ject）',
    sentenceAudioUrl: '/audio/u1_l2_1.mp3'
  }),
  makeWord('g5a_u1', 2, 1, 'Lesson 2', IMG, {
    id: 'u1_maths', en: 'maths', zh: '数学', syllables: 'm · aths', phonetic: '/mæθs/', emoji: '➗',
    simpleClue: 'The subject of numbers and puzzles',
    exampleSentence: 'My favourite subject at school is maths.',
    exampleZh: '我在学校最喜欢的学科是数学。',
    distractors: ['music', 'PE'], usageTip: '💡 maths = 数学（注意结尾有 s！）',
    sentenceAudioUrl: '/audio/u1_l2_1.mp3'
  }),
  makeWord('g5a_u1', 2, 2, 'Lesson 2', IMG, {
    id: 'u1_music', en: 'music', zh: '音乐', syllables: 'mu · sic', phonetic: '/ˈmjuːzɪk/', emoji: '🎵',
    simpleClue: 'Songs, rhythm, and playing instruments',
    exampleSentence: 'I like music and Chinese calligraphy.',
    exampleZh: '我喜欢音乐和中国书法。',
    distractors: ['maths', 'hill'], usageTip: '💡 music = 音乐（mu + sic）',
    sentenceAudioUrl: '/audio/u1_l2_2.mp3'
  }),
  makeWord('g5a_u1', 2, 2, 'Lesson 2', IMG, {
    id: 'u1_calligraphy', en: 'calligraphy', zh: '书法', syllables: 'cal · li · gra · phy', phonetic: '/kəˈlɪɡrəfi/', emoji: '🖌️',
    simpleClue: 'The art of writing beautiful brush characters',
    exampleSentence: 'I like music and Chinese calligraphy.',
    exampleZh: '我喜欢音乐和中国书法。',
    distractors: ['character', 'practice'], usageTip: '💡 calligraphy = 书法（cal·li·gra·phy，记住双 l 和结尾 phy！）',
    sentenceAudioUrl: '/audio/u1_l2_2.mp3'
  }),
  makeWord('g5a_u1', 2, 3, 'Lesson 2', IMG, {
    id: 'u1_pe', en: 'PE', zh: '体育', syllables: 'P · E', phonetic: '/ˌpiː ˈiː/', emoji: '⚽',
    simpleClue: 'Sports and running class at school',
    exampleSentence: 'PE is very important for our health.',
    exampleZh: '体育课对我们的健康非常重要。',
    distractors: ['us', 'music'], usageTip: '💡 PE = 体育课（Physical Education 的缩写，两个大写字母！）',
    sentenceAudioUrl: '/audio/u1_l2_3.mp3'
  }),
  makeWord('g5a_u1', 2, 3, 'Lesson 2', IMG, {
    id: 'u1_important', en: 'important', zh: '重要的', syllables: 'im · por · tant', phonetic: '/ɪmˈpɔːtnt/', emoji: '⭐',
    simpleClue: 'Very useful and matters a lot',
    exampleSentence: 'PE is very important for our health.',
    exampleZh: '体育课对我们的健康非常重要。',
    distractors: ['difficult', 'ancient'], usageTip: '💡 important = 重要的（im·por·tant）',
    sentenceAudioUrl: '/audio/u1_l2_3.mp3'
  }),

  // ==================== LEVEL 3 · LESSON 3 (6 words) ====================
  makeWord('g5a_u1', 3, 1, 'Lesson 3', IMG, {
    id: 'u1_over', en: 'over', zh: '在……那边；超过', syllables: 'o · ver', phonetic: '/ˈəʊvə(r)/', emoji: '👉',
    simpleClue: 'Over there — across to that spot',
    exampleSentence: 'Look over there! It is a quiet place.',
    exampleZh: '看那边！那是一个安静的地方。',
    distractors: ['some', 'every'], usageTip: '💡 over there = 在那边（o + ver）',
    sentenceAudioUrl: '/audio/u1_l3_1.mp3'
  }),
  makeWord('g5a_u1', 3, 1, 'Lesson 3', IMG, {
    id: 'u1_quiet', en: 'quiet', zh: '安静的', syllables: 'qui · et', phonetic: '/ˈkwaɪət/', emoji: '🤫',
    simpleClue: 'Calm and peaceful, with no loud noise',
    exampleSentence: 'Look over there! It is a quiet place.',
    exampleZh: '看那边！那是一个安静的地方。',
    distractors: ['difficult', 'delicious'], usageTip: '💡 quiet = 安静的（q-u-i-e-t，先 e 后 t！）',
    sentenceAudioUrl: '/audio/u1_l3_1.mp3'
  }),
  makeWord('g5a_u1', 3, 2, 'Lesson 3', IMG, {
    id: 'u1_place', en: 'place', zh: '地方；地点', syllables: 'pl · ace', phonetic: '/pleɪs/', emoji: '📍',
    simpleClue: 'A spot, park, or room you can visit',
    exampleSentence: 'This green hill is a great place to draw.',
    exampleZh: '这座青山是个画画的好地方。',
    distractors: ['hill', 'subject'], usageTip: '💡 place = 地方（pl + ace）',
    sentenceAudioUrl: '/audio/u1_l3_2.mp3'
  }),
  makeWord('g5a_u1', 3, 2, 'Lesson 3', IMG, {
    id: 'u1_hill', en: 'hill', zh: '小山；山丘', syllables: 'h · ill', phonetic: '/hɪl/', emoji: '⛰️',
    simpleClue: 'A small green mountain',
    exampleSentence: 'This green hill is a great place to draw.',
    exampleZh: '这座青山是个画画的好地方。',
    distractors: ['place', 'music'], usageTip: '💡 hill = 小山（h + ill，两个 l！）',
    sentenceAudioUrl: '/audio/u1_l3_2.mp3'
  }),
  makeWord('g5a_u1', 3, 3, 'Lesson 3', IMG, {
    id: 'u1_take', en: 'take', zh: '带；拿；拍照', syllables: 't · ake', phonetic: '/teɪk/', emoji: '🎒',
    simpleClue: 'Bring along with you (take some snacks)',
    exampleSentence: 'Let us take some photos on the hill.',
    exampleZh: '让我们在山丘上拍些照片吧。',
    distractors: ['write', 'practice'], usageTip: '💡 take = 带/拍（take photos = 拍照，t-a-k-e）',
    sentenceAudioUrl: '/audio/u1_l3_3.mp3'
  }),
  makeWord('g5a_u1', 3, 3, 'Lesson 3', IMG, {
    id: 'u1_some', en: 'some', zh: '一些', syllables: 's · ome', phonetic: '/sʌm/', emoji: '✨',
    simpleClue: 'A few of something',
    exampleSentence: 'Let us take some photos on the hill.',
    exampleZh: '让我们在山丘上拍些照片吧。',
    distractors: ['over', 'every'], usageTip: '💡 some = 一些（s-o-m-e）',
    sentenceAudioUrl: '/audio/u1_l3_3.mp3'
  }),

  // ==================== LEVEL 4 · LESSON 4 (6 words) ====================
  makeWord('g5a_u1', 4, 1, 'Lesson 4', IMG, {
    id: 'u1_delicious', en: 'delicious', zh: '美味的', syllables: 'de · li · cious', phonetic: '/dɪˈlɪʃəs/', emoji: '🥟',
    simpleClue: 'Tastes super yummy!',
    exampleSentence: 'Grandma makes delicious dumplings for us.',
    exampleZh: '奶奶为我们做美味的饺子。',
    distractors: ['difficult', 'important'], usageTip: '💡 delicious = 美味的（de·li·cious）',
    sentenceAudioUrl: '/audio/u1_l4_1.mp3'
  }),
  makeWord('g5a_u1', 4, 1, 'Lesson 4', IMG, {
    id: 'u1_us', en: 'us', zh: '我们（宾格）', syllables: 'u · s', phonetic: '/ʌs/', emoji: '🤝',
    simpleClue: 'We / our group (for us, let us)',
    exampleSentence: 'Grandma makes delicious dumplings for us.',
    exampleZh: '奶奶为我们做美味的饺子。',
    distractors: ['PE', 'some'], usageTip: '💡 us = 我们（放在动词或介词后面：for us / let us）',
    sentenceAudioUrl: '/audio/u1_l4_1.mp3'
  }),
  makeWord('g5a_u1', 4, 2, 'Lesson 4', IMG, {
    id: 'u1_practice', en: 'practice', zh: '练习', syllables: 'prac · tice', phonetic: '/ˈpræktɪs/', emoji: '🥋',
    simpleClue: 'Do it again and again to get great!',
    exampleSentence: 'I practice Chinese kung fu every morning.',
    exampleZh: '我每天早上都练习中国功夫。',
    distractors: ['write', 'take'], usageTip: '💡 practice = 练习（prac + tice）',
    sentenceAudioUrl: '/audio/u1_l4_2.mp3'
  }),
  makeWord('g5a_u1', 4, 2, 'Lesson 4', IMG, {
    id: 'u1_every', en: 'every', zh: '每一；每个', syllables: 'ev · ery', phonetic: '/ˈevri/', emoji: '📅',
    simpleClue: 'Each one without missing (every day)',
    exampleSentence: 'I practice Chinese kung fu every morning.',
    exampleZh: '我每天早上都练习中国功夫。',
    distractors: ['over', 'some'], usageTip: '💡 every = 每一（every day / every morning）',
    sentenceAudioUrl: '/audio/u1_l4_2.mp3'
  }),
  makeWord('g5a_u1', 4, 3, 'Lesson 4', IMG, {
    id: 'u1_write', en: 'write', zh: '写；书写', syllables: 'wr · ite', phonetic: '/raɪt/', emoji: '✍️',
    simpleClue: 'Draw letters or Chinese words with a pen or brush',
    exampleSentence: 'We write each Chinese character carefully.',
    exampleZh: '我们认真书写每一个汉字。',
    distractors: ['take', 'practice'], usageTip: '💡 write = 写（开头字母 w 不发音！wr + ite）',
    sentenceAudioUrl: '/audio/u1_l4_3.mp3'
  }),
  makeWord('g5a_u1', 4, 3, 'Lesson 4', IMG, {
    id: 'u1_character', en: 'character', zh: '汉字；角色', syllables: 'cha · rac · ter', phonetic: '/ˈkærəktə(r)/', emoji: '🀄',
    simpleClue: 'A Chinese word symbol or a story hero',
    exampleSentence: 'We write each Chinese character carefully.',
    exampleZh: '我们认真书写每一个汉字。',
    distractors: ['calligraphy', 'subject'], usageTip: '💡 character = 汉字/人物角色（cha·rac·ter，开头 ch 读 /k/！）',
    sentenceAudioUrl: '/audio/u1_l4_3.mp3'
  })
];

function u1Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `CLOUD U1 · ${lesson.toUpperCase()}`,
    fromLabel: '🐒 Mountain Dojo',
    toLabel: '☁️ Golden Cloud!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '☁️ RIDING THE GOLDEN CLOUD!',
    takeoffEn: `🐒 “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '✨ JOURNEY COMPLETE!',
    cruiseEn: `🥋 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Landing at Next Dojo! 🐒',
    victorySpeak: s2
  };
}

export const UNIT1_LEVELS: EscapeLevelDef[] = [
  {
    id: 1, unitId: 'g5a_u1', lesson: 'Lesson 1', titleEn: 'Journey to the West', titleZh: '第1关 · 西游传奇 (6词)',
    subtitle: 'which · journey · difficult · ancient · India · Pigsy', emoji: '🐒', imageUrl: IMG,
    words: UNIT1_WORDS.filter((w) => w.levelId === 1),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 1 · Part 1', imageUrl: IMG, wordIds: ['u1_which', 'u1_journey'], wordsLabel: 'which · journey', sentence: 'Which story about an ancient journey do you like?', sentenceZh: '你喜欢哪一个关于古代旅程的故事？', sentenceAudioUrl: '/audio/u1_l1_1.mp3', accentColor: '#4ade80', tip: 'which = 哪一个，journey = 旅程！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 1 · Part 2', imageUrl: IMG, wordIds: ['u1_difficult', 'u1_ancient'], wordsLabel: 'difficult · ancient', sentence: 'The journey to ancient India was very difficult.', sentenceZh: '去古印度的旅程非常困难。', sentenceAudioUrl: '/audio/u1_l1_2.mp3', accentColor: '#38bdf8', tip: 'difficult = 困难的，ancient = 古代的！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 1 · Part 3', imageUrl: IMG, wordIds: ['u1_india', 'u1_pigsy'], wordsLabel: 'India · Pigsy', sentence: 'Pigsy walked all the way to India.', sentenceZh: '猪八戒一路走到了印度。', sentenceAudioUrl: '/audio/u1_l1_3.mp3', accentColor: '#fbbf24', tip: 'India = 印度，Pigsy = 猪八戒！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 1 · Boss Review', imageUrl: IMG, wordIds: ['u1_journey', 'u1_difficult'], wordsLabel: 'journey · difficult', sentence: 'The journey to ancient India was very difficult.', sentenceZh: '巩固本关长词：journey 和 difficult！', sentenceAudioUrl: '/audio/u1_l1_2.mp3', accentColor: '#f472b6', tip: '巩固本关重点默写词：journey 和 difficult！' }
    ],
    safeSentence: { id: 'u1_l1_safe', levelId: 1, lesson: 'Lesson 1', imageUrl: IMG, emoji: '🐒', prompt: '解锁经卷保险箱：猪八戒一路走到了印度。', zh: '猪八戒一路走到了印度。', fullSentence: 'Pigsy walked all the way to India.', tokens: ['Pigsy', 'walked', 'all the way', 'to', 'India.'], distractors: ['which'], audioUrl: '/audio/u1_l1_3.mp3' },
    finalSentence: { id: 'u1_l1_final', levelId: 1, lesson: 'Lesson 1', imageUrl: IMG, emoji: '🐒', prompt: '去古印度的旅程非常困难。', zh: '去古印度的旅程非常困难。', fullSentence: 'The journey to ancient India was very difficult.', tokens: ['The journey', 'to ancient India', 'was', 'very', 'difficult.'], distractors: ['Pigsy'], audioUrl: '/audio/u1_l1_2.mp3' },
    flight: u1Flight('Lesson 1', 'JOURNEY MASTER! 🐒', 'Which story about an ancient journey do you like?', '筋斗云起飞！西游秘境通关！', 'The journey to ancient India was very difficult.', '已掌握 Lesson 1 全部核心词！')
  },
  {
    id: 2, unitId: 'g5a_u1', lesson: 'Lesson 2', titleEn: 'Favourite Subject', titleZh: '第2关 · 魔法学院 (6词)',
    subtitle: 'subject · maths · music · calligraphy · PE · important', emoji: '📚', imageUrl: IMG,
    words: UNIT1_WORDS.filter((w) => w.levelId === 2),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 2 · Part 1', imageUrl: IMG, wordIds: ['u1_subject', 'u1_maths'], wordsLabel: 'subject · maths', sentence: 'My favourite subject at school is maths.', sentenceZh: '我在学校最喜欢的学科是数学。', sentenceAudioUrl: '/audio/u1_l2_1.mp3', accentColor: '#4ade80', tip: 'subject = 学科，maths = 数学！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 2 · Part 2', imageUrl: IMG, wordIds: ['u1_music', 'u1_calligraphy'], wordsLabel: 'music · calligraphy', sentence: 'I like music and Chinese calligraphy.', sentenceZh: '我喜欢音乐和中国书法。', sentenceAudioUrl: '/audio/u1_l2_2.mp3', accentColor: '#38bdf8', tip: 'music = 音乐，calligraphy = 书法！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 2 · Part 3', imageUrl: IMG, wordIds: ['u1_pe', 'u1_important'], wordsLabel: 'PE · important', sentence: 'PE is very important for our health.', sentenceZh: '体育课对我们的健康非常重要。', sentenceAudioUrl: '/audio/u1_l2_3.mp3', accentColor: '#fbbf24', tip: 'PE = 体育，important = 重要的！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 2 · Boss Review', imageUrl: IMG, wordIds: ['u1_calligraphy', 'u1_important'], wordsLabel: 'calligraphy · important', sentence: 'I like music and Chinese calligraphy.', sentenceZh: '巩固本关长词：calligraphy 和 important！', sentenceAudioUrl: '/audio/u1_l2_2.mp3', accentColor: '#f472b6', tip: '重点攻克长词：calligraphy 和 important！' }
    ],
    safeSentence: { id: 'u1_l2_safe', levelId: 2, lesson: 'Lesson 2', imageUrl: IMG, emoji: '📚', prompt: '解锁学院保险箱：我在学校最喜欢的学科是数学。', zh: '我在学校最喜欢的学科是数学。', fullSentence: 'My favourite subject at school is maths.', tokens: ['My favourite', 'subject', 'at school', 'is', 'maths.'], distractors: ['music'], audioUrl: '/audio/u1_l2_1.mp3' },
    finalSentence: { id: 'u1_l2_final', levelId: 2, lesson: 'Lesson 2', imageUrl: IMG, emoji: '⭐', prompt: '体育课对我们的健康非常重要。', zh: '体育课对我们的健康非常重要。', fullSentence: 'PE is very important for our health.', tokens: ['PE', 'is', 'very important', 'for', 'our health.'], distractors: ['maths'], audioUrl: '/audio/u1_l2_3.mp3' },
    flight: u1Flight('Lesson 2', 'SUBJECT STAR! 📚', 'My favourite subject at school is maths.', '学科灵石全部点亮，腾云起飞！', 'PE is very important for our health.', '已掌握 Lesson 2 全部学科词！')
  },
  {
    id: 3, unitId: 'g5a_u1', lesson: 'Lesson 3', titleEn: 'Quiet Green Hill', titleZh: '第3关 · 青山画院 (6词)',
    subtitle: 'over · quiet · place · hill · take · some', emoji: '⛰️', imageUrl: IMG,
    words: UNIT1_WORDS.filter((w) => w.levelId === 3),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 3 · Part 1', imageUrl: IMG, wordIds: ['u1_over', 'u1_quiet'], wordsLabel: 'over · quiet', sentence: 'Look over there! It is a quiet place.', sentenceZh: '看那边！那是一个安静的地方。', sentenceAudioUrl: '/audio/u1_l3_1.mp3', accentColor: '#4ade80', tip: 'over = 在那边，quiet = 安静的！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 3 · Part 2', imageUrl: IMG, wordIds: ['u1_place', 'u1_hill'], wordsLabel: 'place · hill', sentence: 'This green hill is a great place to draw.', sentenceZh: '这座青山是个画画的好地方。', sentenceAudioUrl: '/audio/u1_l3_2.mp3', accentColor: '#38bdf8', tip: 'place = 地方，hill = 小山！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 3 · Part 3', imageUrl: IMG, wordIds: ['u1_take', 'u1_some'], wordsLabel: 'take · some', sentence: 'Let us take some photos on the hill.', sentenceZh: '让我们在山丘上拍些照片吧。', sentenceAudioUrl: '/audio/u1_l3_3.mp3', accentColor: '#fbbf24', tip: 'take = 拿/拍，some = 一些！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 3 · Boss Review', imageUrl: IMG, wordIds: ['u1_quiet', 'u1_place'], wordsLabel: 'quiet · place', sentence: 'Look over there! It is a quiet place.', sentenceZh: '巩固本关易错词：quiet 和 place！', sentenceAudioUrl: '/audio/u1_l3_1.mp3', accentColor: '#f472b6', tip: '巩固 quiet 和 place 的拼写！' }
    ],
    safeSentence: { id: 'u1_l3_safe', levelId: 3, lesson: 'Lesson 3', imageUrl: IMG, emoji: '⛰️', prompt: '解锁画院保险箱：这座青山是个画画的好地方。', zh: '这座青山是个画画的好地方。', fullSentence: 'This green hill is a great place to draw.', tokens: ['This green hill', 'is', 'a great place', 'to', 'draw.'], distractors: ['over'], audioUrl: '/audio/u1_l3_2.mp3' },
    finalSentence: { id: 'u1_l3_final', levelId: 3, lesson: 'Lesson 3', imageUrl: IMG, emoji: '🎨', prompt: '让我们在山丘上拍些照片吧。', zh: '让我们在山丘上拍些照片吧。', fullSentence: 'Let us take some photos on the hill.', tokens: ['Let us', 'take', 'some photos', 'on', 'the hill.'], distractors: ['quiet'], audioUrl: '/audio/u1_l3_3.mp3' },
    flight: u1Flight('Lesson 3', 'HILL ARTIST! ⛰️', 'Look over there! It is a quiet place.', '青山画卷收集完成！', 'Let us take some photos on the hill.', '已掌握 Lesson 3 全部核心词！')
  },
  {
    id: 4, unitId: 'g5a_u1', lesson: 'Lesson 4', titleEn: 'Chinese Kung Fu', titleZh: '第4关 · 功夫秘阁 (6词)',
    subtitle: 'delicious · us · practice · every · write · character', emoji: '🥋', imageUrl: IMG,
    words: UNIT1_WORDS.filter((w) => w.levelId === 4),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 4 · Part 1', imageUrl: IMG, wordIds: ['u1_delicious', 'u1_us'], wordsLabel: 'delicious · us', sentence: 'Grandma makes delicious dumplings for us.', sentenceZh: '奶奶为我们做美味的饺子。', sentenceAudioUrl: '/audio/u1_l4_1.mp3', accentColor: '#4ade80', tip: 'delicious = 美味的，us = 我们！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 4 · Part 2', imageUrl: IMG, wordIds: ['u1_practice', 'u1_every'], wordsLabel: 'practice · every', sentence: 'I practice Chinese kung fu every morning.', sentenceZh: '我每天早上都练习中国功夫。', sentenceAudioUrl: '/audio/u1_l4_2.mp3', accentColor: '#38bdf8', tip: 'practice = 练习，every = 每一！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 4 · Part 3', imageUrl: IMG, wordIds: ['u1_write', 'u1_character'], wordsLabel: 'write · character', sentence: 'We write each Chinese character carefully.', sentenceZh: '我们认真书写每一个汉字。', sentenceAudioUrl: '/audio/u1_l4_3.mp3', accentColor: '#fbbf24', tip: 'write = 写，character = 汉字！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 4 · Boss Review', imageUrl: IMG, wordIds: ['u1_delicious', 'u1_character'], wordsLabel: 'delicious · character', sentence: 'We write each Chinese character carefully.', sentenceZh: '攻克长词：delicious 和 character！', sentenceAudioUrl: '/audio/u1_l4_3.mp3', accentColor: '#f472b6', tip: '攻克本关最难两个长词：delicious 和 character！' }
    ],
    safeSentence: { id: 'u1_l4_safe', levelId: 4, lesson: 'Lesson 4', imageUrl: IMG, emoji: '🥋', prompt: '解锁功夫保险箱：我每天早上都练习中国功夫。', zh: '我每天早上都练习中国功夫。', fullSentence: 'I practice Chinese kung fu every morning.', tokens: ['I', 'practice', 'Chinese kung fu', 'every', 'morning.'], distractors: ['write'], audioUrl: '/audio/u1_l4_2.mp3' },
    finalSentence: { id: 'u1_l4_final', levelId: 4, lesson: 'Lesson 4', imageUrl: IMG, emoji: '🀄', prompt: '我们认真书写每一个汉字。', zh: '我们认真书写每一个汉字。', fullSentence: 'We write each Chinese character carefully.', tokens: ['We', 'write', 'each Chinese character', 'carefully.'], distractors: ['us'], audioUrl: '/audio/u1_l4_3.mp3' },
    flight: u1Flight('Lesson 4', 'KUNG FU MASTER! 🥋', 'I practice Chinese kung fu every morning.', '功夫与书法双修圆满！', 'We write each Chinese character carefully.', '恭喜通关 Unit 1 全部 24 个核心词！')
  }
];

export const UNIT1_DEF: CurriculumUnitDef = {
  id: 'g5a_u1',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 1',
  shortTitleZh: 'Unit 1 · 西游功夫 (24词)',
  titleEn: 'My Favourite Things',
  titleZh: '第一单元 · 我最爱的事物',
  heroTitleHtml: 'JOURNEY<br />STRIKE!',
  heroSub: 'Aim and smash floating glowing rune stones with your Kung Fu Staff, unlock the Mountain Dojo, and master all 24 Unit 1 words!',
  badgeText: 'GRADE 5 · UNIT 1 FAVOURITE THINGS',
  emoji: '🐒',
  mode: 'targets',
  destinationName: 'Cloud Dojo',
  passName: 'Jade Token',
  tools: UNIT1_TOOLS,
  layerNames: ['Ring 1 · Stone', 'Ring 2 · Scroll', 'Ring 3 · Cloud', 'Ring 4 · Sky'],
  guardName: '🗿 Stone Sentinel',
  guardApproachLines: [
    { text: 'Who is practicing KUNG FU here?', speak: 'Who is practicing kung fu here?' },
    { text: 'Keep this ancient temple QUIET!', speak: 'Keep this ancient temple quiet!' }
  ],
  guardLeaveLines: [
    { text: 'All quiet on the hill.', speak: 'All quiet on the hill.' },
    { text: 'No one here. Back to the gate.', speak: 'Back to the gate.' }
  ],
  words: UNIT1_WORDS,
  levels: UNIT1_LEVELS
};
