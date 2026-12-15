import type { GameHudSync, PlayerSlot, ServerToClientMsg, WordChallengePayload } from '../shared/protocol.js';

const params = new URLSearchParams(location.search);
const roomId = (params.get('room') || '').toUpperCase();

const ctrlApp = document.getElementById('ctrl-app')!;
const connDot = document.getElementById('conn-dot')!;
const btnSlot = document.getElementById('btn-slot')!;
const roomLabel = document.getElementById('room-label')!;
const ctrlVitals = document.getElementById('ctrl-vitals')!;
const guardStrip = document.getElementById('guard-strip')!;

const viewLobby = document.getElementById('view-lobby')!;
const lobbyTitle = document.getElementById('lobby-title')!;
const lobbySub = document.getElementById('lobby-sub')!;
const btnStartRemote = document.getElementById('btn-start-remote')!;

const viewP1 = document.getElementById('view-p1')!;
const viewP2 = document.getElementById('view-p2')!;
const viewWord = document.getElementById('view-word')!;

const stickZone = document.getElementById('stick-zone')!;
const stickBase = document.getElementById('stick-base')!;
const stickKnob = document.getElementById('stick-knob')!;
const lookZone = document.getElementById('look-zone')!;
const btnUse = document.getElementById('btn-use')!;

const p2RadarStatus = document.getElementById('p2-radar-status')!;

const wpStage = document.getElementById('wp-stage')!;
const wpPrompt = document.getElementById('wp-prompt')!;
const wpPreview = document.getElementById('wp-preview')!;
const wpGrid = document.getElementById('wp-grid')!;
const btnWpSkip = document.getElementById('btn-wp-skip')!;
const btnWpUndo = document.getElementById('btn-wp-undo')!;
const btnWpHint = document.getElementById('btn-wp-hint')!;

let ws: WebSocket | null = null;
let mySlot: PlayerSlot = 1;
let lastWpKey = '';
let lastHud: GameHudSync | null = null;
let lobbyMode: 'start' | 'busted' | 'clue' = 'start';
const moveState = { moveX: 0, moveY: 0 };

function vibrate(p: number | number[]): void {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* ignore */
  }
}

function sendWs(payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function setSlot(slot: PlayerSlot): void {
  mySlot = slot;
  btnSlot.textContent = `P${slot} ⇄`;
  ctrlApp.classList.toggle('p2-theme', slot === 2);
  if (lastHud) {
    applyHud(lastHud);
  }
}

btnSlot.addEventListener('click', () => {
  const next: PlayerSlot = mySlot === 1 ? 2 : 1;
  vibrate(20);
  sendWs({ type: 'switch_slot', slot: next });
});

// Left virtual stick with full cleanup on disconnect/background/lostpointercapture
let stickId: number | null = null;
const MAX_R = 50;

function stopMovement(): void {
  stickId = null;
  stickKnob.style.transform = 'translate(0px, 0px)';
  if (moveState.moveX !== 0 || moveState.moveY !== 0) {
    moveState.moveX = 0;
    moveState.moveY = 0;
    sendWs({ type: 'ctrl_move', slot: mySlot, moveX: 0, moveY: 0, lookDX: 0, lookDY: 0 });
  }
}

function updateStick(e: PointerEvent): void {
  const rect = stickBase.getBoundingClientRect();
  let dx = e.clientX - (rect.left + rect.width / 2);
  let dy = e.clientY - (rect.top + rect.height / 2);
  const d = Math.hypot(dx, dy);
  if (d > MAX_R) {
    dx = (dx / d) * MAX_R;
    dy = (dy / d) * MAX_R;
  }
  stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  moveState.moveX = Number((dx / MAX_R).toFixed(2));
  moveState.moveY = Number((dy / MAX_R).toFixed(2));
  sendWs({ type: 'ctrl_move', slot: mySlot, moveX: moveState.moveX, moveY: moveState.moveY, lookDX: 0, lookDY: 0 });
}

stickZone.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (stickId !== null) return;
  stickId = e.pointerId;
  stickZone.setPointerCapture(e.pointerId);
  updateStick(e);
});
stickZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stickId) return;
  e.preventDefault();
  updateStick(e);
});
const releaseStick = (e: PointerEvent) => {
  if (e.pointerId !== stickId) return;
  stopMovement();
};
stickZone.addEventListener('pointerup', releaseStick);
stickZone.addEventListener('pointercancel', releaseStick);
stickZone.addEventListener('lostpointercapture', releaseStick);

