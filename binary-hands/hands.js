const MAX = 1023;
// Screen order, left to right: left hand thumb -> pinky, then right hand pinky -> thumb.
const FINGERS = [
  { hand: 'Left', name: 'thumb', value: 512 },
  { hand: 'Left', name: 'index', value: 256 },
  { hand: 'Left', name: 'middle', value: 128 },
  { hand: 'Left', name: 'ring', value: 64 },
  { hand: 'Left', name: 'pinky', value: 32 },
  { hand: 'Right', name: 'pinky', value: 16 },
  { hand: 'Right', name: 'ring', value: 8 },
  { hand: 'Right', name: 'middle', value: 4 },
  { hand: 'Right', name: 'index', value: 2 },
  { hand: 'Right', name: 'thumb', value: 1 },
];
// Right-hand template, screen left to right: pinky, ring, middle, index, thumb.
// Each finger is drawn pointing up from its base; --up / --down rotate it about the base.
const RIGHT_HAND = [
  { name: 'pinky', base: [52, 158], len: 78, width: 20, up: -6, down: 165 },
  { name: 'ring', base: [82, 148], len: 100, width: 23, up: -2, down: 162 },
  { name: 'middle', base: [112, 144], len: 112, width: 24, up: 0, down: 160 },
  { name: 'index', base: [142, 148], len: 102, width: 23, up: 3, down: -162 },
  { name: 'thumb', base: [170, 198], len: 84, width: 27, up: 38, down: -115 },
];

const svgNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent) {
  const node = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function buildHand(container, side) {
  const svg = el('svg', { viewBox: '0 0 200 280', class: 'hand-svg', 'aria-hidden': 'true', focusable: 'false' }, container);
  // Palm and wrist, drawn first so fingers sit on top.
  el('path', { class: 'palm', d: 'M45 278 L45 178 Q45 138 82 136 L122 136 Q159 138 159 178 L159 278' }, svg);
  el('path', { class: 'crease', d: 'M58 185 Q100 205 146 182' }, svg);
  el('path', { class: 'crease', d: 'M64 222 Q100 236 138 220' }, svg);
  const fingers = {};
  const defs = side === 'right' ? RIGHT_HAND : [...RIGHT_HAND].reverse().map((d) => ({ ...d, base: [200 - d.base[0], d.base[1]], up: -d.up, down: -d.down }));
  for (const def of defs) {
    const outer = el('g', { transform: `translate(${def.base[0]} ${def.base[1]})` }, svg);
    const motion = el('g', { class: 'finger-motion' }, outer);
    const w = def.width / 2;
    const top = -def.len;
    // Tapered finger pointing up, with a rounded tip and one knuckle crease.
    el('path', { d: `M${-w} 4 L${-w + 2} ${top + 16} Q0 ${top - 8} ${w - 2} ${top + 16} L${w} 4 Q0 12 ${-w} 4 Z` }, motion);
    el('path', { class: 'crease', d: `M${-w * 0.55} ${top * 0.55} Q0 ${top * 0.55 + 5} ${w * 0.55} ${top * 0.55}` }, motion);
    outer.dataset.up = 'false';
    outer.dataset.finger = def.name;
    outer.style.setProperty('--up', `${def.up}deg`);
    outer.style.setProperty('--down', `${def.down}deg`);
    outer.classList.add('finger');
    fingers[def.name] = outer;
  }
  return fingers;
}

const leftHandEl = document.querySelector('#left-hand');
const rightHandEl = document.querySelector('#right-hand');
const hands = { Left: buildHand(leftHandEl, 'left'), Right: buildHand(rightHandEl, 'right') };

const register = document.getElementById('register');
const weights = FINGERS.map((f) => f.value);
const wheels = weights.map((weight) => {
  const wrap = document.createElement('div');
  wrap.className = 'wheel-wrap';
  const wheel = document.createElement('div');
  wheel.className = 'wheel';
  wheel.setAttribute('aria-hidden', 'true');
  const digit = document.createElement('span');
  digit.className = 'wheel-digit';
  digit.textContent = '0';
  wheel.appendChild(digit);
  const label = document.createElement('span');
  label.className = 'bit-weight';
  label.textContent = weight;
  wrap.append(wheel, label);
  register.appendChild(wrap);
  return digit;
});

const playButton = document.getElementById('play');
const playText = document.getElementById('play-text');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const zeroButton = document.getElementById('zero');
const speedSelect = document.getElementById('speed');
const sumEl = document.getElementById('sum');
const decimalEl = document.getElementById('decimal');
const announcement = document.getElementById('announcement');
const handsPanel = document.getElementById('hands');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let value = 0;
let timer = null;
let displayed = '0000000000';

function speed() { return Number(speedSelect.value) || 800; }

function setDigit(digitEl, digit, direction) {
  if (digitEl.textContent === digit) return;
  if (reducedMotion.matches) { digitEl.textContent = digit; return; }
  const old = document.createElement('span');
  old.className = 'old-digit';
  old.textContent = digitEl.textContent;
  digitEl.parentElement.appendChild(old);
  const duration = Math.min(230, speed() * 0.8);
  const from = direction >= 0 ? '0%' : '-100%';
  const to = direction >= 0 ? '-100%' : '0%';
  const oldAnim = old.animate(
    [{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }],
    { duration, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
  );
  const newAnim = digitEl.animate(
    [{ transform: `translateY(${to})` }, { transform: 'translateY(0)' }],
    { duration, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
  );
  digitEl.textContent = digit;
  Promise.allSettled([oldAnim.finished, newAnim.finished]).then(() => old.remove());
}

function updateControls() {
  playButton.setAttribute('aria-pressed', String(timer !== null));
  playText.textContent = timer !== null ? 'Pause' : 'Play';
  prevButton.disabled = value <= 0;
  nextButton.disabled = value >= MAX;
}

function render(direction = 0) {
  const bits = value.toString(2).padStart(10, '0');
  for (let i = 0; i < 10; i += 1) {
    if (bits[i] !== displayed[i]) setDigit(wheels[i], bits[i], direction);
  }
  displayed = bits;
  for (const finger of FINGERS) {
    hands[finger.hand][finger.name].dataset.up = String((value & finger.value) !== 0);
  }
  const raised = FINGERS.filter((f) => (value & f.value) !== 0).map((f) => f.value);
  sumEl.textContent = raised.length ? raised.join(' + ') : '0';
  decimalEl.textContent = String(value);
  announcement.textContent = `Decimal value ${value}.`;
  updateControls();
}

function stop() {
  if (timer !== null) { clearInterval(timer); timer = null; }
  updateControls();
}

function startTimer() {
  stop();
  timer = setInterval(() => {
    if (value >= MAX) { stop(); return; }
    value += 1;
    render(1);
    if (value >= MAX) stop();
  }, speed());
  updateControls();
}

playButton.addEventListener('click', () => {
  if (timer !== null) { stop(); return; }
  if (value >= MAX) {
    // Play at 1023 restarts from 0; the first interval tick then goes to 1.
    value = 0;
    render(0);
    startTimer();
    return;
  }
  value += 1;
  render(1);
  startTimer();
});

nextButton.addEventListener('click', () => {
  if (value >= MAX) return;
  stop();
  value += 1;
  render(1);
});

prevButton.addEventListener('click', () => {
  if (value <= 0) return;
  stop();
  value -= 1;
  render(-1);
});

zeroButton.addEventListener('click', () => {
  stop();
  value = 0;
  render(0);
});

speedSelect.addEventListener('change', () => {
  if (timer !== null) startTimer();
});

document.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => {
    stop();
    const direction = Number(button.dataset.example) >= value ? 1 : -1;
    value = Number(button.dataset.example);
    render(direction);
    document.querySelectorAll('[data-example]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    handsPanel.scrollIntoView({ block: 'start' });
    handsPanel.setAttribute('tabindex', '-1');
    handsPanel.focus({ preventScroll: true });
  });
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && timer !== null) stop();
});

render(0);
