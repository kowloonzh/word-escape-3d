import type {
  BoostRewardType,
  GameHudSync,
  RoomInfoMsg,
  ServerToClientMsg,
  WordChallengePayload
} from '../shared/protocol.js';
import {
  ALL_UNITS,
  findWordById,
  getGameEngineMeta,
  getUnitDef,
  getUnitGameEngine,
  getUnitLevelDef,
  isValidUnitId,
  type GameEngineType,
  type LevelId,
  type UnitId
} from './data/curriculum.js';
import {
  EscapeWorld3D,
  getLevelClues,
  getSceneTheme,
  type EscapeState,
  type WallClueDef
} from './game/escapeWorld.js';
import { PLANT_CARDS, PvzGameEngine, type PvzHudSnapshot } from './game/pvzGame.js';
import { RoguelikeGameEngine, type RogueHudSnapshot, type RogueSkillId } from './game/roguelikeGame.js';
import { sfx } from './game/sfx.js';
import { ProgressiveWordEngine, speech } from './learning/wordEngine.js';

const mount = document.getElementById('world-mount')!;
const arcadeMount = document.getElementById('arcade-mount')!;
const hudLayer = document.getElementById('hud-layer')!;
const pvzHud = document.getElementById('pvz-hud')!;
const rogueHud = document.getElementById('rogue-hud')!;

// PVZ HUD Elements
const pvzSunVal = document.getElementById('pvz-sun-val')!;
const pvzCards = document.getElementById('pvz-cards')!;
const btnPvzShovel = document.getElementById('btn-pvz-shovel')!;
const btnPvzSunBoost = document.getElementById('btn-pvz-sun-boost') as HTMLButtonElement;
const btnPvzPlantFood = document.getElementById('btn-pvz-plantfood') as HTMLButtonElement;
const btnPvzShield = document.getElementById('btn-pvz-shield') as HTMLButtonElement;
const pvzWaveText = document.getElementById('pvz-wave-text')!;
const pvzWaveFill = document.getElementById('pvz-wave-fill')!;
const pvzBanner = document.getElementById('pvz-banner')!;
const pvzToast = document.getElementById('pvz-toast')!;

// Roguelike HUD & Level-Up Elements
const rogueXpFill = document.getElementById('rogue-xp-fill')!;
const rogueLvBadge = document.getElementById('rogue-lv-badge')!;
const rogueHeroPill = document.getElementById('rogue-hero-pill')!;
const rogueHpFill = document.getElementById('rogue-hp-fill')!;
const rogueHpText = document.getElementById('rogue-hp-text')!;
const rogueKillsPill = document.getElementById('rogue-kills-pill')!;
const rogueTimerPill = document.getElementById('rogue-timer-pill')!;
const rogueBossBar = document.getElementById('rogue-boss-bar')!;
const rogueBossName = document.getElementById('rogue-boss-name')!;
const rogueBossFill = document.getElementById('rogue-boss-fill')!;
const rogueSkillsRow = document.getElementById('rogue-skills-row')!;
const rogueBanner = document.getElementById('rogue-banner')!;
const btnRogueNova = document.getElementById('btn-rogue-nova') as HTMLButtonElement;
const screenRogueLevelUp = document.getElementById('screen-rogue-levelup')!;
const rogueLuTitle = document.getElementById('rogue-lu-title')!;
const rogueLuCards = document.getElementById('rogue-lu-cards')!;
const screenArcadeRevive = document.getElementById('screen-arcade-revive')!;
const arcadeReviveIcon = document.getElementById('arcade-revive-icon')!;
const arcadeReviveTitle = document.getElementById('arcade-revive-title')!;
const arcadeReviveDesc = document.getElementById('arcade-revive-desc')!;
const screenArcadeExamReady = document.getElementById('screen-arcade-exam-ready')!;
const titleEngineBadge = document.getElementById('title-engine-badge')!;
const titleControlsGrid = document.getElementById('title-controls-grid')!;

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
const flightCodeBadge = document.getElementById('flight-code-badge')!;
const flightStatusBadge = document.getElementById('flight-status-badge')!;
const flightWindowImg = document.getElementById('flight-window-img') as HTMLImageElement;
const flightFromLabel = document.getElementById('flight-from-label')!;
const flightToLabel = document.getElementById('flight-to-label')!;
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
const critLabel = document.getElementById('crit-label')!;
const critNeedle = document.getElementById('crit-needle')!;
const btnQuickRug = document.getElementById('btn-quick-rug')!;
const bustedTitle = document.getElementById('busted-title')!;
const bustedDesc = document.getElementById('busted-desc')!;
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
const btnWordBook = document.getElementById('btn-word-book')!;
const titleUnitBadge = document.getElementById('title-unit-badge')!;
const titleMainHeading = document.getElementById('title-main-heading')!;
const titleMainSub = document.getElementById('title-main-sub')!;
const unitSwitcher = document.getElementById('unit-switcher')!;
const btnCrossReview = document.getElementById('btn-cross-review')!;
const levelSelector = document.getElementById('level-selector')!;
const wbTitle = document.getElementById('wb-title')!;
const wbUnitTabs = document.getElementById('wb-unit-tabs')!;
const wbTabs = document.getElementById('wb-tabs')!;
const wbMistakesBar = document.getElementById('wb-mistakes-bar')!;
const btnVictoryAgain = document.getElementById('btn-victory-again') as HTMLButtonElement;
const victoryDictationBar = document.getElementById('victory-dictation-bar')!;
const victoryImg = document.getElementById('victory-img') as HTMLImageElement;
const victoryTitle = document.getElementById('victory-title')!;
const victoryLevelBadge = document.getElementById('victory-level-badge')!;
const victorySubtitle = document.getElementById('victory-subtitle')!;
const victoryModalEl = screenVictory.querySelector<HTMLElement>('.victory-modal');
const victoryReportGrid = document.getElementById('victory-report-grid')!;

const savedUnitRaw = localStorage.getItem('escape_chengdu_unit');
let selectedUnitId: UnitId = isValidUnitId(savedUnitRaw) ? savedUnitRaw : 'g5a_u5';
const savedLevel = Number(localStorage.getItem('escape_chengdu_level') || '1');
let selectedLevelId: LevelId =
  savedLevel === 1 || savedLevel === 2 || savedLevel === 3 || savedLevel === 4 ? savedLevel : 1;
let wordBookUnitId: UnitId | 'mistakes' = selectedUnitId;
let wordBookFilter: LevelId | 'all' = selectedLevelId;

let ws: WebSocket | null = null;
let world: EscapeWorld3D | null = null;
let pvzEngine: PvzGameEngine | null = null;
let rogueEngine: RoguelikeGameEngine | null = null;
let activeEngine: GameEngineType = 'escape3d';
let arcadeExamPending = false;
let lastRogueLevelUpKey = '';
let lastPvzCardsKey = '';
let bustedPending = false;
let activeClue: WallClueDef | null = null;
let clueOpenedAt = 0;
let wordModalOpenedAt = 0;
let imeHintUntil = 0;
let lastOptionsKey = '';
let eyeTimer: number | null = null;
let eyeLockLeft = 0;
let victoryNextLabel = '🔄 PLAY AGAIN';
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
  screenRogueLevelUp.classList.add('hidden');
  screenArcadeRevive.classList.add('hidden');
  screenArcadeExamReady.classList.add('hidden');
  titleQrPopover.classList.add('hidden');
  activeClue = null;
}

function stopArcadeEngines(): void {
  pvzEngine?.stop();
  rogueEngine?.stop();
  arcadeExamPending = false;
  lastRogueLevelUpKey = '';
  lastPvzCardsKey = '';
  pvzHud.classList.add('hidden');
  rogueHud.classList.add('hidden');
  arcadeMount.classList.add('hidden');
  screenRogueLevelUp.classList.add('hidden');
  screenArcadeRevive.classList.add('hidden');
  screenArcadeExamReady.classList.add('hidden');
}

function resetVictoryScroll(): void {
  screenVictory.scrollTop = 0;
  if (victoryModalEl) victoryModalEl.scrollTop = 0;
  victoryReportGrid.scrollTop = 0;
}

function finishFlightToVictory(): void {
  clearFlightTimers();
  screenFlight.classList.add('hidden');
  bustedPending = false;
  sfx.playVictory();
  renderVictory(true);
  screenVictory.classList.remove('hidden');
  resetVictoryScroll();
  const curUnitId = activeEngine === 'escape3d' ? world?.state.unitId || selectedUnitId : selectedUnitId;
  const curLvId = activeEngine === 'escape3d' ? world?.state.levelId || selectedLevelId : selectedLevelId;
  const lv = getUnitLevelDef(curUnitId, curLvId);
  speech.speak(lv.flight.victorySpeak, 0.84);
  syncHudToPhones([60, 40, 60, 40, 140]);
}

