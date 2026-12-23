/* ============================================================
   ✨ Vibe Academy ✨ — a tiny otome / visual-novel engine
   vibe-coded by Alati & Hermes 🤖💜

   HOW IT WORKS (the short version):
   - SCRIPT below is the whole story: a list of "beats".
   - A beat is narration, dialogue, a choice, or the final
     phone message. Choices add ❤️ points; whoever is leading
     when the story ends decides which ending you get.
   - Want to change the story? Edit SCRIPT — or just tell the
     assistant what should happen, and it will!
   ============================================================ */

// ---------- The cast (placeholder names — rename me!) ----------
const CHARACTERS = {
  sunny: { name: 'Sunny', emoji: '☀️', grad: 'linear-gradient(135deg,#ffb347,#ffcc33)' },
  luno:  { name: 'Luno',  emoji: '🌙', grad: 'linear-gradient(135deg,#8e7cf3,#5a4fcf)' },
};

// ---------- The story ----------
const SCRIPT = [
  // ---- prologue: the late legend ----
  { bg: 'gate', text: 'Starfall Academy. Your first day. And you are already LATE. The bell is screaming. Your toast is in your mouth. No regrets.' },
  { bg: 'gate', text: 'You take the corner at maximum velocity—' },
  {
    bg: 'gate',
    prompt: '💥 Time slows down. Who do you collide with?!',
    choice: [
      {
        text: 'Someone with ENORMOUS energy',
        gives: 'sunny',
        reply: [
          { bg: 'gate', who: 'sunny', face: '😳', text: 'OOMPH!!' },
          { bg: 'gate', who: 'sunny', face: '😄', text: '"OOH! A new student! You have exactly zero minutes until the bell — FOLLOW ME!" (They are already pulling your hand.)' },
        ],
      },
      {
        text: 'Someone reading AND walking at the same time (how??)',
        gives: 'luno',
        reply: [
          { bg: 'gate', text: 'Luno catches all four of your books mid-air, one by one, without looking up.' },
          { bg: 'gate', who: 'luno', face: '😌', text: '"…"' },
          { bg: 'gate', who: 'luno', face: '😐', text: '"…You run like you\'re being chased by your own schedule." (pause) "…It\'s not wrong, though."' },
        ],
      },
      {
        text: 'Pirouette away at the last second. Touch nothing. Be a ghost.',
        gives: null,
        reply: [
          { bg: 'gate', text: 'The universe is confused. So is the bell. But you — you are FREE.' },
          { bg: 'gate', text: '(Affection: +0. Style: +100.)' },
        ],
      },
    ],
  },

  // ---- the seat selection ----
  { bg: 'hallway', text: 'Somehow, you make it to class with 12 seconds to spare. The teacher gestures vaguely: "Any empty seat."' },
  { bg: 'hallway', text: 'There are two empty seats. One next to ☀️ Sunny, who is drawing a comic about the headmaster. One next to 🌙 Luno, who is reading a book with no cover. And… the window seat. Empty. Mysterious.' },
  {
    bg: 'hallway',
    prompt: '🪑 Where do you sit?',
    choice: [
      {
        text: 'Next to Sunny',
        gives: 'sunny',
        reply: [
          { bg: 'hallway', who: 'sunny', face: '😄', text: '"OK so RULE NUMBER ONE of this school:"' },
          { bg: 'hallway', who: 'sunny', face: '🤫', text: '"…the best snacks are in the music-room vending machine. RULE NUMBER TWO: don\'t tell the music teacher I told you."' },
        ],
      },
      {
        text: 'Next to Luno',
        gives: 'luno',
        reply: [
          { bg: 'hallway', text: 'Luno does not look up. But a spare notebook slides onto your desk.' },
          { bg: 'hallway', who: 'luno', face: '😐', text: '"…Mine has better handwriting."' },
          { bg: 'hallway', text: 'The notebook is full of star maps. You say nothing. It is the best thing either of you has ever done.' },
        ],
      },
      {
        text: 'The window seat. Alone. Gazing out like a side character who will absolutely return later.',
        gives: null,
        reply: [
          { bg: 'hallway', text: 'You brood beautifully out the window. A bird lands nearby and considers you. You consider it back.' },
        ],
      },
    ],
  },

  // ---- lunch ----
  { bg: 'cafeteria', text: 'Lunch. The cafeteria smells like adventure (and slightly like the burnt pancakes from home economics). Your tray contains: one mystery meat. Bravery: required.' },
  {
    bg: 'cafeteria',
    prompt: '🍱 Who do you sit with?',
    choice: [
      {
        text: 'Sunny\'s table — they\'re doing a live review of the mystery meat',
        gives: 'sunny',
        reply: [
          { bg: 'cafeteria', who: 'sunny', face: '🤤', text: '"Rate the meat. Go."' },
          { bg: 'cafeteria', text: 'You: "…9/10, would eat again."' },
          { bg: 'cafeteria', who: 'sunny', face: '😆', text: '"SEE?! I TOLD YOU! The meat has FANS!"' },
        ],
      },
      {
        text: 'Luno\'s usual spot — under the big window, total silence, perfect',
        gives: 'luno',
        reply: [
          { bg: 'cafeteria', text: 'Luno is already there, of course. They glance at you. Then — incredibly — they move their bag. An invitation. A revolution.' },
          { bg: 'cafeteria', text: 'You sit. You eat your mystery meat. The silence is perfect. Two souls, one bench, zero small talk.' },
          { bg: 'cafeteria', who: 'luno', face: '😌', text: '"…Good bench."' },
        ],
      },
      {
        text: 'Trade your mystery meat for someone\'s pudding. No names exchanged. A business deal.',
        gives: null,
        reply: [
          { bg: 'cafeteria', text: 'The pudding was excellent. The mystery meat was never seen again. No questions were asked. This is the way.' },
        ],
      },
    ],
  },

  // ---- the festival ----
  { bg: 'clubfair', text: 'After school: the club fair! Posters everywhere — baking, robotics, competitive napking, and a club whose only poster is a single onion.' },
  { bg: 'clubfair', text: 'Before you can decide anything, the festival committee announces it needs volunteers for the haunted house. You raise your hand before anyone can stop you. (Bravery or impulsiveness — the jury is out.)' },

  // ---- the final text (auto-picks based on your affection scores) ----
  { bg: 'night', phone: true },
];

