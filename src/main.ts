import type {
  BoostRewardType,
  GameHudSync,
  RoomInfoMsg,
  ServerToClientMsg,
  WordChallengePayload
} from '../shared/protocol.js';
import { UNIT5_WORDS } from './data/unit5.js';
import {
  EscapeWorld3D,
  TOOLS,
  TUNNEL_CHAPTERS,
  type EscapeState,
  type WallClueDef
} from './game/escapeWorld.js';
import { sfx } from './game/sfx.js';
import { ProgressiveWordEngine, speech } from './learning/wordEngine.js';

const mount = document.getElementById('world-mount')!;
const hudLayer = document.getElementById('hud-layer')!;

// Screens
const screenTitle = document.getElementById('screen-title')!;
const screenWordBoost = document.getElementById('screen-word-boost')!;
const screenShop = document.getElementById('screen-shop')!;
const screenClue = document.getElementById('screen-clue')!;
const screenBusted = document.getElementById('screen-busted')!;
const screenWordBook = document.getElementById('screen-word-book')!;
const screenVictory = document.getElementById('screen-victory')!;

// HUD elements
const hudEnergyFill = document.getElementById('hud-energy-fill')!;
const hudEnergyText = document.getElementById('hud-energy-text')!;
const hudClock = document.getElementById('hud-clock')!;
const hudTunnel = document.getElementById('hud-tunnel')!;
const hudGuard = document.getElementById('hud-guard')!;
const hudCoins = document.getElementById('hud-coins')!;
const hudBag = document.getElementById('hud-bag')!;
const hudTool = document.getElementById('hud-tool')!;
const crosshairDot = document.getElementById('crosshair-dot')!;
const interactCallout = document.getElementById('interact-callout')!;
const critBarWrap = document.getElementById('crit-bar-wrap')!;
const critNeedle = document.getElementById('crit-needle')!;
const toastBanner = document.getElementById('toast-banner')!;
const dialogueBanner = document.getElementById('dialogue-banner')!;
const dialogueSpeaker = document.getElementById('dialogue-speaker')!;
const dialogueText = document.getElementById('dialogue-text')!;
const goalCard = document.getElementById('goal-card')!;
const goalNow = document.getElementById('goal-now')!;
const gStep1 = document.getElementById('gstep-1')!;
const gStep2 = document.getElementById('gstep-2')!;
const gStep3 = document.getElementById('gstep-3')!;
const gStep4 = document.getElementById('gstep-4')!;

// Wall Clue Modal elements
const clueLessonBadge = document.getElementById('clue-lesson-badge')!;
const clueImg = document.getElementById('clue-img') as HTMLImageElement;
const clueWordsRow = document.getElementById('clue-words-row')!;
const clueSentence = document.getElementById('clue-sentence')!;
const clueTip = document.getElementById('clue-tip')!;

// QR / Pairing elements
const titleQrSvg = document.getElementById('title-qr-svg')!;
const titleQrUrl = document.getElementById('title-qr-url')!;
const titleConnPill = document.getElementById('title-conn-pill')!;
const titleQrPopover = document.getElementById('title-qr-popover')!;
const titleQrCount = document.getElementById('title-qr-count')!;
const qrPopover = document.getElementById('qr-popover')!;
const qrPopSvg = document.getElementById('qr-pop-svg')!;
const qrPopUrl = document.getElementById('qr-pop-url')!;
const qrCount = document.getElementById('qr-count')!;
const titleNetRow = document.getElementById('title-net-row')!;
const popNetRow = document.getElementById('pop-net-row')!;
const btnTitleLan = document.getElementById('btn-title-lan')!;
const btnTitleTs = document.getElementById('btn-title-ts')!;
const btnPopLan = document.getElementById('btn-pop-lan')!;
const btnPopTs = document.getElementById('btn-pop-ts')!;

// Word Boost Modal elements
const wordModal = document.getElementById('word-modal')!;
const wmRewardBadge = document.getElementById('wm-reward-badge')!;
const wmStageBadge = document.getElementById('wm-stage-badge')!;
const wmSceneImg = document.getElementById('wm-scene-img') as HTMLImageElement;
const wmLessonTag = document.getElementById('wm-lesson-tag')!;
const wmPreviewBox = document.getElementById('wm-preview-box')!;
const wmPreviewTimer = document.getElementById('wm-preview-timer')!;
const wmPreviewWord = document.getElementById('wm-preview-word')!;
const wmPreviewSyllables = document.getElementById('wm-preview-syllables')!;
const wmPreviewClue = document.getElementById('wm-preview-clue')!;
const wmPreviewExample = document.getElementById('wm-preview-example')!;
const wmQuizBox = document.getElementById('wm-quiz-box')!;
const wmPrompt = document.getElementById('wm-prompt')!;
const wmSentence = document.getElementById('wm-sentence')!;
const wmSlots = document.getElementById('wm-slots')!;
const wmMicRow = document.getElementById('wm-mic-row')!;
const btnWmMic = document.getElementById('btn-wm-mic')!;
const wmMicStatus = document.getElementById('wm-mic-status')!;
const wmHint = document.getElementById('wm-hint')!;
const wmOptions = document.getElementById('wm-options')!;
const btnWmUndo = document.getElementById('btn-wm-undo')!;
const btnWmHint = document.getElementById('btn-wm-hint')!;
const wmFootTip = document.getElementById('wm-foot-tip')!;