// Ensure movement never sticks if phone backgrounds, blurs, or closes
window.addEventListener('blur', stopMovement);
window.addEventListener('pagehide', stopMovement);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMovement();
});

// Keepalive heartbeat while holding virtual stick (pairs with host 650ms dead-man timeout)
window.setInterval(() => {
  if (mySlot === 1 && (moveState.moveX !== 0 || moveState.moveY !== 0)) {
    sendWs({ type: 'ctrl_move', slot: mySlot, moveX: moveState.moveX, moveY: moveState.moveY, lookDX: 0, lookDY: 0 });
  }
}, 140);

// Right look drag pad
let lookId: number | null = null;
let lastLook = { x: 0, y: 0 };
lookZone.addEventListener('pointerdown', (e) => {
  if ((e.target as HTMLElement).tagName === 'BUTTON') return;
  e.preventDefault();
  lookId = e.pointerId;
  lastLook = { x: e.clientX, y: e.clientY };
  lookZone.setPointerCapture(e.pointerId);
});
lookZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== lookId) return;
  e.preventDefault();
  const dx = e.clientX - lastLook.x;
  const dy = e.clientY - lastLook.y;
  lastLook = { x: e.clientX, y: e.clientY };
  sendWs({ type: 'ctrl_move', slot: mySlot, moveX: moveState.moveX, moveY: moveState.moveY, lookDX: dx, lookDY: dy });
});
const releaseLook = (e: PointerEvent) => {
  if (e.pointerId === lookId) lookId = null;
};
lookZone.addEventListener('pointerup', releaseLook);
lookZone.addEventListener('pointercancel', releaseLook);
lookZone.addEventListener('lostpointercapture', releaseLook);

// Buttons
btnStartRemote.addEventListener('click', () => {
  vibrate(30);
  sendWs({
    type: 'ctrl_action',
    slot: mySlot,
    action: lobbyMode === 'busted' ? 'escape_guard' : lobbyMode === 'clue' ? 'close_clue' : 'start'
  });
});
btnUse.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  vibrate(25);
  sendWs({ type: 'ctrl_action', slot: mySlot, action: 'interact' });
});
document.getElementById('btn-rug')!.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  vibrate(20);
  sendWs({ type: 'ctrl_action', slot: mySlot, action: 'rug' });
});
document.getElementById('btn-stow')!.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  vibrate(15);
  sendWs({ type: 'ctrl_action', slot: mySlot, action: 'stow' });
});
document.getElementById('btn-boost-top')!.addEventListener('click', () => {
  vibrate(20);
  sendWs({ type: 'ctrl_action', slot: mySlot, action: mySlot === 2 ? 'send_energy' : 'boost_energy' });
});

// P2 Co-op Lookout buttons
document.getElementById('btn-p2-distract')!.addEventListener('click', () => {
  vibrate(30);
  sendWs({ type: 'ctrl_action', slot: 2, action: 'distract_guard' });
});
document.getElementById('btn-p2-energy')!.addEventListener('click', () => {
  vibrate(30);
  sendWs({ type: 'ctrl_action', slot: 2, action: 'send_energy' });
});

// Word Pad controls + Direct Phone MP3/TTS Audio Playback (100% reliable on iOS/Android!)
const btnWpHear = document.getElementById('btn-wp-hear')!;
const phoneAudio = typeof Audio !== 'undefined' ? new Audio() : null;
if (phoneAudio) phoneAudio.preload = 'auto';
let phoneAudioSeq = 0;

function speakOnPhoneFallback(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.84;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

function playChallengeAudioOnPhone(ch: WordChallengePayload): void {
  const seq = ++phoneAudioSeq;
  const fallbackText = ch.previewActive
    ? `${ch.en}. ${ch.exampleSentence}`
    : ch.stage === 2 || Boolean(ch.selectedIndices)
      ? ch.exampleSentence
      : ch.en;
  const urls = ch.audioUrls && ch.audioUrls.length > 0 ? ch.audioUrls : [];

  btnWpHear.textContent = '🔊 PLAYING...';
  const resetLabel = () => {
    if (seq === phoneAudioSeq) btnWpHear.textContent = '🔊 HEAR';
  };

  if (!phoneAudio || urls.length === 0) {
    speakOnPhoneFallback(fallbackText);
    setTimeout(resetLabel, 900);
    return;
  }

  let idx = 0;
  const next = () => {
    if (seq !== phoneAudioSeq) return;
    if (idx >= urls.length) {
      resetLabel();
      return;
    }
    phoneAudio.onended = () => next();
    phoneAudio.onerror = () => {
      if (seq === phoneAudioSeq) {
        speakOnPhoneFallback(fallbackText);
        resetLabel();
      }
    };
    phoneAudio.src = urls[idx++];
    phoneAudio.currentTime = 0;
    const p = phoneAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (seq === phoneAudioSeq) {
          speakOnPhoneFallback(fallbackText);
          resetLabel();
        }
      });
    }
  };
  next();
}

