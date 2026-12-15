import type {
  BoostRewardType,
  GameHudSync,
  RoomInfoMsg,
  ServerToClientMsg,
  WordChallengePayload
} from '../shared/protocol.js';
import { getLevelDef, UNIT5_LEVELS, UNIT5_WORDS, type LevelId } from './data/unit5.js';
import {
  EscapeWorld3D,
  getLevelClues,
  SCENE_THEMES,
  TOOLS,
  TUNNEL_LAYER_NAMES,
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
const screenFlight = document.getElementById('screen-flight')!;
const screenVictory = document.getElementById('screen-victory')!;

// Flight Cutscene elements
const flightStatusBadge = document.getElementById('flight-status-badge')!;
const flightRoutePct = document.getElementById('flight-route-pct')!;
const flightRouteFill = document.getElementById('flight-route-fill')!;
const flightRoutePlane = document.getElementById('flight-route-plane')!;
const flightCaptainEn = document.getElementById('flight-captain-en')!;
const flightCaptainZh = document.getElementById('flight-captain-zh')!;

// HUD elements
const hudEnergyFill = document.getElementById('hud-energy-fill')!;
const hudEnergyText = document.getElementById('hud-energy-text')!;
const hudClock = document.getElementById('hud-clock')!;
const hudTunnel = document.getElementById('hud-tunnel')!;
const hudGuard = document.getElementById('hud-guard')!;
const hudClues = document.getElementById('hud-clues')!;
const hudPass = document.getElementById('hud-pass')!;
const hudPassPill = document.getElementById('hud-pass-pill')!;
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
const clueStatusBadge = document.getElementById('clue-status-badge')!;
const clueImg = document.getElementById('clue-img') as HTMLImageElement;
const clueWordsRow = document.getElementById('clue-words-row')!;
const clueSentence = document.getElementById('clue-sentence')!;
const clueTip = document.getElementById('clue-tip')!;
const btnClueDone = document.getElementById('btn-clue-done')!;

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

// Ultra-clean Free Tool Desk elements
const shopToolIcon = document.getElementById('shop-tool-icon')!;
const shopToolTitle = document.getElementById('shop-tool-title')!;
const shopToolDesc = document.getElementById('shop-tool-desc')!;
const btnFreeTool = document.getElementById('btn-free-tool') as HTMLButtonElement;

const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const levelSelector = document.getElementById('level-selector')!;
const wbTabs = document.getElementById('wb-tabs')!;
const btnVictoryAgain = document.getElementById('btn-victory-again')!;
const victoryLevelBadge = document.getElementById('victory-level-badge')!;
const victorySubtitle = document.getElementById('victory-subtitle')!;

const savedLevel = Number(localStorage.getItem('escape_chengdu_level') || '1');
let selectedLevelId: LevelId =
  savedLevel === 1 || savedLevel === 2 || savedLevel === 3 || savedLevel === 4 ? savedLevel : 1;
let wordBookFilter: LevelId | 'all' = selectedLevelId;

let ws: WebSocket | null = null;
let world: EscapeWorld3D | null = null;
let bustedPending = false;
let activeClue: WallClueDef | null = null;
let clueOpenedAt = 0;
let lastOptionsKey = '';
let eyeTimer: number | null = null;
let flightTimers: number[] = [];
let flightProgressInterval: number | null = null;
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

function clearFlightTimers(): void {
  for (const id of flightTimers) window.clearTimeout(id);
  flightTimers = [];
  if (flightProgressInterval !== null) {
    window.clearInterval(flightProgressInterval);
    flightProgressInterval = null;
  }
}

function hideAllModals(): void {
  clearFlightTimers();
  screenWordBoost.classList.add('hidden');
  screenShop.classList.add('hidden');
  screenClue.classList.add('hidden');
  screenBusted.classList.add('hidden');
  screenWordBook.classList.add('hidden');
  screenFlight.classList.add('hidden');
  screenVictory.classList.add('hidden');
  titleQrPopover.classList.add('hidden');
  activeClue = null;
}

function finishFlightToVictory(): void {
  clearFlightTimers();
  screenFlight.classList.add('hidden');
  bustedPending = false;
  sfx.playVictory();
  renderVictory();
  screenVictory.classList.remove('hidden');
  speech.speak('What a nice travel plan!', 0.84);
  syncHudToPhones([60, 40, 60, 40, 140]);
}

function startFlightCutscene(): void {
  hideAllModals();
  screenFlight.classList.remove('hidden');
  sfx.playCabinChimeAndTakeoff();

  flightStatusBadge.textContent = '🛫 TAKING OFF TO CHENGDU!';
  flightCaptainEn.textContent = '👨‍✈️ “Are we going there by plane? YES!”';
  flightCaptainZh.textContent = '我们坐飞机去成都啦！';
  speech.speak('Are we going there by plane?', 0.84);

  const startMs = performance.now();
  const totalMs = 5200;
  flightRouteFill.style.width = '4%';
  flightRoutePlane.style.left = '4%';
  flightRoutePct.textContent = 'Flying to Chengdu... 4%';

  flightProgressInterval = window.setInterval(() => {
    const elapsed = performance.now() - startMs;
    const pct = Math.min(100, Math.max(4, Math.round((elapsed / totalMs) * 100)));
    flightRouteFill.style.width = `${pct}%`;
    flightRoutePlane.style.left = `${pct}%`;
    flightRoutePct.textContent = pct >= 95 ? 'Landing in Chengdu! 🐼' : `Flying to Chengdu... ${pct}%`;
  }, 120);

  flightTimers.push(
    window.setTimeout(() => {
      flightStatusBadge.textContent = '☁️ ABOVE THE CLOUDS · CHENGDU AHEAD!';
      flightCaptainEn.textContent = '🐼 “We will see the pandas in Chengdu!”';
      flightCaptainZh.textContent = '马上降落，我们将在成都看大熊猫！';
      speech.speak('We will see the pandas in Chengdu.', 0.84);
    }, 2500)
  );

  flightTimers.push(
    window.setTimeout(() => {
      finishFlightToVictory();
    }, totalMs)
  );

  syncHudToPhones([50, 40, 80]);
}

function clearEyeTimer(): void {
  if (eyeTimer !== null) {
    window.clearInterval(eyeTimer);
    eyeTimer = null;
  }
}

function openWordBoost(rewardType: BoostRewardType, label: string, maxChapter?: number): void {
  if (!world) return;
  screenShop.classList.add('hidden');
  screenClue.classList.add('hidden');
  screenBusted.classList.add('hidden');
  activeClue = null;
  world.setScreen('word_boost');
  wordEngine.startBoost(rewardType, label, maxChapter ?? world.getUnlockedChapter());
}

function openWallClue(clue: WallClueDef): void {
  activeClue = clue;
  clueOpenedAt = performance.now();
  const alreadyVerified = Boolean(world?.state.verifiedClues.includes(clue.id));

  clueLessonBadge.textContent = `🖼️ CHAPTER ${clue.chapter} · ${clue.lesson.toUpperCase()}`;
  clueStatusBadge.textContent = alreadyVerified
    ? '✅ VERIFIED CLUE · REVIEW MODE'
    : '⏸️ STEP 1: LISTEN & LEARN → QUICK CHECK';
  clueStatusBadge.className = alreadyVerified ? 'badge green' : 'badge cyan';
  clueImg.src = clue.imageUrl;
  clueSentence.innerHTML = `“${clue.sentence}”<div class="clue-sentence-zh">${clue.sentenceZh}</div>`;
  clueTip.textContent = alreadyVerified
    ? '✓ You already learned this chapter! Tap any word to listen again.'
    : clue.tip;
  btnClueDone.textContent = alreadyVerified ? '✓ BACK TO ROOM' : '⚡ TRY 2 QUICK QUESTIONS →';

  clueWordsRow.innerHTML = '';
  for (const wid of clue.wordIds) {
    const w = UNIT5_WORDS.find((x) => x.id === wid);
    if (!w) continue;
    const btn = document.createElement('button');
    btn.className = 'clue-word-btn';
    btn.innerHTML = `
      <div class="clue-word-title">🔊 ${w.emoji} ${w.en} <span class="clue-zh">${w.zh}</span></div>
      <div class="clue-word-sub">${w.syllables} · ${w.simpleClue}</div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.8));
    clueWordsRow.appendChild(btn);
  }

  screenClue.classList.remove('hidden');
  speech.speak(clue.sentence, 0.82);
  syncHudToPhones();
}

function startActiveClueVerification(): void {
  if (!activeClue || !world) return;
  const clue = activeClue;
  const alreadyVerified = world.state.verifiedClues.includes(clue.id);
  if (alreadyVerified) {
    closeWallClue(true);
    return;
  }
  activeClue = null;
  screenClue.classList.add('hidden');
  world.setScreen('word_boost');
  wordEngine.startClueVerify(clue.id, clue.wordIds, `🖼️ VERIFY ${clue.lesson.toUpperCase()} CLUE!`);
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

function selectLevel(levelId: LevelId): void {
  selectedLevelId = levelId;
  wordBookFilter = levelId;
  try {
    localStorage.setItem('escape_chengdu_level', String(levelId));
  } catch {
    // ignore
  }
  refreshMasteryUI();
}

function resetAndStartGame(levelId: LevelId = selectedLevelId): void {
  if (!world) return;
  selectedLevelId = levelId;
  try {
    localStorage.setItem('escape_chengdu_level', String(levelId));
  } catch {
    // ignore
  }
  bustedPending = false;
  clearEyeTimer();
  wordEngine.close();
  wordEngine.setLevel(levelId);
  hideAllModals();
  world.startNewGame(levelId);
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
  (rewardType, wordEn, clueId) => {
    if (rewardType === 'escape_guard') {
      bustedPending = false;
    }
    screenBusted.classList.add('hidden');
    screenShop.classList.add('hidden');
    screenClue.classList.add('hidden');
    if (world) {
      world.applyWordReward(rewardType, wordEn, clueId);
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
    onTriggerWordBoost: (rewardType, label, maxChapter) => {
      openWordBoost(rewardType, label, maxChapter);
    },
    onCaughtByGuard: () => {
      bustedPending = true;
      wordEngine.close();
      screenWordBoost.classList.add('hidden');
      screenShop.classList.add('hidden');
      screenBusted.classList.remove('hidden');
      syncHudToPhones([120, 60, 120]);
    },
    onStartFlightCutscene: () => {
      startFlightCutscene();
    },
    onEscapeVictory: () => {
      finishFlightToVictory();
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
    `⭐ UNIT 5 DICTATION MASTERY: ${stats.totalStages} / ${stats.maxStages} STAGES`;
  document.getElementById('title-mastery-pct')!.textContent = `${pct}%`;
  document.getElementById('title-mastery-fill')!.style.width = `${pct}%`;

  const lvDef = getLevelDef(selectedLevelId);
  if (!btnStart.disabled) {
    btnStart.textContent = `▶ START LEVEL ${lvDef.id} · ${lvDef.lesson.toUpperCase()}`;
  }

  levelSelector.innerHTML = '';
  for (const lv of UNIT5_LEVELS) {
    const ls = wordEngine.getLevelStats(lv.id);
    const theme = SCENE_THEMES[lv.id];
    const card = document.createElement('button');
    card.className = lv.id === selectedLevelId ? 'level-card selected' : 'level-card';
    card.innerHTML = `
      <div class="level-card-top">
        <span>${lv.emoji} ${lv.titleZh}</span>
        <span class="level-card-pct">${ls.pct >= 100 ? '🏆 100%' : `${ls.pct}%`}</span>
      </div>
      <div class="level-card-scene">🗺️ ${theme.sceneNameZh}</div>
      <div class="level-card-words">${lv.subtitle}</div>
    `;
    card.addEventListener('click', () => selectLevel(lv.id));
    levelSelector.appendChild(card);
  }
}

function renderHud(st: EscapeState): void {
  const inGame = st.screen !== 'title';
  hudLayer.classList.toggle('hidden', !inGame);
  screenTitle.classList.toggle('hidden', st.screen !== 'title');

  const epct = Math.max(0, Math.min(100, (st.energy / st.maxEnergy) * 100));
  hudEnergyFill.style.width = `${epct}%`;
  hudEnergyText.textContent = `${Math.floor(st.energy)} / ${st.maxEnergy}`;

  const lv = getLevelDef(st.levelId);
  const theme = SCENE_THEMES[st.levelId];
  const levelClues = lv.clues;
  hudClock.textContent = `LV.${lv.id} · ${theme.sceneNameZh.split(' + ')[0]}`;
  const chapIdx = Math.min(3, Math.floor(st.tunnelPercent / 25));
  hudTunnel.textContent = `🕳️ ${Math.floor(st.tunnelPercent)}% · ${TUNNEL_LAYER_NAMES[chapIdx]}`;
  hudClues.innerHTML = `🖼️ Clues <strong>${st.verifiedClues.length}/${levelClues.length}</strong>`;
  hudPass.innerHTML = st.hasFlightPass ? `✈️ Pass <strong>✓</strong>` : `✈️ Pass <strong>🔒</strong>`;
  hudPassPill.classList.toggle('unlocked', st.hasFlightPass);

  const tool = TOOLS[st.toolLevel];
  hudTool.textContent = st.toolStowed ? `🫥 ${tool.name} (Hidden)` : `${tool.emoji} ${tool.name} (Lv.${st.toolLevel})`;

  hudGuard.className = `guard-pill ${st.guardStatus}`;
  if (st.guardStatus === 'safe') hudGuard.textContent = `🟢 GUARD SAFE (${st.guardDistance}m)`;
  else if (st.guardStatus === 'coming') hudGuard.textContent = `🟡 GUARD COMING! PRESS [R] & [H]!`;
  else if (st.guardStatus === 'watching') hudGuard.textContent = `🔴 GUARD LOOKING! STAY HIDDEN!`;
  else hudGuard.textContent = `🚨 CAUGHT!`;

  crosshairDot.classList.toggle('active', Boolean(st.interactTarget));
  interactCallout.classList.toggle('hidden', !st.interactPrompt || st.screen !== 'playing');
  if (st.interactPrompt) interactCallout.textContent = st.interactPrompt;

  const curLayer = Math.min(3, Math.floor(st.tunnelPercent / 25));
  const curClue = levelClues[curLayer];
  const curClueDone = st.verifiedClues.includes(curClue.id);
  const showCrit =
    st.screen === 'playing' &&
    st.interactTarget === 'tunnel' &&
    st.tunnelPercent < 100 &&
    curClueDone &&
    st.toolLevel >= curLayer + 1;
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

  // Always-visible 4-Part Gradual Escape Roadmap (only 2 new words per part!)
  const ch1Done = st.tunnelPercent >= 25;
  const ch2Done = st.tunnelPercent >= 50;
  const ch3Done = st.tunnelPercent >= 75;
  const ch4Done = st.tunnelPercent >= 100 && st.hasFlightPass;
  const readyExit = st.tunnelPercent >= 100 && st.hasFlightPass && st.verifiedClues.length >= levelClues.length;

  gStep1.className = ch1Done ? 'gstep done' : 'gstep active';
  gStep1.textContent = ch1Done ? '✓ Part 1' : 'Part 1 (0–25%)';
  gStep2.className = ch2Done ? 'gstep done' : ch1Done ? 'gstep active' : 'gstep';
  gStep2.textContent = ch2Done ? '✓ Part 2' : 'Part 2 (25–50%)';
  gStep3.className = ch3Done ? 'gstep done' : ch2Done ? 'gstep active' : 'gstep';
  gStep3.textContent = ch3Done ? '✓ Part 3' : 'Part 3 (50–75%)';
  gStep4.className = ch4Done ? 'gstep done' : ch3Done ? 'gstep active' : 'gstep';
  gStep4.textContent = readyExit ? '🚀 Fly Out!' : 'Part 4 + Safe';
  goalCard.classList.toggle('ready-exit', readyExit);

  const needChapterClue = st.tunnelPercent < 100 && !curClueDone;
  const needUpgrade = st.toolLevel > 0 && st.tunnelPercent < 100 && !needChapterClue && st.toolLevel < curLayer + 1;

  if (needChapterClue) {
    goalNow.textContent =
      curLayer >= 2
        ? `🚪 Walk through Back Door into ${theme.room2Name} → Learn ${curClue.lesson} (${curClue.wordsLabel})!`
        : `🖼️ ${curClue.lesson}: Follow BLUE beacon → Learn (${curClue.wordsLabel})!`;
  } else if (st.toolLevel === 0) {
    goalNow.textContent = '🛏️ Look LEFT at the Bed → Click / [F] to get your Small Spoon!';
  } else if (needUpgrade) {
    const nextTool = TOOLS[curLayer + 1];
    goalNow.textContent = `🛠️ Click TOOL DESK (Right) → Review words for FREE ${nextTool.name}!`;
  } else if (st.tunnelPercent >= 100 && !st.hasFlightPass) {
    goalNow.textContent = `🔐 Walk into ${theme.room2Name} (Back Door) → Open Wall Safe for ✈️ Plane Pass!`;
  } else if (readyExit) {
    goalNow.textContent = st.rugOpen
      ? '🚀 Click the glowing GREEN tunnel → Build final sentence & FLY TO CHENGDU!'
      : '🧶 Press [R] to open the Panda Rug, then click the green tunnel to ESCAPE!';
  } else if (!st.rugOpen) {
    goalNow.textContent = '🧶 Click the Panda Rug (or press [R]) to open the secret hole!';
  } else {
    const nextTarget = (curLayer + 1) * 25;
    goalNow.textContent = `⛏️ Click the hole (or press [F]) to DIG! (${Math.floor(st.tunnelPercent)}% → ${nextTarget}%)`;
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
  const stageBadgeLabels: Record<number, string> = {
    1: 'LEVEL 1/4 · 初见听辨',
    2: 'LEVEL 2/4 · 语境选词',
    3: 'LEVEL 3/4 · 补缺字母',
    4: 'LEVEL 4/4 · 独立全拼'
  };
  const stepPrefix = p.verifyTotal === 2 ? `(${p.verifyStep}/2) ` : '';
  if (p.solved) {
    wmStageBadge.textContent = '✓ AWESOME! UNLOCKED!';
  } else if (p.verifyNotice) {
    wmStageBadge.textContent = '✓ STEP 1/2 CLEAR!';
  } else if (p.selectedIndices) {
    wmStageBadge.textContent = '⭐ 整句运用 CHALLENGE';
  } else {
    wmStageBadge.textContent = `${stepPrefix}${stageBadgeLabels[p.stage] || 'UNIT 5'}`;
  }
  if (wmSceneImg.getAttribute('src') !== p.imageUrl) wmSceneImg.src = p.imageUrl;
  wmLessonTag.textContent = `${p.emoji} ${p.lesson}`;

  wmPreviewBox.classList.toggle('hidden', !p.previewActive);
  wmQuizBox.classList.toggle('hidden', p.previewActive);

  if (p.previewActive) {
    wmPreviewTimer.textContent = `👀 LOOK & LISTEN! ${p.previewSeconds}s...`;
    wmPreviewWord.textContent = p.zh ? `${p.en} · ${p.zh}` : p.en;
    wmPreviewSyllables.textContent = `${p.syllables}  ·  ${p.phonetic}`;
    wmPreviewClue.textContent = p.clue;
    wmPreviewExample.textContent = p.exampleZh
      ? `“${p.exampleSentence}” (${p.exampleZh})`
      : `“${p.exampleSentence}”`;
    return;
  }

  wmPrompt.textContent = p.solved
    ? `✓ GREAT JOB! ${p.en}${p.zh ? ` (${p.zh})` : ''}`
    : p.verifyNotice
      ? p.verifyNotice
      : p.prompt;
  const showSentenceBox = Boolean(p.sentenceDisplay) || Boolean(p.solved && p.exampleSentence);
  wmSentence.classList.toggle('hidden', !showSentenceBox);
  if (showSentenceBox) {
    if (p.solved) {
      wmSentence.textContent = `🔊 “${p.exampleSentence}”${p.exampleZh ? ` · ${p.exampleZh}` : ''}`;
    } else {
      wmSentence.textContent = p.sentenceDisplay || '';
    }
  }

  const isSpell = Boolean(p.typedLetters);
  const isSentence = Boolean(p.selectedIndices);
  wmSlots.classList.toggle('hidden', !isSpell && !isSentence);
  btnWmUndo.classList.toggle('hidden', !isSpell && !isSentence);
  btnWmHint.classList.toggle('hidden', !isSpell);

  if (isSpell || isSentence) {
    wmSlots.innerHTML = '';
    const breaks = new Set(p.syllableBreaks || []);
    if (isSpell && p.prefilledSlots) {
      // Stage 3 Half-Spell: show prefilled cyan letters + 2 glowing gold missing slots!
      let typedCursor = 0;
      p.prefilledSlots.forEach((preChar, i) => {
        if (breaks.has(i)) {
          const dot = document.createElement('div');
          dot.className = 'wm-syllable-dot';
          dot.textContent = '·';
          wmSlots.appendChild(dot);
        }
        const div = document.createElement('div');
        if (preChar !== null) {
          div.className = 'wm-slot prefilled';
          div.textContent = preChar;
        } else {
          const ch = p.typedLetters?.[typedCursor++];
          div.className = ch ? 'wm-slot filled' : 'wm-slot empty';
          div.textContent = ch || '_';
        }
        wmSlots.appendChild(div);
      });
    } else {
      const len = p.targetLength || 0;
      for (let i = 0; i < len; i++) {
        if (isSpell && breaks.has(i)) {
          const dot = document.createElement('div');
          dot.className = 'wm-syllable-dot';
          dot.textContent = '·';
          wmSlots.appendChild(dot);
        }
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

  const key = `${p.challengeId}|${p.verifyStep}|${p.previewActive}|${p.options.join('|')}`;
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
    btn.disabled =
      Boolean(p.solved) ||
      Boolean(p.verifyNotice) ||
      (isSentence && Boolean(p.selectedIndices?.includes(idx)));
  });
}

function renderShop(): void {
  if (!world) return;
  const st = world.state;
  if (st.toolLevel === 0) {
    shopToolIcon.textContent = '🛏️';
    shopToolTitle.textContent = 'Find Small Spoon First!';
    shopToolDesc.textContent = 'Look under your Bed on the left to grab the Small Spoon first.';
    btnFreeTool.textContent = '🔒 CHECK UNDER THE BED FIRST';
    btnFreeTool.disabled = true;
    return;
  }
  const nextTool = TOOLS[st.toolLevel + 1];
  if (!nextTool) {
    shopToolIcon.textContent = '⚡';
    shopToolTitle.textContent = 'MAX TOOL: Super Laser Drill!';
    shopToolDesc.textContent = 'You already unlocked the strongest drill! Go dig to 100%!';
    btnFreeTool.textContent = '✓ ALL TOOLS UNLOCKED';
    btnFreeTool.disabled = true;
    return;
  }

  const requiredClue = getLevelClues(st.levelId)[nextTool.level - 1];
  const unlockedChapter = world.getUnlockedChapter();
  if (unlockedChapter < nextTool.level) {
    shopToolIcon.textContent = nextTool.emoji;
    shopToolTitle.textContent = `Locked: ${nextTool.name}`;
    shopToolDesc.textContent = `Dig the tunnel to ${(nextTool.level - 1) * 25}% to unlock Part ${nextTool.level}!`;
    btnFreeTool.textContent = `🔒 DIG TO ${(nextTool.level - 1) * 25}% FIRST`;
    btnFreeTool.disabled = true;
  } else if (requiredClue && !st.verifiedClues.includes(requiredClue.id)) {
    const roomHint = nextTool.level >= 3 ? ` inside ${SCENE_THEMES[st.levelId].room2Name} (Back Door)` : '';
    shopToolIcon.textContent = '🖼️';
    shopToolTitle.textContent = `Learn ${requiredClue.lesson} First!`;
    shopToolDesc.textContent = `Click the ${requiredClue.lesson} Wall Photo${roomHint} (${requiredClue.wordsLabel}) first, then get ${nextTool.name} FREE!`;
    btnFreeTool.textContent = `🖼️ CHECK ${requiredClue.lesson.toUpperCase()} FIRST`;
    btnFreeTool.disabled = true;
  } else {
    shopToolIcon.textContent = nextTool.emoji;
    shopToolTitle.textContent = `Free Upgrade: ${nextTool.name}`;
    shopToolDesc.textContent = nextTool.desc;
    btnFreeTool.textContent = `⚡ REVIEW WORDS → GET ${nextTool.name.toUpperCase()} FREE!`;
    btnFreeTool.disabled = false;
  }
}

function renderWordBook(): void {
  wbTabs.innerHTML = '';
  const tabDefs: Array<{ id: LevelId | 'all'; label: string }> = [
    ...UNIT5_LEVELS.map((lv) => ({ id: lv.id, label: `${lv.emoji} ${lv.lesson} (${lv.words.length})` })),
    { id: 'all', label: `ALL (${UNIT5_WORDS.length})` }
  ];
  for (const t of tabDefs) {
    const b = document.createElement('button');
    b.className = wordBookFilter === t.id ? 'wb-tab active' : 'wb-tab';
    b.textContent = t.label;
    b.addEventListener('click', () => {
      wordBookFilter = t.id;
      renderWordBook();
    });
    wbTabs.appendChild(b);
  }

  const grid = document.getElementById('wordbook-grid')!;
  grid.innerHTML = '';
  const words = wordBookFilter === 'all' ? UNIT5_WORDS : getLevelDef(wordBookFilter).words;
  for (const w of words) {
    const p = wordEngine.getProgress(w.id);
    const stageBadge = p.masteredCount > 0 ? '🏆 MASTERED' : `Lv.${p.stage}/4`;
    const btn = document.createElement('button');
    btn.className = 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en} · ${w.zh}</span><span class="wb-stage">${stageBadge}</span></div>
        <div class="wb-clue">${w.syllables} · ${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}” (${w.exampleZh})</div>
      </div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
    grid.appendChild(btn);
  }
}

function renderVictory(): void {
  const curLvId = world?.state.levelId || selectedLevelId;
  const lv = getLevelDef(curLvId);
  victoryLevelBadge.textContent = `✈️ LEVEL ${lv.id} (${lv.lesson.toUpperCase()}) COMPLETE!`;
  victorySubtitle.textContent = `“${lv.finalSentence.fullSentence}” (${lv.finalSentence.zh})`;

  const nextLvId = curLvId < 4 ? ((curLvId + 1) as LevelId) : null;
  if (nextLvId) {
    const nextLv = getLevelDef(nextLvId);
    btnVictoryAgain.textContent = `▶ NEXT LEVEL ${nextLv.id} · ${nextLv.lesson.toUpperCase()} →`;
  } else {
    btnVictoryAgain.textContent = '🔄 REPLAY LEVEL 4 · LESSON 18';
  }

  const grid = document.getElementById('victory-report-grid')!;
  grid.innerHTML = '';
  for (const w of lv.words) {
    const p = wordEngine.getProgress(w.id);
    const status =
      p.masteredCount > 0 ? '🏆 MASTERED' : p.mistakes > 0 ? `🎯 Lv.${p.stage}/4 (Practice)` : `⭐ Lv.${p.stage}/4`;
    const btn = document.createElement('button');
    btn.className = 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en} · ${w.zh}</span><span class="wb-stage">${status}</span></div>
        <div class="wb-clue">${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}” (${w.exampleZh})</div>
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
    cluesSolved: st.verifiedClues.length,
    cluesTotal: getLevelClues(st.levelId).length,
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
btnStart.addEventListener('click', () => resetAndStartGame(selectedLevelId));
document.getElementById('btn-flight-skip')!.addEventListener('click', () => finishFlightToVictory());
btnVictoryAgain.addEventListener('click', () => {
  const cur = world?.state.levelId || selectedLevelId;
  const next: LevelId = cur < 4 ? ((cur + 1) as LevelId) : cur;
  resetAndStartGame(next);
});
document.getElementById('btn-victory-home')!.addEventListener('click', () => returnToTitle());

document.getElementById('btn-word-book')!.addEventListener('click', () => {
  renderWordBook();
  screenWordBook.classList.remove('hidden');
});
document.getElementById('btn-wb-close')!.addEventListener('click', () => {
  screenWordBook.classList.add('hidden');
});

// HUD Boost Button
document.getElementById('btn-boost-energy')!.addEventListener('click', () => {
  if (world?.state.screen === 'playing') openWordBoost('energy', '⚡ FREE FULL ENERGY (2-STEP CHECK)');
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
btnClueDone.addEventListener('click', () => startActiveClueVerification());
document.getElementById('btn-clue-hear')!.addEventListener('click', () => {
  if (activeClue) speech.speak(activeClue.sentence, 0.8);
});
btnFreeTool.addEventListener('click', () => {
  if (!world) return;
  const next = TOOLS[world.state.toolLevel + 1];
  if (!next) return;
  const requiredClue = getLevelClues(world.state.levelId)[next.level - 1];
  if (
    world.state.toolLevel >= 1 &&
    world.getUnlockedChapter() >= next.level &&
    (!requiredClue || world.state.verifiedClues.includes(requiredClue.id))
  ) {
    openWordBoost('tool_boost', `⛏️ FREE ${next.name.toUpperCase()}!`, world.getUnlockedChapter());
  }
});
document.getElementById('btn-shop-energy')!.addEventListener('click', () => {
  if (world) openWordBoost('energy', '⚡ FREE FULL ENERGY (2-STEP CHECK)');
});

// Guard Busted Controls (Zero Coins — 2-Step Learning Revive!)
document.getElementById('btn-busted-word')!.addEventListener('click', () => {
  openWordBoost('escape_guard', '😎 PASS 2-STEP WORD CHECK → CONTINUE FREE!');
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
        else if (msg.action === 'boost_energy') openWordBoost('energy', '⚡ FREE FULL ENERGY (2-STEP CHECK)');
      } else if (slot === 2) {
        if (msg.action === 'distract_guard') openWordBoost('distract_guard', '📢 P2 DISTRACT GUARD (+14s SAFE!)');
        else if (msg.action === 'send_energy') openWordBoost('energy', '⚡ P2 SEND FULL ENERGY TO P1!');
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
