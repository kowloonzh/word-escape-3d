export interface UnitWord {
  id: string;
  en: string;
  spellTarget: string;
  syllables: string;
  phonetic: string;
  emoji: string;
  imageUrl: string;
  lesson: string;
  simpleClue: string;
  /** Full textbook context sentence */
  exampleSentence: string;
  /** Stage 2 sentence with blank */
  blankSentence: string;
  /** Correct answer for Stage 2 blank (usually same as en) */
  blankAnswer: string;
  /** Distractors for Stage 1 & Stage 2 */
  distractors: [string, string];
  /** Simple Grade 3-5 usage tip shown if child picks a wrong distractor */
  usageTip: string;
  /** Letter positions after which to draw a syllable dot in spelling slots (e.g. [3] for pan·da) */
  syllableBreaks?: number[];
}

export interface UnitSentence {
  id: string;
  lesson: string;
  imageUrl: string;
  emoji: string;
  prompt: string;
  fullSentence: string;
  tokens: string[];
  distractors: string[];
}

export const UNIT5_WORDS: UnitWord[] = [
  {
    id: 'panda',
    en: 'panda',
    spellTarget: 'panda',
    syllables: 'pan · da',
    phonetic: '/ˈpændə/',
    emoji: '🐼',
    imageUrl: '/art/scene-panda.jpg',
    lesson: 'Lesson 15',
    simpleClue: 'Cute black-and-white bear in Chengdu',
    exampleSentence: 'We will see the pandas in Chengdu.',
    blankSentence: 'We will see the ______s in Chengdu.',
    blankAnswer: 'panda',
    distractors: ['plane', 'plan'],
    usageTip: 'Tip: "panda" is the cute black-and-white bear! "plane" flies in the sky.',
    syllableBreaks: [3]
  },
  {
    id: 'chengdu',
    en: 'Chengdu',
    spellTarget: 'chengdu',
    syllables: 'Cheng · du',
    phonetic: '/ˌtʃeŋˈduː/',
    emoji: '🏙️',
    imageUrl: '/art/scene-panda.jpg',
    lesson: 'Lesson 15',
    simpleClue: 'Famous panda city in China',
    exampleSentence: 'We will see the pandas in Chengdu.',
    blankSentence: 'We will see the pandas in ______.',
    blankAnswer: 'Chengdu',
    distractors: ['Beijing', 'London'],
    usageTip: 'Tip: Pandas live in Chengdu! Look at the Lesson 15 city name.',
    syllableBreaks: [5]
  },
  {
    id: 'plane',
    en: 'plane',
    spellTarget: 'plane',
    syllables: 'p · la · ne',
    phonetic: '/pleɪn/',
    emoji: '✈️',
    imageUrl: '/art/scene-plane.jpg',
    lesson: 'Lesson 16',
    simpleClue: 'It flies high in the sky',
    exampleSentence: 'Are we going there by plane?',
    blankSentence: 'Are we going there by ______?',
    blankAnswer: 'plane',
    distractors: ['plan', 'train'],
    usageTip: 'Tip: "by plane" = fly in the sky! ("plan" has no "e" and means a trip idea.)',
    syllableBreaks: [2]
  },
  {
    id: 'there',
    en: 'there',
    spellTarget: 'there',
    syllables: 'th · ere',
    phonetic: '/ðeə(r)/',
    emoji: '👉',
    imageUrl: '/art/scene-plane.jpg',
    lesson: 'Lesson 16',
    simpleClue: 'In that place (not here)',
    exampleSentence: 'Are we going there by plane?',
    blankSentence: 'Are we going ______ by plane?',
    blankAnswer: 'there',
    distractors: ['here', 'where'],
    usageTip: 'Tip: "going there" means going to that far city (Chengdu), not "here"!',
    syllableBreaks: [2]
  },
  {
    id: 'trip',
    en: 'trip',
    spellTarget: 'trip',
    syllables: 'tr · ip',
    phonetic: '/trɪp/',
    emoji: '🎒',
    imageUrl: '/art/scene-trip.jpg',
    lesson: 'Lesson 17',
    simpleClue: 'A fun visit to a new place',
    exampleSentence: 'We will have a one-day trip around Chengdu.',
    blankSentence: 'We will have a one-day ______ around Chengdu.',
    blankAnswer: 'trip',
    distractors: ['train', 'plan'],
    usageTip: 'Tip: "have a one-day trip" = go out and play for one day!',
    syllableBreaks: [2]
  },
  {
    id: 'around',
    en: 'around',
    spellTarget: 'around',
    syllables: 'a · round',
    phonetic: '/əˈraʊnd/',
    emoji: '🗺️',
    imageUrl: '/art/scene-trip.jpg',
    lesson: 'Lesson 17',
    simpleClue: 'From place to place in a city',
    exampleSentence: 'We will have a one-day trip around Chengdu.',
    blankSentence: 'We will have a one-day trip ______ Chengdu.',
    blankAnswer: 'around',
    distractors: ['about', 'under'],
    usageTip: 'Tip: "around Chengdu" = visiting different places all over the city!',
    syllableBreaks: [1]
  },
  {
    id: 'travel',
    en: 'travel',
    spellTarget: 'travel',
    syllables: 'tra · vel',
    phonetic: '/ˈtrævl/',
    emoji: '🌍',
    imageUrl: '/art/scene-plan.jpg',
    lesson: 'Lesson 18',
    simpleClue: 'Go to visit new cities',
    exampleSentence: 'What a nice travel plan!',
    blankSentence: 'What a nice ______ plan!',
    blankAnswer: 'travel',
    distractors: ['train', 'table'],
    usageTip: 'Tip: "travel plan" = a plan to travel and visit fun places!',
    syllableBreaks: [3]
  },
  {
    id: 'plan',
    en: 'plan',
    spellTarget: 'plan',
    syllables: 'pl · an',
    phonetic: '/plæn/',
    emoji: '📝',
    imageUrl: '/art/scene-plan.jpg',
    lesson: 'Lesson 18',
    simpleClue: 'Your list of ideas for a trip',
    exampleSentence: 'What a nice travel plan!',
    blankSentence: 'What a nice travel ______!',
    blankAnswer: 'plan',
    distractors: ['plane', 'panda'],
    usageTip: 'Tip: "travel plan" = your trip list (no "e" at the end — "plane" flies!).',
    syllableBreaks: [2]
  }
];