btnWpHear.addEventListener('click', () => {
  vibrate(18);
  const ch = lastHud?.challenge;
  if (ch) {
    playChallengeAudioOnPhone(ch);
  }
  sendWs({ type: 'word_input', kind: 'hear' });
});
btnWpSkip.addEventListener('click', () => sendWs({ type: 'word_input', kind: 'skip_preview' }));
btnWpUndo.addEventListener('click', () => sendWs({ type: 'word_input', kind: 'undo' }));
btnWpHint.addEventListener('click', () => sendWs({ type: 'word_input', kind: 'hint' }));

function renderWordPad(ch: WordChallengePayload): void {
  wpStage.textContent = ch.solved ? '✓ REWARD UNLOCKED!' : `${ch.rewardLabel} · STAGE ${ch.stage}/4`;

  if (ch.previewActive) {
    wpPrompt.textContent = `👀 LOOK & MEMORIZE (${ch.previewSeconds}s): ${ch.en}`;
    wpPreview.textContent = `${ch.syllables} — ${ch.clue}`;
    wpGrid.innerHTML = '';
    lastWpKey = '';
    btnWpSkip.classList.remove('hidden');
    btnWpUndo.classList.add('hidden');
    btnWpHint.classList.add('hidden');
    return;
  }

  btnWpSkip.classList.add('hidden');
  const isSpell = Boolean(ch.typedLetters);
  const isSentence = Boolean(ch.selectedIndices);
  btnWpUndo.classList.toggle('hidden', !isSpell && !isSentence);
  btnWpHint.classList.toggle('hidden', !isSpell);
  wpGrid.style.gridTemplateColumns = isSpell ? 'repeat(5, 1fr)' : 'repeat(2, 1fr)';

  wpPrompt.textContent = ch.prompt;
  if (isSpell && ch.prefilledSlots) {
    let cursor = 0;
    wpPreview.textContent = ch.prefilledSlots
      .map((pre) => (pre !== null ? pre : ch.typedLetters?.[cursor++] || '_'))
      .join(' ');
  } else if (isSpell) {
    const out: string[] = [];
    for (let i = 0; i < (ch.targetLength || 0); i++) out.push(ch.typedLetters?.[i] || '_');
    wpPreview.textContent = out.join(' ');
  } else if (isSentence) {
    wpPreview.textContent = (ch.selectedIndices || []).map((i) => ch.options[i]).join(' ') || 'Tap words in order...';
  } else {
    wpPreview.textContent = ch.sentenceDisplay || ch.clue;
  }

  const key = `${ch.challengeId}|${ch.verifyStep}|${ch.previewActive}|${ch.options.join('|')}`;
  if (key !== lastWpKey) {
    lastWpKey = key;
    wpGrid.innerHTML = '';
    ch.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'wp-btn';
      btn.textContent = opt;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (btn.disabled) return;
        vibrate(20);
        sendWs({ type: 'word_input', slot: mySlot, kind: 'pick', index: idx });
      });
      wpGrid.appendChild(btn);
    });
  }
  const btns = wpGrid.querySelectorAll<HTMLButtonElement>('.wp-btn');
  btns.forEach((b, idx) => {
    b.disabled = Boolean(ch.solved) || (isSentence && Boolean(ch.selectedIndices?.includes(idx)));
  });
}

