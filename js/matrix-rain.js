const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Rain = (() => {
  const c = document.getElementById('rain'), x = c.getContext('2d');
  const size = 16, chars = 'アイウエオカキクケコサシスセソ0123456789ABCDEF';
  let drops = [], speed = 1, last = 0, running = false;
  function resize() {
    c.width = innerWidth; c.height = innerHeight;
    drops = Array.from({length: Math.ceil(c.width / size)}, () => Math.random() * -40);
  }
  function frame(t) {
    requestAnimationFrame(frame);
    const gap = (navigator.hardwareConcurrency || 4) <= 4 ? 80 : 55;
    if (!running || t - last < gap) return;
    last = t;
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 0, c.width, c.height);
    x.font = size + 'px monospace';
    drops.forEach((y, i) => {
      x.fillStyle = Math.random() < .05 ? '#cfffd8' : '#00ff41';
      x.fillText(chars[Math.random() * chars.length | 0], i * size, y * size);
      drops[i] = y * size > c.height && Math.random() > .97 ? 0 : y + speed;
    });
  }
  let w = 0;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; resize(); } else c.height = innerHeight; });
  w = innerWidth; resize(); requestAnimationFrame(frame);
  return { run(v) { running = v && !reduced; }, speed(s) { speed = s; } };
})();