// Shop elements
const shopWantedBar = document.getElementById('shop-wanted-bar')!;
const shopBagSummary = document.getElementById('shop-bag-summary')!;
const shopBagChips = document.getElementById('shop-bag-chips')!;
const shopToolTitle = document.getElementById('shop-tool-title')!;
const shopToolDesc = document.getElementById('shop-tool-desc')!;
const btnBuyTool = document.getElementById('btn-buy-tool') as HTMLButtonElement;
const btnFreeTool = document.getElementById('btn-free-tool') as HTMLButtonElement;
const btnBuyPass = document.getElementById('btn-buy-pass') as HTMLButtonElement;
const shopBagDesc = document.getElementById('shop-bag-desc')!;
const shopPassDesc = document.getElementById('shop-pass-desc')!;

const btnStart = document.getElementById('btn-start') as HTMLButtonElement;

let ws: WebSocket | null = null;
let world: EscapeWorld3D | null = null;
let bustedPending = false;
let activeClue: WallClueDef | null = null;
let clueOpenedAt = 0;
let lastOptionsKey = '';
let eyeTimer: number | null = null;
let lastRoomInfo: RoomInfoMsg | null = null;
let qrNetMode: 'lan' | 'tailscale' =
  localStorage.getItem('escape_chengdu_qr_net') === 'tailscale' ? 'tailscale' : 'lan';

function renderRoomQr(): void {
  if (!lastRoomInfo) return;
  const hasTs = Boolean(lastRoomInfo.tailscaleQrSvg && lastRoomInfo.tailscaleUrl);
  titleNetRow.classList.toggle('hidden', !hasTs);
  popNetRow.classList.toggle('hidden', !hasTs);

  const useTs = hasTs && qrNetMode === 'tailscale';
  const svg = useTs ? lastRoomInfo.tailscaleQrSvg! : lastRoomInfo.qrSvg;
  const url = useTs ? lastRoomInfo.tailscaleUrl! : lastRoomInfo.controllerUrl;

  titleQrSvg.innerHTML = svg;
  titleQrUrl.textContent = url;
  qrPopSvg.innerHTML = svg;
  qrPopUrl.textContent = url;

  btnTitleLan.classList.toggle('active', !useTs);
  btnTitleTs.classList.toggle('active', useTs);
  btnPopLan.classList.toggle('active', !useTs);
  btnPopTs.classList.toggle('active', useTs);
}

function setQrNetMode(mode: 'lan' | 'tailscale'): void {
  qrNetMode = mode;
  try {
    localStorage.setItem('escape_chengdu_qr_net', mode);
  } catch {
    // ignore
  }
  renderRoomQr();
}

