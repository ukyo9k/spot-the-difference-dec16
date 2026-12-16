// Double Take — Postcard Pairs. Game state, input, HUD and the render loop.
// The pictures themselves live in paint.js; what changed between them is
// listed in scenes.js. Click (or keyboard-mark) either panel where the two
// postcards disagree: a gold ring lands on both, the counter drops, and the
// hunt goes on across three postcards against the clock.

import { SCENES, PICTURE_W, PICTURE_H } from './scenes.js';
import { paintScene } from './paint.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = [$('canvas-a'), $('canvas-b')];
const panels = [$('panel-a'), $('panel-b')];
const ctxs = canvases.map((c) => c.getContext('2d'));

const params = new URLSearchParams(location.search);
const freezeT = params.has('freeze') ? Number(params.get('freeze')) || 4.2 : null;

const state = {
  phase: 'menu',           // menu | playing | paused | levelDone | failed | won
  level: 0,
  found: new Set(),
  hearts: 3,
  hints: 3,
  score: 0,
  streak: 0,
  clicks: 0,
  hits: 0,
  timeLeft: SCENES[0].timeLimit,
  elapsed: 0,
  hintId: null,
  hintUntil: 0,
  marks: [],               // transient wrong-click crosses {panel,x,y,until}
  bursts: [],              // particle bursts on a find {x,y,start}
  ringAt: new Map(),       // diff id -> when found, for the pop animation
  cursor: { panel: 1, x: 280, y: 210, visible: false },
  lastTickSecond: -1,
};

const scene = () => SCENES[state.level];
const remaining = () => scene().differences.length - state.found.size;

