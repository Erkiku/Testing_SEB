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
    'Suno yaar... ek aur saal guzar gaya.',
    'Woh purani baatein, woh hansi, woh saath guzare lamhe... aaj bhi dil ke bahut kareeb hain.',
    'Zindagi chalti rehti hai, par kuch log aur yaadein hamesha special rehti hain.',
    'Ab ek nayi shuruat ka waqt aa gaya hai... teen, do, ek.'
  ];
  function pickNaturalVoice() {
    const all = speechSynthesis.getVoices() || [];
    if (!all.length) return null;
    const score = v => {
      let s = 0;
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      // Prefer Indian English / Hindi voices first
      if (lang === 'en-in' || lang === 'en_in') s += 50;
      else if (lang.startsWith('hi-in') || lang.startsWith('hi_in')) s += 40;
      else if (lang.startsWith('en')) s += 15;
      // Strongly prefer natural / neural / online human-sounding voices
      if (/natural|neural|online|premium|enhanced|studio/i.test(name)) s += 35;
      if (/google|microsoft\s+(neerja|prabhat|swara|madhur|aria|jenny)|apple|siri/i.test(name)) s += 20;
      if (/neerja|prabhat|rishi|veena|lekha|heera|ravi|priya|aditi|swara|madhur/i.test(name)) s += 15;
      return s;
    };
    return [...all].sort((a, b) => score(b) - score(a))[0];
  }
  function speak() {
    stopVoice();
    if (!on || muted) return;
    if (file('voice')) return;
    if (!window.speechSynthesis) return;
    const voice = pickNaturalVoice();
    tone(523.25, .6, .035, 'triangle', 659.25);
    const messages = [
      ...lines,
      CONFIG.voiceMessage,
      `Naya saal ${CONFIG.year} tumhare liye dher saari khushiyan, sukoon, aur aisi yaadein lekar aaye jo zindagi bhar yaad rahein.`
    ];
    // Queue sentences sequentially with natural breathing pauses
    let delay = 0;
    messages.forEach(text => {
      const u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang || 'en-IN'; }
      else { u.lang = 'en-IN'; }
      u.pitch = 1.0;
      u.rate = 0.92;
      u.volume = 1.0;
      setTimeout(() => {
        if (!muted && on) { try { speechSynthesis.speak(u); } catch (_) {} }
      }, delay);
      // Natural pause proportional to sentence length
      delay += Math.max(2600, Math.min(5400, text.length * 72));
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
