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
  const IRREGULAR = { feet: 'foot', teeth: 'tooth', geese: 'goose', mice: 'mouse', lice: 'louse', children: 'child',
    men: 'man', women: 'woman', people: 'person', oxen: 'ox', dice: 'die', knives: 'knife', wives: 'wife', lives: 'life',
    leaves: 'leaf', loaves: 'loaf', halves: 'half', shelves: 'shelf', wolves: 'wolf', calves: 'calf', elves: 'elf',
    scarves: 'scarf', thieves: 'thief', cacti: 'cactus', fungi: 'fungus', octopi: 'octopus' };
  // every plausible singular of a word (cookies → cookie/cooky, boxes → box, feet → foot)
  const singulars = w => {
    const out = new Set([w]);
    if (IRREGULAR[w]) out.add(IRREGULAR[w]);
    if (w.length > 4 && w.endsWith('ies')) { out.add(w.slice(0, -3) + 'y'); out.add(w.slice(0, -1)); }
    if (w.length > 4 && w.endsWith('ves')) { out.add(w.slice(0, -3) + 'f'); out.add(w.slice(0, -3) + 'fe'); }
    if (w.length > 3 && w.endsWith('es')) out.add(w.slice(0, -2));
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) out.add(w.slice(0, -1));
    return [...out];
  };
  // all keys for an answer: filler words dropped ("the toilet paper" = "toilet paper") unless that leaves nothing ("a" = "a")
  const feudKeys = s => {
    const words = norm(s).split(' ').filter(w => w && !STOP.has(w));
    if (!words.length) return [squash(s)].filter(Boolean);
    let keys = [''];
    for (const w of words) { keys = keys.flatMap(k => singulars(w).map(v => k + v)); if (keys.length > 64) keys = keys.slice(0, 64); }
    return keys;
  };
  const close = (a, b) => {
    if (a === b) return true;
    const L = Math.min(a.length, b.length), d = lev(a, b);
    return (L >= 5 && d <= 1) || (L >= 9 && d <= 2);
  };
  const feudMatch = (x, y) => {
    const A = feudKeys(x), B = feudKeys(y);
    return A.some(a => B.some(b => close(a, b)));
  };
  // case- and space-insensitive, and forgiving of a small typo in longer answers
  const nearly = (x, y) => {
    const a = squash(x), b = squash(y);
    if (!a || !b) return false;
    if (a === b) return true;
    const L = Math.min(a.length, b.length), d = lev(a, b);
    return (L >= 6 && d <= 1) || (L >= 10 && d <= 2);
  };
  // rebus hints: level 1 = blanks per letter, level 2 = first letter of each word shown
  const hintMask = (answer, level) => String(answer || '').split(' ').map(w => {
    let first = true;
    return [...w].map(ch => {
      if (!/[a-z0-9]/i.test(ch)) return ch;
      const out = level >= 2 && first ? ch.toUpperCase() : '_';
      first = false; return out;
    }).join('');
  }).join(' ');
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
      const d = `M0 0 L${pt(a0, 98)} A98 98 0 0 1 ${pt(a1, 98)} Z`;
      // player's choice: brushed silver with two twinkling glitter layers
      const glitter = k === 'choice' ? `<path class="wglit wglit-a" d="${d}" fill="url(#we-glit-a)"/><path class="wglit wglit-b" d="${d}" fill="url(#we-glit-b)"/>` : '';
      return `<path class="ws ws${i}" d="${d}"/>${glitter}
        <text class="wt wt${i}" transform="rotate(${i * SECTOR}) translate(0 -60) rotate(-90)" text-anchor="middle" dominant-baseline="central">${text}</text>`;
    }).join('');
    return html(`<div class="wheel-wrap"><div class="wheel-pointer"></div>
      <svg class="wheel" viewBox="-100 -100 200 200"><defs><linearGradient id="we-silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f8"/><stop offset=".3" stop-color="#b9bcc4"/><stop offset=".5" stop-color="#eceef2"/><stop offset=".72" stop-color="#a7abb4"/><stop offset="1" stop-color="#dfe1e6"/></linearGradient><pattern id="we-glit-a" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.9" fill="#fff" opacity="1"/><circle cx="9" cy="11" r="0.6" fill="#fff" opacity="0.7"/><circle cx="15" cy="4" r="0.8" fill="#fff" opacity="0.9"/><circle cx="20" cy="16" r="0.5" fill="#fff" opacity="0.6"/><circle cx="5" cy="19" r="0.7" fill="#fff" opacity="0.8"/><circle cx="12" cy="21" r="0.9" fill="#fff" opacity="0.5"/><circle cx="22" cy="8" r="0.6" fill="#fff" opacity="0.9"/></pattern><pattern id="we-glit-b" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="0.7" fill="#fff" opacity="0.9"/><circle cx="17" cy="12" r="0.8" fill="#fff" opacity="0.6"/><circle cx="3" cy="14" r="0.5" fill="#fff" opacity="0.8"/><circle cx="11" cy="2" r="0.9" fill="#fff" opacity="0.6"/><circle cx="21" cy="22" r="0.6" fill="#fff" opacity="0.9"/><circle cx="14" cy="17" r="0.7" fill="#fff" opacity="0.5"/></pattern></defs><circle r="99.5" class="wrim"/>${parts}<circle r="13" class="whub"/></svg></div>`);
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
    norm, squash, nearly, hintMask, feudMatch, scramble, WHEEL, SECTOR, wheelEl, wheelSet, lockdown };
})();
