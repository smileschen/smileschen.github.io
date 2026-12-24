/* ============================================================
   ⚙️ ENGINE — "Crown of Starlight" otome visual novel
   vibe-coded by Alati & Hermes 🤖💜

   Reads STORY (story.js) + CAST + GIFTS, and Sound (sound.js).
   Handles: hub, chapters, choices, trust meter, endings,
   secret-route unlocks, save/load slots, gallery, settings.

   Progress + saves + settings live in localStorage.
   ============================================================ */
'use strict';

// ---------- chapter titles (story text lives in story.js) ----------
const CHAPTER_TITLES = {
  1: 'Once Upon a Time…',
  prince:    { 2: 'The Gilded Cage', 3: 'Crown of Thorns' },
  knight:    { 2: 'Oath & Blade',    3: 'The Ashford Secret' },
  mage:      { 2: 'Whispers of the Demon Lord', 3: 'The Ritual' },
  demonlord: { 2: 'The Hollow Throne', 3: 'Two Worlds' },
};
const SPEEDS = { slow: 45, normal: 22, fast: 8 };
const ROUTE_ORDER = ['prince', 'knight', 'mage', 'demonlord'];
const ROUTE_EMOJI = { prince: '👑', knight: '🛡️', mage: '📿', demonlord: '🖤' };

// ---------- persistence ----------
const LS = { progress: 'crown_progress', settings: 'crown_settings', saves: 'crown_saves' };
function loadJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return (v === null || v === undefined) ? fallback : v; }
  catch (e) { return fallback; }
}
function saveJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

let progress = loadJSON(LS.progress, { cleared: { prince: false, knight: false, mage: false, demonlord: false }, gifts: {}, collectibles: {} });
if (!progress.collectibles || typeof progress.collectibles !== 'object') progress.collectibles = {};
let settings = loadJSON(LS.settings, { name: 'Elise', speed: 'normal', sfx: 50, music: false });
let saves = loadJSON(LS.saves, {});

// ---------- runtime state ----------
const state = {
  screen: 'hub',
  route: null, chapter: 0, queue: [], cursor: 0, trust: 0,
  hearts: { adrian: 0, caelen: 0, lucan: 0, nox: 0 },
  flags: {},
  typing: false, typeTimer: null, fullText: '', onTypeDone: null,
  awaitingChoice: false, bgKey: null,
};
let activeLayer = 0;
let hubSecretAnnounced = false;

const $ = (id) => document.getElementById(id);
const fmt = (t) => String(t).replaceAll('{name}', (settings.name || 'Elise').trim() || 'Elise');
function mainRoutesCleared() { return progress.cleared.prince && progress.cleared.knight && progress.cleared.mage; }

// ---------- background crossfade ----------
function setBg(key) {
  if (!key || state.bgKey === key) return;
  state.bgKey = key;
  const L = [$('bg-a'), $('bg-b')];
  const next = 1 - activeLayer;
  L[next].className = 'bg-layer bg-' + key;
  void L[next].offsetWidth; // force reflow so the transition plays
  L[next].style.opacity = '1';
  L[activeLayer].style.opacity = '0';
  activeLayer = next;
}

// ---------- screens ----------
function showScreen(name) {
  state.screen = name;
  $('hub-screen').classList.toggle('hidden', name !== 'hub');
  $('play-screen').classList.toggle('hidden', name !== 'play');
  $('ending-screen').classList.toggle('hidden', name !== 'ending');
  $('stars').classList.toggle('hidden', name !== 'hub');
}

// ---------- toast ----------
let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
}

// ---------- starfield ----------
function makeStars() {
  const el = $('stars');
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.5 + 1;
    s.style.width = size + 'px'; s.style.height = size + 'px';
    s.style.left = (Math.random() * 100) + '%';
    s.style.top = (Math.random() * 100) + '%';
    s.style.animationDelay = (Math.random() * 4) + 's';
    s.style.animationDuration = (2.5 + Math.random() * 3) + 's';
    el.appendChild(s);
  }
}

