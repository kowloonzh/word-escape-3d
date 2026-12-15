// 4-Stage Progressive Spaced-Repetition English Engine (Replaces Video Ads!)
// Stage 1: First Meet (3s Illustrated Scene Card + Syllables + Listen & Match)
// Stage 2: Usage Scene (Fill in the blank in real Unit 5 context sentence)
// Stage 3: Active Spelling (Listen + Scene -> Type/Tap every letter A-Z)
// Stage 4: Voice / Master Recall (Speak into Mic OR Sentence Mastery)

import type { BoostRewardType, WordChallengePayload, WordStage } from '../../shared/protocol.js';
import { UNIT5_SENTENCES, UNIT5_WORDS, type UnitSentence, type UnitWord } from '../data/unit5.js';

export interface WordProgress {
  wordId: string;
  stage: WordStage;
  masteredCount: number;
  mistakes: number;
  lastSeenAt: number;
}

const STORAGE_KEY = 'escape_to_chengdu_learning_v1';
const VALID_WORD_IDS = new Set(UNIT5_WORDS.map((w) => w.id));

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function buildLetterPad(word: string): string[] {
  const set = new Set<string>(word.toLowerCase().split(''));
  const pool = ['a', 'e', 'i', 'o', 'u', 'n', 'r', 't', 'l', 'p', 'd', 'c', 'h', 'g', 'v'];
  for (const ch of shuffle(pool)) {
    if (set.size >= 10) break;
    set.add(ch);
  }
  return shuffle(Array.from(set)).map((c) => c.toUpperCase());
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

const CLIP_MAP: Record<string, string> = {
  panda: '/audio/panda.mp3',
  chengdu: '/audio/chengdu.mp3',
  plane: '/audio/plane.mp3',
  there: '/audio/there.mp3',
  trip: '/audio/trip.mp3',
  around: '/audio/around.mp3',
  travel: '/audio/travel.mp3',
  plan: '/audio/plan.mp3',
  'we will see the pandas in chengdu': '/audio/s1.mp3',
  'are we going there by plane': '/audio/s2.mp3',
  'we will have a one-day trip around chengdu': '/audio/s3.mp3',
  'what a nice travel plan': '/audio/s4.mp3',
  'who is going there? no trip for you': '/audio/g1.mp3',
  'is there a secret travel plan': '/audio/g2.mp3',
  'no plane and no panda trip today': '/audio/g3.mp3',
  'all quiet. no plane, no panda here': '/audio/g4.mp3',
  'no travel plan in this room': '/audio/g5.mp3'
};

function normalizeClipKey(s: string): string {
  return s.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
}

export function resolveAudioUrls(text: string): string[] {
  const fullKey = normalizeClipKey(text);
  if (CLIP_MAP[fullKey]) return [CLIP_MAP[fullKey]];
  // Support combined utterances like "panda. We will see the pandas in Chengdu."
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((p) => CLIP_MAP[normalizeClipKey(p)])
    .filter(Boolean);
  return parts;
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
  sentence?: UnitSentence;
  stage: WordStage;
  verifyStep: 1 | 2;
  verifyTotal: 1 | 2;
  verifyNotice?: string;
  stepTransitioning: boolean;
  rewardType: BoostRewardType;
  rewardLabel: string;
  clueId?: string;
  previewSeconds: number;
  options: string[];
  typedLetters: string[];
  selectedIndices: number[];
  usedHint: boolean;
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
  private previewTimer: number | null = null;
  private stepTransitionTimeout: number | null = null;
  private rewardTimeout: number | null = null;
  private stopMic: (() => void) | null = null;
  private seq = 1;

  private onUpdate: (payload: WordChallengePayload | null) => void;
  private onReward: (rewardType: BoostRewardType, wordEn: string, clueId?: string) => void;

  constructor(
    onUpdate: (payload: WordChallengePayload | null) => void,
    onReward: (rewardType: BoostRewardType, wordEn: string, clueId?: string) => void
  ) {
    this.onUpdate = onUpdate;
    this.onReward = onReward;
    this.load();
  }

  private load(): void {
    this.progress = {};
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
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
        this.progress[key] = { wordId: key, stage, masteredCount, mistakes, lastSeenAt };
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
        lastSeenAt: 0
      };
    }
    return this.progress[wordId];
  }

  public getOverallStats(): {
    totalStages: number;
    maxStages: number;
    masteredWords: UnitWord[];
    weakWords: { word: UnitWord; mistakes: number; stage: WordStage }[];
  } {
    let totalStages = 0;
    const masteredWords: UnitWord[] = [];
    const weakWords: { word: UnitWord; mistakes: number; stage: WordStage }[] = [];
    for (const w of UNIT5_WORDS) {
      const p = this.getProgress(w.id);
      const earned = p.masteredCount > 0 ? 4 : p.stage - 1;
      totalStages += earned;
      if (p.masteredCount > 0 && p.mistakes === 0) {
        masteredWords.push(w);
      } else if (p.mistakes > 0) {
        weakWords.push({ word: w, mistakes: p.mistakes, stage: p.stage });
      }
    }
    return { totalStages, maxStages: UNIT5_WORDS.length * 4, masteredWords, weakWords };
  }

  private pickNextWord(preferWeak = false): UnitWord {
    const now = Date.now();
    const scored = UNIT5_WORDS.map((w, idx) => {
      const p = this.getProgress(w.id);
      const ageSec = p.lastSeenAt ? (now - p.lastSeenAt) / 1000 : 9999;
      const cooldownPenalty = ageSec < 12 ? 1000 : 0;
      const weakBonus = preferWeak && p.mistakes > 0 ? -300 : p.mistakes > 0 ? -120 : 0;
      const inProgressBonus = p.stage === 2 || p.stage === 3 ? -80 : p.stage === 1 ? -40 + idx * 6 : 40;
      const reviewBonus = p.stage === 4 && ageSec > 90 ? -60 : 0;
      return { w, score: cooldownPenalty + weakBonus + inProgressBonus + reviewBonus - Math.min(ageSec, 60) * 0.4 };
    });
    scored.sort((a, b) => a.score - b.score);
    return scored[0].w;
  }

  public isActive(): boolean {
    return this.active !== null;
  }

  public startClueVerify(clueId: string, wordIds: [string, string], rewardLabel: string): void {
    this.clearTimers();
    const wordA = UNIT5_WORDS.find((w) => w.id === wordIds[0]) || UNIT5_WORDS[0];
    const wordB = UNIT5_WORDS.find((w) => w.id === wordIds[1]) || wordA;

    const challenge: ActiveChallenge = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word: wordA,
      secondWord: wordB,
      stage: 2,
      verifyStep: 1,
      verifyTotal: 2,
      stepTransitioning: false,
      rewardType: 'clue_verify',
      rewardLabel,
      clueId,
      previewSeconds: 0,
      options: shuffle([wordA.blankAnswer, wordA.distractors[0], wordA.distractors[1]]),
      typedLetters: [],
      selectedIndices: [],
      usedHint: false,
      hadMistake: false,
      errorFlash: false,
      solved: false,
      micListening: false,
      micTranscript: ''
    };
    this.active = challenge;
    speech.speak(wordA.exampleSentence, 0.82);
    this.emit();
  }

  public startBoost(rewardType: BoostRewardType, rewardLabel: string, forcedWordId?: string): void {
    this.clearTimers();

    if (rewardType === 'final_escape' || rewardType === 'safe') {
      const sentence =
        rewardType === 'final_escape'
          ? UNIT5_SENTENCES[3]
          : UNIT5_SENTENCES[Math.floor(Math.random() * 3)];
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

    const preferWeak = rewardType === 'escape_guard' || rewardType === 'tool_boost';
    const forced = forcedWordId ? UNIT5_WORDS.find((w) => w.id === forcedWordId) : undefined;
    const word = forced || this.pickNextWord(preferWeak);
    const prog = this.getProgress(word.id);
    // Two-layer verification on every Learning Ad:
    // Layer 1 = Meaning & Context sentence fill (with 5s study preview if first time seeing this word!)
    // Layer 2 = Active Spelling / Speaking of the exact same word!
    const previewSeconds = prog.stage === 1 ? 5 : 0;
    const options = shuffle([word.blankAnswer, word.distractors[0], word.distractors[1]]);

    const challenge: ActiveChallenge = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word,
      secondWord: word,
      stage: 2,
      verifyStep: 1,
      verifyTotal: 2,
      stepTransitioning: false,
      rewardType,
      rewardLabel,
      previewSeconds,
      options,
      typedLetters: [],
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
      speech.speak(`${word.en}. ${word.exampleSentence}`, 0.8);
      this.previewTimer = window.setInterval(() => {
        if (this.active !== challenge) {
          this.clearTimers();
          return;
        }
        challenge.previewSeconds -= 1;
        if (challenge.previewSeconds <= 0) {
          challenge.previewSeconds = 0;
          this.clearTimers();
          if (challenge.word) speech.speak(challenge.word.exampleSentence, 0.82);
        }
        this.emit();
      }, 1000);
    } else {
      speech.speak(word.exampleSentence, 0.82);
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
    if (!challenge || challenge.solved || challenge.stepTransitioning || challenge.previewSeconds > 0) return;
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
    const target = ch.word.spellTarget.toLowerCase();
    const nextIdx = ch.typedLetters.length;
    if (nextIdx >= target.length) return;
    const c = letter.toLowerCase();

    if (c === target[nextIdx]) {
      ch.typedLetters.push(c.toUpperCase());
      ch.errorFlash = false;
      ch.hintText = undefined;
      if (ch.typedLetters.length >= target.length) {
        this.completeSuccess();
      } else {
        this.emit();
      }
    } else {
      ch.hadMistake = true;
      ch.errorFlash = true;
      ch.hintText = `Try another letter! (${ch.word.syllables.replace(/[a-zA-Z]/g, '·')})`;
      const p = this.getProgress(ch.word.id);
      p.mistakes += 1;
      this.save();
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
    ch.usedHint = true;
    ch.hadMistake = true;
    const p = this.getProgress(ch.word.id);
    p.mistakes += 1;
    this.save();
    const nextChar = ch.word.spellTarget[ch.typedLetters.length];
    if (nextChar) this.handleLetter(nextChar);
  }

  /**
   * Close active challenge. If flushSolved is true and the player already solved
   * the challenge (waiting in the 1.65s celebration window), immediately apply
   * the earned reward instead of dropping it.
   */
  public close(flushSolved = false): boolean {
    const solvedChallenge = flushSolved && this.active?.solved ? this.active : null;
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

  private recordWordProgress(word: UnitWord, hadMistake: boolean, usedHint: boolean): void {
    const p = this.getProgress(word.id);
    p.lastSeenAt = Date.now();
    if (!hadMistake && !usedHint) {
      if (p.stage < 4) {
        p.stage = (p.stage + 1) as WordStage;
      } else {
        p.masteredCount += 1;
      }
      if (p.mistakes > 0) p.mistakes -= 1;
    } else if (p.stage === 4) {
      p.stage = 3;
    }
    this.save();
  }

  private completeSuccess(): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.stepTransitioning) return;

    // If Layer 1 of a 2-layer verification just passed, advance cleanly to Layer 2 (Active Spelling / Speaking)!
    if (ch.kind === 'word' && ch.verifyStep === 1 && ch.verifyTotal === 2 && ch.secondWord) {
      if (ch.word) {
        this.recordWordProgress(ch.word, ch.hadMistake, ch.usedHint);
      }
      ch.stepTransitioning = true;
      ch.errorFlash = false;
      ch.verifyNotice = `✓ CHECK 1/2 CLEAR! Now spell "${ch.secondWord.simpleClue}"!`;
      if (ch.word) speech.speak(ch.word.en, 0.84);
      this.emit();

      const nextWord = ch.secondWord;
      const nextProg = this.getProgress(nextWord.id);
      this.stepTransitionTimeout = window.setTimeout(() => {
        if (this.active !== ch) return;
        this.stepTransitionTimeout = null;
        ch.stepTransitioning = false;
        ch.verifyStep = 2;
        ch.verifyNotice = undefined;
        ch.word = nextWord;
        ch.stage = nextProg.stage >= 4 ? 4 : 3;
        ch.options = buildLetterPad(nextWord.spellTarget);
        ch.typedLetters = [];
        ch.selectedIndices = [];
        ch.hadMistake = false;
        ch.usedHint = false;
        ch.errorFlash = false;
        ch.hintText = undefined;
        ch.micListening = false;
        ch.micTranscript = '';
        speech.speak(nextWord.en, 0.82);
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

    if (ch.kind === 'word' && ch.word) {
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
        syllables: '',
        phonetic: '',
        clue: ch.sentence.prompt,
        exampleSentence: ch.sentence.fullSentence,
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
    const prompts: Record<WordStage, string> = {
      1: `CHECK 1/2 · MEANING: ${w.simpleClue}`,
      2: `CHECK 1/2 · USE IN SCENE: Pick the missing word!`,
      3: `CHECK 2/2 · SPELL IT! Type or click letters: ${w.simpleClue}`,
      4: `CHECK 2/2 · SPELL OR SPEAK! Say "${w.en}" or spell it!`
    };
    const hearText =
      ch.previewSeconds > 0
        ? `${w.en}. ${w.exampleSentence}`
        : ch.stage === 2
          ? w.exampleSentence
          : w.en;

    return {
      challengeId: ch.id,
      wordId: w.id,
      stage: ch.stage,
      rewardType: ch.rewardType,
      rewardLabel: ch.rewardLabel,
      lesson: w.lesson,
      imageUrl: w.imageUrl,
      emoji: w.emoji,
      previewActive: ch.previewSeconds > 0,
      previewSeconds: ch.previewSeconds,
      en: w.en,
      syllables: w.syllables,
      phonetic: w.phonetic,
      clue: w.simpleClue,
      exampleSentence: w.exampleSentence,
      prompt: prompts[ch.stage],
      sentenceDisplay: ch.stage === 2 ? w.blankSentence : undefined,
      options: ch.options,
      typedLetters: ch.stage >= 3 ? [...ch.typedLetters] : undefined,
      syllableBreaks: ch.stage >= 3 ? w.syllableBreaks : undefined,
      targetLength: ch.stage >= 3 ? w.spellTarget.length : undefined,
      canSpeakMic: ch.stage === 4 && speech.supportsMic(),
      micListening: ch.micListening,
      micTranscript: ch.micTranscript,
      errorFlash: ch.errorFlash,
      solved: ch.solved,
      hintText: ch.hintText,
      verifyStep: ch.verifyStep,
      verifyTotal: ch.verifyTotal,
      verifyNotice: ch.verifyNotice,
      audioUrls: resolveAudioUrls(hearText)
    };
  }

  private emit(): void {
    this.onUpdate(this.getPayload());
  }
}
