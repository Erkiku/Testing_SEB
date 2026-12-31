const Effects = (() => {
  const c = document.getElementById('fx'), x = c.getContext('2d');
  let parts = [], raf = 0, timer = 0;
  function size() { c.width = innerWidth; c.height = innerHeight; }
  addEventListener('resize', size); size();
  function burst(px = Math.random() * c.width, py = c.height * (.1 + Math.random() * .5)) {
    const n = innerWidth < 500 ? 40 : 80, color = ['#00ff41', '#008f11', '#b6ffc5'][Math.random() * 3 | 0];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 7, v = 1 + Math.random() * 5;
      parts.push({x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color});
    }
    Sound.boom();
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw() {
    x.clearRect(0, 0, c.width, c.height);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += .05; p.vx *= .98; p.life -= .014;
      x.globalAlpha = Math.max(p.life, 0); x.fillStyle = p.color; x.fillRect(p.x, p.y, 3, 3);
    }
    raf = parts.length ? requestAnimationFrame(draw) : 0;
  }
  return {
    start() { this.stop(); if (reduced) return; burst(); timer = setInterval(() => !document.hidden && burst(), 1100); },
    stop() { clearInterval(timer); cancelAnimationFrame(raf); raf = 0; parts = []; x.clearRect(0, 0, c.width, c.height); },
    tap(px, py) { if (timer) burst(px, py); }
  };
})();
