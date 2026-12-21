// 4-Stage Progressive Spaced-Repetition English Engine (Replaces Video Ads!)
// Stage 1: First Meet (3s Illustrated Scene Card + Syllables + Listen & Match)
// Stage 2: Usage Scene (Fill in the blank in real Unit 5 context sentence)
// Stage 3: Active Spelling (Listen + Scene -> Type/Tap every letter A-Z)
// Stage 4: Voice / Master Recall (Speak into Mic OR Sentence Mastery)

import type { BoostRewardType, WordChallengePayload, WordStage } from '../../shared/protocol.js';
import {
  ALL_UNITS,
  ALL_WORDS,
  findWordById,
  getUnitDef,
  getUnitLevelDef,
  type LevelId,
  type UnitId,
  type UnitSentence,
  type UnitWord
} from '../data/curriculum.js';

export interface WordProgress {
  wordId: string;
  stage: WordStage;
  masteredCount: number;
  mistakes: number;
  lastSeenAt: number;
  /** True when the kid missed or needed a hint during dictation — logged to 📕 错词本! */
  needsDictation?: boolean;
  /** Count of clean first-try independent dictation passes */
  dictationPasses?: number;
}

export interface DictationExamSummary {
  unitId: UnitId;
  levelId: LevelId;
  total: number;
  firstTryPassedIds: string[];
  missedIds: string[];
  /** Words passed using 💡 Hint without typing a wrong letter (semi-mastered, gentler badge!) */
  hintOnlyIds: string[];
}

export interface DictationDrillSummary {
  label: string;
  total: number;
  passedCount: number;
  missedIds: string[];
  completedAt: number;
}

const STORAGE_KEY = 'word_escape_3d_learning_v1';
const LEGACY_STORAGE_KEY = 'escape_to_chengdu_learning_v1';
const CROSS_REVIEW_KEY = 'word_escape_3d_cross_review_v1';
const VALID_WORD_IDS = new Set(ALL_WORDS.map((w) => w.id));

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function buildLetterPad(word: string, padSize = 10): string[] {
  const set = new Set<string>(word.toLowerCase().split(''));
  const pool = ['a', 'e', 'i', 'o', 'u', 'n', 'r', 't', 'l', 'p', 'd', 'c', 'h', 'g', 'v'];
  for (const ch of shuffle(pool)) {
    if (set.size >= padSize) break;
    set.add(ch);
  }
  return shuffle(Array.from(set));
}

function getExpectedSpellLetters(word: UnitWord, stage: WordStage): string[] {
  if (stage === 3 && word.partialMask.length > 0) {
    return word.partialMask.map((idx) => word.spellTarget[idx].toLowerCase());
  }
  return word.spellTarget.toLowerCase().split('');
}

function getDisplaySpellTarget(word: UnitWord): string {
  let core = word.en;
  if (word.spellPrefix && core.toLowerCase().startsWith(word.spellPrefix.toLowerCase())) {
    core = core.slice(word.spellPrefix.length);
  }
  if (word.spellSuffix && core.toLowerCase().endsWith(word.spellSuffix.toLowerCase())) {
    core = core.slice(0, core.length - word.spellSuffix.length);
  }
  const lettersOnly = core.replace(/[^a-zA-Z]/g, '');
  if (lettersOnly.length === word.spellTarget.length && lettersOnly.toLowerCase() === word.spellTarget.toLowerCase()) {
    return lettersOnly;
  }
  return word.spellTarget.toLowerCase();
}

function getExpectedDisplayLetters(word: UnitWord, stage: WordStage): string[] {
  const disp = getDisplaySpellTarget(word);
  if (stage === 3 && word.partialMask.length > 0) {
    return word.partialMask.map((idx) => disp[idx]);
  }
  return disp.split('');
}

function getPrefilledSlots(word: UnitWord, stage: WordStage): (string | null)[] | undefined {
  if (stage !== 3 || word.partialMask.length === 0) return undefined;
  const disp = getDisplaySpellTarget(word);
  const blanks = new Set(word.partialMask);
  return disp.split('').map((ch, idx) => (blanks.has(idx) ? null : ch));
}

