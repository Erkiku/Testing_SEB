const Sound = (() => {
  const MAX_DURATION_MS = 45000;
  let ctx, master, pad, muted = false, on = true, stopTimer = 0, fadeTimer = 0;
  const files = {};
  const names = { background: 'background.wav', voice: 'hacker-voice.mp3', typing: 'typing.mp3', countdown: 'countdown.mp3', glitch: 'glitch.mp3' };
  function unlock(enabled) {
    on = enabled; if (!on) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
    ctx && ctx.resume();
    for (const [key, name] of Object.entries(names)) {
      if (files[key]) continue;
      const a = new Audio(`assets/audio/${name}`);
      a.ok = false; a.oncanplaythrough = () => a.ok = true; a.preload = 'auto';
      a.muted = muted; a.load(); files[key] = a;
    }
  }
  function file(key) {
    const a = files[key];
    if (!on || !a || !a.ok) return false;
    a.currentTime = 0; a.play().catch(() => {}); return true;
  }
  function tone(freq, dur, vol = .1, type = 'square', end = freq) {
    if (!ctx || !on) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur);
  }
  function stopAmbience() {
    clearTimeout(stopTimer); clearInterval(fadeTimer);
    if (files.background) { files.background.pause(); files.background.currentTime = 0; files.background.volume = .55; }
    if (pad) { pad.forEach(o => { try { o.stop(); } catch (_) {} }); pad = null; }
  }
  function ambience(durationMs = MAX_DURATION_MS) {
    stopAmbience();
    if (!on) return;
    const limit = Math.min(durationMs, MAX_DURATION_MS);
    const bg = files.background;
    if (bg) {
      bg.loop = false; bg.volume = .55; bg.muted = muted;
      bg.currentTime = 0;
      bg.play().catch(() => fallbackDrone());
    } else {
      fallbackDrone();
    }
    const fadeStart = Math.max(0, limit - 2500);
    stopTimer = setTimeout(() => {
      const startVol = bg ? bg.volume : 0;
      const stepMs = 100, steps = Math.max(1, Math.round((limit - fadeStart) / stepMs));
      let i = 0;
      fadeTimer = setInterval(() => {
        i++;
        if (bg) bg.volume = Math.max(0, startVol * (1 - i / steps));
        if (i >= steps) stopAmbience();
      }, stepMs);
    }, fadeStart);
  }
  function fallbackDrone() {
    if (!ctx || pad) return;
    const g = ctx.createGain(); g.gain.value = .045; g.connect(master);
    // Warm Indian tanpura-inspired Sa-Pa drone (D2, A2, D3)
    pad = [73.42, 110.0, 146.83].map(f => {
      const o = ctx.createOscillator();
      o.type = 'triangle'; o.frequency.value = f; o.connect(g); o.start(); return o;
    });
  }
  const lines = [
    'Suno... ek aur saal guzar gaya.',
    'Woh purani yaadein, woh hansi, woh lamhe... sab dil ke bahut kareeb hain.',
    'Ab ek nayi shuruat ka waqt aa gaya hai.',
    'Teen... do... ek.'
  ];
  function speak() {
    stopVoice();
    if (!on || muted) return;
    if (file('voice')) return;
    if (!window.speechSynthesis) return;
    const allVoices = speechSynthesis.getVoices();
    // Prefer warm Indian English (en-IN) voices for an authentic nostalgic Indian feel
    const indian = allVoices.find(v => /^en[-_]IN$/i.test(v.lang))
      || allVoices.find(v => /india|ravi|heera|priya|rishi|veena|lekha|neerja|prabhat/i.test(v.name))
      || allVoices.find(v => /^hi[-_]IN$/i.test(v.lang))
      || allVoices.find(v => v.lang && v.lang.startsWith('en'));
    tone(523.25, .6, .04, 'triangle', 659.25);
    const messages = [
      ...lines,
      CONFIG.voiceMessage,
      `Naya saal ${CONFIG.year} tumhare liye dher saari khushiyan, sukoon, aur woh pyaari yaadein lekar aaye... jo kabhi na bhoolein.`
    ];
    messages.forEach(text => {
      const u = new SpeechSynthesisUtterance(text);
      if (indian) { u.voice = indian; u.lang = indian.lang || 'en-IN'; }
      else { u.lang = 'en-IN'; }
      u.pitch = .94; u.rate = .84;
      speechSynthesis.speak(u);
    });
  }
  function stopVoice() {
    window.speechSynthesis && speechSynthesis.cancel();
    files.voice && files.voice.pause();
  }
  function mute(v) {
    muted = v;
    if (master) master.gain.value = v ? 0 : 1;
    Object.values(files).forEach(a => a.muted = v);
    if (v) stopVoice();
    return muted;
  }
  return {
    unlock, ambience, stopAmbience, speak, stopVoice, mute, get muted() { return muted; },
    type() { if (!file('typing')) tone(900 + Math.random() * 500, .025, .025); },
    count(n) { if (!file('countdown')) { tone(n === 1 ? 880 : 440, .35, .2); tone(90, .5, .3, 'sine', 40); } },
    glitch() { if (!file('glitch')) [0, 1, 2].forEach(() => tone(100 + Math.random() * 2000, .12, .06, 'sawtooth', 60)); },
    chime() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .9, .08, 'triangle'), i * 130)); },
    boom() { tone(160, .6, .12, 'sine', 35); }
  };
})();
