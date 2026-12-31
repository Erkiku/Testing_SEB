const CONFIG = {
  year: 2027,
  recipientName: "MY DEAR FRIEND",
  senderName: "YOUR SECRET TECH FRIEND",
  voiceMessage: "Happy New Year, my dear friend!",
  greeting: "Another year. Another adventure.\nNew dreams, new achievements,\nand countless reasons to smile.\n\nStay awesome. Keep growing.\nMay {year} be your best year yet!",
  enableMatrixRain: true,
  enableSound: true,
  audioDurationMs: 45000,
  enableFireworks: true,
  autoReplay: false
};

// Keep mobile screen locked (no scroll/zoom/pull-to-refresh/accidental back or key interrupts) & awake for 45s
const ScreenFreeze = (() => {
  let wakeLock = null, active = false, timer = 0;
  function blockTouch(e) {
    if (active) e.preventDefault();
  }
  function blockClick(e) {
    if (active) { e.preventDefault(); e.stopPropagation(); }
  }
  function blockKey(e) {
    if (!active) return;
    // Suppress accidental keyboard interrupts (Backspace, Space, Enter, Escape, Arrows, Tab, etc.)
    e.preventDefault();
    e.stopPropagation();
    return false;
  }
  function blockContext(e) {
    if (active) e.preventDefault();
  }
  function blockPopState() {
    if (!active) return;
    try { history.pushState({ mg27Lock: true }, '', location.href); } catch (_) {}
  }
  async function acquireWakeLock() {
    if (!('wakeLock' in navigator) || document.hidden || !active) return;
    try { wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
  }
  function releaseWakeLock() {
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }
  function unlock() {
    active = false;
    clearTimeout(timer);
    document.documentElement.classList.remove('screen-frozen');
    document.body.classList.remove('screen-frozen');
    removeEventListener('touchmove', blockTouch, { passive: false });
    removeEventListener('click', blockClick, true);
    removeEventListener('keydown', blockKey, true);
    removeEventListener('keyup', blockKey, true);
    removeEventListener('keypress', blockKey, true);
    removeEventListener('contextmenu', blockContext, true);
    removeEventListener('popstate', blockPopState);
    releaseWakeLock();
  }
  function lock(durationMs = CONFIG.audioDurationMs) {
    clearTimeout(timer);
    active = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.documentElement.classList.add('screen-frozen');
    document.body.classList.add('screen-frozen');
    addEventListener('touchmove', blockTouch, { passive: false });
    addEventListener('click', blockClick, true);
    addEventListener('keydown', blockKey, true);
    addEventListener('keyup', blockKey, true);
    addEventListener('keypress', blockKey, true);
    addEventListener('contextmenu', blockContext, true);
    addEventListener('popstate', blockPopState);
    try { history.pushState({ mg27Lock: true }, '', location.href); } catch (_) {}
    acquireWakeLock();
    timer = setTimeout(unlock, durationMs);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && active) acquireWakeLock(); });
  return { lock, unlock };
})();

// Personal links: supports ?to=Rahul, ?name=Rahul, ?n=Rahul, ?u=Rahul, or #Rahul
const query = new URLSearchParams(location.search);
const hashName = decodeURIComponent((location.hash || '').replace(/^#/, '')).trim().slice(0, 30);
const savedName = (() => { try { return (localStorage.getItem('mg27_name') || '').trim().slice(0, 30); } catch (_) { return ''; } })();
const urlTo = (query.get('to') || query.get('name') || query.get('n') || query.get('u') || hashName || '').trim().slice(0, 30);
let to = urlTo || savedName;
const from = (query.get('from') || query.get('by') || '').trim().slice(0, 30);

function applyNames(recipient, sender) {
  to = (recipient || '').trim().slice(0, 30);
  if (to) {
    CONFIG.recipientName = to;
    CONFIG.voiceMessage = `Happy New Year, ${to}!`;
    try { localStorage.setItem('mg27_name', to); } catch (_) {}
  } else {
    CONFIG.recipientName = 'MY DEAR FRIEND';
    CONFIG.voiceMessage = 'Happy New Year, mere pyaare dost!';
  }
  if (sender) CONFIG.senderName = sender;
}
applyNames(to, from);

const $ = id => document.getElementById(id);
const nameBox = $('nameBox'), nameInput = $('nameInput');
if (nameBox) nameBox.hidden = true;
let run = 0, timers = [];

function show(id) {
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));
  scrollTo(0, 0);
}
function glitch(el) { el.classList.remove('glitch'); void el.offsetWidth; el.classList.add('glitch'); Sound.glitch(); }
function clearAll() { run++; timers.forEach(clearTimeout); timers = []; Effects.stop(); Sound.stopVoice(); }

