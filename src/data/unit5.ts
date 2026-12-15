export interface UnitWord {
  id: string;
  chapter: 1 | 2 | 3 | 4;
  en: string;
  zh: string;
  spellTarget: string;
  syllables: string;
  phonetic: string;
  emoji: string;
  imageUrl: string;
  lesson: string;
  simpleClue: string;
  /** Full textbook context sentence */
  exampleSentence: string;
  /** Chinese meaning of the example sentence (shown in early stages, fades later) */
  exampleZh: string;
  /** Stage 2 sentence with blank */
  blankSentence: string;
  /** Correct answer for Stage 2 blank (usually same as en) */
  blankAnswer: string;
  /** Distractors for Stage 1 & Stage 2 */
  distractors: [string, string];
  /** Clear bilingual usage tip shown if child picks a wrong distractor */
  usageTip: string;
  /** Letter indices left blank in Stage 3 Half-Spell (gentle bridge to full spelling!) */
  partialMask: number[];
  /** Letter positions after which to draw a syllable dot in spelling slots (e.g. [3] for pan·da) */
  syllableBreaks?: number[];
}

export interface UnitSentence {
  id: string;
  chapter: 1 | 2 | 3 | 4;
  lesson: string;
  imageUrl: string;
  emoji: string;
  prompt: string;
  zh: string;
  fullSentence: string;
  tokens: string[];
  distractors: string[];
}

export const UNIT5_WORDS: UnitWord[] = [
  {
    id: 'panda',
    chapter: 1,
    en: 'panda',
    zh: '熊猫',
    spellTarget: 'panda',
    syllables: 'pan · da',
    phonetic: '/ˈpændə/',
    emoji: '🐼',
    imageUrl: '/art/scene-panda.jpg',
    lesson: 'Lesson 15',
    simpleClue: 'Cute black-and-white bear in Chengdu',
    exampleSentence: 'We will see the pandas in Chengdu.',
    exampleZh: '我们将在成都看熊猫。',
    blankSentence: 'We will see the ______s in Chengdu.',
    blankAnswer: 'panda',
    distractors: ['plane', 'plan'],
    usageTip: '💡 panda = 熊猫（看图里的黑白小熊！）；plane = 飞机',
    partialMask: [1, 4],
    syllableBreaks: [3]
  },
  {
    id: 'chengdu',
    chapter: 1,
    en: 'Chengdu',
    zh: '成都',
    spellTarget: 'chengdu',
    syllables: 'Cheng · du',
    phonetic: '/ˌtʃeŋˈduː/',
    emoji: '🏙️',
    imageUrl: '/art/scene-panda.jpg',
    lesson: 'Lesson 15',
    simpleClue: 'Famous panda city in China',
    exampleSentence: 'We will see the pandas in Chengdu.',
    exampleZh: '我们将在成都看熊猫。',
    blankSentence: 'We will see the pandas in ______.',
    blankAnswer: 'Chengdu',
    distractors: ['Beijing', 'London'],
    usageTip: '💡 Chengdu = 成都（大熊猫的家乡！）',
    partialMask: [4, 6],
    syllableBreaks: [5]
  },
  {
    id: 'there',
    chapter: 2,
    en: 'there',
    zh: '那里；去那里',
    spellTarget: 'there',
    syllables: 'th · ere',
    phonetic: '/ðeə(r)/',
    emoji: '👉',
    imageUrl: '/art/scene-plane.jpg',
    lesson: 'Lesson 16',
    simpleClue: 'In that place (not here)',
    exampleSentence: 'Are we going there by plane?',
    exampleZh: '我们坐飞机去那里吗？',
    blankSentence: 'Are we going ______ by plane?',
    blankAnswer: 'there',
    distractors: ['here', 'where'],
    usageTip: '💡 going there = 去那里（成都）；here = 这里',
    partialMask: [2, 4],
    syllableBreaks: [2]
  },
  {
    id: 'plane',
    chapter: 2,
    en: 'plane',
    zh: '飞机',
    spellTarget: 'plane',
    syllables: 'pl · ane',
    phonetic: '/pleɪn/',
    emoji: '✈️',
    imageUrl: '/art/scene-plane.jpg',
    lesson: 'Lesson 16',
    simpleClue: 'It flies high in the sky',
    exampleSentence: 'Are we going there by plane?',
    exampleZh: '我们坐飞机去那里吗？',
    blankSentence: 'Are we going there by ______?',
    blankAnswer: 'plane',
    distractors: ['plan', 'train'],
    usageTip: '💡 by plane = 乘飞机（结尾有 e）；plan = 计划（没有 e）',
    partialMask: [2, 4],
    syllableBreaks: [2]
  },
  {
    id: 'trip',
    chapter: 3,
    en: 'trip',
    zh: '旅行；短途出游',
    spellTarget: 'trip',
    syllables: 'tr · ip',
    phonetic: '/trɪp/',
    emoji: '🎒',
    imageUrl: '/art/scene-trip.jpg',
    lesson: 'Lesson 17',
    simpleClue: 'A fun visit to a new place',
    exampleSentence: 'We will have a one-day trip around Chengdu.',
    exampleZh: '我们将在成都进行一次一日游。',
    blankSentence: 'We will have a one-day ______ around Chengdu.',
    blankAnswer: 'trip',
    distractors: ['train', 'plan'],
    usageTip: '💡 one-day trip = 一日游（trip 表示短途旅行/出游）',
    partialMask: [2, 3],
    syllableBreaks: [2]
  },
  {
    id: 'around',
    chapter: 3,
    en: 'around',
    zh: '围绕；在……周围',
    spellTarget: 'around',
    syllables: 'a · round',
    phonetic: '/əˈraʊnd/',
    emoji: '🗺️',
    imageUrl: '/art/scene-trip.jpg',
    lesson: 'Lesson 17',
    simpleClue: 'From place to place in a city',
    exampleSentence: 'We will have a one-day trip around Chengdu.',
    exampleZh: '我们将在成都进行一次一日游。',
    blankSentence: 'We will have a one-day trip ______ Chengdu.',
    blankAnswer: 'around',
    distractors: ['about', 'under'],
    usageTip: '💡 around Chengdu = 游览成都各处（around = 围绕/各处）',
    partialMask: [1, 3],
    syllableBreaks: [1]
  },
  {
    id: 'travel',
    chapter: 4,
    en: 'travel',
    zh: '旅行；游历',
    spellTarget: 'travel',
    syllables: 'tra · vel',
    phonetic: '/ˈtrævl/',
    emoji: '🌍',
    imageUrl: '/art/scene-plan.jpg',
    lesson: 'Lesson 18',
    simpleClue: 'Go to visit new cities',
    exampleSentence: 'What a nice travel plan!',
    exampleZh: '多棒的旅行计划啊！',
    blankSentence: 'What a nice ______ plan!',
    blankAnswer: 'travel',
    distractors: ['train', 'table'],
    usageTip: '💡 travel plan = 旅行计划（travel = 旅行，table = 桌子）',
    partialMask: [2, 4],
    syllableBreaks: [3]
  },
  {
    id: 'plan',
    chapter: 4,
    en: 'plan',
    zh: '计划',
    spellTarget: 'plan',
    syllables: 'pl · an',
    phonetic: '/plæn/',
    emoji: '📝',
    imageUrl: '/art/scene-plan.jpg',
    lesson: 'Lesson 18',
    simpleClue: 'Your list of ideas for a trip',
    exampleSentence: 'What a nice travel plan!',
    exampleZh: '多棒的旅行计划啊！',
    blankSentence: 'What a nice travel ______!',
    blankAnswer: 'plan',
    distractors: ['plane', 'panda'],
    usageTip: '💡 travel plan = 旅行计划（plan 结尾没有 e，plane 才是飞机！）',
    partialMask: [2, 3],
    syllableBreaks: [2]
  }
];

