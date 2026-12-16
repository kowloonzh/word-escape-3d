// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 3: Grow up in Labour — All 24 official words across Lesson 9, 10, 11, 12!

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { makeWord } from './wordBuilder.js';

const IMG = '/art/u3-labour.jpg';

export const UNIT3_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Eco Gloves on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Eco Gloves', emoji: '🧤', power: 6, energyCost: 5, desc: 'Sorts Camp Bags (0%–25%)', layerUnlock: 'Bin 1 · Paper & Plastic' },
  { level: 2, name: 'Grabber Tongs', emoji: '🥢', power: 9, energyCost: 6, desc: 'Sorts Kitchen Waste (25%–50%)!', layerUnlock: 'Bin 2 · Kitchen Waste' },
  { level: 3, name: 'Recycle Scanner', emoji: '♻️', power: 12, energyCost: 6, desc: 'Sorts Harmful Waste (50%–75%)!', layerUnlock: 'Bin 3 · Harmful Waste' },
  { level: 4, name: 'Super Eco Drone', emoji: '🌿', power: 16, energyCost: 5, desc: 'Clears the Green Camp (75%–100%)!', layerUnlock: 'Bin 4 · Green Star' }
];

export const UNIT3_WORDS: UnitWord[] = [
  // ==================== LEVEL 1 · LESSON 9 (6 words) ====================
  makeWord('g5a_u3', 1, 1, 'Lesson 9', IMG, {
    id: 'u3_camp', en: 'camp', zh: '露营；营地', syllables: 'c · amp', phonetic: '/kæmp/', emoji: '⛺',
    simpleClue: 'Sleep in a tent outdoors in nature',
    exampleSentence: 'We go on a fun camp trip in the forest.',
    exampleZh: '我们在森林里进行一次有趣的露营旅行。',
    distractors: ['wall', 'bin'], usageTip: '💡 camp = 露营/营地（c-a-m-p）',
    sentenceAudioUrl: '/audio/u3_l9_1.mp3'
  }),
  makeWord('g5a_u3', 1, 1, 'Lesson 9', IMG, {
    id: 'u3_trip', en: 'trip', zh: '旅行；出行', syllables: 'tr · ip', phonetic: '/trɪp/', emoji: '🎒',
    simpleClue: 'A short exciting journey outdoors',
    exampleSentence: 'We go on a fun camp trip in the forest.',
    exampleZh: '我们在森林里进行一次有趣的露营旅行。',
    distractors: ['bag', 'waste'], usageTip: '💡 camp trip = 露营旅行（tr + ip）',
    sentenceAudioUrl: '/audio/u3_l9_1.mp3'
  }),
  makeWord('g5a_u3', 1, 2, 'Lesson 9', IMG, {
    id: 'u3_pick', en: 'pick', zh: '采摘；捡起', syllables: 'p · ick', phonetic: '/pɪk/', emoji: '🥕',
    simpleClue: 'Take fresh veggies or lift things up',
    exampleSentence: 'Let us pick each fresh vegetable for dinner.',
    exampleZh: '让我们为晚餐采摘新鲜蔬菜。',
    distractors: ['ask', 'sort'], usageTip: '💡 pick = 采摘/捡起（p + ick）',
    sentenceAudioUrl: '/audio/u3_l9_2.mp3'
  }),
  makeWord('g5a_u3', 1, 2, 'Lesson 9', IMG, {
    id: 'u3_vegetable', en: 'vegetable', zh: '蔬菜', syllables: 've · ge · ta · ble', phonetic: '/ˈvedʒtəbl/', emoji: '🥬',
    simpleClue: 'Healthy green garden food like carrots or peas',
    exampleSentence: 'Let us pick each fresh vegetable for dinner.',
    exampleZh: '让我们为晚餐采摘新鲜蔬菜。',
    distractors: ['rubbish', 'service'], usageTip: '💡 vegetable = 蔬菜（ve·ge·ta·ble，按音节拆分很好记！）',
    sentenceAudioUrl: '/audio/u3_l9_2.mp3'
  }),
  makeWord('g5a_u3', 1, 3, 'Lesson 9', IMG, {
    id: 'u3_set', en: 'set', zh: '搭建；摆放', syllables: 's · et', phonetic: '/set/', emoji: '🏕️',
    simpleClue: 'Put up a tent or lay the table',
    exampleSentence: 'We can set up the tent by ourselves!',
    exampleZh: '我们可以自己把帐篷搭起来！',
    distractors: ['ask', 'pick'], usageTip: '💡 set up = 搭建；set the table = 摆餐具（s-e-t）',
    sentenceAudioUrl: '/audio/u3_l9_3.mp3'
  }),
  makeWord('g5a_u3', 1, 3, 'Lesson 9', IMG, {
    id: 'u3_ourselves', en: 'ourselves', zh: '我们自己', syllables: 'our · selves', phonetic: '/ˌaʊəˈselvz/', emoji: '🙌',
    simpleClue: 'Doing it all by our own hands',
    exampleSentence: 'We can set up the tent by ourselves!',
    exampleZh: '我们可以自己把帐篷搭起来！',
    distractors: ['myself', 'helper'], usageTip: '💡 ourselves = our + selves（我们自己，复数变 ves！）',
    sentenceAudioUrl: '/audio/u3_l9_3.mp3'
  }),

  // ==================== LEVEL 2 · LESSON 10 (6 words) ====================
  makeWord('g5a_u3', 2, 1, 'Lesson 10', IMG, {
    id: 'u3_myself', en: 'myself', zh: '我自己', syllables: 'my · self', phonetic: '/maɪˈself/', emoji: '🙋',
    simpleClue: 'All by my own self',
    exampleSentence: 'I never cooked by myself before!',
    exampleZh: '我以前从来没有自己做过饭！',
    distractors: ['ourselves', 'all'], usageTip: '💡 myself = my + self（我自己）',
    sentenceAudioUrl: '/audio/u3_l10_1.mp3'
  }),
  makeWord('g5a_u3', 2, 1, 'Lesson 10', IMG, {
    id: 'u3_never', en: 'never', zh: '从不；从未', syllables: 'ne · ver', phonetic: '/ˈnevə(r)/', emoji: '🚫',
    simpleClue: 'Not even one time',
    exampleSentence: 'I never cooked by myself before!',
    exampleZh: '我以前从来没有自己做过饭！',
    distractors: ['before', 'all'], usageTip: '💡 never = 从未/从不（ne + ver）',
    sentenceAudioUrl: '/audio/u3_l10_1.mp3'
  }),
  makeWord('g5a_u3', 2, 2, 'Lesson 10', IMG, {
    id: 'u3_before', en: 'before', zh: '以前；在……之前', syllables: 'be · fore', phonetic: '/bɪˈfɔː(r)/', emoji: '⏪',
    simpleClue: 'Earlier in time',
    exampleSentence: 'I never cooked by myself before!',
    exampleZh: '我以前从来没有自己做过饭！',
    distractors: ['never', 'sort'], usageTip: '💡 before = 以前/在……之前（be + fore）',
    sentenceAudioUrl: '/audio/u3_l10_1.mp3'
  }),
  makeWord('g5a_u3', 2, 2, 'Lesson 10', IMG, {
    id: 'u3_take_out', en: 'take out', zh: '拿出；倒（垃圾）', spellTarget: 'take', spellSuffix: ' out',
    syllables: 't · ake out', phonetic: '/teɪk aʊt/', emoji: '🚮',
    simpleClue: 'Carry rubbish outside to the bin',
    exampleSentence: 'I can take out all the rubbish for my family.',
    exampleZh: '我可以帮家人倒掉所有垃圾。',
    distractors: ['pick', 'sort'], usageTip: '💡 take out the rubbish = 倒垃圾！',
    sentenceAudioUrl: '/audio/u3_l10_2.mp3'
  }),
  makeWord('g5a_u3', 2, 3, 'Lesson 10', IMG, {
    id: 'u3_rubbish', en: 'rubbish', zh: '垃圾', syllables: 'rub · bish', phonetic: '/ˈrʌbɪʃ/', emoji: '🗑️',
    simpleClue: 'Trash you throw into a bin',
    exampleSentence: 'I can take out all the rubbish for my family.',
    exampleZh: '我可以帮家人倒掉所有垃圾。',
    distractors: ['poster', 'vegetable'], usageTip: '💡 rubbish = 垃圾（rub + bish，两个 b！）',
    sentenceAudioUrl: '/audio/u3_l10_2.mp3'
  }),
  makeWord('g5a_u3', 2, 3, 'Lesson 10', IMG, {
    id: 'u3_all', en: 'all', zh: '全部；所有', syllables: 'a · ll', phonetic: '/ɔːl/', emoji: '💯',
    simpleClue: 'Every single one together',
    exampleSentence: 'I can take out all the rubbish for my family.',
    exampleZh: '我可以帮家人倒掉所有垃圾。',
    distractors: ['never', 'before'], usageTip: '💡 all = 所有/全部（a-l-l）',
    sentenceAudioUrl: '/audio/u3_l10_2.mp3'
  }),

  // ==================== LEVEL 3 · LESSON 11 (6 words) ====================
  makeWord('g5a_u3', 3, 1, 'Lesson 11', IMG, {
    id: 'u3_helper', en: 'helper', zh: '帮手；助手', syllables: 'hel · per', phonetic: '/ˈhelpə(r)/', emoji: '🦸',
    simpleClue: 'A kind person who helps others',
    exampleSentence: 'Look at the poster! Our community needs a helper.',
    exampleZh: '看这张海报！我们社区需要一名小帮手。',
    distractors: ['poster', 'waste'], usageTip: '💡 helper = help + er（帮手）',
    sentenceAudioUrl: '/audio/u3_l11_1.mp3'
  }),
  makeWord('g5a_u3', 3, 1, 'Lesson 11', IMG, {
    id: 'u3_poster', en: 'poster', zh: '海报', syllables: 'pos · ter', phonetic: '/ˈpəʊstə(r)/', emoji: '🖼️',
    simpleClue: 'A big picture sign put on a wall',
    exampleSentence: 'Look at the poster! Our community needs a helper.',
    exampleZh: '看这张海报！我们社区需要一名小帮手。',
    distractors: ['helper', 'service'], usageTip: '💡 poster = 海报（pos + ter）',
    sentenceAudioUrl: '/audio/u3_l11_1.mp3'
  }),
  makeWord('g5a_u3', 3, 2, 'Lesson 11', IMG, {
    id: 'u3_ask', en: 'ask', zh: '询问；请求', syllables: 'a · sk', phonetic: '/ɑːsk/', emoji: '💬',
    simpleClue: 'Say a question or invite someone',
    exampleSentence: 'We ask friends to join community service.',
    exampleZh: '我们邀请朋友加入社区服务。',
    distractors: ['set', 'sort'], usageTip: '💡 ask = 询问/请求（a-s-k）',
    sentenceAudioUrl: '/audio/u3_l11_2.mp3'
  }),
  makeWord('g5a_u3', 3, 2, 'Lesson 11', IMG, {
    id: 'u3_service', en: 'service', zh: '服务', syllables: 'ser · vice', phonetic: '/ˈsɜːvɪs/', emoji: '🤝',
    simpleClue: 'Kind work to help your neighborhood',
    exampleSentence: 'We ask friends to join community service.',
    exampleZh: '我们邀请朋友加入社区服务。',
    distractors: ['rubbish', 'poster'], usageTip: '💡 community service = 社区服务（ser + vice）',
    sentenceAudioUrl: '/audio/u3_l11_2.mp3'
  }),
  makeWord('g5a_u3', 3, 3, 'Lesson 11', IMG, {
    id: 'u3_sort', en: 'sort', zh: '分类；整理', syllables: 's · ort', phonetic: '/sɔːt/', emoji: '♻️',
    simpleClue: 'Put items into the right matching groups',
    exampleSentence: 'Let us sort waste and clean the wall.',
    exampleZh: '让我们分类垃圾并清洁墙面。',
    distractors: ['ask', 'pick'], usageTip: '💡 sort = 分类（sort waste = 垃圾分类，s-o-r-t）',
    sentenceAudioUrl: '/audio/u3_l11_3.mp3'
  }),
  makeWord('g5a_u3', 3, 3, 'Lesson 11', IMG, {
    id: 'u3_wall', en: 'wall', zh: '墙；墙壁', syllables: 'w · all', phonetic: '/wɔːl/', emoji: '🧱',
    simpleClue: 'The flat side of a room or street',
    exampleSentence: 'Let us sort waste and clean the wall.',
    exampleZh: '让我们分类垃圾并清洁墙面。',
    distractors: ['bag', 'bin'], usageTip: '💡 wall = 墙（w + all）',
    sentenceAudioUrl: '/audio/u3_l11_3.mp3'
  }),

  // ==================== LEVEL 4 · LESSON 12 (6 words) ====================
  makeWord('g5a_u3', 4, 1, 'Lesson 12', IMG, {
    id: 'u3_helpful', en: 'helpful', zh: '乐于助人的；有用的', syllables: 'help · ful', phonetic: '/ˈhelpfl/', emoji: '🌟',
    simpleClue: 'Always ready to lend a hand',
    exampleSentence: 'A helpful kid sorts recyclable and harmful waste.',
    exampleZh: '乐于助人的孩子会把可回收和有害垃圾分开。',
    distractors: ['harmful', 'never'], usageTip: '💡 helpful = help + ful（乐于助人的，注意结尾只有一个 l！）',
    sentenceAudioUrl: '/audio/u3_l12_1.mp3'
  }),
  makeWord('g5a_u3', 4, 1, 'Lesson 12', IMG, {
    id: 'u3_recyclable', en: 'recyclable', zh: '可回收的', syllables: 're · cy · cla · ble', phonetic: '/ˌriːˈsaɪkləbl/', emoji: '♻️',
    simpleClue: 'Paper, cans, and bottles we can reuse again',
    exampleSentence: 'A helpful kid sorts recyclable and harmful waste.',
    exampleZh: '乐于助人的孩子会把可回收和有害垃圾分开。',
    distractors: ['harmful', 'helpful'], usageTip: '💡 recyclable = 可回收的（re·cy·cla·ble）',
    sentenceAudioUrl: '/audio/u3_l12_1.mp3'
  }),
  makeWord('g5a_u3', 4, 2, 'Lesson 12', IMG, {
    id: 'u3_harmful', en: 'harmful', zh: '有害的', syllables: 'harm · ful', phonetic: '/ˈhɑːmfl/', emoji: '☢️',
    simpleClue: 'Bad for nature, like old batteries',
    exampleSentence: 'A helpful kid sorts recyclable and harmful waste.',
    exampleZh: '乐于助人的孩子会把可回收和有害垃圾分开。',
    distractors: ['helpful', 'recyclable'], usageTip: '💡 harmful = harm + ful（有害的，和 helpful 是好搭档反义词！）',
    sentenceAudioUrl: '/audio/u3_l12_1.mp3'
  }),
  makeWord('g5a_u3', 4, 2, 'Lesson 12', IMG, {
    id: 'u3_waste', en: 'waste', zh: '废弃物；浪费', syllables: 'w · aste', phonetic: '/weɪst/', emoji: '🗑️',
    simpleClue: 'Used things we throw away or recycle',
    exampleSentence: 'Put the waste bag into the right bin!',
    exampleZh: '把垃圾袋放进正确的垃圾桶里！',
    distractors: ['camp', 'wall'], usageTip: '💡 waste = 废弃物/垃圾（w + aste）',
    sentenceAudioUrl: '/audio/u3_l12_2.mp3'
  }),
  makeWord('g5a_u3', 4, 3, 'Lesson 12', IMG, {
    id: 'u3_bag', en: 'bag', zh: '袋子', syllables: 'b · ag', phonetic: '/bæɡ/', emoji: '🛍️',
    simpleClue: 'Holds groceries or rubbish',
    exampleSentence: 'Put the waste bag into the right bin!',
    exampleZh: '把垃圾袋放进正确的垃圾桶里！',
    distractors: ['bin', 'wall'], usageTip: '💡 bag = 袋子（waste bag = 垃圾袋）',
    sentenceAudioUrl: '/audio/u3_l12_2.mp3'
  }),
  makeWord('g5a_u3', 4, 3, 'Lesson 12', IMG, {
    id: 'u3_bin', en: 'bin', zh: '垃圾桶', syllables: 'b · in', phonetic: '/bɪn/', emoji: '🚮',
    simpleClue: 'The box where you toss sorted rubbish',
    exampleSentence: 'Put the waste bag into the right bin!',
    exampleZh: '把垃圾袋放进正确的垃圾桶里！',
    distractors: ['bag', 'camp'], usageTip: '💡 bin = 垃圾桶（b-i-n）',
    sentenceAudioUrl: '/audio/u3_l12_2.mp3'
  })
];

