// Shared helpers for the host (laptop) and player (phone) pages.
window.WE = (() => {
  'use strict';

  const PEER_PREFIX = 'white-elephant-party-v1-';
  const PEER_OPTS = { debug: 1 };

  const GAMES = {
    trivia:     { name: 'trivia',       rules: 'answer on your phone. first correct answer wins — one guess each.' },
    unscramble: { name: 'unscramble',   rules: 'unscramble the word and type it in. first correct answer wins.' },
    rebus:      { name: 'rebus',        rules: 'what word or phrase is the picture hinting at? first correct answer wins.' },
    memory:     { name: 'memory match', rules: 'flip cards to find all 10 matching faces. first to clear the board wins.' },
    feud:       { name: 'family feud',         rules: 'everyone answers the prompt. you get a point for every audience member who matches you.' },
    reaction:   { name: 'reaction',     rules: 'watch your phone. tap the instant it turns green. tap early and you lose.' },
    rps:        { name: 'rock paper scissors', rules: 'three ties in a row. settle it the old-fashioned way.' },
  };
  // Order of the die faces (front, right, back, left, top, bottom).
  const DIE_ORDER = ['trivia', 'unscramble', 'rebus', 'memory', 'feud', 'reaction'];

  // Round yellow faces only — similar looking on purpose.
  const FACES = ['😀','😃','😄','😁','😆','😅','😂','🙂','🙃','😉','😊','😇','😍','😋','😛','😜','😝','😐',
    '😑','😶','😏','😒','🙄','😬','😌','😔','😪','😴','😕','😟','🙁','😮','😯','😲','😳','😦','😧','😨',
    '😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','😤','😠','🤔','🤨','🥺','🤗','🤭'];

  const LOCK = '<svg class="ico-lock" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = str => { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; };
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (n, alphabet) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => alphabet[b % alphabet.length]).join('');
  const uid = (n = 10) => rand(n, 'abcdefghijklmnopqrstuvwxyz0123456789');
  const roomCode = () => rand(5, 'BCDFGHJKLMNPQRSTVWXZ');
  const pips = left => `<span class="pips">${[0, 1].map(i => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</span>`;

  // ── answer matching ──
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const squash = s => norm(s).replace(/ /g, '');
  const lev = (a, b) => {
    if (a === b) return 0;
    const m = a.length, n = b.length; if (!m || !n) return m || n;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  };
  const STOP = new Set(['a', 'an', 'the', 'some', 'my', 'your', 'of']);
  const singular = w => (w.length > 4 && w.endsWith('ies')) ? w.slice(0, -3) + 'y'
    : (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) ? w.slice(0, -1) : w;
  // drop filler words ("the toilet paper" = "toilet paper"), unless that leaves nothing ("a" = "a")
  const feudKey = s => norm(s).split(' ').filter(w => w && !STOP.has(w)).map(singular).join('') || squash(s);
  const feudMatch = (x, y) => {
    const a = feudKey(x), b = feudKey(y);
    if (!a || !b) return false;
    if (a === b) return true;
    const L = Math.min(a.length, b.length);
    const d = lev(a, b);
    return (L >= 5 && d <= 1) || (L >= 9 && d <= 2);
  };
  // case- and space-insensitive, and forgiving of a small typo in longer answers
  const nearly = (x, y) => {
    const a = squash(x), b = squash(y);
    if (!a || !b) return false;
    if (a === b) return true;
    const L = Math.min(a.length, b.length), d = lev(a, b);
    return (L >= 6 && d <= 1) || (L >= 10 && d <= 2);
  };
  const scramble = word => {
    const up = String(word).toUpperCase();
    for (let i = 0; i < 30; i++) {
      const out = up.split(' ').map(w => shuffle([...w]).join('')).join(' ');
      if (out !== up) return out;
    }
    return up.split('').reverse().join('');
  };

  // ── the wheel: one sector per game plus "Player's choice" ──
  const WHEEL = [...DIE_ORDER, 'choice'];
  const WHEEL_LABELS = { trivia: ['trivia'], unscramble: ['unscramble'], rebus: ['rebus'], memory: ['memory', 'match'],
    feud: ['family', 'feud'], reaction: ['reaction'], choice: ["player's", 'choice'] };
  const SECTOR = 360 / WHEEL.length;
  function wheelEl() {
    const pt = (deg, r) => { const a = deg * Math.PI / 180; return `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`; };
    const parts = WHEEL.map((k, i) => {
      const a0 = (i - .5) * SECTOR, a1 = (i + .5) * SECTOR;
      const lines = WHEEL_LABELS[k];
      const text = lines.map((l, j) => `<tspan x="0" dy="${j === 0 ? (lines.length - 1) * -5.5 : 11}">${esc(l)}</tspan>`).join('');
      return `<path class="ws ws${i}" d="M0 0 L${pt(a0, 98)} A98 98 0 0 1 ${pt(a1, 98)} Z"/>
        <text class="wt wt${i}" transform="rotate(${i * SECTOR}) translate(0 -60) rotate(-90)" text-anchor="middle" dominant-baseline="central">${text}</text>`;
    }).join('');
    return html(`<div class="wheel-wrap"><div class="wheel-pointer"></div>
      <svg class="wheel" viewBox="-100 -100 200 200"><circle r="99.5" class="wrim"/>${parts}<circle r="13" class="whub"/></svg></div>`);
  }
  function wheelSet(el, rollId, face, jitter) {
    const w = el.querySelector('.wheel');
    if (face == null) { w.style.transform = 'rotate(0deg)'; return; }
    w.style.transform = `rotate(${1800 * (rollId || 1) + (360 - face * SECTOR) % 360 + (jitter || 0)}deg)`;
  }

  // ── no double-tap zoom / pinch / stray text selection ──
  function lockdown() {
    const editable = t => t && t.closest && t.closest('input, textarea, select, [contenteditable]');
    document.addEventListener('dblclick', e => { if (!editable(e.target)) e.preventDefault(); }, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
    document.addEventListener('selectstart', e => { if (!editable(e.target)) e.preventDefault(); });
    document.addEventListener('contextmenu', e => { if (!editable(e.target)) e.preventDefault(); });
  }

  return { PEER_PREFIX, PEER_OPTS, GAMES, DIE_ORDER, FACES, LOCK, esc, html, shuffle, uid, roomCode, pips,
    norm, squash, nearly, feudMatch, scramble, WHEEL, SECTOR, wheelEl, wheelSet, lockdown };
})();
