const timers = new Map();
const timersList = document.getElementById('timersList');
const emptyMessage = document.getElementById('emptyMessage');

const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');

function sanitizeInputs() {
  let h = parseInt(hoursInput.value) || 0;
  let m = parseInt(minutesInput.value) || 0;
  let s = parseInt(secondsInput.value) || 0;
  if (m > 59) m = 59;
  if (s > 59) s = 59;
  hoursInput.value = h; minutesInput.value = m; secondsInput.value = s;
  return { h, m, s };
}

function toSeconds(h, m, s) { return h * 3600 + m * 60 + s; }
function two(n) { return String(n).padStart(2, '0'); }

function formatHMS(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${two(h)} : ${two(m)} : ${two(s)}`;
}

function updateEmptyState() {
  emptyMessage.style.display = timers.size === 0 ? 'block' : 'none';
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.65);
  } catch (e) { console.warn('Audio not supported'); }
}

function createTimerCard(id, totalSeconds) {
  const card = document.createElement('article');
  card.className = 'timer-card';
  card.dataset.timerId = id;

  const info = document.createElement('div');
  info.className = 'timer-info';
  const label = document.createElement('div');
  label.className = 'time-left-label';
  label.textContent = 'Time Left :';
  const value = document.createElement('div');
  value.className = 'time-left-value';
  value.textContent = formatHMS(totalSeconds);
  info.append(label, value);

  const actions = document.createElement('div');
  const stopBtn = document.createElement('button');
  stopBtn.className = 'btn-delete';
  stopBtn.textContent = 'Delete';
  stopBtn.onclick = () => stopAndRemoveTimer(id);

  const smallStop = document.createElement('button');
  smallStop.className = 'btn-stop';
  smallStop.textContent = 'Stop';
  smallStop.style.display = 'none';
  smallStop.onclick = () => stopAndRemoveTimer(id);

  actions.append(smallStop, stopBtn);
  card.append(info, actions);
  timersList.append(card);
  updateEmptyState();
  return { card, value, smallStop };
}

function handleTimerEnd(id) {
  const t = timers.get(id);
  if (!t) return;
  playBeep();
  const card = t.dom.card;
  const endDiv = document.createElement('div');
  endDiv.className = 'timer-ended';

  const left = document.createElement('div');
  left.textContent = 'Timer Is Up !';
  left.style.fontSize = '18px';
  left.style.fontWeight = '700';

  const right = document.createElement('div');
  const smallStop = t.dom.smallStop;
  smallStop.style.display = 'inline-block';
  right.appendChild(smallStop);

  endDiv.append(left, right);
  card.innerHTML = '';
  card.append(endDiv);
}

function createAndRunTimer(totalSeconds) {
  const id = String(Date.now()) + Math.floor(Math.random() * 10000);
  const dom = createTimerCard(id, totalSeconds);
  const timer = { remaining: totalSeconds, dom, ended: false, interval: null };
  timers.set(id, timer);

  function tick() {
    if (timer.remaining <= 0) {
      clearInterval(timer.interval);
      timer.ended = true;
      handleTimerEnd(id);
      return;
    }
    timer.remaining--;
    timer.dom.value.textContent = formatHMS(timer.remaining);
  }

  timer.interval = setInterval(tick, 1000);
}

function stopAndRemoveTimer(id) {
  const t = timers.get(id);
  if (!t) return;
  if (t.interval) clearInterval(t.interval);
  t.dom.card.remove();
  timers.delete(id);
  updateEmptyState();
}

function startTimer() {
  const { h, m, s } = sanitizeInputs();
  const total = toSeconds(h, m, s);
  if (total <= 0) {
    alert('Please enter a time greater than 0 seconds.');
    return;
  }
  createAndRunTimer(total);
}

startBtn.addEventListener('click', startTimer);
updateEmptyState();