// ---------- typewriter ----------
function typeText(text, done) {
  clearInterval(state.typeTimer);
  state.fullText = text; state.typing = true; state.onTypeDone = done || null;
  const el = $('text');
  el.textContent = '';
  $('advance-hint').classList.add('hidden');
  const speed = SPEEDS[settings.speed] !== undefined ? SPEEDS[settings.speed] : 22;
  if (speed === 0) { el.textContent = text; state.typing = false; if (done) done(); return; }
  let i = 0;
  state.typeTimer = setInterval(() => {
    i++;
    el.textContent = text.slice(0, i);
    if (i % 3 === 0) Sound.play('type');
    if (i >= text.length) { clearInterval(state.typeTimer); state.typing = false; if (done) done(); }
  }, speed);
}
function completeText() {
  clearInterval(state.typeTimer);
  $('text').textContent = state.fullText;
  state.typing = false;
  const d = state.onTypeDone; state.onTypeDone = null;
  if (d) d();
}

// ---------- portraits ----------
function showPortrait(ch, face) {
  const p = $('portrait');
  p.classList.remove('hidden');
  p.style.background = ch.grad;
  $('portrait-face').textContent = face || '😊';
  p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
}
function hidePortrait() { $('portrait').classList.add('hidden'); }

// ---------- trust meter ----------
function updateTrustMeter() {
  const m = $('trust-meter');
  if (state.route && state.chapter >= 2) {
    const r = STORY.routes[state.route];
    m.classList.remove('hidden');
    $('trust-num').textContent = state.trust + '/' + r.threshold;
    $('trust-fill').style.width = Math.min(100, (state.trust / r.threshold) * 100) + '%';
  } else {
    m.classList.add('hidden');
  }
}
function updateRouteTag() {
  $('route-tag').textContent = state.route
    ? (STORY.routes[state.route].label + ' · Chapter ' + state.chapter)
    : 'Chapter 1';
}
function addTrust(p) {
  if (!p) return;
  state.trust = Math.max(0, state.trust + p);
  updateTrustMeter();
  if (p > 0) {
    Sound.play('heart');
    const el = document.createElement('span');
    el.className = 'float-heart';
    el.textContent = '+' + p + ' ❤️';
    $('trust-meter').appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}

// ---------- hearts (Chapter 1 affinity — the most hearts chooses your route) ----------
const HEART_ORDER = ['adrian', 'caelen', 'lucan'];
function resetHearts() { state.hearts = { adrian: 0, caelen: 0, lucan: 0, nox: 0 }; }
function addHearts(ch, n) {
  if (!ch || !n || state.hearts[ch] === undefined) return;
  state.hearts[ch] = Math.max(0, state.hearts[ch] + n);
  updateHeartsMeter();
  if (n > 0) {
    Sound.play('heart');
    const chip = document.querySelector('.heart-chip[data-char="' + ch + '"]');
    if (chip) { chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop'); }
  }
}
function updateHeartsMeter() {
  const m = $('hearts-meter');
  if (!m) return;
  const show = state.chapter === 1 && state.screen === 'play';
  m.classList.toggle('hidden', !show);
  if (!show) { m.innerHTML = ''; return; }
  const chars = HEART_ORDER.slice();
  if (mainRoutesCleared()) chars.push('nox');
  m.innerHTML = chars.map((ch) => {
    const c = CAST[ch];
    return '<span class="heart-chip" data-char="' + ch + '" title="' + c.name + '">' +
      '<span class="heart-chip-face">' + c.emoji + '</span>' +
      '<span class="heart-chip-num">❤️' + (state.hearts[ch] || 0) + '</span></span>';
  }).join('');
}
function buildChapter1() {
  // Beats marked secret:true (the Demon Lord) appear only once all three main routes are cleared.
  return STORY.chapter1.filter((b) => !b.secret || mainRoutesCleared());
}

// ---------- beat rendering ----------
function renderBeat() {
  const beat = state.queue[state.cursor];
  if (!beat) { endChapter(); return; }
  if (beat.bg) setBg(beat.bg);

  if (beat.quiz) { showQuizBeat(beat); return; }

  if (beat.choice) {
    hidePortrait();
    $('speaker').textContent = '';
    state.awaitingChoice = true;
    typeText(fmt(beat.prompt || ''), () => showChoices(beat));
    return;
  }
  if (beat.who) {
    const ch = CAST[beat.who] || { name: beat.who, emoji: '❔', grad: 'linear-gradient(135deg,#888,#555)' };
    showPortrait(ch, beat.face);
    $('speaker').textContent = ch.name;
    typeText(fmt(beat.text), () => $('advance-hint').classList.remove('hidden'));
  } else {
    hidePortrait();
    $('speaker').textContent = '';
    typeText(fmt(beat.text), () => $('advance-hint').classList.remove('hidden'));
  }
}

function showChoices(beat) {
  const box = $('choices');
  box.innerHTML = '';
  beat.choice.forEach((opt) => {
    const lockMsg = (opt.requiresFlag && !state.flags[opt.requiresFlag])
      ? (opt.lockText || '🔒 You do not know enough to do this — yet.')
      : (opt.requiresCleared && !mainRoutesCleared() ? '🔒 ??? — the story hides this path… for now.' : null);
    const locked = !!lockMsg;
    const b = document.createElement('button');
    b.className = 'choice-btn' + (locked ? ' locked' : '');
    b.textContent = locked ? lockMsg : fmt(opt.text);
    if (locked) { b.disabled = true; }
    else { b.onclick = () => chooseOption(opt); }
    box.appendChild(b);
  });
  box.classList.remove('hidden');
}

function chooseOption(opt) {
  Sound.play('choice');
  $('choices').innerHTML = '';
  $('choices').classList.add('hidden');
  state.awaitingChoice = false;
  if (opt.hearts) Object.keys(opt.hearts).forEach((ch) => addHearts(ch, opt.hearts[ch]));
  if (opt.flag) state.flags[opt.flag] = true;
  if (opt.forceEnding) { forceEnding(opt.forceEnding); return; }
  if (opt.setRoute) { startRoute(opt.setRoute); return; }
  if (opt.points) addTrust(opt.points);
  if (opt.reply && opt.reply.length) state.queue.splice(state.cursor + 1, 0, ...opt.reply);
  state.cursor++;
  renderBeat();
}

// ---------- run / chapter flow ----------
function startNewRun() {
  state.route = null; state.chapter = 1; state.trust = 0;
  resetHearts(); state.flags = {};
  state.queue = buildChapter1(); state.cursor = 0;
  state.bgKey = null;
  state.awaitingChoice = false; clearInterval(state.typeTimer); state.typing = false;
  $('choices').innerHTML = ''; $('choices').classList.add('hidden');
  showScreen('play');
  setBg('void');
  updateRouteTag(); updateTrustMeter(); updateHeartsMeter();
  toast('Chapter 1 — ' + CHAPTER_TITLES[1]);
  renderBeat();
}

function startRoute(id) {
  const r = STORY.routes[id];
  if (!r) return;
  state.route = id; state.chapter = 2; state.trust = 0;
  state.queue = r.chapters[2].slice(); state.cursor = 0;
  showScreen('play');
  updateRouteTag(); updateTrustMeter(); updateHeartsMeter();
  Sound.play('page');
  toast('Chapter 2 — ' + CHAPTER_TITLES[id][2]);
  autosave();
  renderBeat();
}

function endChapter() {
  if (state.chapter === 1) { decideChapter1Route(); return; }
  if (state.chapter === 2) {
    const r = STORY.routes[state.route];
    state.chapter = 3;
    state.queue = r.chapters[3].slice(); state.cursor = 0;
    updateRouteTag(); updateTrustMeter();
    Sound.play('page');
    toast('Chapter 3 — ' + CHAPTER_TITLES[state.route][3]);
    autosave();
    renderBeat();
    return;
  }
  if (state.chapter === 3) computeEnding();
}

// ---------- Chapter 1 ends: the heart with the most hearts chooses the route ----------
function decideChapter1Route() {
  const cand = [
    { ch: 'adrian', route: 'prince' },
    { ch: 'caelen', route: 'knight' },
    { ch: 'lucan',  route: 'mage' },
  ];
  if (mainRoutesCleared()) cand.push({ ch: 'nox', route: 'demonlord' });
  let max = 0;
  cand.forEach((c) => { max = Math.max(max, state.hearts[c.ch] || 0); });
  const tied = cand.filter((c) => (state.hearts[c.ch] || 0) === max);
  if (tied.length === 1) { startRoute(tied[0].route); return; }
  showHeartTie(tied);
}
const ROUTE_PICK_LABEL = {
  prince:    '👑 Prince Adrian — duty, ballrooms, and a gilded cage.',
  knight:    '🛡️ Sir Caelen — oaths, steel, and quiet devotion.',
  mage:      '📿 Brother Lucan — forbidden knowledge and the Demon Lord.',
  demonlord: '🖤 …the one no one warns you about. The Demon Lord.',
};
function showHeartTie(tied) {
  const opts = tied.map((c) => ({ text: ROUTE_PICK_LABEL[c.route], setRoute: c.route }));
  state.queue = [{ bg: state.bgKey, prompt: '💘 Your heart is torn — more than one path is calling you. Who leads?', choice: opts }];
  state.cursor = 0;
  updateHeartsMeter();
  renderBeat();
}

function computeEnding() {
  const r = STORY.routes[state.route];
  const good = state.trust >= r.threshold;
  showEnding(good ? r.good : r.bad, good);
}
// A choice can force a specific ending outright (e.g. fleeing = its own bad end),
// bypassing the trust threshold. Reply beats on such an option are skipped.
function forceEnding(kind) {
  const r = STORY.routes[state.route];
  if (!r) return;
  if (kind === 'good') { showEnding(r.good, true); return; }
  if (kind === 'flee' && r.flee) { showEnding(r.flee, false); return; }
  showEnding(r.bad, false);
}

function showEnding(ending, good) {
  const route = state.route;
  if (good) {
    progress.cleared[route] = true;
    if (ending.gift) progress.gifts[ending.gift] = true;
    saveJSON(LS.progress, progress);
  }
  showScreen('ending');
  $('ending-kind').textContent = good
    ? (route === 'demonlord' ? '🖤 SECRET TRUE ENDING' : '✨ GOOD ENDING')
    : '💔 BAD ENDING';
  $('ending-kind').className = good ? 'ending-good' : 'ending-bad';
  $('ending-title').textContent = ending.title;
  $('ending-text').textContent = fmt(ending.text);

  const giftEl = $('ending-gift');
  if (good && ending.gift) {
    const g = GIFTS[ending.gift];
    giftEl.classList.remove('hidden');
    $('gift-emoji').textContent = g.emoji;
    $('gift-name').textContent = g.name;
    $('gift-note').textContent = fmt(g.note);
    $('btn-gallery').classList.remove('hidden');
  } else {
    giftEl.classList.add('hidden');
    $('btn-gallery').classList.add('hidden');
  }

  const sec = $('ending-secret');
  if (good && route !== 'demonlord' && mainRoutesCleared() && !progress.cleared.demonlord) {
    sec.classList.remove('hidden');
    sec.textContent = '🖤 Something stirs in the shadows… a hidden path has opened at the Hub.';
  } else {
    sec.classList.add('hidden');
  }

  Sound.play(good ? 'good' : 'bad');
  $('btn-replay').textContent = good ? '↺ Replay This Route' : '↺ Try Again';
  $('btn-replay').onclick = () => { Sound.play('click'); startRoute(route); };
  $('btn-hub').onclick = () => { Sound.play('click'); goHub(); };
  $('btn-gallery').onclick = () => { Sound.play('click'); openModal('modal-gallery'); renderGallery(); };
}

function goHub() {
  state.route = null; state.chapter = 0; state.queue = []; state.cursor = 0; state.trust = 0;
  resetHearts(); state.flags = {};
  state.awaitingChoice = false;
  clearInterval(state.typeTimer); state.typing = false;
  $('choices').innerHTML = ''; $('choices').classList.add('hidden');
  hidePortrait();
  showScreen('hub');
  updateHeartsMeter();
  renderHub();
}

// ---------- save / load ----------
function snapshot() {
  return {
    route: state.route, chapter: state.chapter,
    queue: state.queue, cursor: state.cursor, trust: state.trust,
    hearts: Object.assign({}, state.hearts),
    flags: Object.assign({}, state.flags),
    bg: state.bgKey, savedAt: Date.now(),
  };
}
function persistSaves() { saveJSON(LS.saves, saves); }
function autosave() { saves.auto = snapshot(); persistSaves(); }

function previewText(s) {
  const beat = s.queue && s.queue[s.cursor];
  if (!beat) return '…';
  const t = fmt(beat.text || beat.prompt || '');
  return (t.length > 58 ? t.slice(0, 58) + '…' : t);
}

function mkBtn(label, fn, cls) {
  const b = document.createElement('button');
  b.textContent = label;
  if (cls) b.className = cls;
  b.onclick = () => { Sound.play('click'); fn(); };
  return b;
}

function renderSlots() {
  const el = $('slots');
  el.innerHTML = '';
  const runActive = state.screen === 'play' && state.queue.length > 0;
  const slots = [['auto', 'Auto'], ['s1', 'Slot 1'], ['s2', 'Slot 2'], ['s3', 'Slot 3']];
  slots.forEach(([key, label]) => {
    const s = saves[key];
    const row = document.createElement('div');
    row.className = 'slot';
    if (!s) {
      const info = document.createElement('div');
      info.className = 'slot-info';
      info.innerHTML = '<strong>' + label + '</strong><span class="slot-empty">— empty —</span>';
      row.appendChild(info);
      if (runActive) row.appendChild(mkBtn('💾 Save here', () => { saves[key] = snapshot(); persistSaves(); renderSlots(); renderHub(); toast('Saved to ' + label); }));
    } else {
      const rLabel = s.route ? STORY.routes[s.route].label : 'Chapter 1';
      const date = new Date(s.savedAt).toLocaleString();
      const info = document.createElement('div');
      info.className = 'slot-info';
      info.innerHTML = '<strong>' + label + ' — ' + rLabel + ' · Ch.' + s.chapter + '</strong>' +
        '<span class="slot-preview">' + previewText(s) + '</span>' +
        '<span class="slot-date">' + date + '</span>';
      row.appendChild(info);
      row.appendChild(mkBtn('📂 Load', () => loadFromSnapshot(s)));
      row.appendChild(mkBtn('🗑', () => { delete saves[key]; persistSaves(); renderSlots(); renderHub(); }, 'danger'));
      if (runActive) row.appendChild(mkBtn('💾 Overwrite', () => { saves[key] = snapshot(); persistSaves(); renderSlots(); renderHub(); toast('Saved to ' + label); }));
    }
    el.appendChild(row);
  });
}

function loadFromSnapshot(s) {
  if (!s) return;
  state.route = s.route; state.chapter = s.chapter;
  state.queue = s.queue || []; state.cursor = s.cursor || 0;
  state.trust = s.trust || 0;
  state.hearts = s.hearts ? Object.assign({}, s.hearts) : { adrian: 0, caelen: 0, lucan: 0, nox: 0 };
  state.flags = s.flags ? Object.assign({}, s.flags) : {};
  state.bgKey = null;
  if (s.bg) setBg(s.bg);
  closeAllModals(); closeQuick();
  showScreen('play');
  updateRouteTag(); updateTrustMeter(); updateHeartsMeter();
  Sound.play('page');
  renderBeat();
}

// ---------- hub ----------
function renderHub() {
  $('hub-badges').innerHTML = ROUTE_ORDER.map((id) => {
    const cleared = !!progress.cleared[id];
    return '<span class="badge ' + (cleared ? 'cleared' : '') + '" title="' + STORY.routes[id].label + (cleared ? ' — good ending ✓' : ' — not yet') + '">' +
      ROUTE_EMOJI[id] + (cleared ? ' ✓' : '') + '</span>';
  }).join('');
  const secret = $('hub-secret');
  if (mainRoutesCleared()) {
    secret.classList.remove('hidden');
    secret.textContent = progress.cleared.demonlord
      ? '🖤 You walked the hidden path. The Demon Lord remembers your name.'
      : '🖤 The hidden path has opened… the Demon Lord awaits in Chapter 1.';
    if (!hubSecretAnnounced) { hubSecretAnnounced = true; Sound.play('unlock'); }
  } else {
    secret.classList.add('hidden');
    hubSecretAnnounced = false;
  }
  const cont = $('btn-continue');
  if (saves.auto) {
    const rLabel = saves.auto.route ? STORY.routes[saves.auto.route].label : 'Chapter 1';
    cont.classList.remove('hidden');
    cont.textContent = '▶ Continue — ' + rLabel + ' · Ch.' + saves.auto.chapter;
    cont.onclick = () => { Sound.play('click'); loadFromSnapshot(saves.auto); };
  } else {
    cont.classList.add('hidden');
  }
}

// ---------- class quiz + collectibles ----------
// A quiz beat is { bg, quiz: 'adrian' }. The engine picks ONE question at random from
// QUIZ[subject]; a correct answer earns that question's collectible (a different prize
// per question — Alati's design) plus +1 trust. Wrong answers get a kind correction.
let activeQuiz = null;

function showQuizBeat(beat) {
  const pool = (typeof QUIZ !== 'undefined' && QUIZ[beat.quiz]) || [];
  if (!pool.length) { state.cursor++; renderBeat(); return; }
  const q = pool[Math.floor(Math.random() * pool.length)];
  activeQuiz = q;
  state.awaitingChoice = true;
  hidePortrait();
  $('speaker').textContent = (typeof QUIZ_TITLES !== 'undefined' && QUIZ_TITLES[beat.quiz]) || '';
  typeText(fmt(q.q), () => showQuizOptions(q));
}

function showQuizOptions(q) {
  const box = $('choices');
  box.innerHTML = '';
  q.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'choice-btn';
    b.textContent = opt;
    b.onclick = () => answerQuiz(i);
    box.appendChild(b);
  });
  box.classList.remove('hidden');
}

