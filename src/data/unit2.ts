// Beijing Edition Grade 5 Book 1 (2025/2026 Revised · ISBN 978-7-200-19493-7)
// Unit 2: Traditional Festivals and Culture — All 34 official words across Lesson 5, 6, 7, 8!

import type { CurriculumUnitDef, EscapeLevelDef, ToolDef, UnitWord } from './types.js';
import { makeWord } from './wordBuilder.js';

const IMG = '/art/u2-festival.jpg';

export const UNIT2_TOOLS: ToolDef[] = [
  { level: 0, name: 'Empty Hands', emoji: '🖐️', power: 0, energyCost: 0, desc: 'Grab the Lantern Spark on the Left!', layerUnlock: 'None' },
  { level: 1, name: 'Lantern Spark', emoji: '🕯️', power: 6, energyCost: 5, desc: 'Lights Spring Lanterns (0%–25%)', layerUnlock: 'Season 1 · Spring' },
  { level: 2, name: 'Moon Torch', emoji: '🏮', power: 9, energyCost: 6, desc: 'Lights Summer Lanterns (25%–50%)!', layerUnlock: 'Season 2 · Summer' },
  { level: 3, name: 'Golden Fan', emoji: '🪭', power: 12, energyCost: 6, desc: 'Lights Autumn Wheel (50%–75%)!', layerUnlock: 'Season 3 · Autumn' },
  { level: 4, name: 'Star Compass', emoji: '✨', power: 16, energyCost: 5, desc: 'Lights Winter Sky (75%–100%)!', layerUnlock: 'Season 4 · Winter' }
];