function buildStageOptions(word: UnitWord, stage: WordStage): string[] {
  if (stage === 1) return shuffle([word.en, word.distractors[0], word.distractors[1]]);
  if (stage === 2) return shuffle([word.blankAnswer, word.distractors[0], word.distractors[1]]);
  if (stage === 3) return buildLetterPad(getExpectedSpellLetters(word, 3).join(''), 8);
  return buildLetterPad(word.spellTarget, 10);
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeClipKey(s: string): string {
  return s.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
}

const CLIP_MAP: Record<string, string> = {
  // Base Unit 5 legacy, guard & flight cutscene clips
  'we will see the pandas in chengdu': '/audio/s1.mp3',
  'are we going there by plane': '/audio/s2.mp3',
  'we will have a one-day trip around chengdu': '/audio/s3.mp3',
  'what a nice travel plan': '/audio/s4.mp3',
  'who is going there? no trip for you': '/audio/g1.mp3',
  'is there a secret travel plan': '/audio/g2.mp3',
  'no plane and no panda trip today': '/audio/g3.mp3',
  'all quiet. no plane, no panda here': '/audio/g4.mp3',
  'no travel plan in this room': '/audio/g5.mp3',
  // Unit 6 Security Drone voice lines
  'who is fixing the world map': '/audio/u6_g1.mp3',
  'is there a secret world report': '/audio/u6_g2.mp3',
  'no climbing the clock tower after closing time': '/audio/u6_g3.mp3',
  'all quiet in this landmark hall': '/audio/u6_g4.mp3',
  'moving to the next city': '/audio/u6_g5.mp3'
};

// Automatically register ALL primary school units' words & sentences into CLIP_MAP!
for (const w of ALL_WORDS) {
  CLIP_MAP[normalizeClipKey(w.en)] = w.audioUrl;
  CLIP_MAP[normalizeClipKey(w.exampleSentence)] = w.sentenceAudioUrl;
}
for (const unit of ALL_UNITS) {
  if (unit.id !== 'g5a_u5' && unit.id !== 'g5a_u6') {
    [...unit.guardApproachLines, ...unit.guardLeaveLines].forEach((g, idx) => {
      CLIP_MAP[normalizeClipKey(g.speak)] = `/audio/${unit.id}_g${idx + 1}.mp3`;
    });
  }
  for (const lv of unit.levels) {
    for (const c of lv.clues) {
      CLIP_MAP[normalizeClipKey(c.sentence)] = c.sentenceAudioUrl;
    }
    CLIP_MAP[normalizeClipKey(lv.safeSentence.fullSentence)] = lv.safeSentence.audioUrl;
    CLIP_MAP[normalizeClipKey(lv.finalSentence.fullSentence)] = lv.finalSentence.audioUrl;
  }
}

export function resolveAudioUrls(text: string): string[] {
  const raw = text.trim();
  if (!raw) return [];
  const fullKey = normalizeClipKey(raw);
  if (CLIP_MAP[fullKey]) return [CLIP_MAP[fullKey]];

  // Segment combined utterances (e.g. "word. Sentence.", "Washington, D. C. Sentence.",
  // "Washington, D. C.. Sentence.", or words with multi-sentence examples) using
  // shortest-path matching over CLIP_MAP keys so abbreviations like "D. C." never break.
  const cuts: number[] = [0];
  const sepRe = /[.!?]+\s+/g;
  let m: RegExpExecArray | null;
  while ((m = sepRe.exec(raw)) !== null) {
    cuts.push(m.index + m[0].length);
  }
  if (cuts[cuts.length - 1] !== raw.length) {
    cuts.push(raw.length);
  }

  const n = cuts.length;
  const dp: (string[] | null)[] = new Array(n).fill(null);
  dp[0] = [];
  for (let i = 0; i < n - 1; i++) {
    const prefixUrls = dp[i];
    if (!prefixUrls) continue;
    for (let j = n - 1; j > i; j--) {
      const slice = raw.slice(cuts[i], cuts[j]);
      const url = CLIP_MAP[normalizeClipKey(slice)];
      if (!url) continue;
      const cand = [...prefixUrls, url];
      if (!dp[j] || cand.length < dp[j]!.length) {
        dp[j] = cand;
      }
    }
  }
  if (dp[n - 1] && dp[n - 1]!.length > 0) {
    return dp[n - 1]!;
  }
  return [];
}

export class SpeechController {
  private voice: SpeechSynthesisVoice | null = null;
  private lastAmbientAt = 0;
  private audioEl: HTMLAudioElement | null = null;
  private playSeq = 0;
  private playingAudio = false;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const pick = () => {
        const list = window.speechSynthesis.getVoices();
        this.voice =
          list.find((v) => v.lang === 'en-US' && /Samantha|Google|Aria|Jenny|Microsoft/i.test(v.name)) ||
          list.find((v) => v.lang.startsWith('en-US')) ||
          list.find((v) => v.lang.startsWith('en-GB')) ||
          list.find((v) => v.lang.startsWith('en')) ||
          null;
      };
      pick();
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
    }
    return this.audioEl;
  }

  private playUrlSequence(urls: string[], seq: number, fallbackText: string, rate: number): void {
    const audio = this.ensureAudio();
    if (!audio || urls.length === 0) {
      this.speakViaBrowserTts(fallbackText, rate);
      return;
    }

    let idx = 0;
    const playNext = () => {
      if (this.muted || seq !== this.playSeq) {
        this.playingAudio = false;
        return;
      }
      if (idx >= urls.length) {
        this.playingAudio = false;
        return;
      }
      const url = urls[idx++];
      this.playingAudio = true;
      audio.onended = () => playNext();
      audio.onerror = () => {
        this.playingAudio = false;
        if (seq === this.playSeq) this.speakViaBrowserTts(fallbackText, rate);
      };
      audio.src = url;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          this.playingAudio = false;
          if (seq === this.playSeq) this.speakViaBrowserTts(fallbackText, rate);
        });
      }
    };
    playNext();
  }

  private speakViaBrowserTts(text: string, rate: number): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.voice?.lang || 'en-US';
      if (this.voice) u.voice = this.voice;
      u.rate = rate;
      u.pitch = 1.02;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }

  public stop(): void {
    this.playSeq += 1;
    this.playingAudio = false;
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.onended = null;
        this.audioEl.onerror = null;
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public speak(text: string, rate = 0.84): void {
    if (this.muted || typeof window === 'undefined') return;
    this.stop();
    const seq = this.playSeq;
    const urls = resolveAudioUrls(text);
    if (urls.length > 0) {
      this.playUrlSequence(urls, seq, text, rate);
    } else {
      this.speakViaBrowserTts(text, rate);
    }
  }

  /** Gentle in-world speech for dug loot / guard lines without interrupting active speech */
  public speakAmbient(text: string, rate = 0.84, minGapMs = 1400): void {
    if (this.muted || typeof window === 'undefined') return;
    const now = performance.now();
    if (now - this.lastAmbientAt < minGapMs) return;
    if (this.playingAudio) return;
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) return;
    this.lastAmbientAt = now;

    const urls = resolveAudioUrls(text);
    if (urls.length > 0) {
      const seq = ++this.playSeq;
      this.playUrlSequence(urls, seq, text, rate);
    } else {
      this.speakViaBrowserTts(text, rate);
    }
  }

  public supportsMic(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  public listenOnce(onResult: (transcript: string) => void, onEnd: () => void): (() => void) | null {
    if (!this.supportsMic()) return null;
    const w = window as unknown as Record<
      string,
      new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      }
    >;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return null;

    let cancelled = false;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      if (cancelled) return;
      const res = e.results[0];
      if (res && res[0]) onResult(res[0].transcript);
    };
    rec.onerror = () => {
      if (!cancelled) onEnd();
    };
    rec.onend = () => {
      if (!cancelled) onEnd();
    };
    try {
      rec.start();
    } catch {
      onEnd();
      return null;
    }
    return () => {
      cancelled = true;
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  }
}

export const speech = new SpeechController();

interface ActiveChallenge {
  id: string;
  kind: 'word' | 'sentence';
  word?: UnitWord;
  secondWord?: UnitWord;
  secondStage?: WordStage;
  /** Multi-word dictation queue for Final Level Boss Check & Mistake Notebook Drill */
  wordQueue?: UnitWord[];
  queueIndex?: number;
  dictationMode?: boolean;
  examPassedIds?: string[];
  examMissedIds?: string[];
  examHintOnlyIds?: string[];
  sentence?: UnitSentence;
  stage: WordStage;
  verifyStep: number;
  verifyTotal: number;
  verifyNotice?: string;
  stepTransitioning: boolean;
  rewardType: BoostRewardType;
  rewardLabel: string;
  clueId?: string;
  previewSeconds: number;
  options: string[];
  typedLetters: string[];
  mistakeRecordedSlots: Set<number>;
  selectedIndices: number[];
  usedHint: boolean;
  usedWrongLetter?: boolean;
  hadMistake: boolean;
  errorFlash: boolean;
  solved: boolean;
  micListening: boolean;
  micTranscript: string;
  hintText?: string;
}

export class ProgressiveWordEngine {
  private progress: Record<string, WordProgress> = {};
  private active: ActiveChallenge | null = null;
  private lastExamSummary: DictationExamSummary | null = null;
  private lastDrillSummary: DictationDrillSummary | null = null;
  /** Words missed/hinted in the current level's final_escape exam (Esc + reopen cannot wash mistakes!) */
  private levelExamTaintedIds = new Set<string>();
  /** Frozen final_escape queue until the exam completes or level changes (prevents Esc rerolling). */
  private pendingExamWordIds: string[] | null = null;
  private previewTimer: number | null = null;
  private stepTransitionTimeout: number | null = null;
  private rewardTimeout: number | null = null;
  private stopMic: (() => void) | null = null;
  private seq = 1;
  private currentUnitId: UnitId = 'g5a_u5';
  private currentLevelId: LevelId = 1;
  private crossUnitReview = true;
  private recentWordIds: string[] = [];

  private onUpdate: (payload: WordChallengePayload | null) => void;
  private onReward: (rewardType: BoostRewardType, wordEn: string, clueId?: string) => void;

  constructor(
    onUpdate: (payload: WordChallengePayload | null) => void,
    onReward: (rewardType: BoostRewardType, wordEn: string, clueId?: string) => void
  ) {
    this.onUpdate = onUpdate;
    this.onReward = onReward;
    this.load();
    if (typeof window !== 'undefined') {
      try {
        const savedReview = localStorage.getItem(CROSS_REVIEW_KEY);
        if (savedReview === '0') this.crossUnitReview = false;
      } catch {
        // ignore
      }
    }
  }