/* ---------------- HUD ---------------- */
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function refreshHud() {
  $('level-label').textContent = `Postcard ${state.level + 1} of ${SCENES.length}`;
  $('level-name').textContent = scene().name;
  $('remain-count').textContent = remaining();
  $('remain-text').textContent = remaining() === 1 ? 'difference remains' : 'differences remain';
  $('found-dots').innerHTML = scene().differences
    .map((d) => `<i class="${state.found.has(d.id) ? 'on' : ''}"></i>`).join('');
  $('timer').textContent = fmtTime(state.timeLeft);
  $('timer').classList.toggle('low', state.timeLeft <= 20 && state.phase === 'playing');
  const fill = $('time-fill');
  fill.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / scene().timeLimit) * 100))}%`;
  fill.classList.toggle('low', state.timeLeft <= 20);
  $('hearts').innerHTML = [0, 1, 2]
    .map((i) => `<span class="${i < state.hearts ? '' : 'lost'}">♥</span>`).join('');
  $('score').textContent = state.score;
  $('hint-count').textContent = `(${state.hints})`;
  $('hint-btn').disabled = state.hints <= 0 || state.phase !== 'playing';
  $('pause-btn').textContent = state.phase === 'paused' ? 'Resume' : 'Pause';
}

let toastTimer = 0;
function toast(msg, ms = 2600) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------------- Overlay screens ---------------- */
function showOverlay({ kicker, title, body, stats = '', button, onButton }) {
  $('overlay-kicker').textContent = kicker;
  $('overlay-title').textContent = title;
  $('overlay-body').textContent = body;
  $('overlay-stats').innerHTML = stats;
  const btn = $('overlay-btn');
  btn.textContent = button;
  btn.onclick = () => { sound.unlock(); sound.click(); onButton(); };
  $('overlay').hidden = false;
  btn.focus();
}
function hideOverlay() { $('overlay').hidden = true; }

function showMenu() {
  state.phase = 'menu';
  showOverlay({
    kicker: 'A tiny hunt in three postcards',
    title: 'Double Take',
    body: 'Each postcard was painted twice — and seven things changed in the copy. ' +
      'Click either picture where they disagree before the clock runs out. ' +
      'A wrong click costs a heart and eight seconds; three hearts per postcard, three hints for the whole trip.',
    button: 'Start hunting',
    onButton: () => startGame(),
  });
  refreshHud();
}

function startGame() {
  state.level = 0;
  state.score = 0;
  state.hints = 3;
  state.clicks = 0;
  state.hits = 0;
  state.elapsed = 0;
  startLevel();
}

function startLevel() {
  state.phase = 'playing';
  state.found = new Set();
  state.hearts = 3;
  state.streak = 0;
  state.timeLeft = scene().timeLimit;
  state.hintId = null;
  state.marks = [];
  state.bursts = [];
  state.ringAt = new Map();
  state.lastTickSecond = -1;
  hideOverlay();
  toast(`${scene().name} — seven differences to find`, 2400);
  refreshHud();
}

function levelComplete() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  const heartBonus = state.hearts * 50;
  state.score += timeBonus + heartBonus;
  const last = state.level === SCENES.length - 1;
  if (last) {
    state.phase = 'won';
    sound.fanfare();
    const acc = state.clicks ? Math.round((state.hits / state.clicks) * 100) : 100;
    showOverlay({
      kicker: 'All three postcards solved',
      title: 'Sharp eyes!',
      body: 'Harbour, market and forest camp — every changed lamp, cat, clock and toadstool found. ' +
        'The postcard painter is going to need a subtler brush.',
      stats: `<span><b>${state.score}</b>final score</span>` +
        `<span><b>${fmtTime(state.elapsed)}</b>hunting time</span>` +
        `<span><b>${acc}%</b>click accuracy</span>`,
      button: 'Hunt again',
      onButton: () => startGame(),
    });
  } else {
    state.phase = 'levelDone';
    sound.levelDone();
    showOverlay({
      kicker: `Postcard ${state.level + 1} solved`,
      title: `${scene().name} ✓`,
      body: SCENES[state.level + 1].blurb,
      stats: `<span><b>+${timeBonus}</b>time bonus</span>` +
        `<span><b>+${heartBonus}</b>hearts kept</span>` +
        `<span><b>${state.score}</b>score so far</span>`,
      button: `Next: ${SCENES[state.level + 1].name}`,
      onButton: () => { state.level++; startLevel(); },
    });
  }
  refreshHud();
}

function levelFailed(reason) {
  state.phase = 'failed';
  sound.fail();
  showOverlay({
    kicker: reason === 'time' ? 'The light faded' : 'Out of hearts',
    title: 'So close…',
    body: reason === 'time'
      ? `The clock beat you on ${scene().name} with ${remaining()} still hiding. The postcards are patient — try again.`
      : `Three wrong guesses on ${scene().name}. Slow down, sweep corner to corner, and let the twins disagree.`,
    stats: `<span><b>${state.found.size} / 7</b>found</span><span><b>${state.score}</b>score kept</span>`,
    button: 'Retry this postcard',
    onButton: () => startLevel(),
  });
  refreshHud();
}

/* ---------------- Marking differences ---------------- */
function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  sound.unlock();
  state.clicks++;
  const hit = scene().differences.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 9,
  );
  const already = scene().differences.find(
    (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 9,
  );
  if (hit) {
    state.hits++;
    state.found.add(hit.id);
    state.ringAt.set(hit.id, performance.now());
    state.bursts.push({ x: hit.x, y: hit.y, start: performance.now() });
    if (state.hintId === hit.id) state.hintId = null;
    const gained = 100 + state.streak * 15;
    state.score += gained;
    state.streak++;
    sound.found(state.streak);
    toast(`Found! +${gained} — ${hit.found}`, 3000);
    refreshHud();
    if (remaining() === 0) setTimeout(levelComplete, 750);
  } else if (already) {
    toast('Already ringed — that one is found.', 1600);
  } else {
    state.streak = 0;
    state.hearts--;
    state.timeLeft = Math.max(0, state.timeLeft - 8);
    state.score = Math.max(0, state.score - 30);
    state.marks.push({ panel, x, y, until: performance.now() + 650 });
    panels[panel].classList.remove('shake');
    void panels[panel].offsetWidth;
    panels[panel].classList.add('shake');
    sound.wrong();
    toast(state.hearts > 0 ? 'Not there — a heart and 8 seconds gone.' : 'Not there — that was the last heart.', 2000);
    refreshHud();
    if (state.hearts <= 0) setTimeout(() => levelFailed('hearts'), 550);
    else if (state.timeLeft <= 0) setTimeout(() => levelFailed('time'), 550);
  }
}

function useHint() {
  if (state.phase !== 'playing' || state.hints <= 0) return;
  const open = scene().differences.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hints--;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 3000;
  state.score = Math.max(0, state.score - 50);
  sound.hint();
  toast('A shimmer on the twin postcard — look inside the dashed ring. (−50)', 2800);
  refreshHud();
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    showOverlay({
      kicker: 'Paused',
      title: 'Tea break',
      body: `${scene().name}: ${remaining()} of 7 still hiding, ${fmtTime(state.timeLeft)} on the clock.`,
      button: 'Back to the hunt',
      onButton: () => { state.phase = 'playing'; hideOverlay(); refreshHud(); },
    });
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    hideOverlay();
  }
  refreshHud();
}

/* ---------------- Input ---------------- */
function panelPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * PICTURE_W,
    y: ((ev.clientY - rect.top) / rect.height) * PICTURE_H,
  };
}
canvases.forEach((canvas, i) => {
  canvas.addEventListener('pointerdown', (ev) => {
    const p = panelPoint(canvas, ev);
    state.cursor = { panel: i, x: p.x, y: p.y, visible: false };
    markAt(i, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (ev) => {
    const p = panelPoint(canvas, ev);
    state.cursor.panel = i; state.cursor.x = p.x; state.cursor.y = p.y;
  });
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (state.phase !== 'playing') return;
  const step = ev.shiftKey ? 4 : 15;
  const c = state.cursor;
  let moved = true;
  if (ev.key === 'ArrowLeft' || key === 'a') c.x -= step;
  else if (ev.key === 'ArrowRight' || key === 'd') c.x += step;
  else if (ev.key === 'ArrowUp' || key === 'w') c.y -= step;
  else if (ev.key === 'ArrowDown' || key === 's') c.y += step;
  else if (ev.key === 'Tab') { c.panel = 1 - c.panel; canvases[c.panel].focus(); }
  else if (ev.key === 'Enter' || ev.key === ' ') { markAt(c.panel, c.x, c.y); }
  else moved = false;
  if (moved) {
    ev.preventDefault();
    c.visible = true;
    c.x = Math.max(8, Math.min(PICTURE_W - 8, c.x));
    c.y = Math.max(8, Math.min(PICTURE_H - 8, c.y));
  }
});

$('hint-btn').addEventListener('click', useHint);
$('pause-btn').addEventListener('click', togglePause);
$('restart-btn').addEventListener('click', () => { sound.click(); startGame(); });
$('sound-btn').addEventListener('click', (ev) => {
  const muted = sound.toggle();
  ev.currentTarget.textContent = muted ? 'Sound off' : 'Sound on';
  ev.currentTarget.setAttribute('aria-pressed', String(!muted));
});

/* ---------------- Drawing overlays on the panels ---------------- */
function drawFoundRing(g, d, now) {
  const age = now - (state.ringAt.get(d.id) ?? 0);
  const pop = age < 420 ? 1 + Math.sin((age / 420) * Math.PI) * 0.22 : 1;
  const r = (d.r + 7) * pop;
  g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,209,102,0.35)'; g.lineWidth = 9; g.stroke();
  g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.strokeStyle = '#ffd166'; g.lineWidth = 3.6; g.stroke();
  g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(67,48,29,0.75)'; g.lineWidth = 1.3; g.stroke();
  // check badge at the ring's shoulder
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  g.beginPath(); g.arc(bx, by, 10.5, 0, Math.PI * 2);
  g.fillStyle = '#2a9d8f'; g.fill();
  g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.stroke();
  g.beginPath();
  g.moveTo(bx - 4.6, by + 0.4); g.lineTo(bx - 1.2, by + 3.8); g.lineTo(bx + 5, by - 3.8);
  g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}

function drawPanel(i, t, now) {
  const g = ctxs[i];
  paintScene(g, scene(), i === 1, t);
  for (const d of scene().differences) {
    if (state.found.has(d.id)) drawFoundRing(g, d, now);
  }
  // hint shimmer, twin panel only
  if (i === 1 && state.hintId && now < state.hintUntil) {
    const d = scene().differences.find((x) => x.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const pulse = 62 + Math.sin(now / 160) * 7;
      g.beginPath(); g.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      g.setLineDash([9, 8]);
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3.4; g.stroke();
      g.strokeStyle = 'rgba(198,93,59,0.9)'; g.lineWidth = 1.6; g.stroke();
      g.setLineDash([]);
    }
  }
  // particle bursts on both panels
  for (const b of state.bursts) {
    const age = (now - b.start) / 700;
    if (age > 1) continue;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + k * 0.7;
      const dist = 14 + age * 52;
      const px = b.x + Math.cos(a) * dist;
      const py = b.y + Math.sin(a) * dist - age * age * 16;
      g.beginPath(); g.arc(px, py, 3.4 * (1 - age) + 0.8, 0, Math.PI * 2);
      g.fillStyle = k % 3 ? `rgba(255,209,102,${1 - age})` : `rgba(42,157,143,${1 - age})`;
      g.fill();
    }
  }
  // wrong-click crosses
  for (const m of state.marks) {
    if (m.panel !== i || now > m.until) continue;
    const a = Math.min(1, (m.until - now) / 300);
    g.strokeStyle = `rgba(192,57,43,${a})`;
    g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(m.x - 13, m.y - 13); g.lineTo(m.x + 13, m.y + 13);
    g.moveTo(m.x + 13, m.y - 13); g.lineTo(m.x - 13, m.y + 13);
    g.stroke();
  }
  // keyboard ring
  const c = state.cursor;
  if (c.visible && c.panel === i && state.phase === 'playing') {
    g.beginPath(); g.arc(c.x, c.y, 17, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4.6; g.stroke();
    g.beginPath(); g.arc(c.x, c.y, 17, 0, Math.PI * 2);
    g.strokeStyle = '#c65d3b'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = '#c65d3b';
    g.beginPath(); g.arc(c.x, c.y, 2.6, 0, Math.PI * 2); g.fill();
  }
}

/* ---------------- Main loop ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'playing' && freezeT === null) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
      refreshHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      levelFailed('time');
    }
  }
  state.marks = state.marks.filter((m) => now < m.until);
  state.bursts = state.bursts.filter((b) => now - b.start < 750);
  const t = freezeT ?? now / 1000;
  drawPanel(0, t, now);
  drawPanel(1, t, now);
  requestAnimationFrame(frame);
}

/* ---------------- Boot (with a demo state for screenshots) ----------------
   ?level=2&found=3&score=640&time=74&hint=1&freeze=4.2 opens mid-hunt on
   the market postcard with three rings already placed — handy for showing
   the game, and for the screenshots in this repo. */
function boot() {
  if (params.has('level') || params.has('found')) {
    state.level = Math.max(0, Math.min(SCENES.length - 1, (Number(params.get('level')) || 1) - 1));
    state.phase = 'playing';
    state.score = Number(params.get('score')) || 0;
    state.hearts = Math.max(1, Math.min(3, Number(params.get('hearts')) || 3));
    state.hints = Math.max(0, Math.min(3, params.has('hints') ? Number(params.get('hints')) : 3));
    state.timeLeft = Number(params.get('time')) || scene().timeLimit;
    state.elapsed = Number(params.get('elapsed')) || 0;
    const n = Math.max(0, Math.min(7, Number(params.get('found')) || 0));
    scene().differences.slice(0, n).forEach((d, i) => {
      state.found.add(d.id);
      state.ringAt.set(d.id, performance.now() - 5000 - i);
    });
    state.hits = n;
    state.clicks = n + (3 - state.hearts);
    if (params.has('hint')) {
      const open = scene().differences.filter((d) => !state.found.has(d.id));
      if (open.length) {
        state.hintId = open[0].id;
        state.hintUntil = performance.now() + 60000;
        state.hints = Math.max(0, state.hints - 1);
      }
    }
    if (params.has('cursor')) {
      const [cx, cy] = (params.get('cursor') || '280,210').split(',').map(Number);
      state.cursor = { panel: 1, x: cx || 280, y: cy || 210, visible: true };
    }
    hideOverlay();
    refreshHud();
    if (params.get('toast') !== 'none') {
      toast(params.get('toast') || `${scene().name} — ${remaining()} differences remain`, 60000);
    }
  } else {
    showMenu();
  }
  requestAnimationFrame(frame);
}
boot();