export const UNIT5_SENTENCES: UnitSentence[] = [
  {
    id: 's1',
    chapter: 1,
    lesson: 'Lesson 15',
    imageUrl: '/art/scene-panda.jpg',
    emoji: '🐼',
    prompt: 'Build our Chengdu sentence: 我们将在成都看熊猫。',
    zh: '我们将在成都看熊猫。',
    fullSentence: 'We will see the pandas in Chengdu.',
    tokens: ['We', 'will', 'see', 'the pandas', 'in Chengdu.'],
    distractors: ['by']
  },
  {
    id: 's2',
    chapter: 2,
    lesson: 'Lesson 16',
    imageUrl: '/art/scene-plane.jpg',
    emoji: '✈️',
    prompt: 'Ask the question: 我们坐飞机去那里吗？',
    zh: '我们坐飞机去那里吗？',
    fullSentence: 'Are we going there by plane?',
    tokens: ['Are', 'we', 'going', 'there', 'by plane?'],
    distractors: ['will']
  },
  {
    id: 's3',
    chapter: 3,
    lesson: 'Lesson 17',
    imageUrl: '/art/scene-trip.jpg',
    emoji: '🗺️',
    prompt: 'Tell our tour plan: 我们将在成都进行一次一日游。',
    zh: '我们将在成都进行一次一日游。',
    fullSentence: 'We will have a one-day trip around Chengdu.',
    tokens: ['We', 'will', 'have', 'a one-day trip', 'around Chengdu.'],
    distractors: ['plane']
  },
  {
    id: 's4',
    chapter: 4,
    lesson: 'Lesson 18',
    imageUrl: '/art/scene-plan.jpg',
    emoji: '⭐',
    prompt: 'Cheer for our trip to unlock the plane: 多棒的旅行计划啊！',
    zh: '多棒的旅行计划啊！',
    fullSentence: 'What a nice travel plan!',
    tokens: ['What', 'a', 'nice', 'travel', 'plan!'],
    distractors: ['How']
  }
];