async function play() {
  clearAll();
  const id = run;
  // A cancelled run never resolves, so an old sequence cannot continue
  const wait = ms => new Promise(r => timers.push(setTimeout(() => id === run && r(), ms)));
  Rain.speed(1); Rain.run(CONFIG.enableMatrixRain);
  show('boot');
  await typeLogs(wait);
  await wait(600);

  show('freeze'); $('alert').textContent = 'CRITICAL SYSTEM EVENT DETECTED';
  glitch($('freeze')); Rain.run(false);
  await wait(2000);
  Rain.run(CONFIG.enableMatrixRain);
  $('alert').textContent = 'UNLOCKING SPECIAL TRANSMISSION...';
  await wait(1800);

  show('count');
  for (const n of [3, 2, 1]) {
    const el = $('num'); el.textContent = n; el.className = ''; void el.offsetWidth; el.className = 'pop';
    Sound.count(n); glitch($('count'));
    await wait(1000);
  }
  Rain.speed(2.5); show('override'); glitch($('override'));
  await wait(1800);
  reveal();
}

function reveal() {
  clearAll();
  Rain.speed(1); Rain.run(CONFIG.enableMatrixRain);
  $('yr').textContent = CONFIG.year;
  $('hello').textContent = `Happy New Year, ${to || 'my dear friend'}!`;
  $('msg').textContent = CONFIG.greeting.replace('{year}', CONFIG.year);
  $('sign').textContent = `— ${from || 'Your Secret Tech Friend'} ❤️`;
  show('reveal'); Sound.chime(); Sound.speak();
  if (CONFIG.enableFireworks) Effects.start();
  if (CONFIG.autoReplay) timers.push(setTimeout(play, 30000));
}

let started = false;
let audioUnlockedOnGesture = false;

function ensureAudioUnlocked() {
  if (audioUnlockedOnGesture) return;
  audioUnlockedOnGesture = true;
  Sound.unlock(CONFIG.enableSound);
  Sound.ambience(CONFIG.audioDurationMs);
  const root = document.documentElement;
  if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
}

function startExperience() {
  if (started) return;
  started = true;
  Sound.unlock(CONFIG.enableSound);
  ScreenFreeze.lock(CONFIG.audioDurationMs);
  Sound.ambience(CONFIG.audioDurationMs);
  play();
  // Ensure audio unlocks cleanly if browser autoplay policy requires a first touch
  const onFirstGesture = () => {
    ensureAudioUnlocked();
    removeEventListener('pointerdown', onFirstGesture, true);
    removeEventListener('touchstart', onFirstGesture, true);
  };
  addEventListener('pointerdown', onFirstGesture, true);
  addEventListener('touchstart', onFirstGesture, true);
}

$('start').onclick = () => {
  ensureAudioUnlocked();
  startExperience();
};
if (nameInput) {
  nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') $('start').click(); });
}
$('again').onclick = () => {
  ScreenFreeze.lock(CONFIG.audioDurationMs);
  Sound.ambience(CONFIG.audioDurationMs);
  play();
};
$('shareWa').onclick = () => {
  const baseUrl = `${location.origin}${location.pathname}`;
  const shareUrl = new URL(baseUrl);
  if (to) shareUrl.searchParams.set('from', to);
  const text = `Happy New Year ${CONFIG.year}! Tap to unlock your personalized surprise:\n${shareUrl.toString()}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
};
$('voice').onclick = () => { Sound.speak(); };
addEventListener('pointerdown', e => { if (!e.target.closest('button')) Effects.tap(e.clientX, e.clientY); });
if (window.speechSynthesis) speechSynthesis.getVoices();
Rain.run(CONFIG.enableMatrixRain);

// Auto-start immediately on load — no click required
window.addEventListener('load', () => {
  setTimeout(startExperience, 120);
});
