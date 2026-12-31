// Shared helpers for the host (laptop) and player (phone) pages.
window.WE = (() => {
  'use strict';

  const PEER_PREFIX = 'white-elephant-party-v1-';
  const PEER_OPTS = { debug: 1 };

  const GAMES = {
    trivia:     { name: 'trivia',       rules: 'answer on your phone. first correct answer wins — one guess each.',
                  groupRules: 'answer on your phone, one guess each. first correct answer gets the point. first to 3 points wins.' },
    unscramble: { name: 'unscramble',   rules: 'unscramble the word and type it in. first correct answer wins.' },
    rebus:      { name: 'rebus',        rules: 'what word or phrase is the picture hinting at? first correct answer wins.' },
    memory:     { name: 'memory match', rules: 'flip cards to find all 10 matching faces. first to clear the board wins.',
                  groupRules: 'flip cards to find all 10 matching faces. everyone gets to finish. fastest time wins.' },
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

  const LOCK = '<svg class="ico-lock" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6.25" y="10.5" width="11.5" height="10.5" rx="2.4"/><path d="M9 10.5V7.5a3 3 0 0 1 6 0v3"/></svg>';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = str => { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; };
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (n, alphabet) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => alphabet[b % alphabet.length]).join('');
  const uid = (n = 10) => rand(n, 'abcdefghijklmnopqrstuvwxyz0123456789');
  const roomCode = () => rand(5, 'BCDFGHJKLMNPQRSTVWXZ');
  const pips = left => `<span class="pips">${[0, 1].map(i => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</span>`;

  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  // 42.3s, 1:05.3
  const clock = ms => { const t = Math.round(ms / 100), m = Math.floor(t / 600), s = (t % 600) / 10; return m ? `${m}:${s.toFixed(1).padStart(4, '0')}` : `${s.toFixed(1)}s`; };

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
  // ── family feud answer matching ──
  // filler words that never decide an answer ("brushing YOUR teeth", "talk TO strangers")
  const STOP = new Set(['a', 'an', 'the', 'some', 'my', 'your', 'his', 'her', 'their', 'its', 'our', 'of', 'to', 'for', 'at', 'in',
    'on', 'with', 'and', 'or', 'this', 'that', 'it', 'them', 'me', 'you', 'i', 'we', 'they', 'from', 'about', 'up', 'out', 'off',
    'just', 'very', 'really', 'lot', 'lots', 'all']);
  const IRREGULAR = { feet: 'foot', teeth: 'tooth', geese: 'goose', mice: 'mouse', lice: 'louse', children: 'child',
    men: 'man', women: 'woman', people: 'person', oxen: 'ox', dice: 'die', knives: 'knife', wives: 'wife', lives: 'life',
    leaves: 'leaf', loaves: 'loaf', halves: 'half', shelves: 'shelf', wolves: 'wolf', calves: 'calf', elves: 'elf',
    scarves: 'scarf', thieves: 'thief', cacti: 'cactus', fungi: 'fungus', octopi: 'octopus',
    // irregular verbs that show up in answers
    slept: 'sleep', overslept: 'oversleep', ate: 'eat', eaten: 'eat', drank: 'drink', stole: 'steal', stolen: 'steal',
    wore: 'wear', worn: 'wear', lying: 'lie', dying: 'die', tying: 'tie', went: 'go', gone: 'go', got: 'get', bought: 'buy',
    brought: 'bring', took: 'take', taken: 'take', threw: 'throw', thrown: 'throw', sang: 'sing', sung: 'sing', ran: 'run',
    made: 'make', did: 'do', done: 'do', had: 'have', said: 'say', told: 'tell', saw: 'see', seen: 'see', left: 'leave', lost: 'lose' };
  // every plausible base form of a word: plurals (cookies → cookie), verbs (brushing → brush, making → make, stopped → stop)
  const stems = w => {
    const out = new Set([w]);
    if (IRREGULAR[w]) out.add(IRREGULAR[w]);
    if (w.length > 4 && w.endsWith('ies')) { out.add(w.slice(0, -3) + 'y'); out.add(w.slice(0, -1)); }
    if (w.length > 4 && w.endsWith('ves')) { out.add(w.slice(0, -3) + 'f'); out.add(w.slice(0, -3) + 'fe'); }
    if (w.length > 3 && w.endsWith('es')) out.add(w.slice(0, -2));
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) out.add(w.slice(0, -1));
    const verb = b => { if (b.length < 2) return; out.add(b); out.add(b + 'e'); if (b.length > 2 && b.at(-1) === b.at(-2)) out.add(b.slice(0, -1)); };
    if (w.length > 4 && w.endsWith('ing')) verb(w.slice(0, -3));
    if (w.length > 4 && w.endsWith('ied')) out.add(w.slice(0, -3) + 'y');
    else if (w.length > 4 && w.endsWith('ed')) { verb(w.slice(0, -2)); out.add(w.slice(0, -1)); }
    return [...out];
  };
  // first halves of compound words that keep the second half's meaning: bath·tub, cup·cake, gold·fish, ear·ring, arm·chair.
  // (deliberately no head·phones, lap·top, back·pack: those mean something else)
  const COMPOUND = ['bath', 'bed', 'cup', 'gold', 'ear', 'fire', 'tooth', 'hair', 'snow', 'rain', 'foot', 'hand', 'arm', 'finger',
    'toe', 'night', 'wine', 'coffee', 'birthday', 'christmas', 'beach', 'winter', 'kitchen', 'office', 'dinner'];
  const splitCompound = w => {
    for (const p of COMPOUND) if (w.length >= p.length + 3 && w.startsWith(p)) return [p, w.slice(p.length)];
    return [w];
  };
  const words = s => { const all = norm(s).split(' ').filter(Boolean), c = all.filter(w => !STOP.has(w)); return c.length ? c : all; };
  // a typo is forgiven in longer words, but never in the first letter (dishes ≠ fishes, shower ≠ flower)
  const close = (a, b) => {
    if (a === b) return true;
    if (!a || !b || a[0] !== b[0]) return false;
    const L = Math.min(a.length, b.length), d = lev(a, b);
    return (L >= 5 && d <= 1) || (L >= 9 && d <= 2);
  };
  const wordEq = (a, b) => { const A = stems(a), B = stems(b); return A.some(x => B.some(y => close(x, y))); };
  // every way of gluing an answer's words back together, using each word's base forms ("bath tub" = "bathtub")
  const glued = ws => {
    let keys = [''];
    for (const w of ws) { keys = keys.flatMap(k => stems(w).map(v => k + v)); if (keys.length > 64) keys = keys.slice(0, 64); }
    return keys;
  };
  // can every word of `small` be paired with a different word of `big`?
  const covers = (small, big) => {
    const used = new Set();
    return small.every(w => { const i = big.findIndex((b, j) => !used.has(j) && wordEq(w, b)); if (i < 0) return false; used.add(i); return true; });
  };
  // 2 = the same answer, 1 = one answer sits inside the other ("phone" in "check my phone", "tub" in "bathtub"), 0 = different
  const feudScore = (x, y) => {
    const a = words(x), b = words(y);
    if (!a.length || !b.length) return 0;
    const ga = glued(a), gb = glued(b);
    if (ga.some(p => gb.some(q => close(p, q)))) return 2;
    if (a.length === b.length && covers(a, b)) return 2;                 // same words, any order: "teeth brushing" = "brush teeth"
    const [sm, bg] = a.length <= b.length ? [a, b] : [b, a];
    if (sm.join('').length < 3) return 0;
    if (covers(sm, bg)) return 1;
    const sa = a.flatMap(splitCompound), sb = b.flatMap(splitCompound);
    const [ss, sl] = sa.length <= sb.length ? [sa, sb] : [sb, sa];
    if (ss.length < sl.length && covers(ss, sl)) return 1;
    return 0;
  };
  const feudMatch = (x, y) => feudScore(x, y) > 0;
  // with a prompt's answer groups (couch = sofa): answers in the same group match, answers that clearly belong to
  // different groups don't (ice ≠ ice cream), and anything else falls back to feudMatch
  const feudGroup = (x, groups) => {
    let best = 0, hit = [];
    (groups || []).forEach((grp, i) => {
      const sc = Math.max(0, ...grp.map(a => feudScore(x, a)));
      if (sc > best) { best = sc; hit = [i]; } else if (sc && sc === best) hit.push(i);
    });
    return hit;
  };
  // how strongly two answers match: 2 same answer / same listed group, 1 one inside the other, 0 different
  const feudStrength = (x, y, groups) => {
    const gx = feudGroup(x, groups), gy = feudGroup(y, groups);
    if (gx.length && gy.length) return gx.some(i => gy.includes(i)) ? 2 : 0;
    return feudScore(x, y);
  };
  const feudSame = (x, y, groups) => feudStrength(x, y, groups) > 0;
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
      // explicit baselines (11px lines, +3.9 ≈ half the x-height) so every browser centres the block on the sector's midline
      const text = lines.map((l, j) => `<tspan x="0" y="${((j - (lines.length - 1) / 2) * 11 + 3.9).toFixed(1)}">${esc(l)}</tspan>`).join('');
      const d = `M0 0 L${pt(a0, 98)} A98 98 0 0 1 ${pt(a1, 98)} Z`;
      return `<path class="ws ws${i}" d="${d}"/>
        <text class="wt wt${i}" transform="rotate(${i * SECTOR}) translate(0 -60) rotate(-90)" text-anchor="middle">${text}</text>`;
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

  return { PEER_PREFIX, PEER_OPTS, GAMES, DIE_ORDER, FACES, LOCK, esc, html, shuffle, uid, roomCode, pips, ord, clock,
    norm, squash, nearly, hintMask, feudMatch, feudScore, feudSame, feudStrength, scramble, WHEEL, SECTOR, wheelEl, wheelSet, lockdown };
})();
