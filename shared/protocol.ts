export type PlayerSlot = 1 | 2;

export type WordStage = 1 | 2 | 3 | 4;

export type BoostRewardType =
  | 'energy'
  | 'safe'
  | 'tool_boost'
  | 'escape_guard'
  | 'distract_guard'
  | 'clue_verify'
  | 'final_escape'
  | 'dictation_review'
  | 'pvz_sun'
  | 'pvz_plantfood'
  | 'pvz_shield'
  | 'pvz_revive'
  | 'rogue_take_all'
  | 'rogue_reroll'
  | 'rogue_chest'
  | 'rogue_nova'
  | 'rogue_revive';

export type GameScreen = 'title' | 'playing' | 'word_boost' | 'shop' | 'clue' | 'busted' | 'victory';

export interface WordChallengePayload {
  challengeId: string;
  wordId: string;
  stage: WordStage;
  rewardType: BoostRewardType;
  rewardLabel: string;
  lesson: string;
  imageUrl: string;
  emoji: string;
  previewActive: boolean;
  previewSeconds: number;
  en: string;
  zh?: string;
  syllables: string;
  phonetic: string;
  clue: string;
  exampleSentence: string;
  exampleZh?: string;
  /** Whether Chinese scaffold should be shown (Stage 1-2 yes; fades out in Stage 3-4!) */
  showZh?: boolean;
  prompt: string;
  sentenceDisplay?: string;
  options: string[];
  typedLetters?: string[];
  /** Stage 3 Half-Spell: pre-filled letters (string) vs missing slots (null) */
  prefilledSlots?: (string | null)[];
  /** Optional non-spelled prefix/suffix for multi-word proper nouns (e.g. "River " / ", D. C.") */
  spellPrefix?: string;
  spellSuffix?: string;
  syllableBreaks?: number[];
  selectedIndices?: number[];
  targetLength?: number;
  canSpeakMic?: boolean;
  micListening?: boolean;
  micTranscript?: string;
  errorFlash?: boolean;
  solved?: boolean;
  hintText?: string;
  /** Multi-step progress indicator (2-step check or Final Level Dictation 1/6..6/6) */
  verifyStep?: number;
  verifyTotal?: number;
  verifyNotice?: string;
  /** True during Final Level Dictation Boss Check or Mistake Notebook Drill */
  dictationMode?: boolean;
  /** Pre-generated neural English MP3 clip(s) for direct phone & host playback */
  audioUrls?: string[];
}

export interface GameHudSync {
  type: 'hud_sync';
  screen: GameScreen;
  day: number;
  clockText: string;
  energy: number;
  maxEnergy: number;
  cluesSolved: number;
  cluesTotal: number;
  tunnelPercent: number;
  toolLevel: number;
  toolName: string;
  rugOpen: boolean;
  guardStatus: 'safe' | 'coming' | 'watching' | 'alert';
  guardDistance: number;
  interactPrompt: string | null;
  interactAction: string | null;
  challenge?: WordChallengePayload;
  vibrate?: number | number[];
}

export interface ControllerMoveMsg {
  type: 'ctrl_move';
  slot?: PlayerSlot;
  moveX: number;
  moveY: number;
  lookDX: number;
  lookDY: number;
}

export interface ControllerActionMsg {
  type: 'ctrl_action';
  slot?: PlayerSlot;
  action:
    | 'start'
    | 'interact'
    | 'rug'
    | 'stow'
    | 'boost_energy'
    | 'distract_guard'
    | 'send_energy'
    | 'escape_guard'
    | 'close_clue';
}

export interface WordInputMsg {
  type: 'word_input';
  slot?: PlayerSlot;
  kind: 'pick' | 'letter' | 'undo' | 'hint' | 'hear' | 'skip_preview' | 'close';
  index?: number;
  letter?: string;
}

export interface RoomInfoMsg {
  type: 'room_info';
  roomId: string;
  controllerUrl: string;
  qrSvg: string;
  tailscaleUrl?: string;
  tailscaleQrSvg?: string;
  tailscaleIp?: string;
  controllersConnected: number;
  assignedSlot?: PlayerSlot;
  occupiedSlots: PlayerSlot[];
}

export interface ControllerLeftMsg {
  type: 'controller_left';
  slot: PlayerSlot;
}

export interface ErrorMsg {
  type: 'error';
  message: string;
}

export type ClientToServerMsg =
  | { type: 'join'; role: 'host' | 'controller'; roomId?: string }
  | { type: 'switch_slot'; slot: PlayerSlot }
  | GameHudSync
  | ControllerMoveMsg
  | ControllerActionMsg
  | WordInputMsg;

export type ServerToClientMsg =
  | RoomInfoMsg
  | GameHudSync
  | ControllerMoveMsg
  | ControllerActionMsg
  | WordInputMsg
  | ControllerLeftMsg
  | ErrorMsg;