export const UNIT2_WORDS: UnitWord[] = [
  // ==================== LEVEL 1 · LESSON 5 (10 words) ====================
  makeWord('g5a_u2', 1, 1, 'Lesson 5', IMG, {
    id: 'u2_mid_autumn', en: 'Mid-Autumn Festival', zh: '中秋节', spellPrefix: 'Mid-', spellTarget: 'autumn', spellSuffix: ' Festival',
    syllables: 'Mid-Au · tumn Festival', phonetic: '/ˌmɪd ˈɔːtəm ˈfestɪvl/', emoji: '🥮',
    simpleClue: 'Chinese full-moon festival for family reunion',
    exampleSentence: 'Mid-Autumn Festival is on the fifteenth day of the eighth month.',
    exampleZh: '中秋节在农历八月十五。',
    distractors: ['Double Ninth Festival', 'Tomb-sweeping Day'], usageTip: '💡 Mid-Autumn Festival = 中秋节（记住拼写 autumn！）',
    sentenceAudioUrl: '/audio/u2_l5_1.mp3'
  }),
  makeWord('g5a_u2', 1, 1, 'Lesson 5', IMG, {
    id: 'u2_fifteenth', en: 'fifteenth', zh: '第十五', syllables: 'fif · teenth', phonetic: '/ˌfɪfˈtiːnθ/', emoji: '1️⃣',
    simpleClue: 'Number 15th on the calendar',
    exampleSentence: 'Mid-Autumn Festival is on the fifteenth day of the eighth month.',
    exampleZh: '中秋节在农历八月十五。',
    distractors: ['eighth', 'ninth'], usageTip: '💡 fifteenth = 第十五（fif + teen + th）',
    sentenceAudioUrl: '/audio/u2_l5_1.mp3'
  }),
  makeWord('g5a_u2', 1, 1, 'Lesson 5', IMG, {
    id: 'u2_eighth', en: 'eighth', zh: '第八', syllables: 'eigh · th', phonetic: '/eɪtθ/', emoji: '8️⃣',
    simpleClue: 'Number 8th (August / 8th lunar month)',
    exampleSentence: 'Mid-Autumn Festival is on the fifteenth day of the eighth month.',
    exampleZh: '中秋节在农历八月十五。',
    distractors: ['ninth', 'fifteenth'], usageTip: '💡 eighth = 第八（eight 后面只加一个 h！）',
    sentenceAudioUrl: '/audio/u2_l5_1.mp3'
  }),
  makeWord('g5a_u2', 1, 2, 'Lesson 5', IMG, {
    id: 'u2_month', en: 'month', zh: '月；月份', syllables: 'm · onth', phonetic: '/mʌnθ/', emoji: '🗓️',
    simpleClue: 'One of the 12 parts of a year',
    exampleSentence: 'We check the lunar calendar every month.',
    exampleZh: '我们每个月都看农历日历。',
    distractors: ['moon', 'cake'], usageTip: '💡 month = 月份（m-o-n-t-h）',
    sentenceAudioUrl: '/audio/u2_l5_2.mp3'
  }),
  makeWord('g5a_u2', 1, 2, 'Lesson 5', IMG, {
    id: 'u2_calendar', en: 'calendar', zh: '日历；历法', syllables: 'ca · len · dar', phonetic: '/ˈkælɪndə(r)/', emoji: '📅',
    simpleClue: 'Chart showing days, weeks, and months',
    exampleSentence: 'We check the lunar calendar every month.',
    exampleZh: '我们每个月都看农历日历。',
    distractors: ['harvest', 'email'], usageTip: '💡 calendar = 日历（ca·len·dar，结尾是 ar！）',
    sentenceAudioUrl: '/audio/u2_l5_2.mp3'
  }),
  makeWord('g5a_u2', 1, 3, 'Lesson 5', IMG, {
    id: 'u2_usually', en: 'usually', zh: '通常', syllables: 'u · su · al · ly', phonetic: '/ˈjuːʒuəli/', emoji: '🔄',
    simpleClue: 'Most of the time',
    exampleSentence: 'We usually watch the bright moon in the middle of autumn.',
    exampleZh: '我们通常在仲秋赏明月。',
    distractors: ['mostly', 'here'], usageTip: '💡 usually = 通常（u·su·al·ly，两个 l！）',
    sentenceAudioUrl: '/audio/u2_l5_3.mp3'
  }),
  makeWord('g5a_u2', 1, 3, 'Lesson 5', IMG, {
    id: 'u2_middle', en: 'middle', zh: '中间', syllables: 'mid · dle', phonetic: '/ˈmɪdl/', emoji: '🎯',
    simpleClue: 'Right in the center',
    exampleSentence: 'We usually watch the bright moon in the middle of autumn.',
    exampleZh: '我们通常在仲秋赏明月。',
    distractors: ['south', 'north'], usageTip: '💡 middle = 中间（mid + dle，两个 d！）',
    sentenceAudioUrl: '/audio/u2_l5_3.mp3'
  }),
  makeWord('g5a_u2', 1, 3, 'Lesson 5', IMG, {
    id: 'u2_moon', en: 'moon', zh: '月亮', syllables: 'm · oon', phonetic: '/muːn/', emoji: '🌕',
    simpleClue: 'The bright round light in the night sky',
    exampleSentence: 'We usually watch the bright moon in the middle of autumn.',
    exampleZh: '我们通常在仲秋赏明月。',
    distractors: ['month', 'ball'], usageTip: '💡 moon = 月亮（m-o-o-n）',
    sentenceAudioUrl: '/audio/u2_l5_3.mp3'
  }),
  makeWord('g5a_u2', 1, 4, 'Lesson 5', IMG, {
    id: 'u2_cake', en: 'cake', zh: '蛋糕；饼（月饼）', syllables: 'c · ake', phonetic: '/keɪk/', emoji: '🥮',
    simpleClue: 'Sweet baked treat (moon cake!)',
    exampleSentence: 'Do you have any moon cake to share?',
    exampleZh: '你有一些月饼可以分享吗？',
    distractors: ['crop', 'ball'], usageTip: '💡 moon cake = 月饼（c-a-k-e）',
    sentenceAudioUrl: '/audio/u2_l5_4.mp3'
  }),
  makeWord('g5a_u2', 1, 4, 'Lesson 5', IMG, {
    id: 'u2_any', en: 'any', zh: '任何；一些（疑问/否定）', syllables: 'a · ny', phonetic: '/ˈeni/', emoji: '❓',
    simpleClue: 'Used in questions like "Do you have any...?"',
    exampleSentence: 'Do you have any moon cake to share?',
    exampleZh: '你有一些月饼可以分享吗？',
    distractors: ['their', 'here'], usageTip: '💡 any = 任何/一些（常用于疑问句和否定句）',
    sentenceAudioUrl: '/audio/u2_l5_4.mp3'
  }),

  // ==================== LEVEL 2 · LESSON 6 (7 words) ====================
  makeWord('g5a_u2', 2, 1, 'Lesson 6', IMG, {
    id: 'u2_double_ninth', en: 'Double Ninth Festival', zh: '重阳节', spellPrefix: 'Double ', spellTarget: 'ninth', spellSuffix: ' Festival',
    syllables: 'Double Ninth Festival', phonetic: '/ˌdʌbl ˈnaɪnθ ˈfestɪvl/', emoji: '🌼',
    simpleClue: 'Festival on 9/9 to show love for elders',
    exampleSentence: 'Double Ninth Festival is on the ninth day of the ninth month.',
    exampleZh: '重阳节在农历九月初九。',
    distractors: ['Mid-Autumn Festival', 'Tomb-sweeping Day'], usageTip: '💡 Double Ninth Festival = 重阳节（九九重阳！）',
    sentenceAudioUrl: '/audio/u2_l6_1.mp3'
  }),
  makeWord('g5a_u2', 2, 1, 'Lesson 6', IMG, {
    id: 'u2_ninth', en: 'ninth', zh: '第九', syllables: 'n · inth', phonetic: '/naɪnθ/', emoji: '9️⃣',
    simpleClue: 'Number 9th (drop the e from nine!)',
    exampleSentence: 'Double Ninth Festival is on the ninth day of the ninth month.',
    exampleZh: '重阳节在农历九月初九。',
    distractors: ['eighth', 'fifteenth'], usageTip: '💡 ninth = 第九（nine 去掉 e 再加 th！）',
    sentenceAudioUrl: '/audio/u2_l6_1.mp3'
  }),
  makeWord('g5a_u2', 2, 2, 'Lesson 6', IMG, {
    id: 'u2_elder', en: 'elder', zh: '长辈；老人', syllables: 'el · der', phonetic: '/ˈeldə(r)/', emoji: '👴',
    simpleClue: 'Grandparents and older family members',
    exampleSentence: 'We show care for every elder here.',
    exampleZh: '我们在这里关爱每一位长辈。',
    distractors: ['crop', 'tomb'], usageTip: '💡 elder = 长辈/老人（el + der）',
    sentenceAudioUrl: '/audio/u2_l6_2.mp3'
  }),
  makeWord('g5a_u2', 2, 2, 'Lesson 6', IMG, {
    id: 'u2_here', en: 'here', zh: '这里', syllables: 'h · ere', phonetic: '/hɪə(r)/', emoji: '📍',
    simpleClue: 'In this exact place',
    exampleSentence: 'We show care for every elder here.',
    exampleZh: '我们在这里关爱每一位长辈。',
    distractors: ['their', 'any'], usageTip: '💡 here = 这里（和 there 那里相对）',
    sentenceAudioUrl: '/audio/u2_l6_2.mp3'
  }),
  makeWord('g5a_u2', 2, 3, 'Lesson 6', IMG, {
    id: 'u2_life', en: 'life', zh: '生活；生命（复数 lives）', syllables: 'l · ife', phonetic: '/laɪf/', emoji: '🌱',
    simpleClue: 'Living and daily time (plural: lives)',
    exampleSentence: 'Let us do something nice for their happy life.',
    exampleZh: '让我们为他们幸福的生活做点好事。',
    distractors: ['care', 'moon'], usageTip: '💡 life = 生活/生命（注意复数是 lives！）',
    sentenceAudioUrl: '/audio/u2_l6_3.mp3'
  }),
  makeWord('g5a_u2', 2, 3, 'Lesson 6', IMG, {
    id: 'u2_something', en: 'something', zh: '某事；某物', syllables: 'some · thing', phonetic: '/ˈsʌmθɪŋ/', emoji: '🎁',
    simpleClue: 'A thing or kind act (some + thing)',
    exampleSentence: 'Let us do something nice for their happy life.',
    exampleZh: '让我们为他们幸福的生活做点好事。',
    distractors: ['usually', 'mostly'], usageTip: '💡 something = some + thing（某事/某物）',
    sentenceAudioUrl: '/audio/u2_l6_3.mp3'
  }),
  makeWord('g5a_u2', 2, 4, 'Lesson 6', IMG, {
    id: 'u2_care', en: 'care', zh: '关爱；照料', syllables: 'c · are', phonetic: '/keə(r)/', emoji: '❤️',
    simpleClue: 'Love and look after someone kindly',
    exampleSentence: 'We show care for every elder here.',
    exampleZh: '我们在这里关爱每一位长辈。',
    distractors: ['keep', 'grow'], usageTip: '💡 care = 关爱/照料（show care for = 关爱）',
    sentenceAudioUrl: '/audio/u2_l6_2.mp3'
  }),

  // ==================== LEVEL 3 · LESSON 7 (10 words) ====================
  makeWord('g5a_u2', 3, 1, 'Lesson 7', IMG, {
    id: 'u2_tomb_sweeping', en: 'Tomb-sweeping Day', zh: '清明节', spellTarget: 'tomb', spellSuffix: '-sweeping Day',
    syllables: 'Tomb-sweeping Day', phonetic: '/ˈtuːm swiːpɪŋ deɪ/', emoji: '🌿',
    simpleClue: 'Spring festival to remember ancestors',
    exampleSentence: 'Tomb-sweeping Day is a traditional public holiday.',
    exampleZh: '清明节是一个传统的法定节假日。',
    distractors: ['Mid-Autumn Festival', 'Double Ninth Festival'], usageTip: '💡 Tomb-sweeping Day = 清明节（扫墓节）',
    sentenceAudioUrl: '/audio/u2_l7_1.mp3'
  }),
  makeWord('g5a_u2', 3, 1, 'Lesson 7', IMG, {
    id: 'u2_traditional', en: 'traditional', zh: '传统的', syllables: 'tra · di · tion · al', phonetic: '/trəˈdɪʃənl/', emoji: '🏮',
    simpleClue: 'Passed down for hundreds of years',
    exampleSentence: 'Tomb-sweeping Day is a traditional public holiday.',
    exampleZh: '清明节是一个传统的法定节假日。',
    distractors: ['national', 'public'], usageTip: '💡 traditional = 传统的（tra·di·tion·al）',
    sentenceAudioUrl: '/audio/u2_l7_1.mp3'
  }),
  makeWord('g5a_u2', 3, 1, 'Lesson 7', IMG, {
    id: 'u2_mostly', en: 'mostly', zh: '主要地；大多', syllables: 'most · ly', phonetic: '/ˈməʊstli/', emoji: '📊',
    simpleClue: 'Usually or mainly',
    exampleSentence: 'People mostly visit their family tomb in spring.',
    exampleZh: '人们大多在春天扫墓祭祖。',
    distractors: ['usually', 'any'], usageTip: '💡 mostly = 主要地/大多（most + ly）',
    sentenceAudioUrl: '/audio/u2_l7_2.mp3'
  }),
  makeWord('g5a_u2', 3, 2, 'Lesson 7', IMG, {
    id: 'u2_tomb', en: 'tomb', zh: '坟墓；陵墓', syllables: 't · omb', phonetic: '/tuːm/', emoji: '🪦',
    simpleClue: 'A memorial resting place for ancestors',
    exampleSentence: 'People mostly visit their family tomb in spring.',
    exampleZh: '人们大多在春天扫墓祭祖。',
    distractors: ['moon', 'crop'], usageTip: '💡 tomb = 墓（结尾字母 b 不发音！）',
    sentenceAudioUrl: '/audio/u2_l7_2.mp3'
  }),
  makeWord('g5a_u2', 3, 2, 'Lesson 7', IMG, {
    id: 'u2_their', en: 'their', zh: '他/她/它们的', syllables: 'th · eir', phonetic: '/ðeə(r)/', emoji: '👨‍👩‍👧',
    simpleClue: 'Belonging to them',
    exampleSentence: 'People mostly visit their family tomb in spring.',
    exampleZh: '人们大多在春天扫墓祭祖。',
    distractors: ['here', 'any'], usageTip: '💡 their = 他们的（th-e-i-r，不要和 there 混淆！）',
    sentenceAudioUrl: '/audio/u2_l7_2.mp3'
  }),
  makeWord('g5a_u2', 3, 3, 'Lesson 7', IMG, {
    id: 'u2_national', en: 'national', zh: '国家的；全国的', syllables: 'na · tion · al', phonetic: '/ˈnæʃnəl/', emoji: '🇨🇳',
    simpleClue: 'For the whole country',
    exampleSentence: 'It is a national public holiday across China.',
    exampleZh: '这是全中国的法定公共假日。',
    distractors: ['traditional', 'south'], usageTip: '💡 national = 国家的（nation + al）',
    sentenceAudioUrl: '/audio/u2_l7_3.mp3'
  }),
  makeWord('g5a_u2', 3, 3, 'Lesson 7', IMG, {
    id: 'u2_public', en: 'public', zh: '公共的；公众的', syllables: 'pub · lic', phonetic: '/ˈpʌblɪk/', emoji: '🏛️',
    simpleClue: 'Open to all people (public holiday)',
    exampleSentence: 'It is a national public holiday across China.',
    exampleZh: '这是全中国的法定公共假日。',
    distractors: ['national', 'north'], usageTip: '💡 public holiday = 公共假日（pub + lic）',
    sentenceAudioUrl: '/audio/u2_l7_3.mp3'
  }),
  makeWord('g5a_u2', 3, 3, 'Lesson 7', IMG, {
    id: 'u2_south', en: 'south', zh: '南；南方', syllables: 's · outh', phonetic: '/saʊθ/', emoji: '🧭',
    simpleClue: 'The warm direction opposite north',
    exampleSentence: 'People in the south eat green rice balls and send an email.',
    exampleZh: '南方人吃青团并发送电子邮件分享。',
    distractors: ['north', 'middle'], usageTip: '💡 south = 南方（in the south = 在南方）',
    sentenceAudioUrl: '/audio/u2_l7_4.mp3'
  }),
  makeWord('g5a_u2', 3, 4, 'Lesson 7', IMG, {
    id: 'u2_ball', en: 'ball', zh: '球；团子（青团）', syllables: 'b · all', phonetic: '/bɔːl/', emoji: '🍡',
    simpleClue: 'A round shape (sweet green rice ball!)',
    exampleSentence: 'People in the south eat green rice balls and send an email.',
    exampleZh: '南方人吃青团并发送电子邮件分享。',
    blankAnswer: 'balls', distractors: ['cakes', 'crops'], usageTip: '💡 green rice ball = 青团（b-a-l-l）',
    sentenceAudioUrl: '/audio/u2_l7_4.mp3'
  }),
  makeWord('g5a_u2', 3, 4, 'Lesson 7', IMG, {
    id: 'u2_email', en: 'email', zh: '电子邮件', syllables: 'e · mail', phonetic: '/ˈiːmeɪl/', emoji: '📧',
    simpleClue: 'An electronic letter sent online',
    exampleSentence: 'People in the south eat green rice balls and send an email.',
    exampleZh: '南方人吃青团并发送电子邮件分享。',
    distractors: ['calendar', 'month'], usageTip: '💡 email = 电子邮件（e + mail）',
    sentenceAudioUrl: '/audio/u2_l7_4.mp3'
  }),

  // ==================== LEVEL 4 · LESSON 8 (7 words) ====================
  makeWord('g5a_u2', 4, 1, 'Lesson 8', IMG, {
    id: 'u2_solar_term', en: 'solar term', zh: '节气', spellPrefix: 'solar ', spellTarget: 'term',
    syllables: 'so · lar term', phonetic: '/ˈsəʊlə tɜːm/', emoji: '☀️',
    simpleClue: 'One of the 24 Chinese seasons of nature',
    exampleSentence: 'Each solar term helps farmers grow every crop.',
    exampleZh: '每个节气都帮助农民种植每一种庄稼。',
    distractors: ['calendar', 'moon'], usageTip: '💡 solar term = 节气（24 solar terms = 二十四节气！）',
    sentenceAudioUrl: '/audio/u2_l8_1.mp3'
  }),
  makeWord('g5a_u2', 4, 1, 'Lesson 8', IMG, {
    id: 'u2_crop', en: 'crop', zh: '庄稼；农作物', syllables: 'cr · op', phonetic: '/krɒp/', emoji: '🌾',
    simpleClue: 'Plants like rice and wheat grown in fields',
    exampleSentence: 'Each solar term helps farmers grow every crop.',
    exampleZh: '每个节气都帮助农民种植每一种庄稼。',
    distractors: ['cake', 'ball'], usageTip: '💡 crop = 农作物/庄稼（cr + op）',
    sentenceAudioUrl: '/audio/u2_l8_1.mp3'
  }),
  makeWord('g5a_u2', 4, 2, 'Lesson 8', IMG, {
    id: 'u2_north', en: 'north', zh: '北；北方', syllables: 'n · orth', phonetic: '/nɔːθ/', emoji: '❄️',
    simpleClue: 'The cool direction opposite south',
    exampleSentence: 'In the north, people grow wheat and wait for harvest.',
    exampleZh: '在北方，人们种小麦并等待丰收。',
    distractors: ['south', 'middle'], usageTip: '💡 north = 北方（in the north = 在北方）',
    sentenceAudioUrl: '/audio/u2_l8_2.mp3'
  }),
  makeWord('g5a_u2', 4, 2, 'Lesson 8', IMG, {
    id: 'u2_grow', en: 'grow', zh: '种植；生长', syllables: 'gr · ow', phonetic: '/ɡrəʊ/', emoji: '🌱',
    simpleClue: 'Plant and watch flowers or crops get bigger',
    exampleSentence: 'In the north, people grow wheat and wait for harvest.',
    exampleZh: '在北方，人们种小麦并等待丰收。',
    distractors: ['keep', 'care'], usageTip: '💡 grow = 种植/生长（gr + ow）',
    sentenceAudioUrl: '/audio/u2_l8_2.mp3'
  }),
  makeWord('g5a_u2', 4, 3, 'Lesson 8', IMG, {
    id: 'u2_harvest', en: 'harvest', zh: '丰收；收获', syllables: 'har · vest', phonetic: '/ˈhɑːvɪst/', emoji: '🧺',
    simpleClue: 'Gather ripe food from the fields in autumn',
    exampleSentence: 'After harvest, we keep food fresh and store up grain.',
    exampleZh: '丰收之后，我们保鲜食物并储存粮食。',
    distractors: ['calendar', 'crop'], usageTip: '💡 harvest = 丰收/收获（har + vest）',
    sentenceAudioUrl: '/audio/u2_l8_3.mp3'
  }),
  makeWord('g5a_u2', 4, 3, 'Lesson 8', IMG, {
    id: 'u2_keep', en: 'keep', zh: '保持；保存', syllables: 'k · eep', phonetic: '/kiːp/', emoji: '📦',
    simpleClue: 'Save safely so it stays good',
    exampleSentence: 'After harvest, we keep food fresh and store up grain.',
    exampleZh: '丰收之后，我们保鲜食物并储存粮食。',
    distractors: ['grow', 'care'], usageTip: '💡 keep = 保持/保存（k-e-e-p）',
    sentenceAudioUrl: '/audio/u2_l8_3.mp3'
  }),
  makeWord('g5a_u2', 4, 4, 'Lesson 8', IMG, {
    id: 'u2_store_up', en: 'store up', zh: '储存；积攒', spellTarget: 'store', spellSuffix: ' up',
    syllables: 'st · ore up', phonetic: '/stɔːr ʌp/', emoji: '🏠',
    simpleClue: 'Save extra food for winter',
    exampleSentence: 'After harvest, we keep food fresh and store up grain.',
    exampleZh: '丰收之后，我们保鲜食物并储存粮食。',
    distractors: ['grow', 'care'], usageTip: '💡 store up = 储存/囤积（st + ore + up）',
    sentenceAudioUrl: '/audio/u2_l8_3.mp3'
  })
];

