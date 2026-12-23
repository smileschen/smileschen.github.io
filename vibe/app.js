/* ============================================================
   Vibe Lab — the interactive bits.
   Each section below matches a section on the page.
   ============================================================ */

// ---------- 1 · Vibe switcher ----------
// Every button carries data-vibe="name". Clicking one puts that
// name on <body>, and style.css repaints the page to match.
const vibeButtons = document.querySelectorAll('.vibe-buttons button');
vibeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    document.body.dataset.vibe = btn.dataset.vibe;
    vibeButtons.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

// ---------- 2 · Idea spinner ----------
// Pick a random idea each spin, but never the same one twice in a row.
const IDEAS = [
  '🍩 A clicker game where you collect bubble tea and buy increasingly ridiculous upgrades.',
  '🗺️ A choose-your-own-adventure story where YOU are the main character.',
  '🎧 A quiz that tests your friends on your favorite music, shows, or movies.',
  '🎨 A drawing pad where visitors can leave doodles on the page.',
  '✨ A random hype/compliment generator that won’t let you have a bad day.',
  '🐣 A virtual pet that gets hungry if you forget about it. (RIP in advance.)',
  '🎂 A birthday card that explodes into confetti when clicked.',
  '🤔 A “would you rather” generator with gloriously impossible choices.',
  '🪩 A disco floor that lights up wherever you click.',
  '📊 A silly interactive statistics demo — because Dad’s a statistics professor.',
  '🐈 A page about a pet, rendered entirely in emoji.',
  '🎮 A reaction-time game: click the moment the screen turns green.',
];

const spinBtn = document.getElementById('spin-btn');
const ideaOutput = document.getElementById('idea-output');
let lastIdea = -1;

spinBtn.addEventListener('click', () => {
  let i;
  do {
    i = Math.floor(Math.random() * IDEAS.length);
  } while (i === lastIdea && IDEAS.length > 1);
  lastIdea = i;
  ideaOutput.textContent = IDEAS[i];
});

// ---------- 3 · Sticker board ----------
// Click/tap the board → a random sticker pops in at that spot.
const board = document.getElementById('board');
const clearBtn = document.getElementById('clear-btn');
const STICKERS = ['🌈', '⭐', '🦄', '🔥', '💖', '🎧', '🎮', '🍕', '🐱', '✨', '🪩', '🐸', '🍩', '🫶'];
const MAX_STICKERS = 80; // oldest gets dropped so the page stays smooth

board.addEventListener('click', (e) => {
  const rect = board.getBoundingClientRect();
  const sticker = document.createElement('span');
  sticker.className = 'sticker';
  sticker.textContent = STICKERS[Math.floor(Math.random() * STICKERS.length)];
  sticker.style.left = (e.clientX - rect.left) + 'px';
  sticker.style.top = (e.clientY - rect.top) + 'px';
  board.appendChild(sticker);

  const stickers = board.querySelectorAll('.sticker');
  if (stickers.length > MAX_STICKERS) stickers[0].remove();
});

clearBtn.addEventListener('click', () => {
  board.querySelectorAll('.sticker').forEach((s) => s.remove());
});