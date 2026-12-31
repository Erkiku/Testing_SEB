const LOGS = ['Initializing secure connection...', 'Establishing encrypted channel...', 'Scanning digital environment...', 'Searching for celebration protocol...', 'Bypassing boring New Year messages...', 'Access granted.', 'Surprise protocol activated.'];
async function typeLogs(wait) {
  const log = document.getElementById('log'), fill = document.getElementById('fill'), pct = document.getElementById('pct');
  log.textContent = ''; fill.style.width = '0%'; pct.textContent = '0%';
  const total = LOGS.join('').length; let done = 0;
  for (const line of LOGS) {
    log.textContent += '> ';
    for (const ch of line) {
      log.textContent += ch;
      const p = Math.round(++done / total * 100);
      fill.style.width = p + '%'; pct.textContent = p + '%';
      if (done % 3 === 0) Sound.type();
      await wait(22);
    }
    log.textContent += '\n';
    await wait(220);
  }
}
