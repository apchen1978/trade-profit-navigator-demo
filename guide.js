import { GUIDE } from './guide-copy.js?v=0.1.0';

// Opens once per browser tab session; a reload does not show it again. ?guide=0 skips it
// (used for screenshots and links that should land straight on the numbers).
const SEEN_KEY = 'tpn-guide-seen';

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function readSeen() {
  try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}
function markSeen() {
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode: the guide may show again, which is harmless */ }
}

export function setupGuide({ getLang }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'guide';
  dialog.id = 'guide';
  dialog.setAttribute('aria-labelledby', 'guide-title');
  document.body.append(dialog);
  const reopen = document.getElementById('guide-reopen');

  function close() {
    markSeen();
    if (dialog.open) dialog.close();
  }

  function render(lang = getLang()) {
    const g = GUIDE[lang] ?? GUIDE.zh;
    dialog.innerHTML = `
      <button type="button" class="guide-close" data-guide-close aria-label="${esc(g.close)}">×</button>
      <h2 id="guide-title">${esc(g.title)}</h2>
      <p class="guide-lead">${esc(g.lead)}</p>
      <h3>${esc(g.stepsTitle)}</h3>
      <ol class="guide-steps">${g.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <h3>${esc(g.termsTitle)}</h3>
      <dl class="guide-terms">${g.terms.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
      <p class="guide-demo">${esc(g.demo)}</p>
      <button type="button" class="guide-start" data-guide-close>${esc(g.start)}</button>`;
    if (reopen) reopen.textContent = g.reopen;
  }

  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-guide-close]') || event.target === dialog) close();
  });
  dialog.addEventListener('cancel', () => markSeen());
  reopen?.addEventListener('click', () => { render(); dialog.showModal(); });

  function autoOpen() {
    const skip = new URLSearchParams(window.location.search).get('guide') === '0';
    if (skip || readSeen()) return;
    render();
    dialog.showModal();
  }

  return { render, autoOpen, close };
}