// ---------- Endings ----------
const ENDINGS = {
  sunny: {
    title: '🌇 SUNNY ROUTE — "The Co-Adventurer"',
    text: 'Sunny already has three festival ideas saved in a folder called "US". Chapter 2: The Rooftop Confetti Incident. (To be continued — tell the assistant what happens next!)',
    card: 'linear-gradient(135deg,#ffd3a7,#ff9a9e)',
  },
  luno: {
    title: '🌌 LUNO ROUTE — "The Quiet Constellation"',
    text: 'Luno saved you a spot under the star-tree. It\'s the first time they\'ve invited anyone. Chapter 2: The Star-Map Heist. (To be continued…)',
    card: 'linear-gradient(135deg,#c9c6f7,#8ec5fc)',
  },
  tie: {
    title: '⚖️ BEST FRIENDS ENDING — "The Unholy Trio"',
    text: 'You, Sunny, and Luno are now an unstoppable trio. Romance? Later. Group-project energy? IMMEDIATE. Chapter 2: The Great Vending Machine Heist.',
    card: 'linear-gradient(135deg,#a1c4fd,#d299c2)',
  },
  solo: {
    title: '🚶 SOLO ENDING — "The Lone Wolf of Starfall"',
    text: 'You made zero choices that counted. The school now knows you only as "that mysterious new student." Iconic. Lonely. Both. (Try again — pick sides, chaos, or pudding.)',
    card: 'linear-gradient(135deg,#e8ebf0,#c9d2dd)',
  },
};

// ---------- State ----------
let state = null;
let currentBg = null;
let typingTimer = null;
let fullText = '';
let bgTop = 0;

// ---------- Tiny DOM helper ----------
const $ = (id) => document.getElementById(id);

// ---------- Boot ----------
$('start-btn').addEventListener('click', startGame);
$('restart-btn').addEventListener('click', startGame);
$('story-screen').addEventListener('click', (e) => {
  if (e.target.closest('.choice-btn')) return; // choice buttons handle themselves
  onAdvance();
});
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' && e.code !== 'Enter') return;
  if ($('story-screen').classList.contains('hidden')) return;
  e.preventDefault();
  onAdvance();
});

function resetState() {
  state = { affection: { sunny: 0, luno: 0 }, cursor: 0, replies: [], current: null };
  currentBg = null;
}

function startGame() {
  resetState();
  $('count-sunny').textContent = '0';
  $('count-luno').textContent = '0';
  $('title-screen').classList.add('hidden');
  $('ending-screen').classList.add('hidden');
  $('story-screen').classList.remove('hidden');
  nextBeat();
}

// ---------- Engine ----------
function nextBeat() {
  const beat = state.replies.length ? state.replies.shift() : SCRIPT[state.cursor++];
  state.current = beat;
  if (!beat) return showEnding();
  renderBeat(beat);
}