function answerQuiz(idx) {
  if (!state.awaitingChoice || !activeQuiz) return;
  state.awaitingChoice = false;
  const q = activeQuiz;
  activeQuiz = null;
  $('choices').innerHTML = '';
  $('choices').classList.add('hidden');
  Sound.play('choice');
  const correct = idx === q.answer;
  if (correct) {
    addTrust(1);
    awardCollectible(q.prize);
    typeText(q.yes || '✨ Correct!', () => $('advance-hint').classList.remove('hidden'));
  } else {
    typeText(q.no || '❌ Not quite.', () => $('advance-hint').classList.remove('hidden'));
  }
}

function awardCollectible(id) {
  if (!id || progress.collectibles[id]) return;
  progress.collectibles[id] = true;
  saveJSON(LS.progress, progress);
  const c = (typeof COLLECTIBLES !== 'undefined' && COLLECTIBLES[id]);
  toast(c ? '🎓 Collectible earned: ' + c.emoji + ' ' + c.name : '🎓 Collectible earned!');
  renderGallery();
}

// ---------- gallery ----------
function renderGallery() {
  $('gallery-cleared').innerHTML = 'Cleared good endings: ' + ROUTE_ORDER.map((id) =>
    '<span class="badge ' + (progress.cleared[id] ? 'cleared' : '') + '">' + ROUTE_EMOJI[id] + (progress.cleared[id] ? ' ✓' : '') + '</span>'
  ).join(' ');
  const grid = $('gallery-grid');
  grid.innerHTML = '';
  [['adrian', 'prince'], ['caelen', 'knight'], ['lucan', 'mage'], ['nox', 'demonlord']].forEach(([giftKey, routeId]) => {
    const g = GIFTS[giftKey];
    const unlocked = !!progress.gifts[giftKey];
    const card = document.createElement('div');
    card.className = 'gift-card' + (unlocked ? '' : ' locked');
    card.innerHTML = unlocked
      ? '<div class="gift-emoji">' + g.emoji + '</div><strong>' + g.name + '</strong><p>' + fmt(g.note) + '</p><span class="gift-from">from ' + STORY.routes[routeId].label + ' · good ending</span>'
      : '<div class="gift-emoji">🔒</div><strong>???</strong><p>Reach the good ending of the ' + STORY.routes[routeId].label + ' route.</p>';
    grid.appendChild(card);
  });
  // class collectibles section — a different prize per question answered
  const cgrid = $('gallery-collectibles-grid');
  if (cgrid) {
    const ids = Object.keys(COLLECTIBLES);
    const owned = ids.filter((id) => progress.collectibles[id]).length;
    $('gallery-collectibles-count').textContent = owned + ' of ' + ids.length +
      ' earned — a different prize for every question you answer correctly.';
    cgrid.innerHTML = '';
    ids.forEach((id) => {
      const c = COLLECTIBLES[id];
      const unlocked = !!progress.collectibles[id];
      const card = document.createElement('div');
      card.className = 'gift-card' + (unlocked ? '' : ' locked');
      const from = (typeof QUIZ_TITLES !== 'undefined' && QUIZ_TITLES[c.subject]) || 'class';
      card.innerHTML = unlocked
        ? '<div class="gift-emoji">' + c.emoji + '</div><strong>' + c.name + '</strong><p>' + fmt(c.note) + '</p><span class="gift-from">' + from + '</span>'
        : '<div class="gift-emoji">🔒</div><strong>???</strong><p>Answer a question in ' + from + '.</p>';
      cgrid.appendChild(card);
    });
  }
  const sec = $('gallery-secret');
  if (mainRoutesCleared()) {
    sec.classList.remove('hidden');
    sec.textContent = progress.cleared.demonlord
      ? '🖤 You found the secret true ending. 🖤'
      : '🖤 A hidden path has opened… return to the Hub.';
  } else {
    sec.classList.add('hidden');
  }
}

