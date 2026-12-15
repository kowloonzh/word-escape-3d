export type PlayerSlot = 1 | 2;

export type WordStage = 1 | 2 | 3 | 4;

export type BoostRewardType =
  | 'energy'
  | 'coins'
  | 'bag'
  | 'tool_boost'
  | 'escape_guard'
  | 'distract_guard'
  | 'final_escape';

export interface WordChallengePayload {
  challengeId: string;
  wordId: string;
  stage: WordStage;
  rewardType: BoostRewardType;
  rewardLabel: string;
  lesson: string;
  imageUrl: string;
  emoji: string;
  /** Stage 1 shows a 3s preview card first, then switches to quiz */
  previewActive: boolean;
  previewSeconds: number;
  en: string;
  syllables: string;
  phonetic: string;
  clue: string;
  exampleSentence: string;
  /** Prompt shown in quiz phase */
  prompt: string;
  /** Stage 2 sentence with blank, or Stage 4 sentence */
  sentenceDisplay?: string;
  /** Stage 1/2 multiple choice options OR Stage 3 10-letter keypad OR Stage 4 sentence tiles */
  options: string[];
  /** Stage 3 typed letters or Stage 4 selected tile indices */
  typedLetters?: string[];
  selectedIndices?: number[];
  targetLength?: number;
  /** Stage 4 supports voice recognition */
  canSpeakMic?: boolean;
  micListening?: boolean;
  micTranscript?: string;
  errorFlash?: boolean;
  solved?: boolean;
  hintText?: string;
}

export interface GameHudSync {
  type: 'hud_sync';
  screen: 'title' | 'playing' | 'word_boost' | 'shop' | 'victory';
  day: number;
  clockText: string;
  energy: number;
  maxEnergy: number;
  coins: number;
  bagCount: number;
  bagMax: number;
  tunnelPercent: number;
  toolLevel: number;
  toolName: string;
  rugOpen: boolean;
  guardStatus: 'safe' | 'coming' | 'watching' | 'alert';
  guardDistance: number; // meters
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
    | 'boost_coins'
    | 'distract_guard'
    | 'send_energy';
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
  controllersConnected: number;
  assignedSlot?: PlayerSlot;
  occupiedSlots: PlayerSlot[];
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
  | WordInputMsg;
