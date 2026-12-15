// 4-Stage Progressive Spaced-Repetition English Engine (Replaces Video Ads!)
// Stage 1: First Meet (3s Illustrated Scene Card + Syllables + Listen & Match)
// Stage 2: Usage Scene (Fill in the blank in real Unit 5 context sentence)
// Stage 3: Active Spelling (Listen + Scene -> Type/Tap every letter A-Z)
// Stage 4: Voice / Master Recall (Speak into Mic OR Sentence Mastery)

import type { BoostRewardType, WordChallengePayload, WordStage } from '../../shared/protocol.js';
import { UNIT5_SENTENCES, UNIT5_WORDS, type UnitSentence, type UnitWord } from '../data/unit5.js';

export interface WordProgress {
  wordId: string;
  stage: WordStage; // next stage to practice (1..4)
  masteredCount: number;
  mistakes: number;
  lastSeenAt: number;
}

const STORAGE_KEY = 'escape_to_chengdu_learning_v1';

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

export class SpeechController {
  private voice: SpeechSynthesisVoice | null = null;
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

  public speak(text: string, rate = 0.9): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.voice?.lang || 'en-US';
      if (this.voice) u.voice = this.voice;
      u.rate = rate;
      u.pitch = 1.03;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }

  public supportsMic(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  public listenOnce(onResult: (transcript: string) => void, onEnd: () => void): (() => void) | null {
    if (!this.supportsMic()) return null;
    const w = window as unknown as Record<string, new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    }>;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return null;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      const res = e.results[0];
      if (res && res[0]) onResult(res[0].transcript);
    };
    rec.onerror = () => onEnd();
    rec.onend = () => onEnd();
    try {
      rec.start();
    } catch {
      onEnd();
      return null;
    }
    return () => {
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
  sentence?: UnitSentence;
  stage: WordStage;
  rewardType: BoostRewardType;
  rewardLabel: string;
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
  private stopMic: (() => void) | null = null;
  private seq = 1;
  private sentenceCursor = 0;

  private onUpdate: (payload: WordChallengePayload | null) => void;
  private onReward: (rewardType: BoostRewardType, wordEn: string) => void;

  constructor(
    onUpdate: (payload: WordChallengePayload | null) => void,
    onReward: (rewardType: BoostRewardType, wordEn: string) => void
  ) {
    this.onUpdate = onUpdate;
    this.onReward = onReward;
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) this.progress = JSON.parse(raw);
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
    // Focus on 4 active words at a time until they advance, mixed with spaced-review!
    const scored = UNIT5_WORDS.map((w, idx) => {
      const p = this.getProgress(w.id);
      const ageSec = p.lastSeenAt ? (now - p.lastSeenAt) / 1000 : 9999;
      // Avoid immediate back-to-back repeat of the exact same word unless only option
      const cooldownPenalty = ageSec < 12 ? 1000 : 0;
      const weakBonus = preferWeak && p.mistakes > 0 ? -300 : p.mistakes > 0 ? -120 : 0;
      // Prefer words currently in Stage 2 or 3 (in active learning loop) before introducing brand new Stage 1 words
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

  public startBoost(rewardType: BoostRewardType, rewardLabel: string): void {
    this.clearTimers();

    // Bag upgrade & Final Escape use full Unit 5 Sentence Assembly!
    if (rewardType === 'bag' || rewardType === 'final_escape') {
      const sentence =
        rewardType === 'final_escape'
          ? UNIT5_SENTENCES[3] // "What a nice travel plan!"
          : UNIT5_SENTENCES[this.sentenceCursor % UNIT5_SENTENCES.length];
      this.sentenceCursor += 1;

      this.active = {
        id: `ch_${this.seq++}`,
        kind: 'sentence',
        sentence,
        stage: 4,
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
      speech.speak(sentence.fullSentence, 0.88);
      this.emit();
      return;
    }

    const preferWeak = rewardType === 'escape_guard' || rewardType === 'tool_boost';
    const word = this.pickNextWord(preferWeak);
    const prog = this.getProgress(word.id);
    const stage: WordStage = prog.stage;

    let options: string[] = [];
    let previewSeconds = 0;

    if (stage === 1) {
      // Stage 1: 3-second Illustrated Memory Card -> Listen & Match!
      previewSeconds = 3;
      options = shuffle([word.en, word.distractors[0], word.distractors[1]]);
    } else if (stage === 2) {
      // Stage 2: Context Sentence Fill!
      options = shuffle([word.blankAnswer, word.distractors[0], word.distractors[1]]);
    } else if (stage === 3) {
      // Stage 3: Active Letter-by-Letter Spelling!
      options = buildLetterPad(word.spellTarget);
    } else {
      // Stage 4: Voice Pronounce OR Active Spelling Master Check!
      options = buildLetterPad(word.spellTarget);
    }

    this.active = {
      id: `ch_${this.seq++}`,
      kind: 'word',
      word,
      stage,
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

    if (stage === 1) {
      speech.speak(`${word.en}. ${word.exampleSentence}`, 0.86);
      this.previewTimer = window.setInterval(() => {
        if (!this.active) return;
        this.active.previewSeconds -= 1;
        if (this.active.previewSeconds <= 0) {
          this.active.previewSeconds = 0;
          this.clearTimers();
          if (this.active.word) speech.speak(this.active.word.en, 0.9);
        }
        this.emit();
      }, 1000);
    } else if (stage === 2) {
      speech.speak(word.exampleSentence, 0.88);
    } else {
      speech.speak(word.en, 0.88);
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
      const txt =
        this.active.stage === 2
          ? this.active.word.exampleSentence
          : this.active.word.en;
      speech.speak(txt, 0.86);
    }
  }

  public startVoiceCheck(): void {
    if (!this.active || this.active.solved) return;
    if (this.stopMic) {
      this.stopMic();
      this.stopMic = null;
    }
    const target =
      this.active.kind === 'sentence'
        ? this.active.sentence?.fullSentence || ''
        : this.active.word?.en || '';
    if (!target) return;

    this.active.micListening = true;
    this.active.micTranscript = 'Listening... Speak clearly!';
    this.emit();

    this.stopMic = speech.listenOnce(
      (transcript) => {
        if (!this.active) return;
        this.active.micTranscript = `Heard: "${transcript}"`;
        const normHeard = transcript.toLowerCase().replace(/[^a-z ]/g, '').trim();
        const normTarget = target.toLowerCase().replace(/[^a-z ]/g, '').trim();
        if (normHeard.includes(normTarget) || normTarget.includes(normHeard) && normHeard.length >= 3) {
          this.completeSuccess();
        } else {
          this.active.errorFlash = true;
          this.active.hintText = `Try saying "${target}" clearly, or spell it below!`;
          speech.speak(target, 0.84);
          this.emit();
        }
      },
      () => {
        if (this.active) {
          this.active.micListening = false;
          this.emit();
        }
      }
    );
  }

  public handlePick(index: number): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.previewSeconds > 0) return;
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
          }, 700);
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
        ch.hintText = `Not "${picked}"! Listen closely and check the picture!`;
        const p = this.getProgress(ch.word.id);
        p.mistakes += 1;
        this.save();
        speech.speak(ch.stage === 2 ? ch.word.exampleSentence : ch.word.en, 0.84);
        this.emit();
      }
    } else {
      // Stage 3 or Stage 4 letter tap
      this.handleLetter(ch.options[index]);
    }
  }

  public handleLetter(letter: string): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.previewSeconds > 0 || ch.kind !== 'word' || !ch.word) return;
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
    if (!ch || ch.solved) return;
    if (ch.kind === 'sentence') ch.selectedIndices.pop();
    else if (ch.stage >= 3) ch.typedLetters.pop();
    this.emit();
  }

  public handleHint(): void {
    const ch = this.active;
    if (!ch || ch.solved || ch.kind !== 'word' || !ch.word || ch.stage < 3) return;
    ch.usedHint = true;
    ch.hadMistake = true;
    const p = this.getProgress(ch.word.id);
    p.mistakes += 1;
    this.save();
    const nextChar = ch.word.spellTarget[ch.typedLetters.length];
    if (nextChar) this.handleLetter(nextChar);
  }

  public close(): void {
    this.clearTimers();
    this.active = null;
    this.emit();
  }

  private completeSuccess(): void {
    const ch = this.active;
    if (!ch) return;
    ch.solved = true;
    ch.errorFlash = false;

    const spoken =
      ch.kind === 'sentence' && ch.sentence
        ? ch.sentence.fullSentence
        : ch.word
          ? `${ch.word.en}! ${ch.word.exampleSentence}`
          : '';
    if (spoken) speech.speak(spoken, 0.92);

    if (ch.kind === 'word' && ch.word) {
      const p = this.getProgress(ch.word.id);
      p.lastSeenAt = Date.now();
      if (!ch.hadMistake && !ch.usedHint) {
        if (p.stage < 4) {
          p.stage = (p.stage + 1) as WordStage;
        } else {
          p.masteredCount += 1;
        }
        if (p.mistakes > 0) p.mistakes -= 1;
      } else {
        // Had mistake/hint: stay at current stage (or step back from 4->3) for extra repetition!
        if (p.stage === 4) p.stage = 3;
      }
      this.save();
    }

    this.emit();
    const reward = ch.rewardType;
    const label = ch.word?.en || ch.sentence?.fullSentence || '';
    setTimeout(() => {
      if (this.active === ch) {
        this.clearTimers();
        this.active = null;
        this.emit();
        this.onReward(reward, label);
      }
    }, 900);
  }

  private clearTimers(): void {
    if (this.previewTimer !== null) {
      window.clearInterval(this.previewTimer);
      this.previewTimer = null;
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
        hintText: ch.hintText
      };
    }

    const w = ch.word!;
    const prompts: Record<WordStage, string> = {
      1: `STEP 1 · HEAR & MATCH: ${w.simpleClue}`,
      2: `STEP 2 · USE IN SCENE: Fill in the missing word!`,
      3: `STEP 3 · SPELL IT! Listen & type the word: ${w.simpleClue}`,
      4: `STEP 4 · MASTER CHECK! Say "${w.en}" or spell it!`
    };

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
      targetLength: ch.stage >= 3 ? w.spellTarget.length : undefined,
      canSpeakMic: ch.stage === 4 && speech.supportsMic(),
      micListening: ch.micListening,
      micTranscript: ch.micTranscript,
      errorFlash: ch.errorFlash,
      solved: ch.solved,
      hintText: ch.hintText
    };
  }

  private emit(): void {
    this.onUpdate(this.getPayload());
  }
}