function startFlightCutscene(): void {
  hideAllModals();
  const curUnitId = activeEngine === 'escape3d' ? world?.state.unitId || selectedUnitId : selectedUnitId;
  const curLvId = activeEngine === 'escape3d' ? world?.state.levelId || selectedLevelId : selectedLevelId;
  const fl = getUnitLevelDef(curUnitId, curLvId).flight;

  screenFlight.classList.remove('hidden');
  sfx.playCabinChimeAndTakeoff();

  flightCodeBadge.textContent = `🔔 SEATBELT ON · ${fl.flightCode}`;
  flightStatusBadge.textContent = fl.takeoffBadge;
  flightWindowImg.src = fl.windowImageUrl;
  flightFromLabel.textContent = fl.fromLabel;
  flightToLabel.textContent = fl.toLabel;
  flightCaptainEn.textContent = fl.takeoffEn;
  flightCaptainZh.textContent = fl.takeoffZh;
  speech.speak(fl.takeoffSpeak, 0.84);

  const startMs = performance.now();
  const totalMs = 5200;
  flightRouteFill.style.width = '4%';
  flightRoutePlane.style.left = '4%';
  flightRoutePct.textContent = `Flying... 4%`;

  flightProgressInterval = window.setInterval(() => {
    const elapsed = performance.now() - startMs;
    const pct = Math.min(100, Math.max(4, Math.round((elapsed / totalMs) * 100)));
    flightRouteFill.style.width = `${pct}%`;
    flightRoutePlane.style.left = `${pct}%`;
    flightRoutePct.textContent = pct >= 95 ? fl.landingText : `Flying... ${pct}%`;
  }, 120);

  flightTimers.push(
    window.setTimeout(() => {
      flightStatusBadge.textContent = fl.cruiseBadge;
      flightCaptainEn.textContent = fl.cruiseEn;
      flightCaptainZh.textContent = fl.cruiseZh;
      speech.speak(fl.cruiseSpeak, 0.84);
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
  eyeLockLeft = 0;
  btnVictoryAgain.disabled = false;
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

  clueLessonBadge.textContent = `🖼️ Chapter ${clue.chapter} · ${clue.lesson}`;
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
  clueWordsRow.classList.toggle('three-cols', clue.wordIds.length >= 3);
  for (const wid of clue.wordIds) {
    const w = findWordById(wid);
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
  wordEngine.startClueVerify(clue.id, clue.wordIds, `🖼️ Check ${clue.lesson} Words!`);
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
  if (flushedReward) {
    if (activeEngine === 'escape3d' && world && world.state.screen === 'playing') {
      world.restorePointerLockIfNeeded();
    }
    syncHudToPhones();
    return;
  }
  if (!screenVictory.classList.contains('hidden')) {
    renderVictory();
  } else if (!screenWordBook.classList.contains('hidden')) {
    renderWordBook();
  } else if (activeEngine !== 'escape3d') {
    if (arcadeExamPending) {
      screenArcadeExamReady.classList.remove('hidden');
    } else if (activeEngine === 'pvz') {
      pvzEngine?.resumeFromCancelledWordBoost();
    } else if (activeEngine === 'roguelike') {
      rogueEngine?.resumeFromCancelledWordBoost();
    }
  } else if (world && bustedPending) {
    world.setScreen('busted');
    screenBusted.classList.remove('hidden');
  } else if (world && world.state.screen === 'word_boost') {
    world.setScreen('playing');
    if (fromHostGesture) world.restorePointerLockIfNeeded();
  }
  syncHudToPhones();
}

function selectUnit(unitId: UnitId): void {
  selectedUnitId = unitId;
  selectedLevelId = 1;
  wordBookUnitId = unitId;
  wordBookFilter = 1;
  wordEngine.setUnitAndLevel(unitId, 1);
  try {
    localStorage.setItem('escape_chengdu_unit', unitId);
    localStorage.setItem('escape_chengdu_level', '1');
  } catch {
    // ignore
  }
  refreshMasteryUI();
}

function selectLevel(levelId: LevelId): void {
  selectedLevelId = levelId;
  wordBookUnitId = selectedUnitId;
  wordBookFilter = levelId;
  try {
    localStorage.setItem('escape_chengdu_level', String(levelId));
  } catch {
    // ignore
  }
  refreshMasteryUI();
}

function renderPvzHud(h: PvzHudSnapshot): void {
  pvzSunVal.textContent = String(Math.floor(h.sun));
  pvzWaveText.textContent = `Wave ${h.waveIndex}/${h.totalWaves} · ${h.zombiesDefeated}/${h.zombiesTotal}`;
  pvzWaveFill.style.width = `${Math.round(h.progress01 * 100)}%`;

  btnPvzShovel.classList.toggle('active', h.shovelActive);
  btnPvzPlantFood.classList.toggle('active', h.plantFoodTargeting);
  btnPvzSunBoost.disabled = h.sunBoostCooldown > 0;
  btnPvzSunBoost.textContent =
    h.sunBoostCooldown > 0 ? `☀️ 冷却 ${Math.ceil(h.sunBoostCooldown)}s` : '☀️ 免费+200阳光';
  btnPvzPlantFood.disabled = h.plantFoodCooldown > 0;
  btnPvzPlantFood.textContent = h.plantFoodTargeting
    ? '⚡ 点草坪植物放招!'
    : h.plantFoodCooldown > 0
      ? `⚡ 能量豆 ${Math.ceil(h.plantFoodCooldown)}s`
      : '⚡ 能量豆大招';
  btnPvzShield.classList.toggle('hidden', !h.hasShieldedZombie);

  pvzBanner.classList.toggle('hidden', !h.bannerText);
  if (h.bannerText) {
    pvzBanner.textContent = h.bannerText;
    pvzBanner.style.borderColor = h.bannerColor;
    pvzBanner.style.color = h.bannerColor;
  }
  pvzToast.classList.toggle('hidden', !h.toastText);
  if (h.toastText) pvzToast.textContent = h.toastText;

  if (h.revivePromptOpen) {
    arcadeReviveIcon.textContent = '🚜';
    arcadeReviveTitle.textContent = '僵尸逼近家门啦！';
    arcadeReviveDesc.textContent = '答对 1 道英语单词，立刻触发时光倒流击退全部僵尸并重置小推车！';
    screenArcadeRevive.classList.remove('hidden');
  } else if (activeEngine === 'pvz') {
    screenArcadeRevive.classList.add('hidden');
  }

  const cardsKey = h.unlockedPlants.join(',');
  if (cardsKey !== lastPvzCardsKey) {
    lastPvzCardsKey = cardsKey;
    pvzCards.innerHTML = '';
    for (const card of PLANT_CARDS) {
      if (!h.unlockedPlants.includes(card.kind)) continue;
      const btn = document.createElement('button');
      btn.className = 'pvz-card';
      btn.dataset.kind = card.kind;
      btn.title = `${card.nameEn} (${card.nameZh}) · ${card.descZh}`;
      btn.innerHTML = `
        <span class="pvz-card-emoji">${card.emoji}</span>
        <span class="pvz-card-name">${card.nameZh}</span>
        <span class="pvz-card-cost">☀️${card.cost}</span>
        <div class="pvz-card-cd" style="height:0%"></div>
      `;
      btn.addEventListener('click', () => pvzEngine?.selectPlantCard(card.kind));
      pvzCards.appendChild(btn);
    }
  }

  pvzCards.querySelectorAll<HTMLButtonElement>('.pvz-card').forEach((btn) => {
    const kind = btn.dataset.kind as keyof PvzHudSnapshot['cardCooldowns'];
    const def = PLANT_CARDS.find((c) => c.kind === kind)!;
    const cd = h.cardCooldowns[kind] || 0;
    btn.classList.toggle('selected', h.selectedPlant === kind);
    btn.classList.toggle('unaffordable', h.sun < def.cost || cd > 0);
    const cdEl = btn.querySelector<HTMLElement>('.pvz-card-cd');
    if (cdEl) {
      cdEl.style.height = cd > 0 ? `${Math.min(100, Math.round((cd / def.cooldown) * 100))}%` : '0%';
    }
  });
}

function renderRogueHud(h: RogueHudSnapshot): void {
  rogueHud.classList.toggle('theme-u1', h.unitId === 'g5a_u1');
  rogueHud.classList.toggle('theme-u3', h.unitId === 'g5a_u3');
  rogueHud.classList.toggle('theme-u7', h.unitId === 'g5a_u7');
  const xpPct = Math.min(100, Math.round((h.xp / Math.max(1, h.xpNext)) * 100));
  rogueXpFill.style.width = `${xpPct}%`;
  rogueLvBadge.textContent = `LV.${h.heroLevel} · ${h.xp} / ${h.xpNext} XP`;

  rogueHeroPill.textContent = `${h.heroNameZh} · ${h.lessonTitle.split(' · ')[0]}`;
  const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
  rogueHpFill.style.width = `${hpPct}%`;
  rogueHpText.textContent = `${h.hp} / ${h.maxHp}`;
  rogueKillsPill.textContent = `💥 ${h.kills} 击杀`;

  const mm = String(Math.floor(h.elapsedSec / 60)).padStart(2, '0');
  const ss = String(h.elapsedSec % 60).padStart(2, '0');
  const rem = Math.max(0, h.bossSpawnSec - h.elapsedSec);
  rogueTimerPill.textContent = h.bossActive
    ? `👑 BOSS 决战中!`
    : `⏱️ ${mm}:${ss} · Boss ${rem}s`;

  rogueBossBar.classList.toggle('hidden', !h.bossActive);
  rogueHud.classList.toggle('boss-active', h.bossActive);
  if (h.bossActive) {
    rogueBossName.textContent = `👑 ${h.bossNameZh} (${h.bossHp} / ${h.bossMaxHp})`;
    rogueBossFill.style.width = `${Math.max(0, Math.round((h.bossHp / Math.max(1, h.bossMaxHp)) * 100))}%`;
  }

  btnRogueNova.disabled = h.novaCooldown > 0;
  btnRogueNova.textContent =
    h.novaCooldown > 0 ? `💥 核爆冷却 ${Math.ceil(h.novaCooldown)}s` : '💥 清屏核爆 [Space]';

  rogueBanner.classList.toggle('hidden', !h.bannerText);
  if (h.bannerText) {
    rogueBanner.textContent = h.bannerText;
    rogueBanner.style.borderColor = h.bannerColor;
    rogueBanner.style.color = h.bannerColor;
  }

  const skillBadges: Array<{ id: RogueSkillId; icon: string }> = [
    { id: 'blaster', icon: '🔱' },
    { id: 'orbit', icon: '🔥' },
    { id: 'lightning', icon: '⚡' },
    { id: 'frost', icon: '❄️' },
    { id: 'magnet', icon: '🧲' },
    { id: 'vitality', icon: '❤️' }
  ];
  rogueSkillsRow.innerHTML = skillBadges
    .filter((s) => h.skills[s.id] > 0)
    .map((s) => `<span class="rogue-skill-chip">${s.icon} Lv.${h.skills[s.id]}</span>`)
    .join('');

  if (h.revivePromptOpen) {
    arcadeReviveIcon.textContent = '❤️';
    arcadeReviveTitle.textContent = '英雄倒下啦！免费满血复活！';
    arcadeReviveDesc.textContent = '答对 1 道英语单词，立刻恢复满血 + 4 秒黄金无敌护盾！';
    screenArcadeRevive.classList.remove('hidden');
  } else if (activeEngine === 'roguelike') {
    screenArcadeRevive.classList.add('hidden');
  }

  if (h.levelUpChoices && h.levelUpChoices.length > 0) {
    screenRogueLevelUp.classList.remove('hidden');
    rogueLuTitle.textContent = `🎉 升到 Lv.${h.heroLevel}！点 1 个免费拿走，或答 1 词全都要！`;
    const luKey = h.levelUpChoices.map((c) => `${c.skillId}:${c.nextLevel}:${c.rarity}`).join('|');
    if (luKey !== lastRogueLevelUpKey) {
      lastRogueLevelUpKey = luKey;
      rogueLuCards.innerHTML = '';
      h.levelUpChoices.forEach((choice, idx) => {
        const card = document.createElement('button');
        card.className = `rogue-lu-card rarity-${choice.rarity}`;
        const rarityTag = choice.rarity === 'epic' ? '🌟 传说 +2' : choice.rarity === 'rare' ? '💎 稀有 +2' : '⚡ 强化 +1';
        card.innerHTML = `
          <span class="rogue-lu-rarity">${rarityTag}</span>
          <div class="rogue-lu-emoji">${choice.emoji}</div>
          <div class="rogue-lu-name">${choice.nameZh}</div>
          <div class="rogue-lu-en">${choice.nameEn} → Lv.${choice.nextLevel}</div>
          <div class="rogue-lu-desc">${choice.descZh}</div>
          <div class="rogue-lu-pick">点我免费拿 1 个</div>
        `;
        card.addEventListener('click', () => rogueEngine?.pickFreeUpgrade(idx));
        rogueLuCards.appendChild(card);
      });
    }
  } else {
    lastRogueLevelUpKey = '';
    screenRogueLevelUp.classList.add('hidden');
  }
}

function launchArcadeFinalExam(): void {
  arcadeExamPending = true;
  screenArcadeExamReady.classList.add('hidden');
  wordEngine.startBoost('final_escape', '🏆 关底终极独立默写验收！', 4);
}

function resetAndStartGame(unitId: UnitId = selectedUnitId, levelId: LevelId = selectedLevelId): void {
  const engine = getUnitGameEngine(unitId);
  if (engine === 'escape3d' && !world) return;
  selectedUnitId = unitId;
  selectedLevelId = levelId;
  activeEngine = engine;
  try {
    localStorage.setItem('escape_chengdu_unit', unitId);
    localStorage.setItem('escape_chengdu_level', String(levelId));
  } catch {
    // ignore
  }
  bustedPending = false;
  clearEyeTimer();
  wordEngine.close();
  wordEngine.setUnitAndLevel(unitId, levelId);
  hideAllModals();
  stopArcadeEngines();

  if (engine === 'escape3d') {
    world!.setSuspended(false);
    world!.startNewGame(unitId, levelId);
    syncHudToPhones([30]);
    return;
  }

  // Suspend 3D Three.js renderer completely when entering 2D PVZ or Roguelike for silky 60fps!
  if (world) {
    world.cancelPendingEscapeTimer();
    world.setScreen('title');
    world.setSuspended(true);
  }
  screenTitle.classList.add('hidden');
  hudLayer.classList.add('hidden');
  arcadeMount.classList.remove('hidden');

  if (engine === 'pvz') {
    rogueEngine?.destroy();
    rogueEngine = null;
    if (!pvzEngine) {
      pvzEngine = new PvzGameEngine(arcadeMount, {
        onHudUpdate: (h) => renderPvzHud(h),
        onRequestWordBoost: (rewardType, label, maxChapter, forcedWordId) => {
          screenArcadeRevive.classList.add('hidden');
          wordEngine.startBoost(rewardType, label, maxChapter ?? 4, forcedWordId);
        },
        onLevelComplete: () => launchArcadeFinalExam()
      });
    }
    pvzHud.classList.remove('hidden');
    pvzEngine.startLevel(unitId, levelId);
  } else {
    pvzEngine?.destroy();
    pvzEngine = null;
    if (!rogueEngine) {
      rogueEngine = new RoguelikeGameEngine(arcadeMount, {
        onHudUpdate: (h) => renderRogueHud(h),
        onRequestWordBoost: (rewardType, label, maxChapter, forcedWordId) => {
          screenArcadeRevive.classList.add('hidden');
          wordEngine.startBoost(rewardType, label, maxChapter ?? 4, forcedWordId);
        },
        onLevelComplete: () => launchArcadeFinalExam()
      });
    }
    rogueHud.classList.remove('hidden');
    rogueEngine.startLevel(unitId, levelId);
  }
}

function returnToTitle(): void {
  bustedPending = false;
  clearEyeTimer();
  wordEngine.close();
  hideAllModals();
  stopArcadeEngines();
  activeEngine = 'escape3d';
  if (world) {
    world.cancelPendingEscapeTimer();
    world.setSuspended(false);
    world.setScreen('title');
  }
  hudLayer.classList.add('hidden');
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
    if (rewardType === 'dictation_review') {
      sfx.playVictory();
      refreshMasteryUI();
      if (!screenVictory.classList.contains('hidden')) renderVictory();
      if (!screenWordBook.classList.contains('hidden')) renderWordBook();
      syncHudToPhones([40, 40, 90]);
      return;
    }
    if (activeEngine !== 'escape3d') {
      if (rewardType === 'final_escape') {
        arcadeExamPending = false;
        stopArcadeEngines();
        startFlightCutscene();
        refreshMasteryUI();
        return;
      }
      if (rewardType.startsWith('pvz_')) {
        pvzEngine?.applyWordReward(rewardType, wordEn);
        refreshMasteryUI();
        return;
      }
      if (rewardType.startsWith('rogue_')) {
        rogueEngine?.applyWordReward(rewardType, wordEn);
        refreshMasteryUI();
        return;
      }
    }
    if (rewardType === 'escape_guard') {
      bustedPending = false;
    }
    screenBusted.classList.add('hidden');
    screenShop.classList.add('hidden');
    screenClue.classList.add('hidden');
    if (world) {
      world.applyWordReward(rewardType, wordEn, clueId);
      if (world.state.screen === 'playing') {
        world.restorePointerLockIfNeeded();
      }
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
      if (world?.state.unitId === 'g5a_u5') {
        speech.speakAmbient('Are we going there by plane?', 0.82, 1800);
      }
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
      const isCenterProp = world?.state.mode !== 'tunnel';
      const unit = world ? getUnitDef(world.state.unitId) : getUnitDef(selectedUnitId);
      bustedTitle.textContent = `Stop! ${unit.guardName} saw you!`;
      bustedDesc.innerHTML = isCenterProp
        ? `${unit.guardName}: “Pass 1 word check to keep going! Press <code>H</code> to hide your tool!”`
        : `${unit.guardName}: “Pass 1 word check to keep going! Press <code>R</code> & <code>H</code> to hide!”`;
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
  console.error('[WordEscape3D] WebGL initialization failed:', err);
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
  const unit = getUnitDef(selectedUnitId);
  const engine = getUnitGameEngine(selectedUnitId);
  const engineMeta = getGameEngineMeta(engine);
  const stats = wordEngine.getUnitStats(selectedUnitId);
  const pct = stats.maxStages > 0 ? Math.round((stats.totalStages / stats.maxStages) * 100) : 0;

  titleEngineBadge.textContent = engineMeta.badgeText;
  titleControlsGrid.innerHTML = engineMeta.controlsHtml;
  titleUnitBadge.textContent = unit.badgeText;
  titleMainHeading.innerHTML = unit.heroTitleHtml;
  titleMainSub.textContent =
    engine === 'pvz'
      ? `🌻 植物大战僵尸单词守卫战：种向日葵收阳光、摆豌豆与寒冰射手守草坪，答单词领免费阳光、放能量豆大招、闪电破盾，通关独立默写验收！`
      : engine === 'roguelike'
        ? `⚡ 狂暴大冲关肉鸽割草：WASD 走位自动狂射清怪，每次升级暂停战局——免费选 1 个技能，或答 1 个单词免费「全都要」进化超武，打倒 Boss 迎接独立默写！`
        : unit.heroSub;
  const unmasteredCount = wordEngine.getUnmasteredWords().length;
  btnWordBook.textContent =
    unmasteredCount > 0
      ? `📖 Word Book (${unit.words.length}) · 📕 ${unmasteredCount}错词`
      : `📖 ${unit.unitLabel} Word Book (${unit.words.length})`;

  const reviewOn = wordEngine.isCrossUnitReviewEnabled();
  btnCrossReview.classList.toggle('active', reviewOn);
  btnCrossReview.textContent = reviewOn ? '🔁 跨单元复习: 开' : '🔁 跨单元复习: 关';

  unitSwitcher.innerHTML = '';
  for (const u of ALL_UNITS) {
    const uStats = wordEngine.getUnitStats(u.id);
    const uPct = uStats.maxStages > 0 ? Math.round((uStats.totalStages / uStats.maxStages) * 100) : 0;
    const uMeta = getGameEngineMeta(getUnitGameEngine(u.id));
    const btn = document.createElement('button');
    const revCls = u.isRevision ? ' revision-tab' : '';
    btn.className = u.id === selectedUnitId ? `unit-tab-btn active${revCls}` : `unit-tab-btn${revCls}`;
    btn.innerHTML = `${u.emoji} ${u.shortTitleZh} <span class="unit-mode-chip mode-${uMeta.id}">${uMeta.icon}${uMeta.shortLabelZh}</span> <span class="unit-tab-pct">${uPct}%</span>`;
    btn.addEventListener('click', () => selectUnit(u.id));
    unitSwitcher.appendChild(btn);
  }

  document.getElementById('title-mastery-text')!.textContent =
    `⭐ ${unit.unitLabel} Dictation Mastery: ${stats.totalStages} / ${stats.maxStages} stages`;
  document.getElementById('title-mastery-pct')!.textContent = `${pct}%`;
  document.getElementById('title-mastery-fill')!.style.width = `${pct}%`;

  const lvDef = getUnitLevelDef(selectedUnitId, selectedLevelId);
  const webglBlocked = engine === 'escape3d' && !world;
  btnStart.disabled = webglBlocked;
  btnStart.textContent = webglBlocked
    ? '⚠️ WEBGL 3D UNAVAILABLE'
    : `▶ 开始 ${engineMeta.icon}${engineMeta.shortLabelZh} · Lv.${lvDef.id} ${lvDef.lesson}`;

  levelSelector.innerHTML = '';
  for (const lv of unit.levels) {
    const ls = wordEngine.getLevelStats(lv.id, selectedUnitId);
    const theme = getSceneTheme(selectedUnitId, lv.id);
    const sceneLabel =
      engine === 'pvz'
        ? `🌻 ${lv.id === 1 ? '基础草坪 (向日葵/豌豆/坚果)' : lv.id === 2 ? '解锁 ❄️ 寒冰射手' : lv.id === 3 ? '解锁 🍒 樱桃炸弹' : '全植物 + 终极 Boss 尸潮'}`
        : engine === 'roguelike'
          ? `⚡ 狂暴割草竞技场 · ${theme.sceneNameZh.split(' + ')[0]}`
          : `🗺️ ${theme.sceneNameZh}`;
    const card = document.createElement('button');
    card.className = lv.id === selectedLevelId ? 'level-card selected' : 'level-card';
    card.innerHTML = `
      <div class="level-card-top">
        <span>${lv.emoji} ${lv.titleZh}</span>
        <span class="level-card-pct">${ls.pct >= 100 ? '🏆 100%' : `${ls.pct}%`}</span>
      </div>
      <div class="level-card-scene">${sceneLabel}</div>
      <div class="level-card-words">${lv.subtitle}</div>
    `;
    card.addEventListener('click', () => selectLevel(lv.id));
    levelSelector.appendChild(card);
  }
}

function renderHud(st: EscapeState): void {
  if (activeEngine !== 'escape3d') return;
  const inGame = st.screen !== 'title';
  hudLayer.classList.toggle('hidden', !inGame);
  screenTitle.classList.toggle('hidden', st.screen !== 'title');

  const epct = Math.max(0, Math.min(100, (st.energy / st.maxEnergy) * 100));
  hudEnergyFill.style.width = `${epct}%`;
  hudEnergyText.textContent = `${Math.floor(st.energy)} / ${st.maxEnergy}`;

  const unit = getUnitDef(st.unitId);
  const lv = getUnitLevelDef(st.unitId, st.levelId);
  const theme = getSceneTheme(st.unitId, st.levelId);
  const tools = unit.tools;
  const isCenterProp = st.mode !== 'tunnel';
  const levelClues = lv.clues;

  btnQuickRug.classList.toggle('hidden', isCenterProp);
  critLabel.textContent = '⚡ CLICK IN GOLD ZONE!';

  hudClock.textContent = `${unit.unitLabel} LV.${lv.id} · ${theme.sceneNameZh.split(' + ')[0]}`;
  const chapIdx = Math.min(3, Math.floor(st.tunnelPercent / 25));
  const modeIcon =
    st.mode === 'targets'
      ? '⚡'
      : st.mode === 'lanterns'
        ? '🏮'
        : st.mode === 'sorting'
          ? '♻️'
          : st.mode === 'sports'
            ? '🏅'
            : st.mode === 'crystals'
              ? '🔮'
              : st.mode === 'portal'
                ? '🌌'
                : st.mode === 'console'
                  ? '⚙️'
                  : '🕳️';
  hudTunnel.textContent = `${modeIcon} ${Math.floor(st.tunnelPercent)}% · ${unit.layerNames[chapIdx]}`;
  hudClues.innerHTML = `🖼️ Photos <strong>${st.verifiedClues.length}/${levelClues.length}</strong>`;
  hudPass.innerHTML = st.hasFlightPass
    ? `${isCenterProp ? '🏅' : '✈️'} ${unit.passName} <strong>✓</strong>`
    : `${isCenterProp ? '🏅' : '✈️'} ${unit.passName} <strong>🔒</strong>`;
  hudPassPill.classList.toggle('unlocked', st.hasFlightPass);

  const tool = tools[st.toolLevel] || tools[0];
  hudTool.textContent = st.toolStowed ? `🫥 ${tool.name} (Hidden)` : `${tool.emoji} ${tool.name}`;

  hudGuard.className = `guard-pill ${st.guardStatus}`;
  if (st.guardStatus === 'safe') hudGuard.textContent = `🟢 SAFE (${st.guardDistance}m)`;
  else if (st.guardStatus === 'coming')
    hudGuard.textContent = isCenterProp ? `🟡 PATROL! Press [H]!` : `🟡 GUARD! [R] + [H]!`;
  else if (st.guardStatus === 'watching') hudGuard.textContent = `🔴 HIDE NOW!`;
  else hudGuard.textContent = `🚨 CAUGHT!`;

  crosshairDot.classList.toggle('active', Boolean(st.interactTarget));
  interactCallout.classList.toggle('hidden', !st.interactPrompt || st.screen !== 'playing');
  if (st.interactPrompt) interactCallout.textContent = st.interactPrompt;

  const curLayer = Math.min(3, Math.floor(st.tunnelPercent / 25));
  const curClue = levelClues[curLayer];
  const curClueDone = st.verifiedClues.includes(curClue.id);
  const isActionTarget =
    st.interactTarget === 'tunnel' ||
    Boolean(st.interactTarget?.startsWith('rune_')) ||
    Boolean(st.interactTarget?.startsWith('bin_')) ||
    st.interactTarget === 'sports_bullseye';
  const showCrit =
    st.screen === 'playing' &&
    isActionTarget &&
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

  // Always-visible 4-Part Gradual Escape Roadmap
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
        ? `⬆️ Back Door Open! Photo ${curClue.chapter}`
        : `⬅️ Follow Arrow → Photo ${curClue.chapter}!`;
  } else if (st.toolLevel === 0) {
    goalNow.textContent = `⬅️ Left Bed: Get ${tools[1].name}!`;
  } else if (needUpgrade) {
    const nextTool = tools[curLayer + 1];
    goalNow.textContent = `➡️ Right Desk: Free ${nextTool.name}!`;
  } else if (st.tunnelPercent >= 100 && !st.hasFlightPass) {
    goalNow.textContent = `⬆️ Room 2: Open Wall Safe!`;
  } else if (readyExit) {
    if (isCenterProp) {
      goalNow.textContent = `🚀 Click Center → Final Test!`;
    } else {
      goalNow.textContent = st.rugOpen ? '🚀 Click Green Hole → Final Test!' : '🧶 Press [R] → Open Rug!';
    }
  } else if (!isCenterProp && !st.rugOpen) {
    goalNow.textContent = '⬇️ Press [R] → Open Rug!';
  } else {
    const nextTarget = (curLayer + 1) * 25;
    const pct = Math.floor(st.tunnelPercent);
    if (st.mode === 'targets') goalNow.textContent = `⚡ Click Runes! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'lanterns') goalNow.textContent = `🏮 Light Lantern! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'sorting') goalNow.textContent = `♻️ Sort Bins! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'sports') goalNow.textContent = `🏅 Shoot Goal! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'crystals') goalNow.textContent = `🔮 Charge Crystals! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'portal') goalNow.textContent = `🌌 Power Stargate! (${pct}% → ${nextTarget}%)`;
    else if (st.mode === 'console') goalNow.textContent = `⚙️ Click Console! (${pct}% → ${nextTarget}%)`;
    else goalNow.textContent = `⛏️ Click Hole to DIG! (${pct}% → ${nextTarget}%)`;
  }
}

function renderWordModal(p: WordChallengePayload | null): void {
  if (!p) {
    screenWordBoost.classList.add('hidden');
    lastOptionsKey = '';
    imeHintUntil = 0;
    return;
  }
  const wasHidden = screenWordBoost.classList.contains('hidden');
  screenWordBoost.classList.remove('hidden');
  if (wasHidden) {
    wordModalOpenedAt = performance.now();
  }
  wordModal.classList.toggle('error', Boolean(p.errorFlash));
  wordModal.classList.toggle('solved', Boolean(p.solved));

  wmRewardBadge.textContent = p.rewardLabel;
  const stageBadgeLabels: Record<number, string> = {
    1: 'LEVEL 1/4 · 初见听辨',
    2: 'LEVEL 2/4 · 语境选词',
    3: 'LEVEL 3/4 · 补缺字母',
    4: 'LEVEL 4/4 · 独立全拼'
  };
  const stepPrefix = p.verifyTotal && p.verifyTotal > 1 ? `(${p.verifyStep}/${p.verifyTotal}) ` : '';
  if (p.solved) {
    wmStageBadge.textContent = p.dictationMode ? '🏆 默写通关！' : '✓ AWESOME! UNLOCKED!';
  } else if (p.verifyNotice) {
    wmStageBadge.textContent = p.dictationMode
      ? `✍️ 默写进度 ${p.verifyStep}/${p.verifyTotal}`
      : '✓ STEP 1/2 CLEAR!';
  } else if (p.dictationMode) {
    wmStageBadge.textContent = `✍️ 独立默写 ${p.verifyStep}/${p.verifyTotal}`;
  } else if (p.selectedIndices) {
    wmStageBadge.textContent = '⭐ 整句拼装';
  } else {
    wmStageBadge.textContent = `${stepPrefix}${stageBadgeLabels[p.stage] || 'ENGLISH'}`;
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
    if (isSpell && p.spellPrefix) {
      const pre = document.createElement('div');
      pre.className = 'wm-slot affix';
      pre.textContent = p.spellPrefix.trim();
      wmSlots.appendChild(pre);
    }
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
    if (isSpell && p.spellSuffix) {
      const suf = document.createElement('div');
      suf.className = 'wm-slot affix';
      suf.textContent = p.spellSuffix.trim();
      wmSlots.appendChild(suf);
    }
  }

  const allowMic = Boolean(p.canSpeakMic) && !p.dictationMode;
  wmMicRow.classList.toggle('hidden', !allowMic);
  btnWmMic.classList.toggle('hidden', !allowMic);
  if (allowMic) {
    btnWmMic.classList.toggle('listening', Boolean(p.micListening));
    btnWmMic.textContent = p.micListening ? '🎙️ Listening... Speak now!' : `🎙️ Speak "${p.en}"`;
    wmMicStatus.textContent = p.micTranscript || 'Say the word clearly, or spell it below!';
  } else {
    btnWmMic.classList.remove('listening');
    btnWmMic.textContent = '🎙️ Speak';
  }

  const imeNotice = performance.now() < imeHintUntil ? '💡 中文输入法已兼容，建议切英文键盘' : '';
  wmHint.textContent = p.hintText ? (imeNotice ? `${p.hintText} · ${imeNotice}` : p.hintText) : imeNotice;
  wmFootTip.textContent = isSpell
    ? 'Type a-z on your keyboard or click the letter buttons!'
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
  const unit = getUnitDef(st.unitId);
  const tools = unit.tools;
  if (st.toolLevel === 0) {
    shopToolIcon.textContent = tools[1].emoji;
    shopToolTitle.textContent = `Grab ${tools[1].name} First!`;
    shopToolDesc.textContent = `Look LEFT at the Bed/Bench to grab your ${tools[1].name} first.`;
    btnFreeTool.textContent = `🔒 Grab ${tools[1].name} First`;
    btnFreeTool.disabled = true;
    return;
  }
  const nextTool = tools[st.toolLevel + 1];
  if (!nextTool) {
    const maxTool = tools[tools.length - 1];
    shopToolIcon.textContent = maxTool.emoji;
    shopToolTitle.textContent = `MAX TOOL: ${maxTool.name}!`;
    shopToolDesc.textContent =
      st.mode !== 'tunnel'
        ? 'You already unlocked the strongest tool! Finish to 100%!'
        : 'You already unlocked the strongest drill! Go dig to 100%!';
    btnFreeTool.textContent = '✓ ALL TOOLS UNLOCKED';
    btnFreeTool.disabled = true;
    return;
  }

  const requiredClue = getLevelClues(st.unitId, st.levelId)[nextTool.level - 1];
  const unlockedChapter = world.getUnlockedChapter();
  if (unlockedChapter < nextTool.level) {
    const verb = st.mode !== 'tunnel' ? 'Reach' : 'Dig the tunnel to';
    shopToolIcon.textContent = nextTool.emoji;
    shopToolTitle.textContent = `Locked: ${nextTool.name}`;
    shopToolDesc.textContent = `${verb} ${(nextTool.level - 1) * 25}% to unlock Part ${nextTool.level}!`;
    btnFreeTool.textContent = `🔒 REACH ${(nextTool.level - 1) * 25}% FIRST`;
    btnFreeTool.disabled = true;
  } else if (requiredClue && !st.verifiedClues.includes(requiredClue.id)) {
    const roomHint = nextTool.level >= 3 ? ` inside ${getSceneTheme(st.unitId, st.levelId).room2Name} (Back Door)` : '';
    shopToolIcon.textContent = '🖼️';
    shopToolTitle.textContent = `Learn ${requiredClue.lesson} First!`;
    shopToolDesc.textContent = `Click the ${requiredClue.lesson} Wall Photo${roomHint} (${requiredClue.wordsLabel}) first, then get ${nextTool.name} FREE!`;
    btnFreeTool.textContent = `🖼️ Check ${requiredClue.lesson} First`;
    btnFreeTool.disabled = true;
  } else {
    shopToolIcon.textContent = nextTool.emoji;
    shopToolTitle.textContent = `Free Upgrade: ${nextTool.name}`;
    shopToolDesc.textContent = nextTool.desc;
    btnFreeTool.textContent = `⚡ Review Words → Get ${nextTool.name} Free!`;
    btnFreeTool.disabled = false;
  }
}

function renderWordBook(): void {
  const unmastered = wordEngine.getUnmasteredWords();

  wbUnitTabs.innerHTML = '';
  const mistakeTab = document.createElement('button');
  mistakeTab.className = wordBookUnitId === 'mistakes' ? 'wb-tab active mistake-tab' : 'wb-tab mistake-tab';
  mistakeTab.textContent = `📕 错词本 (${unmastered.length})`;
  mistakeTab.addEventListener('click', () => {
    wordBookUnitId = 'mistakes';
    renderWordBook();
  });
  wbUnitTabs.appendChild(mistakeTab);

  for (const u of ALL_UNITS) {
    const ub = document.createElement('button');
    ub.className = wordBookUnitId === u.id ? 'wb-tab active' : 'wb-tab';
    ub.textContent = `${u.emoji} ${u.shortTitleZh}`;
    ub.addEventListener('click', () => {
      wordBookUnitId = u.id;
      wordBookFilter = 'all';
      renderWordBook();
    });
    wbUnitTabs.appendChild(ub);
  }

  const grid = document.getElementById('wordbook-grid')!;
  grid.innerHTML = '';

  if (wordBookUnitId === 'mistakes') {
    wbTitle.textContent = `📕 错词本 · 未掌握默写词汇 (${unmastered.length} 词)`;
    wbTabs.innerHTML = '';
    wbTabs.classList.add('hidden');
    wbMistakesBar.className = 'wb-mistakes-bar';
    if (unmastered.length === 0) {
      const curUnit = getUnitDef(selectedUnitId);
      wbMistakesBar.innerHTML = `
        <span>🎉 太棒了！目前没有未掌握的错词，可随时前往词库一键复习全部单词！</span>
        <div class="dictation-bar-actions">
          <button class="btn-comic-primary small" id="btn-wb-go-unit">📖 复习 ${curUnit.unitLabel} 全部词库 (${curUnit.words.length}词)</button>
        </div>
      `;
      document.getElementById('btn-wb-go-unit')?.addEventListener('click', () => {
        wordBookUnitId = selectedUnitId;
        wordBookFilter = 'all';
        renderWordBook();
      });
      return;
    }
    const extraAllBtn =
      unmastered.length > 8
        ? `<button class="btn-comic-secondary small" id="btn-drill-all-mistakes">🔁 默写全部错词 (${unmastered.length}词)</button>`
        : '';
    wbMistakesBar.innerHTML = `
      <span>📕 共记录 <strong>${unmastered.length}</strong> 个易错/待默写词汇（独立默对一次即自动移出错词本！）</span>
      <div class="dictation-bar-actions">
        <button class="btn-comic-primary small" id="btn-drill-mistakes">⚡ 专项默写错词 (${Math.min(8, unmastered.length)}词)</button>
        ${extraAllBtn}
      </div>
    `;
    document.getElementById('btn-drill-mistakes')?.addEventListener('click', () => {
      const ids = unmastered.slice(0, 8).map((w) => w.id);
      wordEngine.startDictationDrill(ids, '📕 错词本专项默写');
    });
    document.getElementById('btn-drill-all-mistakes')?.addEventListener('click', () => {
      const ids = unmastered.map((w) => w.id);
      wordEngine.startDictationDrill(ids, '📕 全部错词专项默写');
    });
    for (const w of unmastered) {
      const p = wordEngine.getProgress(w.id);
      const btn = document.createElement('button');
      btn.className = 'wb-card needs-practice';
      btn.innerHTML = `
        <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
        <div>
          <div><span class="wb-en">🔊 ${w.en} · ${w.zh}</span><span class="wb-stage rose">📕 待默写 (错${p.mistakes}次)</span></div>
          <div class="wb-clue">${w.syllables} · ${w.lesson}</div>
          <div class="wb-ex">“${w.exampleSentence}” (${w.exampleZh})</div>
        </div>
      `;
      btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
      grid.appendChild(btn);
    }
    return;
  }

  wbTabs.classList.remove('hidden');
  const unit = getUnitDef(wordBookUnitId);
  wbTitle.textContent = unit.isRevision
    ? `📖 ${unit.gradeLabel} · ${unit.unitLabel} ${unit.titleEn} (精选${unit.words.length}词 + 自动优先抽查错词本)`
    : `📖 ${unit.gradeLabel} · ${unit.unitLabel} ${unit.titleEn} (${unit.words.length} Words)`;

  wbTabs.innerHTML = '';
  const tabDefs: Array<{ id: LevelId | 'all'; label: string }> = [
    ...unit.levels.map((lv) => ({ id: lv.id, label: `${lv.emoji} ${lv.lesson} (${lv.words.length})` })),
    { id: 'all', label: `ALL ${unit.unitLabel} (${unit.words.length})` }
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

  const activeLv = wordBookFilter === 'all' ? null : getUnitLevelDef(wordBookUnitId, wordBookFilter);
  const words = activeLv ? activeLv.words : unit.words;
  const scopeLabel = activeLv ? activeLv.lesson : `全部 ${unit.unitLabel}`;
  const scopeMissed = words.filter((w) => {
    const p = wordEngine.getProgress(w.id);
    return Boolean(p.needsDictation) || p.mistakes > 0;
  });
  const passedCount = words.filter((w) => {
    const p = wordEngine.getProgress(w.id);
    return !p.needsDictation && ((p.dictationPasses && p.dictationPasses > 0) || p.masteredCount > 0);
  }).length;

  if (words.length > 0) {
    wbMistakesBar.className = 'wb-mistakes-bar review-bar';
    const missedBtnHtml =
      scopeMissed.length > 0 && scopeMissed.length < words.length
        ? `<button class="btn-comic-secondary small" id="btn-wb-drill-missed">📕 只默本组错词 (${scopeMissed.length}词)</button>`
        : '';
    const randomBtnHtml =
      words.length > 10
        ? `<button class="btn-comic-secondary small" id="btn-wb-drill-random">🎲 随机抽默 10 词</button>`
        : '';
    wbMistakesBar.innerHTML = `
      <span>📖 <strong>${unit.unitLabel} · ${scopeLabel}</strong>（共 ${words.length} 词，已掌握 ${passedCount} 词）· 点卡片听读音，或直接一键默写复习</span>
      <div class="dictation-bar-actions">
        ${missedBtnHtml}
        ${randomBtnHtml}
        <button class="btn-comic-primary small" id="btn-wb-drill-all">🔁 默写复习全部 (${words.length}词)</button>
      </div>
    `;
    document.getElementById('btn-wb-drill-missed')?.addEventListener('click', () => {
      wordEngine.startDictationDrill(
        scopeMissed.map((w) => w.id),
        `📕 ${unit.unitLabel} · ${scopeLabel} 错词复习`,
        true
      );
    });
    document.getElementById('btn-wb-drill-random')?.addEventListener('click', () => {
      const pool = [...words];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      wordEngine.startDictationDrill(
        pool.slice(0, 10).map((w) => w.id),
        `🎲 ${unit.unitLabel} · ${scopeLabel} 随机抽默 10 词`
      );
    });
    document.getElementById('btn-wb-drill-all')?.addEventListener('click', () => {
      wordEngine.startDictationDrill(
        words.map((w) => w.id),
        `🔁 ${unit.unitLabel} · ${scopeLabel} 全部复习`,
        true
      );
    });
  } else {
    wbMistakesBar.classList.add('hidden');
  }
  for (const w of words) {
    const p = wordEngine.getProgress(w.id);
    const stageBadge = p.needsDictation
      ? '📕 待默写'
      : p.dictationPasses && p.dictationPasses > 0
        ? '✅ 已默过'
        : p.masteredCount > 0
          ? '🏆 MASTERED'
          : `Lv.${p.stage}/4`;
    const btn = document.createElement('button');
    btn.className = p.needsDictation ? 'wb-card needs-practice' : 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en} · ${w.zh}</span><span class="wb-stage ${p.needsDictation ? 'rose' : ''}">${stageBadge}</span></div>
        <div class="wb-clue">${w.syllables} · ${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}” (${w.exampleZh})</div>
      </div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
    grid.appendChild(btn);
  }
}

function renderVictory(restartEyeCare = false): void {
  const curUnitId = activeEngine === 'escape3d' ? world?.state.unitId || selectedUnitId : selectedUnitId;
  const curLvId = activeEngine === 'escape3d' ? world?.state.levelId || selectedLevelId : selectedLevelId;
  const unit = getUnitDef(curUnitId);
  const lv = getUnitLevelDef(curUnitId, curLvId);

  victoryImg.src = lv.flight.victoryImageUrl;
  victoryTitle.textContent = lv.flight.victoryTitle;
  victoryLevelBadge.textContent = `${unit.emoji} ${unit.unitLabel} · Level ${lv.id} (${lv.lesson}) Complete!`;
  victorySubtitle.textContent = `“${lv.finalSentence.fullSentence}” (${lv.finalSentence.zh})`;

  const curLvIdx = unit.levels.findIndex((l) => l.id === curLvId);
  const nextLv = curLvIdx >= 0 && curLvIdx + 1 < unit.levels.length ? unit.levels[curLvIdx + 1] : null;
  const unitIdx = ALL_UNITS.findIndex((u) => u.id === curUnitId);
  const nextUnit = !nextLv && unitIdx >= 0 && unitIdx + 1 < ALL_UNITS.length ? ALL_UNITS[unitIdx + 1] : null;
  if (nextLv) {
    victoryNextLabel = `▶ Next Level ${nextLv.id} · ${nextLv.lesson} →`;
  } else if (nextUnit) {
    victoryNextLabel = `▶ Next Unit: ${nextUnit.unitLabel} · ${nextUnit.titleEn} →`;
  } else {
    victoryNextLabel = `🔄 Replay ${lv.lesson}`;
  }

  // Final Level Dictation Scorecard + One-Click Mistake Re-Test & Full-Level Review!
  const summary = wordEngine.getLastExamSummary();
  const drillSummary = wordEngine.getLastDrillSummary();
  const hasLevelSummary = Boolean(summary && summary.unitId === curUnitId && summary.levelId === curLvId);
  const levelMissedWords = lv.words.filter((w) => wordEngine.getProgress(w.id).needsDictation);
  const origMissedIds = hasLevelSummary && summary ? summary.missedIds : [];
  const origHintOnlySet = new Set<string>(hasLevelSummary && summary ? summary.hintOnlyIds || [] : []);
  const clearedRetestCount = origMissedIds.filter((id) => !wordEngine.getProgress(id).needsDictation).length;
  const missedSet = new Set<string>(levelMissedWords.map((w) => w.id));
  if (hasLevelSummary && summary) {
    for (const id of summary.missedIds) {
      if (wordEngine.getProgress(id).needsDictation) missedSet.add(id);
    }
  }
  const missedIds = Array.from(missedSet);
  const allLevelWordIds = lv.words.map((w) => w.id);
  const fullReviewBadge =
    drillSummary && drillSummary.missedIds.length === 0 && drillSummary.total >= allLevelWordIds.length
      ? `<span class="retest-cleared-note">✅ 本轮全词复习全对 (${drillSummary.passedCount}/${drillSummary.total})</span>`
      : '';

  if (allLevelWordIds.length === 0) {
    victoryDictationBar.classList.add('hidden');
  } else if (hasLevelSummary && summary) {
    const passed = summary.firstTryPassedIds.length;
    const total = summary.total;
    const clearedBadge =
      clearedRetestCount > 0 ? `<span class="retest-cleared-note">✅ 已复默清零 ${clearedRetestCount} 词</span>` : '';
    if (missedIds.length === 0) {
      victoryDictationBar.className = 'dictation-summary-bar perfect';
      const statusHtml =
        clearedRetestCount > 0
          ? `<div><strong>📊 关底默写验收：</strong> 首次一次通过 <strong>${passed} / ${total}</strong> 词 ${clearedBadge}${fullReviewBadge}</div>`
          : `<div><strong>🏆 关底默写全对！</strong> 一次独立默写通过 <strong>${passed} / ${total}</strong> 词！太厉害啦！${fullReviewBadge}</div>`;
      victoryDictationBar.innerHTML = `
        ${statusHtml}
        <div class="dictation-bar-actions">
          <button class="btn-comic-primary small" id="btn-review-all-level">🔁 再次复习本关全部 ${allLevelWordIds.length} 词</button>
        </div>
      `;
    } else {
      const hintOnlyStill = missedIds.filter((id) => origHintOnlySet.has(id));
      const trueWrongStill = missedIds.filter((id) => !origHintOnlySet.has(id));
      const trueWrongLabels = trueWrongStill
        .map((id) => findWordById(id)?.en)
        .filter(Boolean)
        .join(' · ');
      const hintOnlyLabels = hintOnlyStill
        .map((id) => findWordById(id)?.en)
        .filter(Boolean)
        .join(' · ');
      const detailLines = [
        trueWrongLabels ? `<div class="dictation-missed-list">🔴 拼错（已入错词本）：${trueWrongLabels}</div>` : '',
        hintOnlyLabels ? `<div class="dictation-hint-list">🟡 用了提示（半掌握，不看提示再默一次就稳啦！）：${hintOnlyLabels}</div>` : ''
      ].join('');
      victoryDictationBar.className = 'dictation-summary-bar has-missed';
      victoryDictationBar.innerHTML = `
        <div>
          <strong>📊 关底默写验收：一次独立通过 ${passed} / ${total} 词${hintOnlyStill.length > 0 ? ` · 半掌握 ${hintOnlyStill.length} 词` : ''}</strong>${clearedBadge}
          ${detailLines}
        </div>
        <div class="dictation-bar-actions">
          <button class="btn-comic-primary small" id="btn-retest-missed">🔁 立刻复默这 ${missedIds.length} 词</button>
          <button class="btn-comic-secondary small" id="btn-review-all-level">📝 复习本关全部 ${allLevelWordIds.length} 词</button>
        </div>
      `;
    }
  } else if (missedIds.length > 0) {
    const missedLabels = missedIds
      .map((id) => findWordById(id)?.en)
      .filter(Boolean)
      .join(' · ');
    victoryDictationBar.className = 'dictation-summary-bar has-missed';
    victoryDictationBar.innerHTML = `
      <div>
        <strong>📕 本关还有 ${missedIds.length} 个待巩固默写词</strong>
        <div class="dictation-missed-list">📕 未掌握（已自动记入错词本）：${missedLabels}</div>
      </div>
      <div class="dictation-bar-actions">
        <button class="btn-comic-primary small" id="btn-retest-missed">🔁 复默这 ${missedIds.length} 词</button>
        <button class="btn-comic-secondary small" id="btn-review-all-level">📝 复习本关全部 ${allLevelWordIds.length} 词</button>
      </div>
    `;
  } else {
    victoryDictationBar.className = 'dictation-summary-bar perfect';
    victoryDictationBar.innerHTML = `
      <div><strong>✅ 本关单词已全部掌握！</strong> 可随时重新默写巩固全部词汇 ${fullReviewBadge}</div>
      <div class="dictation-bar-actions">
        <button class="btn-comic-primary small" id="btn-review-all-level">🔁 再次复习本关全部 ${allLevelWordIds.length} 词</button>
      </div>
    `;
  }

  document.getElementById('btn-retest-missed')?.addEventListener('click', () => {
    wordEngine.startDictationDrill(missedIds, '🔁 复默本关未掌握词汇');
  });
  document.getElementById('btn-review-all-level')?.addEventListener('click', () => {
    wordEngine.startDictationDrill(allLevelWordIds, `🔁 ${lv.lesson} 全部词汇复习`, true);
  });

  victoryReportGrid.innerHTML = '';
  // Put missed / needs-dictation words at the top so kids see them immediately without scrolling!
  const sortedVictoryWords = [...lv.words].sort((a, b) => {
    const pa = wordEngine.getProgress(a.id);
    const pb = wordEngine.getProgress(b.id);
    const rankA = pa.needsDictation ? 0 : origMissedIds.includes(a.id) ? 1 : 2;
    const rankB = pb.needsDictation ? 0 : origMissedIds.includes(b.id) ? 1 : 2;
    return rankA - rankB;
  });
  for (const w of sortedVictoryWords) {
    const p = wordEngine.getProgress(w.id);
    const wasOriginallyMissed = origMissedIds.includes(w.id);
    const wasHintOnly = p.needsDictation && origHintOnlySet.has(w.id);
    const status = wasHintOnly
      ? '🟡 半掌握（用了提示）'
      : p.needsDictation
        ? '🔴 待默写（已入错词本）'
        : wasOriginallyMissed
          ? '✅ 已复默清零'
          : p.dictationPasses && p.dictationPasses > 0
            ? '✅ 一次默过'
            : p.masteredCount > 0
              ? '🏆 MASTERED'
              : `⭐ Lv.${p.stage}/4`;
    const badgeCls = wasHintOnly ? 'amber' : p.needsDictation ? 'rose' : '';
    const btn = document.createElement('button');
    btn.className = p.needsDictation ? 'wb-card needs-practice' : 'wb-card';
    btn.innerHTML = `
      <img class="wb-thumb" src="${w.imageUrl}" alt="${w.en}" />
      <div>
        <div><span class="wb-en">🔊 ${w.en} · ${w.zh}</span><span class="wb-stage ${badgeCls}">${status}</span></div>
        <div class="wb-clue">${w.syllables} · ${w.simpleClue}</div>
        <div class="wb-ex">“${w.exampleSentence}” (${w.exampleZh})</div>
      </div>
    `;
    btn.addEventListener('click', () => speech.speak(`${w.en}. ${w.exampleSentence}`, 0.88));
    victoryReportGrid.appendChild(btn);
  }

  if (restartEyeCare) {
    clearEyeTimer();
    let left = 20;
    eyeLockLeft = 5;
    btnVictoryAgain.disabled = true;
    btnVictoryAgain.textContent = `👀 护眼休息 ${eyeLockLeft}s...`;
    const elTimer = document.getElementById('eyecare-timer')!;
    const elMsg = document.getElementById('eyecare-msg')!;
    elTimer.textContent = `${left}s`;
    elMsg.textContent = 'Great escape! Look far out the window for 20 seconds to rest your eyes!';
    eyeTimer = window.setInterval(() => {
      left -= 1;
      if (eyeLockLeft > 0) {
        eyeLockLeft -= 1;
        if (eyeLockLeft > 0) {
          btnVictoryAgain.disabled = true;
          btnVictoryAgain.textContent = `👀 护眼休息 ${eyeLockLeft}s...`;
        } else {
          btnVictoryAgain.disabled = false;
          btnVictoryAgain.textContent = victoryNextLabel;
        }
      }
      if (left <= 0) {
        elTimer.textContent = '✓ DONE';
        elMsg.textContent = 'Eyes rested! Great adventure and English study today!';
        clearEyeTimer();
        btnVictoryAgain.textContent = victoryNextLabel;
      } else {
        elTimer.textContent = `${left}s`;
      }
    }, 1000);
  } else if (eyeLockLeft > 0) {
    btnVictoryAgain.disabled = true;
    btnVictoryAgain.textContent = `👀 护眼休息 ${eyeLockLeft}s...`;
  } else {
    btnVictoryAgain.disabled = false;
    btnVictoryAgain.textContent = victoryNextLabel;
  }
}

function syncHudToPhones(vibrate?: number | number[]): void {
  if (!world) return;
  const st = world.state;
  const unit = getUnitDef(st.unitId);
  const msg: GameHudSync = {
    type: 'hud_sync',
    screen: st.screen,
    day: st.day,
    clockText: world.getClockText(),
    energy: Math.floor(st.energy),
    maxEnergy: st.maxEnergy,
    cluesSolved: st.verifiedClues.length,
    cluesTotal: getLevelClues(st.unitId, st.levelId).length,
    tunnelPercent: Math.floor(st.tunnelPercent),
    toolLevel: st.toolLevel,
    toolName: (unit.tools[st.toolLevel] || unit.tools[0]).name,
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

// Keyboard shortcuts inside Word Boost Modal, Wall Clue Modal, Shop, Word Book & QR Popovers
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;

  // Escape priority: close topmost modal/popover cleanly
  if (e.code === 'Escape') {
    if (!screenWordBoost.classList.contains('hidden') || wordEngine.isActive()) {
      e.preventDefault();
      closeWordBoostModal(true);
      return;
    }
    if (!qrPopover.classList.contains('hidden') || !titleQrPopover.classList.contains('hidden')) {
      e.preventDefault();
      qrPopover.classList.add('hidden');
      titleQrPopover.classList.add('hidden');
      return;
    }
    if (!screenWordBook.classList.contains('hidden')) {
      e.preventDefault();
      screenWordBook.classList.add('hidden');
      return;
    }
    if (activeClue || !screenClue.classList.contains('hidden')) {
      e.preventDefault();
      closeWallClue(true);
      return;
    }
    if (world?.state.screen === 'shop' || !screenShop.classList.contains('hidden')) {
      e.preventDefault();
      closeShopModal(true);
      return;
    }
  }

  if (activeClue) {
    // Ignore the exact keydown event that just opened the Wall Clue (prevents F flash-close!)
    if (e.defaultPrevented || performance.now() - clueOpenedAt < 120) return;
    const focusedBtn = document.activeElement?.tagName === 'BUTTON';
    if (e.code === 'KeyF' || (e.code === 'Space' && !focusedBtn)) {
      e.preventDefault();
      closeWallClue(true);
    }
    return;
  }

  if (!wordEngine.isActive()) return;
  const payload = wordEngine.getPayload();
  if (!payload) return;

  // Guard against the opening F/interact keypress leaking into spelling or pick inputs
  if (e.defaultPrevented || performance.now() - wordModalOpenedAt < 200) return;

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
  if (isSpell && !e.ctrlKey && !e.metaKey && !e.altKey) {
    let typedLetter: string | null = null;
    if (/^[a-zA-Z]$/.test(e.key)) {
      typedLetter = e.key;
    } else if (e.key === 'Process' || e.key === 'Unidentified' || e.isComposing) {
      const codeMatch = /^Key([A-Z])$/.exec(e.code);
      if (codeMatch) {
        typedLetter = codeMatch[1].toLowerCase();
        imeHintUntil = performance.now() + 4500;
      }
    }
    if (typedLetter) {
      e.preventDefault();
      wordEngine.handleLetter(typedLetter);
      if (performance.now() < imeHintUntil && !wmHint.textContent?.includes('中文输入法')) {
        const cur = wmHint.textContent?.trim();
        wmHint.textContent = cur
          ? `${cur} · 💡 中文输入法已兼容，建议切英文键盘`
          : '💡 中文输入法已兼容，建议切英文键盘';
      }
      return;
    }
  }
  if (e.code === 'Backspace') {
    e.preventDefault();
    wordEngine.handleUndo();
  } else if (e.code >= 'Digit1' && e.code <= 'Digit6' && !isSpell) {
    e.preventDefault();
    wordEngine.handlePick(Number(e.code.replace('Digit', '')) - 1);
  }
});

// UI Button Bindings
btnStart.addEventListener('click', () => resetAndStartGame(selectedUnitId, selectedLevelId));
btnCrossReview.addEventListener('click', () => {
  wordEngine.setCrossUnitReview(!wordEngine.isCrossUnitReviewEnabled());
  refreshMasteryUI();
});
document.getElementById('btn-flight-skip')!.addEventListener('click', () => finishFlightToVictory());
btnVictoryAgain.addEventListener('click', () => {
  if (eyeLockLeft > 0 || btnVictoryAgain.disabled) return;
  const curUnit = activeEngine === 'escape3d' ? world?.state.unitId || selectedUnitId : selectedUnitId;
  const curLv = activeEngine === 'escape3d' ? world?.state.levelId || selectedLevelId : selectedLevelId;
  const unitDef = getUnitDef(curUnit);
  const lvIdx = unitDef.levels.findIndex((l) => l.id === curLv);
  if (lvIdx >= 0 && lvIdx + 1 < unitDef.levels.length) {
    resetAndStartGame(curUnit, unitDef.levels[lvIdx + 1].id);
    return;
  }
  const unitIdx = ALL_UNITS.findIndex((u) => u.id === curUnit);
  if (unitIdx >= 0 && unitIdx + 1 < ALL_UNITS.length) {
    resetAndStartGame(ALL_UNITS[unitIdx + 1].id, 1);
  } else {
    resetAndStartGame(curUnit, curLv);
  }
});
document.getElementById('btn-victory-home')!.addEventListener('click', () => returnToTitle());

btnWordBook.addEventListener('click', () => {
  wordBookUnitId = selectedUnitId;
  wordBookFilter = selectedLevelId;
  renderWordBook();
  screenWordBook.classList.remove('hidden');
});
document.getElementById('btn-wb-close')!.addEventListener('click', () => {
  screenWordBook.classList.add('hidden');
});

// HUD Boost Button
document.getElementById('btn-boost-energy')!.addEventListener('click', () => {
  if (world?.state.screen === 'playing') openWordBoost('energy', '⚡ FREE FULL ENERGY (1 WORD CHECK)');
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
  const tools = getUnitDef(world.state.unitId).tools;
  const next = tools[world.state.toolLevel + 1];
  if (!next) return;
  const requiredClue = getLevelClues(world.state.unitId, world.state.levelId)[next.level - 1];
  if (
    world.state.toolLevel >= 1 &&
    world.getUnlockedChapter() >= next.level &&
    (!requiredClue || world.state.verifiedClues.includes(requiredClue.id))
  ) {
    openWordBoost('tool_boost', `${next.emoji} Free ${next.name}!`, world.getUnlockedChapter());
  }
});
document.getElementById('btn-shop-energy')!.addEventListener('click', () => {
  if (world) openWordBoost('energy', '⚡ FREE FULL ENERGY (1 WORD CHECK)');
});

// Guard Busted Controls (Zero Coins — 1-Word Learning Revive!)
document.getElementById('btn-busted-word')!.addEventListener('click', () => {
  openWordBoost('escape_guard', '😎 PASS 1 WORD CHECK → CONTINUE FREE!');
});

// Utility Controls
const btnMute = document.getElementById('btn-mute')!;
const btnTitleMute = document.getElementById('btn-title-mute')!;
const btnPvzMute = document.getElementById('btn-pvz-mute')!;
const btnRogueMute = document.getElementById('btn-rogue-mute')!;
function syncMuteButtons(): void {
  const icon = sfx.muted ? '🔇' : '🔊';
  btnMute.textContent = icon;
  btnTitleMute.textContent = icon;
  btnPvzMute.textContent = icon;
  btnRogueMute.textContent = icon;
}
function toggleMute(): void {
  sfx.muted = !sfx.muted;
  speech.muted = sfx.muted;
  if (speech.muted) speech.stop();
  syncMuteButtons();
}
btnMute.addEventListener('click', toggleMute);
btnTitleMute.addEventListener('click', toggleMute);
btnPvzMute.addEventListener('click', toggleMute);
btnRogueMute.addEventListener('click', toggleMute);
syncMuteButtons();

// PVZ & Roguelike HUD Controls
btnPvzShovel.addEventListener('click', () => pvzEngine?.toggleShovel());
btnPvzSunBoost.addEventListener('click', () => pvzEngine?.triggerSunBoost());
btnPvzPlantFood.addEventListener('click', () => pvzEngine?.togglePlantFoodTargeting());
btnPvzShield.addEventListener('click', () => pvzEngine?.triggerShieldBreak());
document.getElementById('btn-pvz-home')!.addEventListener('click', () => returnToTitle());

btnRogueNova.addEventListener('click', () => rogueEngine?.triggerNovaBlast());
document.getElementById('btn-rogue-home')!.addEventListener('click', () => returnToTitle());
document.getElementById('btn-rogue-take-all')!.addEventListener('click', () => rogueEngine?.triggerTakeAllUpgrades());
document.getElementById('btn-rogue-reroll')!.addEventListener('click', () => rogueEngine?.triggerRerollEpicUpgrades());

document.getElementById('btn-arcade-revive-go')!.addEventListener('click', () => {
  if (activeEngine === 'pvz') pvzEngine?.triggerReviveWordCheck();
  else if (activeEngine === 'roguelike') rogueEngine?.triggerReviveWordCheck();
});
document.getElementById('btn-arcade-revive-home')!.addEventListener('click', () => returnToTitle());
document.getElementById('btn-arcade-exam-resume')!.addEventListener('click', () => launchArcadeFinalExam());
document.getElementById('btn-arcade-exam-home')!.addEventListener('click', () => returnToTitle());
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
        else if (msg.action === 'boost_energy') openWordBoost('energy', '⚡ FREE FULL ENERGY (1 WORD CHECK)');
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

wordEngine.setUnitAndLevel(selectedUnitId, selectedLevelId);
refreshMasteryUI();
connectHostWs();