function u3Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `ECO-CAMP U3 · ${lesson.toUpperCase()}`,
    fromLabel: '♻️ Eco Base',
    toLabel: '🌲 Green Forest!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '🌿 GREEN CAMP MISSION CLEAR!',
    takeoffEn: `🏕️ “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '♻️ SUPER LABOUR HELPER!',
    cruiseEn: `🌟 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Eco Camp Complete! 🌿',
    victorySpeak: s2
  };
}

export const UNIT3_LEVELS: EscapeLevelDef[] = [
  {
    id: 1, unitId: 'g5a_u3', lesson: 'Lesson 9', titleEn: 'Forest Camp', titleZh: '第1关 · 森林露营 (6词)',
    subtitle: 'camp · trip · pick · vegetable · set · ourselves', emoji: '⛺', imageUrl: IMG,
    words: UNIT3_WORDS.filter((w) => w.levelId === 1),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 9 · Part 1', imageUrl: IMG, wordIds: ['u3_camp', 'u3_trip'], wordsLabel: 'camp · trip', sentence: 'We go on a fun camp trip in the forest.', sentenceZh: '我们在森林里进行一次有趣的露营旅行。', sentenceAudioUrl: '/audio/u3_l9_1.mp3', accentColor: '#4ade80', tip: 'camp = 露营，trip = 旅行！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 9 · Part 2', imageUrl: IMG, wordIds: ['u3_pick', 'u3_vegetable'], wordsLabel: 'pick · vegetable', sentence: 'Let us pick each fresh vegetable for dinner.', sentenceZh: '让我们为晚餐采摘新鲜蔬菜。', sentenceAudioUrl: '/audio/u3_l9_2.mp3', accentColor: '#38bdf8', tip: 'pick = 采摘，vegetable = 蔬菜！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 9 · Part 3', imageUrl: IMG, wordIds: ['u3_set', 'u3_ourselves'], wordsLabel: 'set · ourselves', sentence: 'We can set up the tent by ourselves!', sentenceZh: '我们可以自己把帐篷搭起来！', sentenceAudioUrl: '/audio/u3_l9_3.mp3', accentColor: '#fbbf24', tip: 'set = 搭建，ourselves = 我们自己！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 9 · Boss Review', imageUrl: IMG, wordIds: ['u3_vegetable', 'u3_ourselves'], wordsLabel: 'vegetable · ourselves', sentence: 'We can set up the tent by ourselves!', sentenceZh: '巩固本关长词：vegetable 和 ourselves！', sentenceAudioUrl: '/audio/u3_l9_3.mp3', accentColor: '#f472b6', tip: '重点巩固两个长词：vegetable 和 ourselves！' }
    ],
    safeSentence: { id: 'u3_l9_safe', levelId: 1, lesson: 'Lesson 9', imageUrl: IMG, emoji: '⛺', prompt: '解锁营地保险箱：我们可以自己把帐篷搭起来！', zh: '我们可以自己把帐篷搭起来！', fullSentence: 'We can set up the tent by ourselves!', tokens: ['We', 'can set up', 'the tent', 'by', 'ourselves!'], distractors: ['pick'], audioUrl: '/audio/u3_l9_3.mp3' },
    finalSentence: { id: 'u3_l9_final', levelId: 1, lesson: 'Lesson 9', imageUrl: IMG, emoji: '🥬', prompt: '让我们为晚餐采摘新鲜蔬菜。', zh: '让我们为晚餐采摘新鲜蔬菜。', fullSentence: 'Let us pick each fresh vegetable for dinner.', tokens: ['Let us', 'pick', 'each fresh vegetable', 'for', 'dinner.'], distractors: ['camp'], audioUrl: '/audio/u3_l9_2.mp3' },
    flight: u3Flight('Lesson 9', 'CAMP HERO! ⛺', 'We go on a fun camp trip in the forest.', '森林露营任务完成！', 'We can set up the tent by ourselves!', '已掌握 Lesson 9 全部露营词汇！')
  },
  {
    id: 2, unitId: 'g5a_u3', lesson: 'Lesson 10', titleEn: 'Help My Family', titleZh: '第2关 · 家庭小帮手 (6词)',
    subtitle: 'myself · never · before · take out · rubbish · all', emoji: '🏠', imageUrl: IMG,
    words: UNIT3_WORDS.filter((w) => w.levelId === 2),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 10 · Part 1', imageUrl: IMG, wordIds: ['u3_myself', 'u3_never'], wordsLabel: 'myself · never', sentence: 'I never cooked by myself before!', sentenceZh: '我以前从来没有自己做过饭！', sentenceAudioUrl: '/audio/u3_l10_1.mp3', accentColor: '#4ade80', tip: 'myself = 我自己，never = 从未！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 10 · Part 2', imageUrl: IMG, wordIds: ['u3_before', 'u3_take_out'], wordsLabel: 'before · take out', sentence: 'I can take out all the rubbish for my family.', sentenceZh: '我可以帮家人倒掉所有垃圾。', sentenceAudioUrl: '/audio/u3_l10_2.mp3', accentColor: '#38bdf8', tip: 'before = 以前，take out = 倒出/拿出！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 10 · Part 3', imageUrl: IMG, wordIds: ['u3_rubbish', 'u3_all'], wordsLabel: 'rubbish · all', sentence: 'I can take out all the rubbish for my family.', sentenceZh: '我可以帮家人倒掉所有垃圾。', sentenceAudioUrl: '/audio/u3_l10_2.mp3', accentColor: '#fbbf24', tip: 'rubbish = 垃圾，all = 全部！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 10 · Boss Review', imageUrl: IMG, wordIds: ['u3_before', 'u3_rubbish'], wordsLabel: 'before · rubbish', sentence: 'I never cooked by myself before!', sentenceZh: '巩固 before 和 rubbish！', sentenceAudioUrl: '/audio/u3_l10_1.mp3', accentColor: '#f472b6', tip: '重点巩固 before 和 rubbish！' }
    ],
    safeSentence: { id: 'u3_l10_safe', levelId: 2, lesson: 'Lesson 10', imageUrl: IMG, emoji: '🏠', prompt: '解锁家务保险箱：我以前从来没有自己做过饭！', zh: '我以前从来没有自己做过饭！', fullSentence: 'I never cooked by myself before!', tokens: ['I', 'never', 'cooked', 'by myself', 'before!'], distractors: ['all'], audioUrl: '/audio/u3_l10_1.mp3' },
    finalSentence: { id: 'u3_l10_final', levelId: 2, lesson: 'Lesson 10', imageUrl: IMG, emoji: '🚮', prompt: '我可以帮家人倒掉所有垃圾。', zh: '我可以帮家人倒掉所有垃圾。', fullSentence: 'I can take out all the rubbish for my family.', tokens: ['I can', 'take out', 'all the rubbish', 'for', 'my family.'], distractors: ['never'], audioUrl: '/audio/u3_l10_2.mp3' },
    flight: u3Flight('Lesson 10', 'FAMILY HELPER! 🏠', 'I never cooked by myself before!', '家务分类大通关！', 'I can take out all the rubbish for my family.', '已掌握 Lesson 10 全部词汇！')
  },
  {
    id: 3, unitId: 'g5a_u3', lesson: 'Lesson 11', titleEn: 'Community Helpers', titleZh: '第3关 · 社区志愿站 (6词)',
    subtitle: 'helper · poster · ask · service · sort · wall', emoji: '🤝', imageUrl: IMG,
    words: UNIT3_WORDS.filter((w) => w.levelId === 3),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 11 · Part 1', imageUrl: IMG, wordIds: ['u3_helper', 'u3_poster'], wordsLabel: 'helper · poster', sentence: 'Look at the poster! Our community needs a helper.', sentenceZh: '看这张海报！我们社区需要一名小帮手。', sentenceAudioUrl: '/audio/u3_l11_1.mp3', accentColor: '#4ade80', tip: 'helper = 帮手，poster = 海报！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 11 · Part 2', imageUrl: IMG, wordIds: ['u3_ask', 'u3_service'], wordsLabel: 'ask · service', sentence: 'We ask friends to join community service.', sentenceZh: '我们邀请朋友加入社区服务。', sentenceAudioUrl: '/audio/u3_l11_2.mp3', accentColor: '#38bdf8', tip: 'ask = 询问/邀请，service = 服务！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 11 · Part 3', imageUrl: IMG, wordIds: ['u3_sort', 'u3_wall'], wordsLabel: 'sort · wall', sentence: 'Let us sort waste and clean the wall.', sentenceZh: '让我们分类垃圾并清洁墙面。', sentenceAudioUrl: '/audio/u3_l11_3.mp3', accentColor: '#fbbf24', tip: 'sort = 分类，wall = 墙！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 11 · Boss Review', imageUrl: IMG, wordIds: ['u3_service', 'u3_poster'], wordsLabel: 'service · poster', sentence: 'We ask friends to join community service.', sentenceZh: '巩固 service 和 poster！', sentenceAudioUrl: '/audio/u3_l11_2.mp3', accentColor: '#f472b6', tip: '重点巩固 service 和 poster！' }
    ],
    safeSentence: { id: 'u3_l11_safe', levelId: 3, lesson: 'Lesson 11', imageUrl: IMG, emoji: '🤝', prompt: '解锁志愿保险箱：我们邀请朋友加入社区服务。', zh: '我们邀请朋友加入社区服务。', fullSentence: 'We ask friends to join community service.', tokens: ['We', 'ask', 'friends', 'to join', 'community service.'], distractors: ['wall'], audioUrl: '/audio/u3_l11_2.mp3' },
    finalSentence: { id: 'u3_l11_final', levelId: 3, lesson: 'Lesson 11', imageUrl: IMG, emoji: '♻️', prompt: '让我们分类垃圾并清洁墙面。', zh: '让我们分类垃圾并清洁墙面。', fullSentence: 'Let us sort waste and clean the wall.', tokens: ['Let us', 'sort waste', 'and', 'clean', 'the wall.'], distractors: ['ask'], audioUrl: '/audio/u3_l11_3.mp3' },
    flight: u3Flight('Lesson 11', 'COMMUNITY STAR! 🤝', 'Look at the poster! Our community needs a helper.', '社区志愿任务完成！', 'Let us sort waste and clean the wall.', '已掌握 Lesson 11 全部词汇！')
  },
  {
    id: 4, unitId: 'g5a_u3', lesson: 'Lesson 12', titleEn: 'Eco Sorting Pro', titleZh: '第4关 · 环保分类王 (6词)',
    subtitle: 'helpful · recyclable · harmful · waste · bag · bin', emoji: '♻️', imageUrl: IMG,
    words: UNIT3_WORDS.filter((w) => w.levelId === 4),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 12 · Part 1', imageUrl: IMG, wordIds: ['u3_helpful', 'u3_recyclable'], wordsLabel: 'helpful · recyclable', sentence: 'A helpful kid sorts recyclable and harmful waste.', sentenceZh: '乐于助人的孩子会把可回收和有害垃圾分开。', sentenceAudioUrl: '/audio/u3_l12_1.mp3', accentColor: '#4ade80', tip: 'helpful = 乐于助人的，recyclable = 可回收的！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 12 · Part 2', imageUrl: IMG, wordIds: ['u3_harmful', 'u3_waste'], wordsLabel: 'harmful · waste', sentence: 'A helpful kid sorts recyclable and harmful waste.', sentenceZh: '乐于助人的孩子会把可回收和有害垃圾分开。', sentenceAudioUrl: '/audio/u3_l12_1.mp3', accentColor: '#38bdf8', tip: 'harmful = 有害的，waste = 垃圾/废弃物！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 12 · Part 3', imageUrl: IMG, wordIds: ['u3_bag', 'u3_bin'], wordsLabel: 'bag · bin', sentence: 'Put the waste bag into the right bin!', sentenceZh: '把垃圾袋放进正确的垃圾桶里！', sentenceAudioUrl: '/audio/u3_l12_2.mp3', accentColor: '#fbbf24', tip: 'bag = 袋子，bin = 垃圾桶！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 12 · Boss Review', imageUrl: IMG, wordIds: ['u3_recyclable', 'u3_harmful'], wordsLabel: 'recyclable · harmful', sentence: 'Put the waste bag into the right bin!', sentenceZh: '攻克本关核心词：recyclable 和 harmful！', sentenceAudioUrl: '/audio/u3_l12_2.mp3', accentColor: '#f472b6', tip: '重点攻克 recyclable 和 harmful！' }
    ],
    safeSentence: { id: 'u3_l12_safe', levelId: 4, lesson: 'Lesson 12', imageUrl: IMG, emoji: '♻️', prompt: '解锁环保保险箱：把垃圾袋放进正确的垃圾桶里！', zh: '把垃圾袋放进正确的垃圾桶里！', fullSentence: 'Put the waste bag into the right bin!', tokens: ['Put', 'the waste bag', 'into', 'the right', 'bin!'], distractors: ['harmful'], audioUrl: '/audio/u3_l12_2.mp3' },
    finalSentence: { id: 'u3_l12_final', levelId: 4, lesson: 'Lesson 12', imageUrl: IMG, emoji: '🌿', prompt: '乐于助人的孩子会把可回收和有害垃圾分开。', zh: '乐于助人的孩子会把可回收和有害垃圾分开。', fullSentence: 'A helpful kid sorts recyclable and harmful waste.', tokens: ['A helpful kid', 'sorts', 'recyclable', 'and harmful', 'waste.'], distractors: ['bag'], audioUrl: '/audio/u3_l12_1.mp3' },
    flight: u3Flight('Lesson 12', 'ECO SORTING PRO! ♻️', 'Put the waste bag into the right bin!', '三色环保桶全部满星！', 'A helpful kid sorts recyclable and harmful waste.', '恭喜通关 Unit 3 全部 24 个劳动与环保词汇！')
  }
];