function sendWs(payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function hideAllModals(): void {
  screenWordBoost.classList.add('hidden');
  screenShop.classList.add('hidden');
  screenClue.classList.add('hidden');
  screenBusted.classList.add('hidden');
  screenWordBook.classList.add('hidden');
  screenVictory.classList.add('hidden');
  titleQrPopover.classList.add('hidden');
  activeClue = null;
}

function clearEyeTimer(): void {
  if (eyeTimer !== null) {
    window.clearInterval(eyeTimer);
    eyeTimer = null;
  }
}

function openWordBoost(rewardType: BoostRewardType, label: string, forcedWordId?: string): void {
  if (!world) return;
  screenShop.classList.add('hidden');
  screenClue.classList.add('hidden');
  screenBusted.classList.add('hidden');
  activeClue = null;
  world.setScreen('word_boost');
  wordEngine.startBoost(rewardType, label, forcedWordId);
}

function openWallClue(clue: WallClueDef): void {
  activeClue = clue;
  clueOpenedAt = performance.now();
  clueLessonBadge.textContent = `🖼️ ${clue.lesson.toUpperCase()} WALL PHOTO CLUE`;
  clueImg.src = clue.imageUrl;
  clueSentence.textContent = `“${clue.sentence}”`;
  clueTip.textContent = clue.tip;

  clueWordsRow.innerHTML = '';
  for (const wid of clue.wordIds) {
    const w = UNIT5_WORDS.find((x) => x.id === wid);
    if (!w) continue;
    const btn = document.createElement('button');
    btn.className = 'clue-word-btn';
    btn.innerHTML = `
      <div class="clue-word-title">🔊 ${w.emoji} ${w.en}</div>
      <div class="clue-word-sub">${w.syllables} · ${w.simpleClue}</div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.8));
    clueWordsRow.appendChild(btn);
  }

  screenClue.classList.remove('hidden');
  speech.speak(clue.sentence, 0.82);
  syncHudToPhones();
}

function closeWallClue(fromHostGesture = false): void {
  activeClue = null;
  screenClue.classList.add('hidden');
  if (world && world.state.screen === 'clue') {
    world.setScreen('playing');
    if (fromHostGesture) world.restorePointerLockIfNeeded();
  }
  syncHudToPhones();
}

function closeShopModal(fromHostGesture = false): void {
  screenShop.classList.add('hidden');
  if (world && world.state.screen === 'shop') {
    world.setScreen('playing');
    if (fromHostGesture) world.restorePointerLockIfNeeded();
  }
  syncHudToPhones();
}

function closeWordBoostModal(fromHostGesture = false): void {
  const flushedReward = wordEngine.close(true);
  screenWordBoost.classList.add('hidden');
  if (!world) return;
  if (flushedReward) {
    if (fromHostGesture && world.state.screen === 'playing') {
      world.restorePointerLockIfNeeded();
    }
    syncHudToPhones();
    return;
  }
  if (bustedPending) {
    world.setScreen('busted');
    screenBusted.classList.remove('hidden');
  } else if (world.state.screen === 'word_boost') {
    world.setScreen('playing');
    if (fromHostGesture) world.restorePointerLockIfNeeded();
  }
  syncHudToPhones();
}

function resetAndStartGame(): void {
  if (!world) return;
  bustedPending = false;
  clearEyeTimer();
  wordEngine.close();
  hideAllModals();
  world.startNewGame();
  syncHudToPhones([30]);
}

function returnToTitle(): void {
  bustedPending = false;
  clearEyeTimer();
  wordEngine.close();
  hideAllModals();
  if (world) {
    world.cancelPendingEscapeTimer();
    world.setScreen('title');
  }
  screenTitle.classList.remove('hidden');
  refreshMasteryUI();
  syncHudToPhones();
}

const wordEngine = new ProgressiveWordEngine(
  (payload) => {
    renderWordModal(payload);
    syncHudToPhones();
  },
  (rewardType, wordEn) => {
    if (rewardType === 'escape_guard') {
      bustedPending = false;
    }
    screenBusted.classList.add('hidden');
    screenShop.classList.add('hidden');
    if (world) {
      world.applyWordReward(rewardType, wordEn);
    }
    refreshMasteryUI();
    syncHudToPhones([40, 40, 90]);
  }
);

// Safe WebGL initialization with user-facing fallback if GPU/WebGL is disabled
try {
  world = new EscapeWorld3D(mount, {
    onStateChange: (st) => {
      renderHud(st);
      syncHudToPhones();
    },
    onOpenShop: () => {
      renderShop();
      screenShop.classList.remove('hidden');
      speech.speakAmbient('Are we going there by plane?', 0.82, 1800);
    },
    onInspectClue: (clue) => {
      openWallClue(clue);
    },
    onTriggerWordBoost: (rewardType, label, forcedWordId) => {
      openWordBoost(rewardType, label, forcedWordId);
    },
    onCaughtByGuard: () => {
      bustedPending = true;
      wordEngine.close();
      screenWordBoost.classList.add('hidden');
      screenShop.classList.add('hidden');
      screenBusted.classList.remove('hidden');
      syncHudToPhones([120, 60, 120]);
    },
    onEscapeVictory: () => {
      bustedPending = false;
      hideAllModals();
      renderVictory();
      screenVictory.classList.remove('hidden');
      syncHudToPhones([60, 40, 60, 40, 140]);
    }
  });
} catch (err) {
  console.error('[EscapeToChengdu] WebGL initialization failed:', err);
  world = null;
  btnStart.disabled = true;
  btnStart.textContent = '⚠️ WEBGL 3D UNAVAILABLE';
  const sub = document.querySelector('.comic-sub');
  if (sub) {
    sub.textContent =
      '⚠️ WebGL 3D could not start in this browser. Please enable Hardware Acceleration or open in Chrome / Safari. You can still open the Unit 5 Word Book below!';
  }
}

function refreshMasteryUI(): void {
  const stats = wordEngine.getOverallStats();
  const pct = stats.maxStages > 0 ? Math.round((stats.totalStages / stats.maxStages) * 100) : 0;
  document.getElementById('title-mastery-text')!.textContent =
    `⭐ UNIT 5 MASTERY: ${stats.totalStages} / ${stats.maxStages} STAGES`;
  document.getElementById('title-mastery-pct')!.textContent = `${pct}%`;
  document.getElementById('title-mastery-fill')!.style.width = `${pct}%`;
}

function renderHud(st: EscapeState): void {
  const inGame = st.screen !== 'title';
  hudLayer.classList.toggle('hidden', !inGame);
  screenTitle.classList.toggle('hidden', st.screen !== 'title');

  const epct = Math.max(0, Math.min(100, (st.energy / st.maxEnergy) * 100));
  hudEnergyFill.style.width = `${epct}%`;
  hudEnergyText.textContent = `${Math.floor(st.energy)} / ${st.maxEnergy}`;

  hudClock.textContent = `DAY ${st.day} · ${world ? world.getClockText() : '09:00'}`;
  const chapIdx = Math.min(3, Math.floor(st.tunnelPercent / 25));
  hudTunnel.textContent = `🕳️ ${Math.floor(st.tunnelPercent)}% · ${TUNNEL_CHAPTERS[chapIdx].shortName}`;
  hudCoins.textContent = String(st.coins);
  hudBag.textContent = `${st.bag.length}/${st.bagMax}`;

  const tool = TOOLS[st.toolLevel];
  hudTool.textContent = st.toolStowed ? `🫥 ${tool.name} (Hidden)` : `⛏️ ${tool.name} (Lv.${st.toolLevel})`;

  hudGuard.className = `guard-pill ${st.guardStatus}`;
  if (st.guardStatus === 'safe') hudGuard.textContent = `🟢 GUARD SAFE (${st.guardDistance}m)`;
  else if (st.guardStatus === 'coming') hudGuard.textContent = `🟡 GUARD COMING! PRESS [R] & [H]!`;
  else if (st.guardStatus === 'watching') hudGuard.textContent = `🔴 GUARD LOOKING! STAY HIDDEN!`;
  else hudGuard.textContent = `🚨 CAUGHT!`;

  crosshairDot.classList.toggle('active', Boolean(st.interactTarget));
  interactCallout.classList.toggle('hidden', !st.interactPrompt || st.screen !== 'playing');
  if (st.interactPrompt) interactCallout.textContent = st.interactPrompt;

  const showCrit =
    st.screen === 'playing' && st.interactTarget === 'tunnel' && st.tunnelPercent < 100 && st.toolLevel > 0;
  critBarWrap.classList.toggle('hidden', !showCrit);
  if (showCrit) critNeedle.style.left = `${st.digCritPhase * 100}%`;

  toastBanner.classList.toggle('hidden', !st.toastText);
  if (st.toastText) {
    toastBanner.textContent = st.toastText;
    toastBanner.style.borderColor = st.toastColor;
    toastBanner.style.color = st.toastColor;
  }

  const showDialogue = Boolean(st.dialogueText) && st.screen === 'playing';
  dialogueBanner.classList.toggle('hidden', !showDialogue);
  if (showDialogue) {
    dialogueSpeaker.textContent = st.dialogueSpeaker;
    dialogueText.textContent = st.dialogueText;
    dialogueBanner.style.borderColor = st.dialogueAccent;
  }

  // Always-visible 4-step Escape Roadmap & exact next action
  const s1Done = st.toolLevel > 0;
  const s2Done = st.tunnelPercent >= 100;
  const s3Done = st.hasFlightPass;
  const readyExit = s1Done && s2Done && s3Done;

  gStep1.className = s1Done ? 'gstep done' : 'gstep active';
  gStep1.textContent = s1Done ? '✓ 1. Spoon' : '1. Spoon';
  gStep2.className = s2Done ? 'gstep done' : s1Done ? 'gstep active' : 'gstep';
  gStep2.textContent = s2Done ? '✓ 2. Dig 100%' : `2. Dig ${Math.floor(st.tunnelPercent)}%`;
  gStep3.className = s3Done ? 'gstep done' : s2Done ? 'gstep active' : 'gstep';
  gStep3.textContent = s3Done ? '✓ 3. Plane Pass' : '3. Plane Pass';
  gStep4.className = readyExit ? 'gstep active' : 'gstep';
  gStep4.textContent = '4. Fly Out!';
  goalCard.classList.toggle('ready-exit', readyExit);

  if (!s1Done) {
    goalNow.textContent = '👉 Look LEFT at the Bed → Press [F] to get Small Spoon!';
  } else if (readyExit) {
    goalNow.textContent = st.rugOpen
      ? '🚀 Look at the glowing GREEN tunnel → Press [F] to FLY TO CHENGDU!'
      : '🧶 Press [R] to open the Panda Rug, then press [F] on the tunnel to ESCAPE!';
  } else if (s2Done && !s3Done) {
    goalNow.textContent =
      st.coins >= 60
        ? '✈️ Look RIGHT at Trade Desk → Press [F] & buy Chengdu Plane Pass (60 🪙)!'
        : `🪙 Need 60 Coins for Plane Pass (${st.coins}/60): Sell at Desk (RIGHT) or click "+ FREE"!`;
  } else if (st.bag.length >= st.bagMax) {
    goalNow.textContent = '🎒 Bag FULL! Look RIGHT at Trade Desk → Press [F] to sell items!';
  } else if (!st.rugOpen) {
    goalNow.textContent = '🧶 Walk to the Panda Rug on the floor → Press [R] to lift it!';
  } else {
    goalNow.textContent = `⛏️ Aim at the open hole → Click / [F] to DIG! (${Math.floor(st.tunnelPercent)}% / 100%)`;
  }
}

function renderWordModal(p: WordChallengePayload | null): void {
  if (!p) {
    screenWordBoost.classList.add('hidden');
    lastOptionsKey = '';
    return;
  }
  screenWordBoost.classList.remove('hidden');
  wordModal.classList.toggle('error', Boolean(p.errorFlash));
  wordModal.classList.toggle('solved', Boolean(p.solved));

  wmRewardBadge.textContent = p.rewardLabel;
  const stageLabels: Record<number, string> = {
    1: 'STAGE 1/4 · FIRST MEET',
    2: 'STAGE 2/4 · SCENE CONTEXT',
    3: 'STAGE 3/4 · ACTIVE SPELL',
    4: 'STAGE 4/4 · MASTER & SPEAK'
  };
  wmStageBadge.textContent = p.solved ? '✓ AWESOME! REWARD UNLOCKED!' : stageLabels[p.stage] || 'UNIT 5 BOOST';
  if (wmSceneImg.getAttribute('src') !== p.imageUrl) wmSceneImg.src = p.imageUrl;
  wmLessonTag.textContent = `${p.emoji} ${p.lesson}`;

  wmPreviewBox.classList.toggle('hidden', !p.previewActive);
  wmQuizBox.classList.toggle('hidden', p.previewActive);

  if (p.previewActive) {
    wmPreviewTimer.textContent = `👀 LOOK & LISTEN! ${p.previewSeconds}s...`;
    wmPreviewWord.textContent = p.en;
    wmPreviewSyllables.textContent = `${p.syllables}  ·  ${p.phonetic}`;
    wmPreviewClue.textContent = p.clue;
    wmPreviewExample.textContent = `“${p.exampleSentence}”`;
    return;
  }

  wmPrompt.textContent = p.solved ? `✓ GREAT JOB! "${p.en}"` : p.prompt;
  const showSentenceBox = Boolean(p.sentenceDisplay) || Boolean(p.solved && p.exampleSentence);
  wmSentence.classList.toggle('hidden', !showSentenceBox);
  if (showSentenceBox) {
    wmSentence.textContent = p.solved ? `🔊 “${p.exampleSentence}”` : p.sentenceDisplay || '';
  }

  const isSpell = Boolean(p.typedLetters);
  const isSentence = Boolean(p.selectedIndices);
  wmSlots.classList.toggle('hidden', !isSpell && !isSentence);
  btnWmUndo.classList.toggle('hidden', !isSpell && !isSentence);
  btnWmHint.classList.toggle('hidden', !isSpell);

  if (isSpell || isSentence) {
    wmSlots.innerHTML = '';
    const len = p.targetLength || 0;
    for (let i = 0; i < len; i++) {
      const div = document.createElement('div');
      if (isSpell) {
        const ch = p.typedLetters?.[i];
        div.className = ch ? 'wm-slot filled' : 'wm-slot empty';
        div.textContent = ch || '_';
      } else {
        const idx = p.selectedIndices?.[i];
        div.className = idx !== undefined ? 'wm-slot filled' : 'wm-slot empty';
        div.textContent = idx !== undefined ? p.options[idx] : `${i + 1}`;
      }
      wmSlots.appendChild(div);
    }
  }

  wmMicRow.classList.toggle('hidden', !p.canSpeakMic);
  if (p.canSpeakMic) {
    btnWmMic.classList.toggle('listening', Boolean(p.micListening));
    btnWmMic.textContent = p.micListening ? '🎙️ LISTENING... SPEAK NOW!' : `🎙️ SPEAK "${p.en.toUpperCase()}"`;
    wmMicStatus.textContent = p.micTranscript || 'Say the word clearly, or spell it below!';
  }

  wmHint.textContent = p.hintText || '';
  wmFootTip.textContent = isSpell
    ? 'Type A-Z on your keyboard or click the letter buttons!'
    : 'Click an option or press 1-6 on your keyboard!';

  const key = `${p.challengeId}|${p.previewActive}|${p.options.join('|')}`;
  if (key !== lastOptionsKey) {
    lastOptionsKey = key;
    wmOptions.innerHTML = '';
    p.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'wm-opt-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => wordEngine.handlePick(idx));
      wmOptions.appendChild(btn);
    });
  }
  const btns = wmOptions.querySelectorAll<HTMLButtonElement>('.wm-opt-btn');
  btns.forEach((btn, idx) => {
    btn.disabled = Boolean(p.solved) || (isSentence && Boolean(p.selectedIndices?.includes(idx)));
  });
}

function renderShop(): void {
  if (!world) return;
  const st = world.state;
  const wantedWord = UNIT5_WORDS.find((w) => w.id === st.wantedWordId);
  if (wantedWord) {
    shopWantedBar.innerHTML = `⭐ WANTED TODAY: <strong>${wantedWord.emoji} ${wantedWord.en}</strong> (2× COINS!) · “${wantedWord.exampleSentence}”`;
  }

  const totalLoot = st.bag.reduce((s, x) => s + (x.wordId === st.wantedWordId ? x.value * 2 : x.value), 0);
  shopBagSummary.textContent =
    st.bag.length > 0
      ? `🎒 Bag (${st.bag.length}/${st.bagMax}) · Total Value = ${totalLoot} 🪙`
      : `🎒 Bag is empty (0/${st.bagMax}). Dig under the Panda Rug to find Unit 5 items!`;

  shopBagChips.innerHTML = '';
  for (const item of st.bag) {
    const isWanted = item.wordId === st.wantedWordId;
    const chip = document.createElement('span');
    chip.className = isWanted ? 'bag-chip wanted' : 'bag-chip';
    chip.textContent = `${item.emoji} ${item.name} [${item.wordEn}] · ${isWanted ? item.value * 2 : item.value}🪙${isWanted ? ' 2×' : ''}`;
    shopBagChips.appendChild(chip);
  }

  if (st.toolLevel === 0) {
    shopToolTitle.textContent = '🛏️ Find Small Spoon First!';
    shopToolDesc.textContent = 'Look under your Bed to grab the Small Spoon before buying new tools.';
    btnBuyTool.textContent = 'LOCKED (CHECK BED)';
    btnBuyTool.disabled = true;
    btnFreeTool.disabled = true;
  } else {
    const nextTool = TOOLS[st.toolLevel + 1];
    if (nextTool) {
      shopToolTitle.textContent = `Upgrade: ${nextTool.name} (Lv.${nextTool.level})`;
      shopToolDesc.textContent = nextTool.desc;
      btnBuyTool.textContent = `🪙 BUY (${nextTool.price} Coins)`;
      btnBuyTool.disabled = st.coins < nextTool.price;
      btnFreeTool.disabled = false;
    } else {
      shopToolTitle.textContent = '⛏️ MAX TOOL: Super Laser Drill!';
      shopToolDesc.textContent = 'You already have the fastest digging drill!';
      btnBuyTool.textContent = '✓ MAX LEVEL';
      btnBuyTool.disabled = true;
      btnFreeTool.disabled = true;
    }
  }

  shopBagDesc.textContent = `Now holds ${st.bagMax} items. Build 1 Unit 5 sentence for +5 FREE slots!`;
  if (st.hasFlightPass) {
    shopPassDesc.textContent = '✓ Chengdu Plane Pass ready! Dig to 100% and fly there!';
    btnBuyPass.textContent = '✓ OWNED';
    btnBuyPass.disabled = true;
  } else {
    shopPassDesc.textContent = 'Buy this pass so you can fly to Chengdu when Tunnel hits 100%!';
    btnBuyPass.textContent = `🪙 BUY PASS (60 Coins)`;
    btnBuyPass.disabled = st.coins < 60;
  }
}

function renderWordBook(): void {
  const grid = document.getElementById('wordbook-grid')!;
  grid.innerHTML = '';
  for (const w of UNIT5_WORDS) {
    const p = wordEngine.getProgress(w.id);
    const stageBadge = p.masteredCount > 0 ? '🏆 MASTERED' : `Stage ${p.stage}/4`;
    const btn = document.createElement('button');
    btn.className = 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en}</span><span class="wb-stage">${stageBadge}</span></div>
        <div class="wb-clue">${w.syllables} · ${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}”</div>
      </div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
    grid.appendChild(btn);
  }
}

function renderVictory(): void {
  const grid = document.getElementById('victory-report-grid')!;
  grid.innerHTML = '';
  for (const w of UNIT5_WORDS) {
    const p = wordEngine.getProgress(w.id);
    const status =
      p.masteredCount > 0 ? '🏆 MASTERED' : p.mistakes > 0 ? `🎯 Stage ${p.stage}/4 (Practice)` : `⭐ Stage ${p.stage}/4`;
    const btn = document.createElement('button');
    btn.className = 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en}</span><span class="wb-stage">${status}</span></div>
        <div class="wb-clue">${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}”</div>
      </div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
    grid.appendChild(btn);
  }

  clearEyeTimer();
  let left = 20;
  const elTimer = document.getElementById('eyecare-timer')!;
  const elMsg = document.getElementById('eyecare-msg')!;
  elTimer.textContent = `${left}s`;
  elMsg.textContent = 'Great escape! Look far out the window for 20 seconds to rest your eyes!';
  eyeTimer = window.setInterval(() => {
    left -= 1;
    if (left <= 0) {
      elTimer.textContent = '✓ DONE';
      elMsg.textContent = 'Eyes rested! Great adventure and English study today!';
      clearEyeTimer();
    } else {
      elTimer.textContent = `${left}s`;
    }
  }, 1000);
}

function syncHudToPhones(vibrate?: number | number[]): void {
  if (!world) return;
  const st = world.state;
  const msg: GameHudSync = {
    type: 'hud_sync',
    screen: st.screen,
    day: st.day,
    clockText: world.getClockText(),
    energy: Math.floor(st.energy),
    maxEnergy: st.maxEnergy,
    coins: st.coins,
    bagCount: st.bag.length,
    bagMax: st.bagMax,
    tunnelPercent: Math.floor(st.tunnelPercent),
    toolLevel: st.toolLevel,
    toolName: TOOLS[st.toolLevel].name,
    rugOpen: st.rugOpen,
    guardStatus: st.guardStatus,
    guardDistance: st.guardDistance,
    interactPrompt: st.interactPrompt,
    interactAction: st.interactTarget,
    challenge: wordEngine.getPayload() || undefined,
    vibrate
  };
  sendWs(msg);
}

// Keyboard shortcuts inside Word Boost Modal, Wall Clue Modal & Shop
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;

  if (activeClue) {
    // Ignore the exact keydown event that just opened the Wall Clue (prevents F flash-close!)
    if (e.defaultPrevented || performance.now() - clueOpenedAt < 120) return;
    const focusedBtn = document.activeElement?.tagName === 'BUTTON';
    if (e.code === 'Escape' || e.code === 'KeyF' || (e.code === 'Space' && !focusedBtn)) {
      e.preventDefault();
      closeWallClue(true);
    }
    return;
  }

  if (world?.state.screen === 'shop' && e.code === 'Escape') {
    e.preventDefault();
    closeShopModal(true);
    return;
  }

  if (!wordEngine.isActive()) return;
  const payload = wordEngine.getPayload();
  if (!payload) return;

  const activeEl = document.activeElement;
  const focusedButton = activeEl && activeEl.tagName === 'BUTTON';

  if (payload.previewActive) {
    if ((e.code === 'Enter' || e.code === 'Space') && !focusedButton) {
      e.preventDefault();
      wordEngine.skipPreview();
    }
    return;
  }

  const isSpell = Boolean(payload.typedLetters);
  if (isSpell && /^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    wordEngine.handleLetter(e.key);
  } else if (e.code === 'Backspace') {
    e.preventDefault();
    wordEngine.handleUndo();
  } else if (e.code >= 'Digit1' && e.code <= 'Digit6' && !isSpell) {
    e.preventDefault();
    wordEngine.handlePick(Number(e.code.replace('Digit', '')) - 1);
  }
});

// UI Button Bindings
btnStart.addEventListener('click', () => resetAndStartGame());
document.getElementById('btn-victory-again')!.addEventListener('click', () => resetAndStartGame());
document.getElementById('btn-victory-home')!.addEventListener('click', () => returnToTitle());

document.getElementById('btn-word-book')!.addEventListener('click', () => {
  renderWordBook();
  screenWordBook.classList.remove('hidden');
});
document.getElementById('btn-wb-close')!.addEventListener('click', () => {
  screenWordBook.classList.add('hidden');
});

// HUD Boost Buttons
document.getElementById('btn-boost-energy')!.addEventListener('click', () => {
  if (world?.state.screen === 'playing') openWordBoost('energy', '⚡ REFILL FULL ENERGY (FREE!)');
});
document.getElementById('btn-boost-coins')!.addEventListener('click', () => {
  if (world?.state.screen === 'playing') openWordBoost('coins', '🪙 +35 FREE COINS!');
});
document.getElementById('btn-boost-bag')!.addEventListener('click', () => {
  if (world?.state.screen === 'playing') openWordBoost('bag', '🎒 +5 BACKPACK SLOTS (1 SENTENCE)');
});

document.getElementById('btn-quick-rug')!.addEventListener('click', () => world?.toggleRugQuick());
document.getElementById('btn-quick-stow')!.addEventListener('click', () => world?.toggleStowTool());
document.getElementById('btn-lock-mouse')!.addEventListener('click', () => world?.requestPointerLock());

// Word Modal Controls
document.getElementById('btn-wm-hear')!.addEventListener('click', () => wordEngine.hearAudio());
document.getElementById('btn-wm-ready')!.addEventListener('click', () => wordEngine.skipPreview());
btnWmUndo.addEventListener('click', () => wordEngine.handleUndo());
btnWmHint.addEventListener('click', () => wordEngine.handleHint());
btnWmMic.addEventListener('click', () => wordEngine.startVoiceCheck());
document.getElementById('btn-wm-close')!.addEventListener('click', () => closeWordBoostModal(true));

// Shop Controls
document.getElementById('btn-shop-close')!.addEventListener('click', () => closeShopModal(true));

// Wall Clue Controls
document.getElementById('btn-clue-close')!.addEventListener('click', () => closeWallClue(true));
document.getElementById('btn-clue-done')!.addEventListener('click', () => closeWallClue(true));
document.getElementById('btn-clue-hear')!.addEventListener('click', () => {
  if (activeClue) speech.speak(activeClue.sentence, 0.8);
});
document.getElementById('btn-shop-sell')!.addEventListener('click', () => {
  world?.sellAllLoot();
  renderShop();
});
btnBuyTool.addEventListener('click', () => {
  world?.buyToolUpgrade();
  renderShop();
});
btnFreeTool.addEventListener('click', () => {
  if (world && world.state.toolLevel >= 1 && world.state.toolLevel < TOOLS.length - 1) {
    openWordBoost('tool_boost', '⛏️ FREE TOOL UPGRADE!');
  }
});
document.getElementById('btn-free-bag')!.addEventListener('click', () => {
  openWordBoost('bag', '🎒 +5 FREE BACKPACK SLOTS!');
});
btnBuyPass.addEventListener('click', () => {
  const bought = world?.buyFlightPass();
  renderShop();
  if (bought && world && world.state.tunnelPercent >= 100) {
    closeShopModal(true);
    world.showToast('🚀 Plane Pass READY! Open Rug [R] & press [F] on the green tunnel to ESCAPE!', '#4ade80', 6.0);
  }
});

// Guard Busted Controls
document.getElementById('btn-busted-word')!.addEventListener('click', () => {
  openWordBoost('escape_guard', '😎 DISTRACT GUARD & ESCAPE FREE!');
});
document.getElementById('btn-busted-fine')!.addEventListener('click', () => {
  bustedPending = false;
  screenBusted.classList.add('hidden');
  world?.payGuardFine();
});

// Utility Controls
const btnMute = document.getElementById('btn-mute')!;
btnMute.addEventListener('click', () => {
  sfx.muted = !sfx.muted;
  speech.muted = sfx.muted;
  if (speech.muted) speech.stop();
  btnMute.textContent = sfx.muted ? '🔇' : '🔊';
});
document.getElementById('btn-qr')!.addEventListener('click', () => qrPopover.classList.toggle('hidden'));
document.getElementById('btn-title-qr')!.addEventListener('click', () => titleQrPopover.classList.toggle('hidden'));
btnTitleLan.addEventListener('click', () => setQrNetMode('lan'));
btnTitleTs.addEventListener('click', () => setQrNetMode('tailscale'));
btnPopLan.addEventListener('click', () => setQrNetMode('lan'));
btnPopTs.addEventListener('click', () => setQrNetMode('tailscale'));
document.getElementById('btn-fs')!.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});

// WebSocket Pairing with Phone Controllers
function connectHostWs(): void {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const savedRoom = sessionStorage.getItem('escape_chengdu_room') || undefined;
  const socket = new WebSocket(`${proto}//${location.host}/ws`);
  ws = socket;

  socket.addEventListener('open', () => {
    sendWs({ type: 'join', role: 'host', roomId: savedRoom });
  });

  socket.addEventListener('message', (ev) => {
    let msg: ServerToClientMsg;
    try {
      msg = JSON.parse(String(ev.data));
    } catch {
      return;
    }
    if (msg.type === 'room_info') {
      sessionStorage.setItem('escape_chengdu_room', msg.roomId);
      lastRoomInfo = msg;
      if (msg.tailscaleIp && location.hostname === msg.tailscaleIp) {
        qrNetMode = 'tailscale';
      }
      renderRoomQr();
      qrCount.textContent = String(msg.controllersConnected);
      titleQrCount.textContent = String(msg.controllersConnected);

      if (msg.controllersConnected > 0) {
        titleConnPill.textContent = `✓ ${msg.controllersConnected} PHONE${msg.controllersConnected > 1 ? 'S' : ''} READY`;
        titleConnPill.className = 'conn-pill online';
      } else {
        titleConnPill.textContent = `ROOM ${msg.roomId} · SCAN TO JOIN`;
        titleConnPill.className = 'conn-pill';
      }
      return;
    }

    if (msg.type === 'controller_left') {
      if (msg.slot === 1) world?.clearRemoteMove();
      return;
    }

    if (!world) return;

    if (msg.type === 'ctrl_move') {
      // Only P1 phone drives 3D movement/camera!
      if (msg.slot === 1 && world.state.screen === 'playing') {
        world.applyRemoteMove(msg.moveX, msg.moveY, msg.lookDX, msg.lookDY);
      }
      return;
    }

    if (msg.type === 'ctrl_action') {
      const scr = world.state.screen;
      const slot = msg.slot || 1;

      if (msg.action === 'start') {
        if (scr === 'title' || scr === 'victory') {
          resetAndStartGame();
        }
        return;
      }

      if (msg.action === 'escape_guard' && scr === 'busted') {
        openWordBoost('escape_guard', '😎 ANSWER 1 WORD & SLIP PAST (FREE!)');
        return;
      }

      if (msg.action === 'close_clue' && scr === 'clue') {
        closeWallClue();
        return;
      }

      // Reject all in-game actions unless currently in 'playing'
      if (scr !== 'playing') return;

      if (slot === 1) {
        if (msg.action === 'interact') world.triggerPrimaryInteract();
        else if (msg.action === 'rug') world.toggleRugQuick();
        else if (msg.action === 'stow') world.toggleStowTool();
        else if (msg.action === 'boost_energy') openWordBoost('energy', '⚡ REFILL FULL ENERGY (FREE!)');
        else if (msg.action === 'boost_coins') openWordBoost('coins', '🪙 +35 FREE COINS!');
      } else if (slot === 2) {
        if (msg.action === 'distract_guard') openWordBoost('distract_guard', '📢 P2 DISTRACT GUARD (+10s SAFE!)');
        else if (msg.action === 'send_energy') openWordBoost('energy', '⚡ P2 SEND FULL ENERGY TO P1!');
        else if (msg.action === 'boost_coins') openWordBoost('coins', '🪙 P2 SEND +35 COINS TO P1!');
      }
      return;
    }

    if (msg.type === 'word_input' && wordEngine.isActive()) {
      if (msg.kind === 'pick' && msg.index !== undefined) wordEngine.handlePick(msg.index);
      else if (msg.kind === 'letter' && msg.letter) wordEngine.handleLetter(msg.letter);
      else if (msg.kind === 'undo') wordEngine.handleUndo();
      else if (msg.kind === 'hint') wordEngine.handleHint();
      else if (msg.kind === 'hear') wordEngine.hearAudio();
      else if (msg.kind === 'skip_preview') wordEngine.skipPreview();
      else if (msg.kind === 'close') closeWordBoostModal();
    }
  });

  socket.addEventListener('close', () => setTimeout(connectHostWs, 1500));
}

refreshMasteryUI();
connectHostWs();