function renderBeat(beat) {
  setBg(beat.bg);

  if (beat.choice) {
    setPortrait(null);
    setSpeaker(null);
    typeText(beat.prompt);
    showChoices(beat.choice);
    return;
  }

  if (beat.phone) {
    const m = phoneMessage();
    setPortrait(m.who || null, m.face);
    setSpeaker(m.speaker, m.who || null);
    typeText(m.text);
    return;
  }

  if (beat.who) {
    setPortrait(beat.who, beat.face);
    setSpeaker(CHARACTERS[beat.who].name, beat.who);
  } else {
    setPortrait(null);
    setSpeaker(null);
  }
  typeText(beat.text);
}

function showChoices(options) {
  const wrap = $('choices');
  wrap.innerHTML = '';
  options.forEach((opt) => {
    const b = document.createElement('button');
    b.className = 'choice-btn';
    b.textContent = opt.text;
    b.addEventListener('click', () => {
      if (opt.gives) bumpHeart(opt.gives);
      state.replies = (opt.reply || []).slice();
      wrap.classList.add('hidden');
      wrap.innerHTML = '';
      nextBeat();
    });
    wrap.appendChild(b);
  });
  wrap.classList.remove('hidden');
}

function phoneMessage() {
  const { sunny, luno } = state.affection;
  if (sunny === 0 && luno === 0) {
    return { speaker: '📞 Unknown number', text: '📱 "who is this. did you enjoy the school. please respond. — the student council"' };
  }
  if (sunny > luno) {
    return { speaker: 'Sunny', who: 'sunny', face: '😳', text: '📱 "hey!! so. the haunted house needed 4 more volunteers & i put your name down. TWICE. you\'re welcome!! 🌇✨"' };
  }
  if (luno > sunny) {
    return { speaker: 'Luno', who: 'luno', face: '😌', text: '📱 "…the star-tree during festival setup was quiet. perfect. i saved you a spot. tomorrow. before class. …bring snacks. — L"' };
  }
  return { speaker: '👯 Group chat', text: '📱 "THE THREE Musketeers" was created by Sunny. Luno has not replied yet. You feel seen by both of them.' };
}

function showEnding() {
  const { sunny, luno } = state.affection;
  let key;
  if (sunny === 0 && luno === 0) key = 'solo';
  else if (sunny > luno) key = 'sunny';
  else if (luno > sunny) key = 'luno';
  else key = 'tie';

  const e = ENDINGS[key];
  $('story-screen').classList.add('hidden');
  $('ending-screen').classList.remove('hidden');
  $('ending-card').style.background = e.card;
  $('ending-title').textContent = e.title;
  $('ending-text').textContent = e.text;
  $('ending-stats').innerHTML =
    'Final scores — ☀️ Sunny: <b>' + sunny + '</b> ❤️ &nbsp;·&nbsp; 🌙 Luno: <b>' + luno + '</b> ❤️';
}

// ---------- Pieces ----------
function setBg(name) {
  if (!name || name === currentBg) return;
  currentBg = name;
  const layers = [$('bg-a'), $('bg-b')];
  const next = layers[1 - bgTop];
  const top = layers[bgTop];
  next.className = 'bg-layer bg-' + name;
  next.style.opacity = '0';
  void next.offsetWidth; // force reflow so the fade actually runs
  next.style.opacity = '1';
  top.style.opacity = '0';
  bgTop = 1 - bgTop;
}

function setPortrait(who, face) {
  const p = $('portrait');
  if (!who) { p.classList.add('off'); return; }
  const c = CHARACTERS[who];
  $('portrait-face').textContent = face || '🙂';
  $('portrait-face').style.background = c.grad;
  p.classList.remove('off');
}

function setSpeaker(name, who) {
  const el = $('speaker');
  if (!name) { el.className = 'narration'; el.textContent = ''; return; }
  el.textContent = name;
  el.className = who || 'neutral';
}

function bumpHeart(who) {
  state.affection[who]++;
  $('count-' + who).textContent = state.affection[who];
  const chip = $('heart-' + who);
  chip.classList.remove('pop');
  void chip.offsetWidth;
  chip.classList.add('pop');
}

// ---------- Typewriter ----------
function typeText(text, speed = 16) {
  clearInterval(typingTimer);
  fullText = text;
  $('text').textContent = '';
  $('advance-hint').classList.add('hidden');
  let i = 0;
  typingTimer = setInterval(() => {
    i++;
    $('text').textContent = text.slice(0, i);
    if (i >= text.length) finishTyping();
  }, speed);
}

function finishTyping() {
  clearInterval(typingTimer);
  typingTimer = null;
  $('text').textContent = fullText;
  const isChoice = state.current && state.current.choice;
  if (!isChoice) $('advance-hint').classList.remove('hidden');
}

function onAdvance() {
  if (state.current && state.current.choice) return; // must pick an option
  if (typingTimer) { finishTyping(); return; }
  nextBeat();
}