export const UNIT5_SENTENCES: UnitSentence[] = [
  {
    id: 's1',
    lesson: 'Lesson 15',
    imageUrl: '/art/scene-panda.jpg',
    emoji: '🐼',
    prompt: 'Build our Chengdu plan: We are going to see pandas!',
    fullSentence: 'We will see the pandas in Chengdu.',
    tokens: ['We', 'will', 'see', 'the pandas', 'in Chengdu.'],
    distractors: ['by']
  },
  {
    id: 's2',
    lesson: 'Lesson 16',
    imageUrl: '/art/scene-plane.jpg',
    emoji: '✈️',
    prompt: 'Ask the pilot: Do we fly to Chengdu?',
    fullSentence: 'Are we going there by plane?',
    tokens: ['Are', 'we', 'going', 'there', 'by plane?'],
    distractors: ['will']
  },
  {
    id: 's3',
    lesson: 'Lesson 17',
    imageUrl: '/art/scene-trip.jpg',
    emoji: '🗺️',
    prompt: 'Tell the team about our 1-day tour in Chengdu!',
    fullSentence: 'We will have a one-day trip around Chengdu.',
    tokens: ['We', 'will', 'have', 'a one-day trip', 'around Chengdu.'],
    distractors: ['plane']
  },
  {
    id: 's4',
    lesson: 'Lesson 18',
    imageUrl: '/art/scene-plan.jpg',
    emoji: '⭐',
    prompt: 'Cheer for our awesome trip plan to unlock the flight!',
    fullSentence: 'What a nice travel plan!',
    tokens: ['What', 'a', 'nice', 'travel', 'plan!'],
    distractors: ['How']
  }
];
