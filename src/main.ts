import type {
  BoostRewardType,
  GameHudSync,
  ServerToClientMsg,
  WordChallengePayload
} from '../shared/protocol.js';
import { UNIT5_WORDS } from './data/unit5.js';
import { EscapeWorld3D, TOOLS, type EscapeState } from './game/escapeWorld.js';
import { sfx } from './game/sfx.js';
import { ProgressiveWordEngine, speech } from './learning/wordEngine.js';

const mount = document.getElementById('world-mount')!;
const hudLayer = document.getElementById('hud-layer')!;

// Screens
const screenTitle = document.getElementById('screen-title')!;
const screenWordBoost = document.getElementById('screen-word-boost')!;
const screenShop = document.getElementById('screen-shop')!;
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

// QR / Pairing elements
const titleQrSvg = document.getElementById('title-qr-svg')!;
const titleQrUrl = document.getElementById('title-qr-url')!;
const titleConnPill = document.getElementById('title-conn-pill')!;
const qrPopover = document.getElementById('qr-popover')!;
const qrPopSvg = document.getElementById('qr-pop-svg')!;
const qrPopUrl = document.getElementById('qr-pop-url')!;
const qrCount = document.getElementById('qr-count')!;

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
const shopBagSummary = document.getElementById('shop-bag-summary')!;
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
let lastOptionsKey = '';
let eyeTimer: number | null = null;

function sendWs(payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function hideAllModals(): void {
  screenWordBoost.classList.add('hidden');
  screenShop.classList.add('hidden');
  screenBusted.classList.add('hidden');
  screenWordBook.classList.add('hidden');
  screenVictory.classList.add('hidden');
}

function clearEyeTimer(): void {
  if (eyeTimer !== null) {
    window.clearInterval(eyeTimer);
    eyeTimer = null;
  }
}

function openWordBoost(rewardType: BoostRewardType, label: string): void {
  if (!world) return;
  screenShop.classList.add('hidden');
  screenBusted.classList.add('hidden');
  world.setScreen('word_boost');
  wordEngine.startBoost(rewardType, label);
}

function closeWordBoostModal(): void {
  wordEngine.close();
  screenWordBoost.classList.add('hidden');
  if (!world) return;
  if (bustedPending) {
    world.setScreen('busted');
    screenBusted.classList.remove('hidden');
  } else if (world.state.screen === 'word_boost') {
    world.setScreen('playing');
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
    },
    onTriggerWordBoost: (rewardType, label) => {
      openWordBoost(rewardType, label);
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
  hudTunnel.textContent = `🕳️ TUNNEL ${Math.floor(st.tunnelPercent)}%`;
  hudCoins.textContent = String(st.coins);
  hudBag.textContent = `${st.bag.length}/${st.bagMax}`;

  const tool = TOOLS[st.toolLevel];
  hudTool.textContent = st.toolStowed ? `🫥 ${tool.name} (Hidden)` : `⛏️ ${tool.name} (Lv.${st.toolLevel})`;

  hudGuard.className = `guard-pill ${st.guardStatus}`;
  if (st.guardStatus === 'safe') hudGuard.textContent = `🟢 GUARD SAFE (${st.guardDistance}m)`;
  else if (st.guardStatus === 'coming') hudGuard.textContent = `🟡 GUARD COMING! HIDE RUG [R] & TOOL [H]!`;
  else if (st.guardStatus === 'watching') hudGuard.textContent = `🔴 GUARD WATCHING! DON'T MOVE!`;
  else hudGuard.textContent = `🚨 BUSTED!`;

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

  wmPrompt.textContent = p.solved ? `✓ ${p.en}` : p.prompt;
  wmSentence.classList.toggle('hidden', !p.sentenceDisplay);
  if (p.sentenceDisplay) wmSentence.textContent = p.solved ? p.exampleSentence : p.sentenceDisplay;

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
    ? 'Type A-Z on keyboard, click letters, or tap on phone!'
    : 'Click an option or press 1-6 · Phone synced!';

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
  const totalLoot = st.bag.reduce((s, x) => s + x.value, 0);
  shopBagSummary.textContent =
    st.bag.length > 0
      ? `🎒 Backpack (${st.bag.length}/${st.bagMax}): ${st.bag.map((b) => b.emoji).join(' ')} = ${totalLoot} 🪙`
      : `🎒 Backpack is empty (0/${st.bagMax}). Dig under the Panda Rug!`;

  if (st.toolLevel === 0) {
    shopToolTitle.textContent = '🛏️ Find Starter Spoon First!';
    shopToolDesc.textContent = 'Look under your Bed to grab the Metal Spoon before upgrading tools.';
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
      shopToolTitle.textContent = '⛏️ MAX TOOL: Cyber Laser Drill!';
      shopToolDesc.textContent = 'You already own the ultimate digging drill!';
      btnBuyTool.textContent = '✓ MAX LEVEL';
      btnBuyTool.disabled = true;
      btnFreeTool.disabled = true;
    }
  }

  shopBagDesc.textContent = `Current capacity: ${st.bagMax} slots. Build 1 Unit 5 sentence for +5 FREE slots!`;
  if (st.hasFlightPass) {
    shopPassDesc.textContent = '✓ Boarding Pass ready! Dig Tunnel to 100% and crawl out!';
    btnBuyPass.textContent = '✓ OWNED';
    btnBuyPass.disabled = true;
  } else {
    shopPassDesc.textContent = 'Required once Tunnel reaches 100% to fly to Chengdu!';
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

// Keyboard shortcuts inside Word Boost Modal (ignores key repeat & button focus conflicts)
window.addEventListener('keydown', (e) => {
  if (e.repeat || !wordEngine.isActive()) return;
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
document.getElementById('btn-wm-close')!.addEventListener('click', () => closeWordBoostModal());

// Shop Controls
document.getElementById('btn-shop-close')!.addEventListener('click', () => {
  screenShop.classList.add('hidden');
  world?.setScreen('playing');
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
  world?.buyFlightPass();
  renderShop();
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
  btnMute.textContent = sfx.muted ? '🔇' : '🔊';
});
document.getElementById('btn-qr')!.addEventListener('click', () => qrPopover.classList.toggle('hidden'));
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
      titleQrSvg.innerHTML = msg.qrSvg;
      titleQrUrl.textContent = msg.controllerUrl;
      qrPopSvg.innerHTML = msg.qrSvg;
      qrPopUrl.textContent = msg.controllerUrl;
      qrCount.textContent = String(msg.controllersConnected);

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
        openWordBoost('escape_guard', '😎 DISTRACT GUARD & ESCAPE FREE!');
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