function u2Flight(lesson: string, title: string, s1: string, z1: string, s2: string, z2: string) {
  return {
    flightCode: `LANTERN U2 · ${lesson.toUpperCase()}`,
    fromLabel: '🏮 Courtyard',
    toLabel: '🌕 Moon Sky!',
    windowImageUrl: IMG,
    victoryImageUrl: IMG,
    victoryTitle: title,
    takeoffBadge: '🏮 SKY LANTERNS RISING!',
    takeoffEn: `🌕 “${s1}”`,
    takeoffZh: z1,
    takeoffSpeak: s1,
    cruiseBadge: '✨ FULL MOON & SOLAR TERMS!',
    cruiseEn: `🏮 “${s2}”`,
    cruiseZh: z2,
    cruiseSpeak: s2,
    landingText: 'Festival Complete! 🏮',
    victorySpeak: s2
  };
}

export const UNIT2_LEVELS: EscapeLevelDef[] = [
  {
    id: 1, unitId: 'g5a_u2', lesson: 'Lesson 5', titleEn: 'Mid-Autumn Festival', titleZh: '第1关 · 中秋赏月 (10词)',
    subtitle: 'Mid-Autumn Festival · fifteenth · eighth · month · calendar · usually · middle · moon · cake · any', emoji: '🥮', imageUrl: IMG,
    words: UNIT2_WORDS.filter((w) => w.levelId === 1),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 5 · Part 1', imageUrl: IMG, wordIds: ['u2_mid_autumn', 'u2_fifteenth', 'u2_eighth'], wordsLabel: 'Mid-Autumn · fifteenth · eighth', sentence: 'Mid-Autumn Festival is on the fifteenth day of the eighth month.', sentenceZh: '中秋节在农历八月十五。', sentenceAudioUrl: '/audio/u2_l5_1.mp3', accentColor: '#4ade80', tip: '记住中秋日期：fifteenth（十五）和 eighth（第八）！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 5 · Part 2', imageUrl: IMG, wordIds: ['u2_month', 'u2_calendar'], wordsLabel: 'month · calendar', sentence: 'We check the lunar calendar every month.', sentenceZh: '我们每个月都看农历日历。', sentenceAudioUrl: '/audio/u2_l5_2.mp3', accentColor: '#38bdf8', tip: 'month = 月份，calendar = 日历！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 5 · Part 3', imageUrl: IMG, wordIds: ['u2_usually', 'u2_middle', 'u2_moon'], wordsLabel: 'usually · middle · moon', sentence: 'We usually watch the bright moon in the middle of autumn.', sentenceZh: '我们通常在仲秋赏明月。', sentenceAudioUrl: '/audio/u2_l5_3.mp3', accentColor: '#fbbf24', tip: 'usually = 通常，middle = 中间，moon = 月亮！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 5 · Part 4', imageUrl: IMG, wordIds: ['u2_cake', 'u2_any'], wordsLabel: 'cake · any', sentence: 'Do you have any moon cake to share?', sentenceZh: '你有一些月饼可以分享吗？', sentenceAudioUrl: '/audio/u2_l5_4.mp3', accentColor: '#f472b6', tip: 'cake = 饼/蛋糕，any = 任何/一些！' }
    ],
    safeSentence: { id: 'u2_l5_safe', levelId: 1, lesson: 'Lesson 5', imageUrl: IMG, emoji: '🥮', prompt: '解锁赏月保险箱：我们每个月都看农历日历。', zh: '我们每个月都看农历日历。', fullSentence: 'We check the lunar calendar every month.', tokens: ['We', 'check', 'the lunar calendar', 'every', 'month.'], distractors: ['any'], audioUrl: '/audio/u2_l5_2.mp3' },
    finalSentence: { id: 'u2_l5_final', levelId: 1, lesson: 'Lesson 5', imageUrl: IMG, emoji: '🌕', prompt: '你有一些月饼可以分享吗？', zh: '你有一些月饼可以分享吗？', fullSentence: 'Do you have any moon cake to share?', tokens: ['Do you have', 'any', 'moon cake', 'to', 'share?'], distractors: ['middle'], audioUrl: '/audio/u2_l5_4.mp3' },
    flight: u2Flight('Lesson 5', 'MID-AUTUMN NIGHT! 🌕', 'We usually watch the bright moon in the middle of autumn.', '万盏孔明灯飞向圆月！', 'Do you have any moon cake to share?', '已掌握 Lesson 5 中秋节核心词！')
  },
  {
    id: 2, unitId: 'g5a_u2', lesson: 'Lesson 6', titleEn: 'Double Ninth Festival', titleZh: '第2关 · 重阳敬老 (7词)',
    subtitle: 'Double Ninth Festival · ninth · elder · here · life · something · care', emoji: '🌼', imageUrl: IMG,
    words: UNIT2_WORDS.filter((w) => w.levelId === 2),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 6 · Part 1', imageUrl: IMG, wordIds: ['u2_double_ninth', 'u2_ninth'], wordsLabel: 'Double Ninth · ninth', sentence: 'Double Ninth Festival is on the ninth day of the ninth month.', sentenceZh: '重阳节在农历九月初九。', sentenceAudioUrl: '/audio/u2_l6_1.mp3', accentColor: '#4ade80', tip: 'ninth = 第九（去掉 nine 的 e）！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 6 · Part 2', imageUrl: IMG, wordIds: ['u2_elder', 'u2_here'], wordsLabel: 'elder · here', sentence: 'We show care for every elder here.', sentenceZh: '我们在这里关爱每一位长辈。', sentenceAudioUrl: '/audio/u2_l6_2.mp3', accentColor: '#38bdf8', tip: 'elder = 长辈，here = 这里！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 6 · Part 3', imageUrl: IMG, wordIds: ['u2_life', 'u2_something'], wordsLabel: 'life · something', sentence: 'Let us do something nice for their happy life.', sentenceZh: '让我们为他们幸福的生活做点好事。', sentenceAudioUrl: '/audio/u2_l6_3.mp3', accentColor: '#fbbf24', tip: 'life = 生活（复数 lives），something = 某事！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 6 · Part 4', imageUrl: IMG, wordIds: ['u2_care', 'u2_elder'], wordsLabel: 'care · elder', sentence: 'We show care for every elder here.', sentenceZh: '巩固 care 和 elder！', sentenceAudioUrl: '/audio/u2_l6_2.mp3', accentColor: '#f472b6', tip: 'care = 关爱，elder = 长辈！' }
    ],
    safeSentence: { id: 'u2_l6_safe', levelId: 2, lesson: 'Lesson 6', imageUrl: IMG, emoji: '🌼', prompt: '解锁重阳保险箱：我们在这里关爱每一位长辈。', zh: '我们在这里关爱每一位长辈。', fullSentence: 'We show care for every elder here.', tokens: ['We', 'show care', 'for', 'every elder', 'here.'], distractors: ['ninth'], audioUrl: '/audio/u2_l6_2.mp3' },
    finalSentence: { id: 'u2_l6_final', levelId: 2, lesson: 'Lesson 6', imageUrl: IMG, emoji: '❤️', prompt: '让我们为他们幸福的生活做点好事。', zh: '让我们为他们幸福的生活做点好事。', fullSentence: 'Let us do something nice for their happy life.', tokens: ['Let us', 'do something nice', 'for', 'their happy', 'life.'], distractors: ['here'], audioUrl: '/audio/u2_l6_3.mp3' },
    flight: u2Flight('Lesson 6', 'DOUBLE NINTH CARE! 🌼', 'We show care for every elder here.', '重阳菊花灯升空祈福！', 'Let us do something nice for their happy life.', '已掌握 Lesson 6 全部词汇！')
  },
  {
    id: 3, unitId: 'g5a_u2', lesson: 'Lesson 7', titleEn: 'Tomb-sweeping Day', titleZh: '第3关 · 清明踏青 (10词)',
    subtitle: 'Tomb-sweeping Day · traditional · mostly · tomb · their · national · public · south · ball · email', emoji: '🌿', imageUrl: IMG,
    words: UNIT2_WORDS.filter((w) => w.levelId === 3),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 7 · Part 1', imageUrl: IMG, wordIds: ['u2_tomb_sweeping', 'u2_traditional', 'u2_mostly'], wordsLabel: 'Tomb-sweeping · traditional · mostly', sentence: 'Tomb-sweeping Day is a traditional public holiday.', sentenceZh: '清明节是一个传统的法定节假日。', sentenceAudioUrl: '/audio/u2_l7_1.mp3', accentColor: '#4ade80', tip: 'traditional = 传统的，mostly = 大多！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 7 · Part 2', imageUrl: IMG, wordIds: ['u2_tomb', 'u2_their'], wordsLabel: 'tomb · their', sentence: 'People mostly visit their family tomb in spring.', sentenceZh: '人们大多在春天扫墓祭祖。', sentenceAudioUrl: '/audio/u2_l7_2.mp3', accentColor: '#38bdf8', tip: 'tomb = 墓（b 不发音），their = 他们的！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 7 · Part 3', imageUrl: IMG, wordIds: ['u2_national', 'u2_public', 'u2_south'], wordsLabel: 'national · public · south', sentence: 'It is a national public holiday across China.', sentenceZh: '这是全中国的法定公共假日。', sentenceAudioUrl: '/audio/u2_l7_3.mp3', accentColor: '#fbbf24', tip: 'national = 国家的，public = 公共的，south = 南方！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 7 · Part 4', imageUrl: IMG, wordIds: ['u2_ball', 'u2_email'], wordsLabel: 'ball · email', sentence: 'People in the south eat green rice balls and send an email.', sentenceZh: '南方人吃青团并发送电子邮件分享。', sentenceAudioUrl: '/audio/u2_l7_4.mp3', accentColor: '#f472b6', tip: 'ball = 团子/球，email = 电子邮件！' }
    ],
    safeSentence: { id: 'u2_l7_safe', levelId: 3, lesson: 'Lesson 7', imageUrl: IMG, emoji: '🌿', prompt: '解锁清明保险箱：清明节是一个传统的法定节假日。', zh: '清明节是一个传统的法定节假日。', fullSentence: 'Tomb-sweeping Day is a traditional public holiday.', tokens: ['Tomb-sweeping Day', 'is', 'a traditional', 'public', 'holiday.'], distractors: ['south'], audioUrl: '/audio/u2_l7_1.mp3' },
    finalSentence: { id: 'u2_l7_final', levelId: 3, lesson: 'Lesson 7', imageUrl: IMG, emoji: '🍡', prompt: '人们大多在春天扫墓祭祖。', zh: '人们大多在春天扫墓祭祖。', fullSentence: 'People mostly visit their family tomb in spring.', tokens: ['People', 'mostly', 'visit', 'their family tomb', 'in spring.'], distractors: ['email'], audioUrl: '/audio/u2_l7_2.mp3' },
    flight: u2Flight('Lesson 7', 'SPRING MEMORY! 🌿', 'Tomb-sweeping Day is a traditional public holiday.', '春风送灯，清明节关卡完成！', 'It is a national public holiday across China.', '已掌握 Lesson 7 全部词汇！')
  },
  {
    id: 4, unitId: 'g5a_u2', lesson: 'Lesson 8', titleEn: '24 Solar Terms', titleZh: '第4关 · 二十四节气 (7词)',
    subtitle: 'solar term · crop · north · grow · harvest · keep · store up', emoji: '🌾', imageUrl: IMG,
    words: UNIT2_WORDS.filter((w) => w.levelId === 4),
    clues: [
      { id: 'clue_l15', chapter: 1, unlockAtPercent: 0, lesson: 'Lesson 8 · Part 1', imageUrl: IMG, wordIds: ['u2_solar_term', 'u2_crop'], wordsLabel: 'solar term · crop', sentence: 'Each solar term helps farmers grow every crop.', sentenceZh: '每个节气都帮助农民种植每一种庄稼。', sentenceAudioUrl: '/audio/u2_l8_1.mp3', accentColor: '#4ade80', tip: 'solar term = 节气，crop = 庄稼！' },
      { id: 'clue_l16', chapter: 2, unlockAtPercent: 25, lesson: 'Lesson 8 · Part 2', imageUrl: IMG, wordIds: ['u2_north', 'u2_grow'], wordsLabel: 'north · grow', sentence: 'In the north, people grow wheat and wait for harvest.', sentenceZh: '在北方，人们种小麦并等待丰收。', sentenceAudioUrl: '/audio/u2_l8_2.mp3', accentColor: '#38bdf8', tip: 'north = 北方，grow = 种植/生长！' },
      { id: 'clue_l17', chapter: 3, unlockAtPercent: 50, lesson: 'Lesson 8 · Part 3', imageUrl: IMG, wordIds: ['u2_harvest', 'u2_keep'], wordsLabel: 'harvest · keep', sentence: 'After harvest, we keep food fresh and store up grain.', sentenceZh: '丰收之后，我们保鲜食物并储存粮食。', sentenceAudioUrl: '/audio/u2_l8_3.mp3', accentColor: '#fbbf24', tip: 'harvest = 丰收，keep = 保存！' },
      { id: 'clue_l18', chapter: 4, unlockAtPercent: 75, lesson: 'Lesson 8 · Part 4', imageUrl: IMG, wordIds: ['u2_store_up', 'u2_harvest'], wordsLabel: 'store up · harvest', sentence: 'After harvest, we keep food fresh and store up grain.', sentenceZh: '巩固 store up（储存）和 harvest（丰收）！', sentenceAudioUrl: '/audio/u2_l8_3.mp3', accentColor: '#f472b6', tip: 'store up = 储存，harvest = 丰收！' }
    ],
    safeSentence: { id: 'u2_l8_safe', levelId: 4, lesson: 'Lesson 8', imageUrl: IMG, emoji: '🌾', prompt: '解锁节气保险箱：每个节气都帮助农民种植每一种庄稼。', zh: '每个节气都帮助农民种植每一种庄稼。', fullSentence: 'Each solar term helps farmers grow every crop.', tokens: ['Each solar term', 'helps farmers', 'grow', 'every', 'crop.'], distractors: ['north'], audioUrl: '/audio/u2_l8_1.mp3' },
    finalSentence: { id: 'u2_l8_final', levelId: 4, lesson: 'Lesson 8', imageUrl: IMG, emoji: '🧺', prompt: '丰收之后，我们保鲜食物并储存粮食。', zh: '丰收之后，我们保鲜食物并储存粮食。', fullSentence: 'After harvest, we keep food fresh and store up grain.', tokens: ['After harvest,', 'we keep food fresh', 'and', 'store up', 'grain.'], distractors: ['south'], audioUrl: '/audio/u2_l8_3.mp3' },
    flight: u2Flight('Lesson 8', 'SOLAR TERM MASTER! 🌾', 'Each solar term helps farmers grow every crop.', '二十四节气罗盘全部点亮！', 'After harvest, we keep food fresh and store up grain.', '恭喜通关 Unit 2 全部 34 个传统节日与节气词汇！')
  }
];