// ---------- modals ----------
function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) { $(id).classList.add('hidden'); }
function closeAllModals() { ['modal-saves', 'modal-gallery', 'modal-settings'].forEach(closeModal); }
function closeQuick() { $('quickmenu').classList.add('hidden'); }

// ---------- settings wiring ----------
function syncSettingsUI() {
  $('set-name').value = settings.name;
  document.querySelectorAll('input[name="speed"]').forEach((r) => { r.checked = (r.value === settings.speed); });
  $('set-sfx').value = settings.sfx;
  $('set-music').checked = !!settings.music;
}
function wireSettings() {
  const nameEl = $('set-name');
  nameEl.value = settings.name;
  nameEl.addEventListener('change', () => {
    settings.name = nameEl.value.trim() || 'Elise';
    nameEl.value = settings.name;
    saveJSON(LS.settings, settings);
    toast('Name set to ' + settings.name);
  });
  document.querySelectorAll('input[name="speed"]').forEach((r) => {
    r.addEventListener('change', () => { if (r.checked) { settings.speed = r.value; saveJSON(LS.settings, settings); } });
  });
  const sfxEl = $('set-sfx');
  sfxEl.value = settings.sfx;
  sfxEl.addEventListener('input', () => { settings.sfx = +sfxEl.value; Sound.setSfxVolume(settings.sfx / 100); saveJSON(LS.settings, settings); });
  const musicEl = $('set-music');
  musicEl.checked = !!settings.music;
  musicEl.addEventListener('change', () => { settings.music = musicEl.checked; Sound.music(musicEl.checked); saveJSON(LS.settings, settings); });
  $('set-reset').onclick = () => {
    if (!confirm('Reset ALL progress, gifts and cleared routes? (Saves are kept.)')) return;
    progress = { cleared: { prince: false, knight: false, mage: false, demonlord: false }, gifts: {}, collectibles: {} };
    saveJSON(LS.progress, progress);
    hubSecretAnnounced = false;
    renderHub(); renderGallery();
    toast('Progress reset. A new story awaits…');
  };
}