  private load(): void {
    this.progress = {};
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;

      for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
        if (!VALID_WORD_IDS.has(key) || !val || typeof val !== 'object' || Array.isArray(val)) continue;
        const rec = val as Record<string, unknown>;
        const rawStage = Number(rec.stage);
        const stage: WordStage =
          rawStage === 1 || rawStage === 2 || rawStage === 3 || rawStage === 4 ? rawStage : 1;
        const masteredCount = Number.isFinite(Number(rec.masteredCount))
          ? Math.max(0, Math.floor(Number(rec.masteredCount)))
          : 0;
        const mistakes = Number.isFinite(Number(rec.mistakes))
          ? Math.max(0, Math.floor(Number(rec.mistakes)))
          : 0;
        const lastSeenAt = Number.isFinite(Number(rec.lastSeenAt))
          ? Math.max(0, Number(rec.lastSeenAt))
          : 0;
        const needsDictation = Boolean(rec.needsDictation);
        const dictationPasses = Number.isFinite(Number(rec.dictationPasses))
          ? Math.max(0, Math.floor(Number(rec.dictationPasses)))
          : 0;
        this.progress[key] = {
          wordId: key,
          stage,
          masteredCount,
          mistakes,
          lastSeenAt,
          needsDictation,
          dictationPasses
        };
      }
    } catch {
      this.progress = {};
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore
    }
  }

  public getProgress(wordId: string): WordProgress {
    if (!this.progress[wordId]) {
      this.progress[wordId] = {
        wordId,
        stage: 1,
        masteredCount: 0,
        mistakes: 0,
        lastSeenAt: 0,
        needsDictation: false,
        dictationPasses: 0
      };
    }
    return this.progress[wordId];
  }

  public getLastExamSummary(): DictationExamSummary | null {
    return this.lastExamSummary;
  }

  public getLastDrillSummary(): DictationDrillSummary | null {
    return this.lastDrillSummary;
  }

  /** All words currently logged in 📕 错词本 (failed dictation or has unrecovered mistakes) */
  public getUnmasteredWords(unitId?: UnitId): UnitWord[] {
    const pool = unitId ? getUnitDef(unitId).words : ALL_WORDS;
    const list = pool.filter((w) => {
      const p = this.getProgress(w.id);
      return Boolean(p.needsDictation) || p.mistakes > 0;
    });
    list.sort((a, b) => {
      const pa = this.getProgress(a.id);
      const pb = this.getProgress(b.id);
      const da = pa.needsDictation ? 1 : 0;
      const db = pb.needsDictation ? 1 : 0;
      if (da !== db) return db - da;
      return pb.mistakes - pa.mistakes;
    });
    return list;
  }

  /** Start a focused independent dictation drill (used by Victory Re-test, Full Review & Word Book) */
  public startDictationDrill(wordIds: string[], rewardLabel: string, shuffleOrder = false): void {
    this.clearTimers();
    const uniqueIds = Array.from(new Set(wordIds));
    const matched = uniqueIds.map((id) => findWordById(id)).filter((w): w is UnitWord => Boolean(w));
    if (matched.length === 0) return;
    const queue = shuffleOrder ? shuffle(matched) : matched;
    this.launchDictationQueue(queue, 'dictation_review', rewardLabel);
  }

  private launchDictationQueue(queue: UnitWord[], rewardType: BoostRewardType, rewardLabel: string): void {
    const first = queue[0];
    this.active = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word: first,
      wordQueue: queue,
      queueIndex: 0,
      dictationMode: true,
      examPassedIds: [],
      examMissedIds: [],
      examHintOnlyIds: [],
      stage: 4,
      verifyStep: 1,
      verifyTotal: queue.length,
      stepTransitioning: false,
      rewardType,
      rewardLabel,
      previewSeconds: 0,
      options: buildStageOptions(first, 4),
      typedLetters: [],
      mistakeRecordedSlots: new Set<number>(),
      selectedIndices: [],
      usedHint: false,
      hadMistake: false,
      errorFlash: false,
      solved: false,
      micListening: false,
      micTranscript: ''
    };
    speech.speak(first.en, 0.82);
    this.emit();
  }

  public getUnitStats(unitId: UnitId = this.currentUnitId): {
    totalStages: number;
    maxStages: number;
    masteredWords: UnitWord[];
    weakWords: { word: UnitWord; mistakes: number; stage: WordStage }[];
  } {
    const unit = getUnitDef(unitId);
    let totalStages = 0;
    const masteredWords: UnitWord[] = [];
    const weakWords: { word: UnitWord; mistakes: number; stage: WordStage }[] = [];
    for (const w of unit.words) {
      const p = this.getProgress(w.id);
      const earned = p.masteredCount > 0 ? 4 : p.stage - 1;
      totalStages += earned;
      if (p.masteredCount > 0 && p.mistakes === 0) {
        masteredWords.push(w);
      } else if (p.mistakes > 0) {
        weakWords.push({ word: w, mistakes: p.mistakes, stage: p.stage });
      }
    }
    return { totalStages, maxStages: unit.words.length * 4, masteredWords, weakWords };
  }

  public getOverallStats() {
    return this.getUnitStats(this.currentUnitId);
  }

  public setUnitAndLevel(unitId: UnitId, levelId: LevelId): void {
    if (this.currentUnitId !== unitId || this.currentLevelId !== levelId) {
      this.recentWordIds = [];
    }
    this.currentUnitId = unitId;
    this.currentLevelId = levelId;
    this.levelExamTaintedIds.clear();
    this.pendingExamWordIds = null;
    this.lastDrillSummary = null;
  }

  public setLevel(levelId: LevelId): void {
    this.currentLevelId = levelId;
    this.levelExamTaintedIds.clear();
    this.pendingExamWordIds = null;
    this.lastDrillSummary = null;
  }

  public getUnitId(): UnitId {
    return this.currentUnitId;
  }

  public getLevelId(): LevelId {
    return this.currentLevelId;
  }

  public isCrossUnitReviewEnabled(): boolean {
    return this.crossUnitReview;
  }

  public setCrossUnitReview(enabled: boolean): void {
    this.crossUnitReview = enabled;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(CROSS_REVIEW_KEY, enabled ? '1' : '0');
      } catch {
        // ignore
      }
    }
  }

  public getLevelStats(
    levelId: LevelId,
    unitId: UnitId = this.currentUnitId
  ): { earned: number; max: number; pct: number; masteredCount: number } {
    const lv = getUnitLevelDef(unitId, levelId);
    let earned = 0;
    let masteredCount = 0;
    for (const w of lv.words) {
      const p = this.getProgress(w.id);
      const pts = p.masteredCount > 0 ? 4 : p.stage - 1;
      earned += pts;
      if (p.masteredCount > 0 || p.stage >= 4) masteredCount += 1;
    }
    const max = lv.words.length * 4;
    return { earned, max, pct: max > 0 ? Math.round((earned / max) * 100) : 0, masteredCount };
  }

  private getRevisionScopePool(unitId: UnitId, levelId: LevelId): UnitWord[] {
    const unit = getUnitDef(unitId);
    if (!unit.isRevision) return [];
    // Unit 8 Level 2 (Lesson 28) is the Grand Final Boss across the entire Grade 5 Book 1!
    if (unitId === 'g5a_u8' && levelId === 2) {
      return ALL_WORDS;
    }
    const sourceIds = unit.reviewSourceUnitIds || [];
    if (sourceIds.length === 0) return ALL_WORDS;
    const set = new Set<UnitId>(sourceIds);
    return ALL_WORDS.filter((w) => set.has(w.unitId));
  }

  private rememberRecentWord(wordId: string): void {
    this.recentWordIds = [wordId, ...this.recentWordIds.filter((id) => id !== wordId)].slice(0, 3);
  }

  private filterAvoidRecent(candidates: UnitWord[]): UnitWord[] {
    if (candidates.length <= 1) return candidates;
    const notRecent = candidates.filter((w) => !this.recentWordIds.includes(w.id));
    if (notRecent.length > 0) return notRecent;
    const lastId = this.recentWordIds[0];
    if (lastId) {
      const notImmediate = candidates.filter((w) => w.id !== lastId);
      if (notImmediate.length > 0) return notImmediate;
    }
    return candidates;
  }

  private pickNextWord(
    preferWeak = false,
    maxChapter = 4,
    excludeWordId?: string,
    allowCrossUnit = false
  ): UnitWord {
    const now = Date.now();
    const curUnit = getUnitDef(this.currentUnitId);

    // Revision Boss Units (Unit 4 / Unit 8): prioritize Mistake Notebook & unmastered words from the reviewed units!
    if (curUnit.isRevision) {
      const scopePool = this.getRevisionScopePool(this.currentUnitId, this.currentLevelId).filter(
        (w) => w.id !== excludeWordId
      );
      const priorityWeak = scopePool.filter((w) => {
        const p = this.getProgress(w.id);
        return (Boolean(p.needsDictation) || p.mistakes > 0) && !this.recentWordIds.includes(w.id);
      });
      if (priorityWeak.length > 0 && Math.random() < 0.72) {
        priorityWeak.sort((a, b) => {
          const pa = this.getProgress(a.id);
          const pb = this.getProgress(b.id);
          const sa = (pa.needsDictation ? -200 : 0) - pa.mistakes * 35 + (now - pa.lastSeenAt < 10000 ? 600 : 0);
          const sb = (pb.needsDictation ? -200 : 0) - pb.mistakes * 35 + (now - pb.lastSeenAt < 10000 ? 600 : 0);
          return sa - sb;
        });
        const picked = priorityWeak[0];
        this.rememberRecentWord(picked.id);
        return picked;
      }
    }

    // Optional Cross-Unit Spaced Review: ONLY pull from earlier non-revision units (unitIndex < curIdx)!
    const curUnitIdx = ALL_UNITS.findIndex((u) => u.id === this.currentUnitId);
    if (!curUnit.isRevision && allowCrossUnit && this.crossUnitReview && curUnitIdx > 0 && Math.random() < 0.22) {
      const earlierUnitIds = new Set<UnitId>(
        ALL_UNITS.slice(0, curUnitIdx)
          .filter((u) => !u.isRevision)
          .map((u) => u.id)
      );
      const earlierUnitWords = ALL_WORDS.filter(
        (w) =>
          earlierUnitIds.has(w.unitId) &&
          w.id !== excludeWordId &&
          !this.recentWordIds.includes(w.id) &&
          this.getProgress(w.id).masteredCount === 0
      );
      if (earlierUnitWords.length > 0) {
        const weakEarlier = earlierUnitWords.filter((w) => this.getProgress(w.id).mistakes > 0);
        const reviewPool = weakEarlier.length > 0 ? weakEarlier : earlierUnitWords;
        reviewPool.sort((a, b) => this.getProgress(a.id).lastSeenAt - this.getProgress(b.id).lastSeenAt);
        const picked = reviewPool[0];
        this.rememberRecentWord(picked.id);
        return picked;
      }
    }

    const levelWords = getUnitLevelDef(this.currentUnitId, this.currentLevelId).words;
    const eligible = curUnit.isRevision ? levelWords : levelWords.filter((w) => w.chapter <= maxChapter);
    const basePool = eligible.length > 0 ? eligible : levelWords;
    const withoutExcluded =
      excludeWordId && basePool.length > 1 ? basePool.filter((w) => w.id !== excludeWordId) : basePool;
    const pool = this.filterAvoidRecent(withoutExcluded);

    const scored = pool.map((w, idx) => {
      const p = this.getProgress(w.id);
      const ageSec = p.lastSeenAt ? (now - p.lastSeenAt) / 1000 : 9999;
      const cooldownPenalty = ageSec < 10 ? 800 : 0;
      const weakBonus = preferWeak && p.mistakes > 0 ? -320 : p.mistakes > 0 ? -140 : 0;
      // Gently lift earlier-chapter words into Stage 3 (Half-Spell) & Stage 4 (Full Spell)
      const spiralBonus = p.stage === 2 || p.stage === 3 ? -90 : p.stage === 1 ? -50 + idx * 6 : 30;
      const reviewBonus = p.stage === 4 && ageSec > 75 ? -70 : 0;
      return { w, score: cooldownPenalty + weakBonus + spiralBonus + reviewBonus - Math.min(ageSec, 60) * 0.45 };
    });
    scored.sort((a, b) => a.score - b.score);
    const picked = scored[0].w;
    this.rememberRecentWord(picked.id);
    return picked;
  }

  public isActive(): boolean {
    return this.active !== null;
  }

  /**
   * Gentle 2-word chapter check after studying a Wall Photo:
   * First meet stays friendly (Stage 1 Listen & Match + Stage 2 Scene Fill with Chinese scaffold);
   * later replays smoothly scale up into Half-Spell (Stage 3) and Full Spell (Stage 4).
   */
  public startClueVerify(clueId: string, wordIds: string[], rewardLabel: string): void {
    this.clearTimers();
    const resolved = wordIds
      .map((id) => findWordById(id))
      .filter((w): w is UnitWord => Boolean(w));
    const sorted = [...resolved].sort((a, b) => {
      const pa = this.getProgress(a.id);
      const pb = this.getProgress(b.id);
      if (pa.stage !== pb.stage) return pa.stage - pb.stage;
      return pb.mistakes - pa.mistakes;
    });
    const wordA = sorted[0] || ALL_WORDS[0];
    const wordB = sorted[1] || wordA;
    const progA = this.getProgress(wordA.id);
    const progB = this.getProgress(wordB.id);

    const stageA: WordStage = progA.stage === 1 ? 1 : progA.stage;
    const stageB: WordStage = progB.stage === 1 ? 2 : progB.stage;

    const challenge: ActiveChallenge = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word: wordA,
      secondWord: wordB,
      secondStage: stageB,
      stage: stageA,
      verifyStep: 1,
      verifyTotal: 2,
      stepTransitioning: false,
      rewardType: 'clue_verify',
      rewardLabel,
      clueId,
      previewSeconds: 0,
      options: buildStageOptions(wordA, stageA),
      typedLetters: [],
      mistakeRecordedSlots: new Set<number>(),
      selectedIndices: [],
      usedHint: false,
      hadMistake: false,
      errorFlash: false,
      solved: false,
      micListening: false,
      micTranscript: ''
    };
    this.active = challenge;
    speech.speak(stageA === 2 ? wordA.exampleSentence : wordA.en, 0.82);
    this.emit();
  }

  public startBoost(rewardType: BoostRewardType, rewardLabel: string, maxChapter = 4, forcedWordId?: string): void {
    this.clearTimers();

    if (rewardType === 'final_escape') {
      // Reuse the frozen exam queue if the player closed mid-exam and reopened (prevents Esc rerolling)
      if (this.pendingExamWordIds && this.pendingExamWordIds.length > 0) {
        const resumedQueue = this.pendingExamWordIds
          .map((id) => findWordById(id))
          .filter((w): w is UnitWord => Boolean(w));
        if (resumedQueue.length > 0) {
          this.launchDictationQueue(resumedQueue, 'final_escape', rewardLabel);
          return;
        }
      }

      // Final Level Boss Gate: Independent Dictation Check!
      const unit = getUnitDef(this.currentUnitId);
      const level = getUnitLevelDef(this.currentUnitId, this.currentLevelId);

      const priorityScore = (w: UnitWord): number => {
        const p = this.getProgress(w.id);
        let score = 0;
        if (p.needsDictation) score -= 1000;
        if (p.mistakes > 0) score -= 500 + Math.min(p.mistakes, 10) * 20;
        if ((p.dictationPasses || 0) === 0) score -= 250;
        score += (p.dictationPasses || 0) * 30;
        return score;
      };

      const compareByPriority = (a: UnitWord, b: UnitWord): number => {
        const diff = priorityScore(a) - priorityScore(b);
        if (diff !== 0) return diff;
        return this.getProgress(a.id).lastSeenAt - this.getProgress(b.id).lastSeenAt;
      };

      const compareByFreshness = (a: UnitWord, b: UnitWord): number => {
        const pa = this.getProgress(a.id);
        const pb = this.getProgress(b.id);
        const undictA = (pa.dictationPasses || 0) === 0 ? 0 : 1;
        const undictB = (pb.dictationPasses || 0) === 0 ? 0 : 1;
        if (undictA !== undictB) return undictA - undictB;
        if (pa.lastSeenAt !== pb.lastSeenAt) return pa.lastSeenAt - pb.lastSeenAt;
        return (pa.dictationPasses || 0) - (pb.dictationPasses || 0);
      };

      let examQueue: UnitWord[];
      if (unit.isRevision) {
        const scopePool = this.getRevisionScopePool(this.currentUnitId, this.currentLevelId);
        const targetSize = Math.min(8, Math.max(level.words.length, scopePool.length));
        const selected: UnitWord[] = [];
        const selectedIds = new Set<string>();
        const levelWordIdSet = new Set<string>(level.words.map((w) => w.id));
        const isWeakWord = (w: UnitWord): boolean => {
          const p = this.getProgress(w.id);
          return Boolean(p.needsDictation) || p.mistakes > 0;
        };

        const tryAdd = (w: UnitWord): boolean => {
          if (selectedIds.has(w.id) || selected.length >= targetSize) return false;
          selected.push(w);
          selectedIds.add(w.id);
          return true;
        };

        // 1. Up to 4 mistake/weak words from scopePool
        const weakPool = scopePool.filter(isWeakWord).sort(compareByPriority);
        for (const w of weakPool.slice(0, 4)) {
          tryAdd(w);
        }

        // 2. At least 2 core words from level.words so mistakes never crowd out level words
        // (prefer non-weak core words once the 4-weak cap is reached so weak words stay <= 4)
        let coreCount = selected.filter((w) => levelWordIdSet.has(w.id)).length;
        const weakCapReached = selected.filter(isWeakWord).length >= 4;
        const sortedCore = [...level.words].sort((a, b) => {
          if (weakCapReached) {
            const wa = isWeakWord(a) ? 1 : 0;
            const wb = isWeakWord(b) ? 1 : 0;
            if (wa !== wb) return wa - wb;
          }
          return compareByPriority(a, b);
        });
        for (const w of sortedCore) {
          if (coreCount >= 2) break;
          if (tryAdd(w)) coreCount += 1;
        }

        // 3. Up to 2 never-dictated / oldest-seen words from scopePool (broad coverage across all 166 words!)
        const nonWeakFresh = shuffle(scopePool)
          .filter((w) => !selectedIds.has(w.id) && !isWeakWord(w))
          .sort(compareByFreshness);
        const remainingScopeFresh = shuffle(scopePool)
          .filter((w) => !selectedIds.has(w.id))
          .sort(compareByFreshness);
        const freshnessPool = [...nonWeakFresh, ...remainingScopeFresh];
        let freshAdded = 0;
        for (const w of freshnessPool) {
          if (freshAdded >= 2) break;
          if (tryAdd(w)) freshAdded += 1;
        }

        // 4. Fill remaining slots up to 8 from scopePool (then level.words fallback)
        for (const w of freshnessPool) {
          if (selected.length >= targetSize) break;
          tryAdd(w);
        }
        for (const w of sortedCore) {
          if (selected.length >= targetSize) break;
          tryAdd(w);
        }

        examQueue = selected;
      } else {
        // Regular units (including >8 word levels like U2 L1/L3, U6 L3/L4):
        // prioritize needsDictation, mistakes > 0, and unverified (dictationPasses === 0) first!
        const ordered = [...level.words].sort(compareByPriority);
        examQueue = ordered.slice(0, Math.min(8, ordered.length));
      }

      this.pendingExamWordIds = examQueue.map((w) => w.id);
      this.launchDictationQueue(examQueue, 'final_escape', rewardLabel);
      return;
    }

    if (rewardType === 'safe') {
      const level = getUnitLevelDef(this.currentUnitId, this.currentLevelId);
      const sentence = level.safeSentence;
      this.active = {
        id: `ch_${this.seq++}`,
        kind: 'sentence',
        sentence,
        stage: 4,
        verifyStep: 1,
        verifyTotal: 1,
        stepTransitioning: false,
        rewardType,
        rewardLabel,
        previewSeconds: 0,
        options: shuffle([...sentence.tokens, ...sentence.distractors]),
        typedLetters: [],
        mistakeRecordedSlots: new Set<number>(),
        selectedIndices: [],
        usedHint: false,
        hadMistake: false,
        errorFlash: false,
        solved: false,
        micListening: false,
        micTranscript: ''
      };
      speech.speak(sentence.fullSentence, 0.82);
      this.emit();
      return;
    }

    const preferWeak =
      rewardType === 'escape_guard' ||
      rewardType === 'tool_boost' ||
      rewardType === 'pvz_shield' ||
      rewardType === 'pvz_revive' ||
      rewardType === 'rogue_take_all' ||
      rewardType === 'rogue_chest' ||
      rewardType === 'rogue_revive';
    const allowCross =
      rewardType === 'energy' ||
      rewardType === 'pvz_sun' ||
      rewardType === 'rogue_nova' ||
      rewardType === 'rogue_reroll';
    const forcedWord = forcedWordId ? findWordById(forcedWordId) : undefined;
    const wordA = forcedWord || this.pickNextWord(preferWeak, maxChapter, undefined, allowCross);
    if (forcedWord) this.rememberRecentWord(forcedWord.id);
    const progA = this.getProgress(wordA.id);
    const stageA: WordStage = progA.stage;

    // Keep Tool Upgrades, Energy Refill, and Guard Slip-Past as a crisp 1-step progressive check!
    const isSpiralTwoStep: boolean = false;
    const wordB = isSpiralTwoStep ? this.pickNextWord(false, maxChapter, wordA.id, true) : undefined;
    const stageB: WordStage | undefined = wordB ? this.getProgress(wordB.id).stage : undefined;

    const previewSeconds = stageA === 1 ? 5 : 0;
    const options = buildStageOptions(wordA, stageA);

    const challenge: ActiveChallenge = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word: wordA,
      secondWord: wordB,
      secondStage: stageB,
      stage: stageA,
      verifyStep: 1,
      verifyTotal: wordB ? 2 : 1,
      stepTransitioning: false,
      rewardType,
      rewardLabel,
      previewSeconds,
      options,
      typedLetters: [],
      mistakeRecordedSlots: new Set<number>(),
      selectedIndices: [],
      usedHint: false,
      hadMistake: false,
      errorFlash: false,
      solved: false,
      micListening: false,
      micTranscript: ''
    };
    this.active = challenge;

    if (previewSeconds > 0) {
      speech.speak(`${wordA.en}. ${wordA.exampleSentence}`, 0.8);
      this.previewTimer = window.setInterval(() => {
        if (this.active !== challenge) {
          this.clearTimers();
          return;
        }
        challenge.previewSeconds -= 1;
        if (challenge.previewSeconds <= 0) {
          challenge.previewSeconds = 0;
          this.clearTimers();
          if (challenge.word) speech.speak(challenge.word.en, 0.84);
        }
        this.emit();
      }, 1000);
    } else {
      speech.speak(stageA === 2 ? wordA.exampleSentence : wordA.en, 0.82);
    }

    this.emit();
  }

  public skipPreview(): void {
    if (!this.active || this.active.previewSeconds <= 0) return;
    this.active.previewSeconds = 0;
    this.clearTimers();
    if (this.active.word) speech.speak(this.active.word.en, 0.9);
    this.emit();
  }

  public hearAudio(): void {
    if (!this.active) return;
    if (this.active.kind === 'sentence' && this.active.sentence) {
      speech.speak(this.active.sentence.fullSentence, 0.86);
    } else if (this.active.word) {
      const txt = this.active.stage === 2 ? this.active.word.exampleSentence : this.active.word.en;
      speech.speak(txt, 0.86);
    }
  }

  private matchesVoice(transcript: string, challenge: ActiveChallenge): boolean {
    const cleanHeard = transcript.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanHeard) return false;

    if (challenge.kind === 'word' && challenge.word) {
      const target = challenge.word.spellTarget.toLowerCase();
      const heardTokens = cleanHeard.split(' ').filter(Boolean);
      const maxDist = target.length >= 5 ? 1 : 0;
      return heardTokens.some((tok) => tok === target || editDistance(tok, target) <= maxDist);
    }

    if (challenge.kind === 'sentence' && challenge.sentence) {
      const targetTokens = challenge.sentence.fullSentence
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter(Boolean);
      const heardSet = new Set(cleanHeard.split(' ').filter(Boolean));
      const matched = targetTokens.filter((t) => heardSet.has(t)).length;
      return targetTokens.length > 0 && matched / targetTokens.length >= 0.75;
    }
    return false;
  }

  public startVoiceCheck(): void {
    const challenge = this.active;
    // P1-2 Dictation anti-cheat: never allow voice-check auto-pass during independent dictation!
    if (!challenge || challenge.dictationMode || challenge.solved || challenge.stepTransitioning || challenge.previewSeconds > 0) return;
    if (this.stopMic) {
      this.stopMic();
      this.stopMic = null;
    }
    const targetText =
      challenge.kind === 'sentence'
        ? challenge.sentence?.fullSentence || ''
        : challenge.word?.en || '';
    if (!targetText) return;

    const challengeId = challenge.id;
    challenge.micListening = true;
    challenge.micTranscript = 'Listening... Speak clearly!';
    this.emit();

    this.stopMic = speech.listenOnce(
      (transcript) => {
        if (this.active !== challenge || challenge.id !== challengeId || challenge.solved) return;
        challenge.micListening = false;
        challenge.micTranscript = `Heard: "${transcript}"`;
        if (this.matchesVoice(transcript, challenge)) {
          this.completeSuccess();
        } else {
          challenge.errorFlash = true;
          challenge.hintText = `Try saying "${targetText}" clearly, or spell it below!`;
          speech.speak(targetText, 0.84);
          this.emit();
        }
      },
      () => {
        if (this.active !== challenge || challenge.id !== challengeId) return;
        challenge.micListening = false;
        this.emit();
      }
    );
  }

  public handlePick(index: number): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning || ch.previewSeconds > 0) return;
    if (index < 0 || index >= ch.options.length) return;

    if (ch.kind === 'sentence' && ch.sentence) {
      if (ch.selectedIndices.includes(index)) return;
      ch.selectedIndices.push(index);
      ch.errorFlash = false;
      if (ch.selectedIndices.length >= ch.sentence.tokens.length) {
        const picked = ch.selectedIndices.map((i) => ch.options[i]);
        const ok = picked.every((t, i) => t === ch.sentence!.tokens[i]);
        if (ok) {
          this.completeSuccess();
        } else {
          ch.errorFlash = true;
          ch.hintText = `Listen again! Start with "${ch.sentence.tokens[0]} ${ch.sentence.tokens[1]}..."`;
          speech.speak(ch.sentence.fullSentence, 0.84);
          this.emit();
          setTimeout(() => {
            if (this.active === ch && !ch.solved) {
              ch.selectedIndices = [];
              ch.errorFlash = false;
              this.emit();
            }
          }, 1150);
        }
      } else {
        this.emit();
      }
      return;
    }

    if (!ch.word) return;
    if (ch.stage === 1 || ch.stage === 2) {
      const picked = ch.options[index];
      const expected = ch.stage === 1 ? ch.word.en : ch.word.blankAnswer;
      if (picked === expected) {
        this.completeSuccess();
      } else {
        ch.hadMistake = true;
        ch.errorFlash = true;
        ch.hintText = `Not "${picked}"! ${ch.word.usageTip}`;
        const p = this.getProgress(ch.word.id);
        p.mistakes += 1;
        this.save();
        speech.speak(ch.stage === 2 ? ch.word.exampleSentence : ch.word.en, 0.84);
        this.emit();
      }
    } else {
      this.handleLetter(ch.options[index]);
    }
  }

  public handleLetter(letter: string): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning || ch.previewSeconds > 0 || ch.kind !== 'word' || !ch.word) return;
    if (ch.stage < 3) return;
    const expected = getExpectedSpellLetters(ch.word, ch.stage);
    const nextIdx = ch.typedLetters.length;
    if (nextIdx >= expected.length) return;
    const c = letter.toLowerCase();

    if (c === expected[nextIdx]) {
      const displayLetters = getExpectedDisplayLetters(ch.word, ch.stage);
      ch.typedLetters.push(displayLetters[nextIdx] || c);
      ch.errorFlash = false;
      ch.hintText = undefined;
      if (ch.typedLetters.length >= expected.length) {
        this.completeSuccess();
      } else {
        this.emit();
      }
    } else {
      ch.hadMistake = true;
      ch.usedWrongLetter = true;
      ch.errorFlash = true;
      // Never leak full spelling via syllables during independent dictation!
      ch.hintText = ch.dictationMode
        ? `Try another letter! (中文：${ch.word.zh} · 听发音再想想！)`
        : `Try another letter! (${ch.word.zh} · ${ch.word.syllables})`;
      if (ch.rewardType === 'final_escape') {
        this.levelExamTaintedIds.add(ch.word.id);
      }
      if (!ch.mistakeRecordedSlots.has(nextIdx)) {
        ch.mistakeRecordedSlots.add(nextIdx);
        const p = this.getProgress(ch.word.id);
        p.mistakes += 1;
        if (ch.dictationMode) {
          p.needsDictation = true;
        }
        this.save();
      }
      speech.speak(ch.word.en, 0.84);
      this.emit();
    }
  }

  public handleUndo(): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning) return;
    if (ch.kind === 'sentence') ch.selectedIndices.pop();
    else if (ch.stage >= 3) ch.typedLetters.pop();
    this.emit();
  }

  public handleHint(): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning || ch.kind !== 'word' || !ch.word || ch.stage < 3) return;
    const expected = getExpectedSpellLetters(ch.word, ch.stage);
    const nextIdx = ch.typedLetters.length;
    ch.usedHint = true;
    ch.hadMistake = true;
    const p = this.getProgress(ch.word.id);
    if (!ch.mistakeRecordedSlots.has(nextIdx)) {
      ch.mistakeRecordedSlots.add(nextIdx);
      p.mistakes += 1;
    }
    if (ch.dictationMode) {
      p.needsDictation = true;
      if (ch.rewardType === 'final_escape') {
        this.levelExamTaintedIds.add(ch.word.id);
      }
    }
    this.save();
    const nextChar = expected[nextIdx];
    if (nextChar) this.handleLetter(nextChar);
  }

  /**
   * Close active challenge. If flushSolved is true and the player already solved
   * the challenge (waiting in the 1.65s celebration window), immediately apply
   * the earned reward instead of dropping it.
   */
  public close(flushSolved = false): boolean {
    const current = this.active;
    const solvedChallenge = flushSolved && current?.solved ? current : null;
    // Preserve any mistake / needsDictation marks made before closing an unfinished dictation modal
    if (current && !current.solved && current.dictationMode && current.word && (current.hadMistake || current.usedHint)) {
      const p = this.getProgress(current.word.id);
      p.needsDictation = true;
      this.save();
    }
    this.clearTimers();
    this.active = null;
    this.emit();
    if (solvedChallenge) {
      const label =
        solvedChallenge.rewardType === 'clue_verify' && solvedChallenge.word
          ? solvedChallenge.word.en
          : solvedChallenge.word?.en || solvedChallenge.sentence?.fullSentence || '';
      this.onReward(solvedChallenge.rewardType, label, solvedChallenge.clueId);
      return true;
    }
    return false;
  }

  private recordWordProgress(
    word: UnitWord,
    hadMistake: boolean,
    usedHint: boolean,
    isDictationExam = false
  ): void {
    const p = this.getProgress(word.id);
    p.lastSeenAt = Date.now();
    if (!hadMistake && !usedHint) {
      if (p.stage < 4) {
        p.stage = (p.stage + 1) as WordStage;
      } else {
        p.masteredCount += 1;
      }
      if (isDictationExam) {
        p.stage = 4;
        p.masteredCount = Math.max(1, p.masteredCount);
        p.dictationPasses = (p.dictationPasses || 0) + 1;
        p.needsDictation = false;
        p.mistakes = 0;
      } else if (p.mistakes > 0) {
        p.mistakes -= 1;
      }
    } else {
      if (isDictationExam) {
        p.needsDictation = true;
      }
      if (p.stage === 4) {
        p.stage = 3;
      }
    }
    this.save();
  }

  private completeSuccess(): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning) return;

    // Multi-word Dictation Exam / Mistake Drill queue progression!
    if (ch.kind === 'word' && ch.wordQueue && ch.queueIndex !== undefined) {
      const finishedWord = ch.word;
      const taintedInFinalExam =
        ch.rewardType === 'final_escape' && Boolean(finishedWord && this.levelExamTaintedIds.has(finishedWord.id));
      const effectiveHadMistake = ch.hadMistake || taintedInFinalExam;
      const cleanFirstTry = !effectiveHadMistake && !ch.usedHint;
      const isHintOnly = !cleanFirstTry && ch.usedHint && !ch.usedWrongLetter;
      if (finishedWord) {
        this.recordWordProgress(finishedWord, effectiveHadMistake, ch.usedHint, true);
        if (cleanFirstTry) ch.examPassedIds?.push(finishedWord.id);
        else {
          ch.examMissedIds?.push(finishedWord.id);
          if (isHintOnly) ch.examHintOnlyIds?.push(finishedWord.id);
        }
      }

      const nextIdx = ch.queueIndex + 1;
      if (nextIdx < ch.wordQueue.length) {
        ch.stepTransitioning = true;
        ch.errorFlash = false;
        const halfway = nextIdx === Math.ceil(ch.wordQueue.length / 2);
        ch.verifyNotice = halfway
          ? `🎆 HALFWAY STAR! (${nextIdx}/${ch.wordQueue.length}) Keep going!`
          : cleanFirstTry
            ? `✅ NICE! (${nextIdx}/${ch.wordQueue.length}) Next word...`
            : `📕 Logged to Mistake Book! (${nextIdx}/${ch.wordQueue.length}) Next word...`;
        if (finishedWord) speech.speak(finishedWord.en, 0.84);
        this.emit();

        const nextWord = ch.wordQueue[nextIdx];
        this.stepTransitionTimeout = window.setTimeout(() => {
          if (this.active !== ch) return;
          this.stepTransitionTimeout = null;
          ch.stepTransitioning = false;
          ch.queueIndex = nextIdx;
          ch.verifyStep = nextIdx + 1;
          ch.verifyNotice = undefined;
          ch.word = nextWord;
          ch.stage = 4;
          ch.options = buildStageOptions(nextWord, 4);
          ch.typedLetters = [];
          ch.mistakeRecordedSlots = new Set<number>();
          ch.selectedIndices = [];
          ch.hadMistake = false;
          ch.usedHint = false;
          ch.usedWrongLetter = false;
          ch.errorFlash = false;
          ch.hintText = undefined;
          ch.micListening = false;
          ch.micTranscript = '';
          speech.speak(nextWord.en, 0.82);
          this.emit();
        }, 880);
        return;
      }

      // Entire dictation queue complete! Keep lastExamSummary exclusively for final_escape
      // so Victory Scorecard preserves the original first-try score even after a dictation_review re-test!
      if (ch.rewardType === 'final_escape') {
        this.lastExamSummary = {
          unitId: this.currentUnitId,
          levelId: this.currentLevelId,
          total: ch.wordQueue.length,
          firstTryPassedIds: [...(ch.examPassedIds || [])],
          missedIds: [...(ch.examMissedIds || [])],
          hintOnlyIds: [...(ch.examHintOnlyIds || [])]
        };
        this.lastDrillSummary = null;
        this.pendingExamWordIds = null;
        this.levelExamTaintedIds.clear();
      } else if (ch.rewardType === 'dictation_review') {
        this.lastDrillSummary = {
          label: ch.rewardLabel,
          total: ch.wordQueue.length,
          passedCount: (ch.examPassedIds || []).length,
          missedIds: [...(ch.examMissedIds || [])],
          completedAt: Date.now()
        };
      }
    }

    // If Step 1 of a 2-step check just passed, advance cleanly to Step 2 at its gentle progressive stage!
    if (ch.kind === 'word' && !ch.wordQueue && ch.verifyStep === 1 && ch.verifyTotal === 2 && ch.secondWord) {
      if (ch.word) {
        this.recordWordProgress(ch.word, ch.hadMistake, ch.usedHint);
      }
      ch.stepTransitioning = true;
      ch.errorFlash = false;
      ch.verifyNotice = `✓ NICE! Step 1/2 Clear! Next word coming up...`;
      if (ch.word) speech.speak(ch.word.en, 0.84);
      this.emit();

      const nextWord = ch.secondWord;
      const nextStage: WordStage = ch.secondStage || this.getProgress(nextWord.id).stage;
      this.stepTransitionTimeout = window.setTimeout(() => {
        if (this.active !== ch) return;
        this.stepTransitionTimeout = null;
        ch.stepTransitioning = false;
        ch.verifyStep = 2;
        ch.verifyNotice = undefined;
        ch.word = nextWord;
        ch.stage = nextStage;
        ch.options = buildStageOptions(nextWord, nextStage);
        ch.typedLetters = [];
        ch.mistakeRecordedSlots = new Set<number>();
        ch.selectedIndices = [];
        ch.hadMistake = false;
        ch.usedHint = false;
        ch.errorFlash = false;
        ch.hintText = undefined;
        ch.micListening = false;
        ch.micTranscript = '';
        speech.speak(nextStage === 2 ? nextWord.exampleSentence : nextWord.en, 0.82);
        this.emit();
      }, 950);
      return;
    }

    ch.solved = true;
    ch.errorFlash = false;
    ch.verifyNotice = undefined;
    if (this.stopMic) {
      this.stopMic();
      this.stopMic = null;
    }

    const spoken =
      ch.kind === 'sentence' && ch.sentence
        ? ch.sentence.fullSentence
        : ch.word
          ? `${ch.word.en}! ${ch.word.exampleSentence}`
          : '';
    if (spoken) speech.speak(spoken, 0.84);

    if (ch.kind === 'word' && ch.word && !ch.wordQueue) {
      this.recordWordProgress(ch.word, ch.hadMistake, ch.usedHint);
    }

    this.emit();
    const reward = ch.rewardType;
    const label = ch.word?.en || ch.sentence?.fullSentence || '';
    const clueId = ch.clueId;
    this.rewardTimeout = window.setTimeout(() => {
      if (this.active === ch) {
        this.clearTimers();
        this.active = null;
        this.emit();
        this.onReward(reward, label, clueId);
      }
    }, 1650);
  }

  private clearTimers(): void {
    if (this.previewTimer !== null) {
      window.clearInterval(this.previewTimer);
      this.previewTimer = null;
    }
    if (this.stepTransitionTimeout !== null) {
      window.clearTimeout(this.stepTransitionTimeout);
      this.stepTransitionTimeout = null;
    }
    if (this.rewardTimeout !== null) {
      window.clearTimeout(this.rewardTimeout);
      this.rewardTimeout = null;
    }
    if (this.stopMic) {
      this.stopMic();
      this.stopMic = null;
    }
  }

  public getPayload(): WordChallengePayload | null {
    const ch = this.active;
    if (!ch) return null;

    if (ch.kind === 'sentence' && ch.sentence) {
      return {
        challengeId: ch.id,
        wordId: ch.sentence.id,
        stage: 4,
        rewardType: ch.rewardType,
        rewardLabel: ch.rewardLabel,
        lesson: ch.sentence.lesson,
        imageUrl: ch.sentence.imageUrl,
        emoji: ch.sentence.emoji,
        previewActive: false,
        previewSeconds: 0,
        en: ch.sentence.fullSentence,
        zh: ch.sentence.zh,
        syllables: '',
        phonetic: '',
        clue: ch.sentence.prompt,
        exampleSentence: ch.sentence.fullSentence,
        exampleZh: ch.sentence.zh,
        showZh: true,
        prompt: ch.sentence.prompt,
        options: ch.options,
        selectedIndices: [...ch.selectedIndices],
        targetLength: ch.sentence.tokens.length,
        errorFlash: ch.errorFlash,
        solved: ch.solved,
        hintText: ch.hintText,
        verifyStep: ch.verifyStep,
        verifyTotal: ch.verifyTotal,
        verifyNotice: ch.verifyNotice,
        audioUrls: resolveAudioUrls(ch.sentence.fullSentence)
      };
    }

    const w = ch.word!;
    const showZh = Boolean(ch.dictationMode) || ch.stage <= 2 || ch.hadMistake;
    const zhSuffix = showZh ? ` (${w.zh})` : '';
    const prompts: Record<WordStage, string> = {
      1: `LISTEN & PICK · ${w.zh}`,
      2: `PICK WORD · ${w.zh}`,
      3: `FILL 2 LETTERS${zhSuffix}`,
      4: ch.dictationMode ? `✍️ DICTATION · ${w.zh}` : `SPELL IT${zhSuffix}`
    };
    const hearText =
      ch.previewSeconds > 0
        ? `${w.en}. ${w.exampleSentence}`
        : ch.stage === 2
          ? w.exampleSentence
          : w.en;
    const expectedSpell = ch.stage >= 3 ? getExpectedSpellLetters(w, ch.stage) : undefined;
    const prefilledSlots = getPrefilledSlots(w, ch.stage);
    const isFlashback = w.unitId !== this.currentUnitId;

    return {
      challengeId: ch.id,
      wordId: w.id,
      stage: ch.stage,
      rewardType: ch.rewardType,
      rewardLabel: ch.rewardLabel,
      lesson: isFlashback ? `🔁 温故知新 · ${w.lesson}` : w.lesson,
      imageUrl: w.imageUrl,
      emoji: w.emoji,
      previewActive: ch.previewSeconds > 0,
      previewSeconds: ch.previewSeconds,
      en: w.en,
      zh: w.zh,
      syllables: w.syllables,
      phonetic: w.phonetic,
      clue: w.simpleClue,
      exampleSentence: w.exampleSentence,
      exampleZh: w.exampleZh,
      showZh,
      prompt: prompts[ch.stage],
      sentenceDisplay: ch.stage === 2 ? w.blankSentence : undefined,
      options: ch.options,
      typedLetters: ch.stage >= 3 ? [...ch.typedLetters] : undefined,
      prefilledSlots,
      spellPrefix: ch.stage >= 3 ? w.spellPrefix : undefined,
      spellSuffix: ch.stage >= 3 ? w.spellSuffix : undefined,
      syllableBreaks: ch.stage >= 3 ? w.syllableBreaks : undefined,
      targetLength: expectedSpell ? expectedSpell.length : undefined,
      canSpeakMic: !ch.dictationMode && ch.stage === 4 && speech.supportsMic(),
      micListening: ch.micListening,
      micTranscript: ch.micTranscript,
      errorFlash: ch.errorFlash,
      solved: ch.solved,
      hintText: ch.hintText,
      verifyStep: ch.verifyStep,
      verifyTotal: ch.verifyTotal,
      verifyNotice: ch.verifyNotice,
      dictationMode: Boolean(ch.dictationMode),
      audioUrls: resolveAudioUrls(hearText)
    };
  }

  private emit(): void {
    this.onUpdate(this.getPayload());
  }
}