export const UNIT2_DEF: CurriculumUnitDef = {
  id: 'g5a_u2',
  gradeLabel: '北京版五上',
  unitLabel: 'Unit 2',
  shortTitleZh: 'Unit 2 · 节日节气 (34词)',
  titleEn: 'Traditional Festivals',
  titleZh: '第二单元 · 传统节日与文化',
  heroTitleHtml: 'LANTERN<br />FESTIVAL!',
  heroSub: 'Light floating sky lanterns on the ancient Solar-Term Wheel, unlock the Festival Pavilion, and master all 34 Unit 2 words!',
  badgeText: 'GRADE 5 · UNIT 2 FESTIVALS',
  emoji: '🏮',
  mode: 'lanterns',
  destinationName: 'Moon Sky',
  passName: 'Moon Seal',
  tools: UNIT2_TOOLS,
  layerNames: ['Season 1 · Spring', 'Season 2 · Summer', 'Season 3 · Autumn', 'Season 4 · Winter'],
  guardName: '🏮 Night Watchman',
  guardApproachLines: [
    { text: 'Night watch! Who is lighting LANTERNS?', speak: 'Who is lighting lanterns?' },
    { text: 'Check the garden before the FULL MOON!', speak: 'Check the garden before the full moon!' }
  ],
  guardLeaveLines: [
    { text: 'All quiet in the lantern courtyard.', speak: 'All quiet in the lantern courtyard.' },
    { text: 'Moving to the moon pavilion.', speak: 'Moving to the moon pavilion.' }
  ],
  words: UNIT2_WORDS,
  levels: UNIT2_LEVELS
};