// ---------- init ----------
function init() {
  makeStars();
  Sound.setSfxVolume((settings.sfx || 50) / 100);

  // hub buttons
  document.querySelectorAll('[data-hub]').forEach((b) => {
    b.addEventListener('click', () => {
      Sound.play('click');
      const a = b.getAttribute('data-hub');
      if (a === 'start') startNewRun();
      if (a === 'saves') { renderSlots(); openModal('modal-saves'); }
      if (a === 'gallery') { renderGallery(); openModal('modal-gallery'); }
      if (a === 'settings') { syncSettingsUI(); openModal('modal-settings'); }
    });
  });

  // dialogue advance
  $('dialogue').addEventListener('click', () => {
    Sound.unlockAudio();
    if (state.typing) { completeText(); return; }
    if (state.awaitingChoice) return;
    state.cursor++;
    renderBeat();
  });

  // quick menu
  $('quickmenu-btn').addEventListener('click', () => { Sound.play('click'); $('quickmenu').classList.toggle('hidden'); });
  $('qm-resume').onclick = () => { Sound.play('click'); closeQuick(); };
  $('qm-save').onclick = () => { Sound.play('click'); closeQuick(); renderSlots(); openModal('modal-saves'); };
  $('qm-load').onclick = () => { Sound.play('click'); closeQuick(); renderSlots(); openModal('modal-saves'); };
  $('qm-settings').onclick = () => { Sound.play('click'); closeQuick(); syncSettingsUI(); openModal('modal-settings'); };
  $('qm-hub').onclick = () => { Sound.play('click'); closeQuick(); goHub(); };

  // modal close buttons + backdrop click
  document.querySelectorAll('.close-modal').forEach((b) => {
    b.addEventListener('click', () => { Sound.play('click'); closeModal(b.getAttribute('data-close')); });
  });
  ['modal-saves', 'modal-gallery', 'modal-settings', 'quickmenu'].forEach((id) => {
    $(id).addEventListener('click', (e) => { if (e.target === $(id)) { if (id === 'quickmenu') closeQuick(); else closeModal(id); } });
  });

  wireSettings();
  showScreen('hub');
  renderHub();

  // unlock audio on first user gesture
  const unlock = () => {
    Sound.unlockAudio();
    if (settings.music) Sound.music(true);
    document.removeEventListener('pointerdown', unlock);
  };
  document.addEventListener('pointerdown', unlock);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();