export const UNIT3_DEF: CurriculumUnitDef = {
  id: 'g5a_u3',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 3',
  shortTitleZh: 'Unit 3 · 劳动环保 (24词)',
  titleEn: 'Grow up in Labour',
  titleZh: '第三单元 · 在劳动中成长',
  heroTitleHtml: 'ECO SORT<br />CAMP!',
  heroSub: 'Toss eco-bags into the 3-color Recycling Bins, unlock the Forest Eco-Base, and master all 24 Unit 3 labour & sorting words!',
  badgeText: 'GRADE 5 · UNIT 3 LABOUR & ECO',
  emoji: '♻️',
  mode: 'sorting',
  destinationName: 'Green Camp',
  passName: 'Eco Badge',
  tools: UNIT3_TOOLS,
  layerNames: ['Bin 1 · Paper', 'Bin 2 · Kitchen', 'Bin 3 · Harmful', 'Bin 4 · Green Star'],
  guardName: '🧹 Camp Inspector',
  guardApproachLines: [
    { text: 'Camp check! Did you SORT the rubbish?', speak: 'Did you sort the rubbish?' },
    { text: 'Keep the eco camp clean!', speak: 'Keep the eco camp clean!' }
  ],
  guardLeaveLines: [
    { text: 'Super clean camp! Good job.', speak: 'Super clean camp! Good job.' },
    { text: 'All bins look great.', speak: 'All bins look great.' }
  ],
  words: UNIT3_WORDS,
  levels: UNIT3_LEVELS
};