function applyHud(hud: GameHudSync): void {
  lastHud = hud;
  ctrlVitals.textContent = `⚡${hud.energy}/${hud.maxEnergy} · 🖼️${hud.cluesSolved}/${hud.cluesTotal} · 🕳️${hud.tunnelPercent}%`;
  guardStrip.className = `guard-strip ${hud.guardStatus}`;
  if (hud.guardStatus === 'safe') guardStrip.textContent = `🟢 GUARD SAFE (${hud.guardDistance}m)`;
  else if (hud.guardStatus === 'coming') guardStrip.textContent = `🟡 GUARD COMING! HIDE RUG!`;
  else guardStrip.textContent = `🔴 GUARD WATCHING!`;

  p2RadarStatus.textContent = guardStrip.textContent;
  if (hud.vibrate) vibrate(hud.vibrate);

  const isWord = Boolean(hud.challenge);
  const isBusted = hud.screen === 'busted' && !isWord;
  const isClue = hud.screen === 'clue' && !isWord;
  const isLobby = hud.screen === 'title' || hud.screen === 'victory' || isBusted || isClue;

  if (isClue) {
    lobbyMode = 'clue';
    lobbyTitle.textContent = '🖼️ READING WALL PHOTO CLUE';
    lobbySub.textContent = 'Guard is paused! Read the Unit 5 photo on TV, then tap below.';
    btnStartRemote.textContent = '✓ GOT IT! BACK TO ROOM';
  } else if (isBusted) {
    lobbyMode = 'busted';
    lobbyTitle.textContent = '🚨 GUARD ROBOT SAW YOU!';
    lobbySub.textContent = 'Answer 1 Unit 5 word to slip past for FREE!';
    btnStartRemote.textContent = '⚡ ANSWER 1 WORD & SLIP PAST';
  } else if (hud.screen === 'victory') {
    lobbyMode = 'start';
    lobbyTitle.textContent = '✈️ ESCAPED TO CHENGDU!';
    lobbySub.textContent = 'Rest your eyes 20s, then play again!';
    btnStartRemote.textContent = '🔄 PLAY AGAIN ON TV';
  } else {
    lobbyMode = 'start';
    lobbyTitle.textContent = `P${mySlot} ESCAPE PAD READY!`;
    lobbySub.textContent = 'P1 walks & digs · P2 watches Guard Radar!';
    btnStartRemote.textContent = '▶ START ESCAPE ON TV';
  }

  viewLobby.classList.toggle('hidden', !isLobby);
  viewWord.classList.toggle('hidden', !isWord);
  viewP1.classList.toggle('hidden', isLobby || isWord || mySlot !== 1);
  viewP2.classList.toggle('hidden', isLobby || isWord || mySlot !== 2);

  if (hud.screen !== 'playing') {
    stopMovement();
  }

  if (hud.interactPrompt) {
    btnUse.textContent = hud.interactAction === 'tunnel' ? '⛏️ DIG TUNNEL!' : '✋ USE / OPEN';
  } else {
    btnUse.textContent = '⛏️ DIG / USE';
  }

  if (isWord && hud.challenge) {
    renderWordPad(hud.challenge);
  } else {
    lastWpKey = '';
    phoneAudioSeq += 1;
    btnWpHear.textContent = '🔊 HEAR';
    if (phoneAudio) {
      try {
        phoneAudio.pause();
      } catch {
        // ignore
      }
    }
  }
}

function connectWs(): void {
  if (!roomId) {
    roomLabel.textContent = 'Scan QR on TV!';
    return;
  }
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(`${proto}//${location.host}/ws`);
  ws = socket;

  socket.addEventListener('open', () => {
    connDot.classList.add('online');
    roomLabel.textContent = `ROOM ${roomId}`;
    sendWs({ type: 'join', role: 'controller', roomId });
  });

  socket.addEventListener('message', (ev) => {
    let msg: ServerToClientMsg;
    try {
      msg = JSON.parse(String(ev.data));
    } catch {
      return;
    }
    if (msg.type === 'room_info' && msg.assignedSlot) {
      setSlot(msg.assignedSlot);
    } else if (msg.type === 'hud_sync') {
      applyHud(msg);
    } else if (msg.type === 'error') {
      guardStrip.className = 'guard-strip watching';
      guardStrip.textContent = `⚠️ ${msg.message}`;
    }
  });

  socket.addEventListener('close', (ev) => {
    stopMovement();
    connDot.classList.remove('online');
    if (ev.code === 4002) {
      roomLabel.textContent = 'Room Full (Max 2 Phones)';
      return;
    }
    roomLabel.textContent = 'Reconnecting...';
    setTimeout(connectWs, 1500);
  });
}

connectWs();
