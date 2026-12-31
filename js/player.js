// Player (phone) — renders whatever view the host sends and sends back intents.
(() => {
'use strict';
const { esc, html, GAMES, LOCK, pips } = WE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const qs = new URLSearchParams(location.search);
let room = (qs.get('r') || '').toUpperCase().replace(/[^A-Z]/g, '');
const app = $('#app');

let pid = localStorage.getItem('we-pid');
if (!pid) { pid = 'p-' + WE.uid(12); localStorage.setItem('we-pid', pid); }
const nameKey = () => 'we-name-' + room;
let name = room ? (localStorage.getItem(nameKey()) || '') : '';

let peer = null, conn = null, view = null, retryT = null, openT = null, fails = 0, removed = false;
let curKey = null, ctl = null, wasActive = false;

const send = m => { if (conn && conn.open) { try { conn.send(m); } catch {} } };
const sendG = m => send({ t: 'g', ...m });
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

// ───────────────────────── connection ─────────────────────────
function netState(s) {
  const b = $('#net');
  const txt = { connecting: 'connecting…', lost: 'reconnecting…', nohost: 'can’t reach the TV — retrying…' }[s];
  b.textContent = txt || '';
  b.classList.toggle('show', !!txt && !!view);
}
function connect() {
  if (removed || !room || !name) return;
  netState('connecting');
  if (!view) setScreen('connecting', r => r.append(html(`<div class="p-screen center"><div class="spinner"></div><p class="p-sub conn-msg">joining the game…</p></div>`)));
  if (!peer || peer.destroyed || fails > 4) { fails = 0; makePeer(); return; }
  if (peer.disconnected) { try { peer.reconnect(); } catch { makePeer(); } return; }
  if (peer.open) openConn();
}
function makePeer() {
  try { peer && peer.destroy(); } catch {}
  const p = new Peer(WE.PEER_OPTS);
  peer = p;
  p.on('open', () => { if (peer === p) openConn(); });
  p.on('error', e => {
    if (peer !== p) return;
    console.warn('peer error', e.type);
    if (e.type === 'peer-unavailable') {
      netState('nohost');
      const m = $('.conn-msg'); if (m) m.textContent = 'can’t find that game. is the tv screen open? retrying…';
      scheduleRetry(3000);
    } else scheduleRetry(2500);
  });
  p.on('disconnected', () => { if (peer === p) scheduleRetry(1500); });
}
function openConn() {
  if (conn && conn.open) return;
  try { conn && conn.close(); } catch {}
  const c = peer.connect(WE.PEER_PREFIX + room, { reliable: true });
  conn = c;
  clearTimeout(openT);
  openT = setTimeout(() => { if (conn === c && !c.open) { fails++; scheduleRetry(0); } }, 9000);
  c.on('open', () => {
    if (conn !== c) return;
    clearTimeout(openT); fails = 0; netState('ok');
    c.send({ t: 'hello', pid, name });
  });
  c.on('data', d => { if (conn === c) onData(d); });
  c.on('close', () => { if (conn === c) { netState('lost'); scheduleRetry(1000); } });
  c.on('error', () => { if (conn === c) { fails++; scheduleRetry(1500); } });
}
function scheduleRetry(ms) {
  clearTimeout(retryT);
  retryT = setTimeout(() => { retryT = null; if (conn && conn.open) return; conn = null; connect(); }, ms);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { if (!(conn && conn.open)) scheduleRetry(0); wake(); }
});
setInterval(() => { if (name && room && !removed && !(conn && conn.open) && !retryT) scheduleRetry(0); }, 5000);

function onData(m) {
  if (!m) return;
  if (m.t === 'v' && m.v) { view = m.v; render(); }
  if (m.t === 'removed') {
    removed = true; view = null;
    localStorage.removeItem(nameKey()); name = '';
    const c = conn; conn = null; try { c && c.close(); } catch {}
    setScreen('removed', r => {
      r.append(html(`<div class="p-screen center"><div class="big-emoji">👋</div><h1 class="p-title">you were removed</h1><p class="p-sub">the host removed you from this game.</p><button class="primary xl again">join again</button></div>`));
      $('.again', r).addEventListener('click', () => { removed = false; showJoin(); });
    });
  }
}

let wl = null;
async function wake() { try { if ('wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch {} }

// ───────────────────────── rendering ─────────────────────────
function setScreen(key, build) {
  if (ctl && ctl.destroy) ctl.destroy();
  // drop focus first: iOS Safari leaves a ghost text cursor behind if a focused input is removed
  const fe = document.activeElement;
  if (fe && fe !== document.body && fe.blur) fe.blur();
  window.getSelection && window.getSelection().removeAllRanges();
  app.innerHTML = ''; curKey = key;
  const r = build(app, view);
  ctl = typeof r === 'function' ? { update: r } : (r || {});
}
function render() {
  if (!view) return;
  const d = screenFor(view);
  if (d.key !== curKey) setScreen(d.key, d.build);
  ctl.update && ctl.update(view);
  if (view.isActive && !wasActive) buzz([90, 60, 90]);
  wasActive = view.isActive;
  const w = $('#pwin');
  const gw = view.phase === 'game' && view.game && view.game.winner && (view.game.role === 'a' || view.game.role === 'b') && !['reaction', 'trivia', 'rebus', 'unscramble', 'memory', 'feud'].includes(view.game.type) ? view.game.winner : null;
  if (gw) w.innerHTML = gw.you ? '<div><div class="big-emoji">🏆</div><div>you win!</div></div>' : `<div><div class="big-emoji">😬</div><div>${esc(gw.name)} wins</div></div>`;
  w.classList.toggle('show', !!gw);
}

function screenFor(v) {
  const ph = v.phase, gm = v.game, st = v.steal;
  if (ph === 'lobby') return { key: 'lobby', build: sLobby };
  if (ph === 'choose' && v.isActive) return { key: 'choose', build: sChoose };
  if (ph === 'record' && v.isActive) return { key: 'opening', build: sOpening };
  if (ph === 'pick' && v.isActive) return { key: 'pick', build: sPick };
  if (ph === 'die' && st && st.role === 'a') return { key: 'die', build: sDie };   // only the spinner gets the wheel
  if ((ph === 'intro' || ph === 'countdown') && gm && gm.role) return { key: 'ready-' + gm.type, build: sReady };
  if (ph === 'game' && gm && gm.role && PG[gm.type] && (gm.role !== 'aud' || gm.type === 'feud'))
    return { key: `g-${gm.type}-${gm.round}`, build: PG[gm.type] };
  if (ph === 'result' && st && st.role) return { key: 'result', build: sResult };
  if (ph === 'over') return { key: 'over', build: sOver };
  return { key: 'watch', build: sWatch };
}

const giftCard = g => `<div class="mygift ${g && g.locked ? 'locked' : ''}">
  <div class="mg-label">your gift</div>
  <div class="mg-name">${g ? esc(g.name) : '<span class="muted">nothing yet</span>'}</div>
  ${g ? `<div class="mg-meta">${g.from ? `from ${esc(g.from)} · ` : ''}${g.locked ? `${LOCK} locked` : pips(g.left)}</div>` : ''}</div>`;
const rebusHtml = it => !it ? '' : it.image
  ? `<div class="rebus"><img src="${esc(it.image)}" alt=""></div>`
  : `<div class="rebus text"><pre>${esc(it.text || '')}</pre></div>`;
const tilesHtml = s => `<div class="tiles">${[...s].map(ch => ch === ' ' ? '<span class="tile-gap"></span>' : `<span class="tile">${esc(ch)}</span>`).join('')}</div>`;
// Keep the keyboard up when tapping a submit button.
const keepFocus = btn => btn && btn.addEventListener('pointerdown', e => e.preventDefault());

function sJoinBuild(r) {
  r.append(html(`<div class="p-screen p-join">
    <div class="p-mid"><h1 class="p-title">white elephant</h1>
    <form class="p-form">
      ${room ? '' : '<input name="room" placeholder="room code" maxlength="5" autocapitalize="characters" autocomplete="off" required>'}
      <input name="nm" placeholder="your name" maxlength="24" autocomplete="given-name" required value="${esc(name)}">
      <button class="primary xl">join game</button>
    </form></div></div>`));
  const f = $('form', r);
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (f.room) room = f.room.value.toUpperCase().replace(/[^A-Z]/g, '');
    const n = f.nm.value.trim().slice(0, 24);
    if (!room || !n) return;
    name = n; localStorage.setItem(nameKey(), name);
    if (!qs.get('r')) history.replaceState(null, '', '?r=' + room);
    wake();
    if (conn && conn.open) { send({ t: 'hello', pid, name }); curKey = null; render(); }
    else connect();
  });
}
function showJoin() { setScreen('join', sJoinBuild); }

function sLobby(r) {
  r.append(html(`<div class="p-screen center"><div class="p-mid">
    <div class="p-eyebrow">you’re in</div><h1 class="p-title me-name"></h1>
    <button class="link rename">change name</button></div></div>`));
  $('.rename', r).addEventListener('click', showJoin);
  return v => { $('.me-name', r).textContent = v.me.name; };
}

function sWatch(r) {
  r.append(html(`<div class="p-screen"><div class="p-top"><span class="p-me"></span></div>
    <div class="p-mid"><div class="p-status"></div></div><div class="p-giftwrap"></div></div>`));
  return v => {
    $('.p-me', r).textContent = v.me.name;
    // gift name in yellow, like the TV
    const st = esc(v.status || ''), gn = v.statusGift ? esc(v.statusGift) : '';
    const i = gn ? st.lastIndexOf(gn) : -1;
    $('.p-status', r).innerHTML = i < 0 ? st : `${st.slice(0, i)}<b class="hl">${gn}</b>${st.slice(i + gn.length)}`;
    const h = giftCard(v.me.gift), w = $('.p-giftwrap', r);
    if (w._h !== h) { w.innerHTML = h; w._h = h; }
  };
}

function sChoose(r, v) {
  r.append(html(`<div class="p-screen p-turn">
    <h1 class="p-title">your turn</h1><p class="p-notice"></p>
    <div class="turn-btns">
      <button class="turn-btn open"><span class="ico ico-gift"></span><span>open a new gift</span></button>
      <button class="turn-btn steal"><span class="ico ico-devil"></span><span>steal a gift</span></button>
    </div></div>`));
  $('.open', r).addEventListener('click', e => { e.currentTarget.disabled = true; send({ t: 'open' }); });
  $('.steal', r).addEventListener('click', e => { e.currentTarget.disabled = true; send({ t: 'steal' }); });
  return v => {
    $('.steal', r).disabled = !v.canSteal;
    $('.p-notice', r).textContent = v.notice || '';
  };
}

function sOpening(r) {
  r.append(html(`<div class="p-screen center"><div class="p-mid">
    <h1 class="p-title">pick a gift</h1><p class="p-notice"></p></div><button class="ghost back">back</button></div>`));
  $('.back', r).addEventListener('click', () => send({ t: 'back' }));
  return v => { $('.p-notice', r).textContent = v.notice || ''; $('.back', r).classList.toggle('hidden', !v.canBack); };
}

function sPick(r) {
  r.append(html(`<div class="p-screen"><div class="p-eyebrow">steal a gift</div><h2 class="p-h2">steal from…</h2>
    <div class="p-list"></div><button class="ghost back">back</button></div>`));
  $('.p-list', r).addEventListener('click', e => {
    const b = e.target.closest('.p-opt'); if (!b || b.disabled) return;
    $$('.p-opt', r).forEach(x => x.disabled = true);
    send({ t: 'victim', id: b.dataset.id });
  });
  $('.back', r).addEventListener('click', () => send({ t: 'back' }));
  return v => {
    const h = (v.options || []).map(o => `<button class="p-opt ${o.locked ? 'locked' : ''}" data-id="${esc(o.id)}" ${o.locked || o.blocked ? 'disabled' : ''}>
      <div class="po-name">${esc(o.name)}</div><div class="po-gift">${esc(o.gift)}</div>
      <div class="po-meta">${o.locked ? `${LOCK} locked` : o.blocked ? 'just stolen' : pips(o.left)}</div></button>`).join('');
    const el = $('.p-list', r);
    if (el._h !== h) { el.innerHTML = h; el._h = h; }
  };
}

function sDie(r, v) {
  const st = v.steal;
  r.append(html(`<div class="p-screen center">
    <div class="p-eyebrow">stealing <b class="hl">${esc(st.gift)}</b> from ${esc(st.b)}</div>
    <div class="p-mid die-zone"><div class="die-holder"></div><div class="p-die-cap"></div></div>
    <div class="p-pick-game hidden">${WE.WHEEL.filter(k => k !== 'choice').map(k => `<button class="pg-btn pg-${k}" data-g="${k}">${esc(GAMES[k].name)}</button>`).join('')}</div></div>`));
  const wheel = WE.wheelEl(); wheel.classList.add('wheel-sm');
  $('.die-holder', r).append(wheel);
  WE.wheelSet(wheel, 0, null);
  let last = -1, sent = false, picked = false;
  const zone = $('.die-zone', r), pickEl = $('.p-pick-game', r);
  zone.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (st.role !== 'a' || sent || !zone.classList.contains('ready')) return;
    sent = true; zone.classList.remove('ready'); buzz(30);
    send({ t: 'roll' });
  });
  pickEl.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b || b.disabled || picked) return;
    picked = true; b.classList.add('picked'); $$('.pg-btn', r).forEach(x => x.disabled = true);
    send({ t: 'pick', g: b.dataset.g });
  });
  if (st.role === 'b') buzz([200]);
  return v => {
    const d = v.die || {};
    if (d.rollId !== last) { last = d.rollId; requestAnimationFrame(() => WE.wheelSet(wheel, d.rollId, d.face, d.jitter)); }
    const landed = d.face != null && !d.rolling, k = WE.WHEEL[d.face];
    const canRoll = v.steal.role === 'a' && !sent && !d.rolling && d.face == null;
    const choosing = v.steal.role === 'a' && d.choosing;
    zone.classList.toggle('ready', canRoll);
    r.querySelector('.p-screen').classList.toggle('choosing', choosing);
    pickEl.classList.toggle('hidden', !choosing);
    if (choosing && !picked) $$('.pg-btn', r).forEach(b => { b.disabled = !(d.allowed || []).includes(b.dataset.g); });
    $('.p-die-cap', r).innerHTML = d.rolling ? 'spinning…'
      : d.picked ? esc(GAMES[d.picked].name)
      : d.choosing ? (v.steal.role === 'a' ? 'your choice' : `${esc(v.steal.a)} is choosing`)
      : landed ? esc(GAMES[k].name) : canRoll ? 'tap to spin' : '';
  };
}

function sReady(r, v) {
  const info = GAMES[v.game.type];
  const roleTxt = v.game.role === 'a' ? `stealing <b class="hl">${esc(v.steal.gift)}</b> from ${esc(v.steal.b)}`
    : v.game.role === 'b' ? `defending <b class="hl">${esc(v.steal.gift)}</b> from ${esc(v.steal.a)}`
    : v.game.role === 'p' ? (v.game.type === 'reaction' ? 'fastest tap wins' : 'everyone plays at once')
    : 'audience';
  r.append(html(`<div class="p-screen center"><div class="p-mid">
    <h1 class="p-title">${esc(info.name)}</h1>
    <p class="p-sub">${esc((v.game.role === 'p' && info.groupRules) || info.rules)}</p><p class="p-role">${roleTxt}</p></div>
    <div class="p-ready-wrap">${v.game.role !== 'aud' ? '<button class="primary xl p-ready">ready</button>' : ''}
    <p class="p-sub p-wait"></p></div>
    <div class="p-count"></div></div>`));
  const btn = $('.p-ready', r);
  let sent = false;
  if (btn) btn.addEventListener('click', () => { if (sent) return; sent = true; buzz(30); send({ t: 'ready' }); btn.disabled = true; btn.textContent = 'ready ✓'; });
  return v => {
    const rd = v.game.ready || {}, counting = !!v.count, role = v.game.role;
    if (btn) {
      if (rd.me && !sent) { sent = true; btn.disabled = true; btn.textContent = 'ready ✓'; }
      btn.classList.toggle('hidden', counting);
    }
    const other = role === 'a' ? v.steal.b : v.steal.a, otherReady = role === 'a' ? rd.b : rd.a;
    $('.p-wait', r).textContent = counting ? ''
      : role === 'p' ? (rd.me && v.game.waiting ? `waiting for ${v.game.waiting} more` : '')
      : (role === 'a' || role === 'b') ? (rd.me && !otherReady ? `waiting for ${other}` : '')
      : `waiting for ${[!rd.a && v.steal.a, !rd.b && v.steal.b].filter(Boolean).join(' & ') || 'start'}`;
    const c = $('.p-count', r);
    const n = v.count ? String(v.count) : '';
    if (c.textContent !== n) { c.textContent = n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  };
}

function sResult(r) {
  r.append(html(`<div class="p-screen center"><div class="p-mid"><div class="big-emoji res-e"></div><h1 class="p-title res-t"></h1><p class="p-sub res-s"></p></div></div>`));
  return v => {
    const res = v.result || {}, st = v.steal, won = res.you, role = st.role;
    if (won) buzz([60, 40, 60, 40, 120]);
    $('.res-e', r).textContent = won ? '🎉' : '😬';
    $('.res-t', r).textContent = won ? 'you win!' : 'you lose';
    $('.res-s', r).textContent = won
      ? st.gift
      : (role === 'a' ? `${st.b} keeps the ${st.gift}` : `${st.a} took the ${st.gift}`);
  };
}

function sOver(r) {
  r.append(html(`<div class="p-screen"><div class="p-mid center"><div class="big-emoji">🎄</div><h1 class="p-title">that’s a wrap!</h1></div><div class="p-giftwrap"></div></div>`));
  return v => { $('.p-giftwrap', r).innerHTML = giftCard(v.me.gift); };
}

// ───────────────────────── mini-games (phone side) ─────────────────────────
const PG = {};

PG.trivia = (r, v) => {
  const g = v.game;
  r.append(html(`<div class="p-screen p-game"><div class="p-eyebrow">trivia${g.target ? ' · <span class="p-points"></span>' : ''}</div><h2 class="p-q">${esc(g.q)}</h2>
    ${g.choices ? `<div class="p-choices">${g.choices.map((c, i) => `<button class="p-choice" data-i="${i}"><b>${'ABCDEF'[i]}</b><span>${esc(c)}</span></button>`).join('')}</div>`
      : `<form class="p-form"><input name="a" placeholder="your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="primary xl">submit</button></form>`}
    <div class="p-feedback"></div></div>`));
  let sent = false;
  if (g.choices) {
    $('.p-choices', r).addEventListener('click', e => {
      const b = e.target.closest('.p-choice'); if (!b || sent) return;
      sent = true; b.classList.add('picked'); $$('.p-choice', r).forEach(x => x.disabled = true);
      sendG({ k: 'answer', v: +b.dataset.i });
    });
  } else {
    const f = $('form', r); keepFocus($('button', f));
    f.addEventListener('submit', e => { e.preventDefault(); const a = f.a.value.trim(); if (!a || sent) return; sent = true; f.a.disabled = true; sendG({ k: 'answer', v: a }); });
  }
  return v => {
    const g = v.game, fb = $('.p-feedback', r);
    if (g.choices) {
      $$('.p-choice', r).forEach(b => {
        const i = +b.dataset.i;
        if (g.mine) b.disabled = true;
        b.classList.toggle('picked', !!g.mine && g.mine.v === i);
        b.classList.toggle('correct', g.correct === i);
      });
    }
    if (g.target) {   // group: points over several questions
      $('.p-points', r).textContent = `${g.score} of ${g.target} points`;
      const over = g.stage === 'reveal' || g.winner, mineOk = g.point && g.point.you;
      $$('.p-choice', r).forEach(b => { if (over) b.disabled = true; });
      fb.textContent = g.winner ? (g.winner.you ? 'you win!' : `${g.winner.name} wins`)
        : mineOk ? '✓ correct! +1' : g.point ? `${g.point.name} got it first`
        : over ? (g.mine ? '✗ wrong' : 'time’s up') : g.mine ? '✗ wrong' : '';
      const good = g.winner ? g.winner.you : mineOk;
      fb.classList.toggle('good', !!good); fb.classList.toggle('bad', !good);
      return;
    }
    const other = g.winner && !g.winner.you ? g.winner.name : '';
    if (g.choices && g.winner) $$('.p-choice', r).forEach(b => { b.disabled = true; });
    if (!g.choices && g.winner) { const i = $('input', r); if (i) i.disabled = true; }
    fb.textContent = g.mine && g.mine.ok ? '✓ correct!'
      : other ? `${other} got it first${!g.choices && g.correct ? ` — “${g.correct}”` : ''}`
      : !g.mine ? '' : g.stage === 'reveal' ? `✗ wrong${!g.choices && g.correct ? ` — it was “${g.correct}”` : ''}` : '✗ wrong';
    fb.classList.toggle('bad', !!other || !!(g.mine && !g.mine.ok));
    fb.classList.toggle('good', !!(g.mine && g.mine.ok));
  };
};

function racePG(kind) {
  return (r, v) => {
    const g = v.game;
    r.append(html(`<div class="p-screen p-game"><div class="p-eyebrow">${GAMES[kind].name}</div>
      ${kind === 'unscramble' ? tilesHtml(g.scr) : rebusHtml(g.rebus) + '<div class="p-hint"></div>'}
      <form class="p-form"><input name="a" placeholder="type your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="primary xl">submit</button></form>
      ${kind === 'rebus' ? '<div class="p-skip-wrap hidden"><button type="button" class="xl p-skip">skip</button><p class="p-sub p-skip-note"></p></div>' : ''}
      <div class="p-feedback"></div></div>`));
    const f = $('form', r); keepFocus($('button', f));
    const skipBtn = $('.p-skip', r);
    if (skipBtn) skipBtn.addEventListener('click', () => { if (skipBtn.disabled) return; skipBtn.disabled = true; skipBtn.textContent = 'skipped'; buzz(30); sendG({ k: 'skip' }); });
    let lastWrong = g.wrong || 0;
    f.addEventListener('submit', e => { e.preventDefault(); const a = f.a.value.trim(); if (a) sendG({ k: 'guess', v: a }); });
    // grey out a tile for each letter already typed
    const markTiles = () => {
      if (kind !== 'unscramble') return;
      const left = [...f.a.value.toUpperCase().replace(/[^A-Z0-9]/g, '')];
      $$('.tile', r).forEach(t => {
        const i = left.indexOf(t.textContent.toUpperCase());
        t.classList.toggle('used', i >= 0);
        if (i >= 0) left.splice(i, 1);
      });
    };
    f.a.addEventListener('input', markTiles);
    return v => {
      const g = v.game;
      if (kind === 'rebus') {
        $('.p-hint', r).textContent = g.reveal ? '' : g.mask || '';
        const wrap = $('.p-skip-wrap', r);
        wrap.classList.toggle('hidden', !(g.hint >= 3) || !!g.winner || !!g.reveal);
        if (g.skipped) { skipBtn.disabled = true; skipBtn.textContent = 'skipped'; }
        $('.p-skip-note', r).textContent = g.skips ? (g.skips.n ? `${g.skips.n} of ${g.skips.of} want to skip` : '')
          : g.otherSkipped && !g.skipped ? 'the other player wants to skip' : '';
        if (g.reveal) {
          f.a.disabled = true;
          const fb = $('.p-feedback', r);
          fb.classList.remove('wrong-fade', 'bad'); fb.classList.add('good');
          fb.textContent = g.reveal;
        }
      }
      if ((g.wrong || 0) > lastWrong) {
        lastWrong = g.wrong; f.a.value = ''; markTiles();
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
        const fb = $('.p-feedback', r);
        fb.textContent = 'wrong'; fb.classList.remove('wrong-fade'); void fb.offsetWidth; fb.classList.add('wrong-fade');
        buzz(80);
      }
      if (g.winner) {
        f.a.disabled = true;
        {
          const fb = $('.p-feedback', r);
          fb.classList.remove('wrong-fade');
          fb.textContent = g.winner.you ? '✓ correct!' : `${g.winner.name} got it first`;
          fb.classList.toggle('good', g.winner.you); fb.classList.toggle('bad', !g.winner.you);
        }
      }
    };
  };
}
PG.unscramble = racePG('unscramble');
PG.rebus = racePG('rebus');

PG.memory = (r, v) => {
  const deck = v.game.deck || [];
  r.append(html(`<div class="p-screen p-game mem"><div class="p-head"><span class="p-eyebrow">memory match</span><span class="mem-count">0 / 10</span></div>
    <div class="mgrid phone">${deck.map((e, i) => `<button class="mcell" data-i="${i}"><span class="em">${e}</span></button>`).join('')}</div>
    <div class="p-feedback"></div></div>`));
  let rev = [], mat = [], moves = 0, busy = false, done = false;
  const grid = $('.mgrid', r), cells = $$('.mcell', r);
  const sync = () => sendG({ k: 'mem', rev, mat, moves });
  grid.addEventListener('pointerdown', e => {
    const c = e.target.closest('.mcell');
    if (!c || busy || done) return;
    e.preventDefault();
    const i = +c.dataset.i;
    if (rev.includes(i) || mat.includes(i)) return;
    rev.push(i); c.classList.add('up');
    if (rev.length === 2) {
      moves++;
      const [x, y] = rev;
      if (deck[x] === deck[y]) {
        mat.push(x, y); rev = [];
        cells[x].classList.add('matched'); cells[y].classList.add('matched');
        $('.mem-count', r).textContent = `${mat.length / 2} / 10`;
        if (mat.length === 20) { done = true; buzz([50, 30, 50]); }
      } else {
        busy = true;
        setTimeout(() => { cells[x].classList.remove('up'); cells[y].classList.remove('up'); rev = []; busy = false; sync(); }, 650);
      }
    }
    sync();
  });
  return v => {
    const w = v.game.winner, g = v.game;
    if (g.of) {   // group: everyone plays on until they finish
      if (!w && g.time == null) return;
      done = true;
      const mine = g.time != null ? `${WE.ord(g.place)} of ${g.of} · ${WE.clock(g.time)}` : `${WE.ord(g.place)} of ${g.of}`;
      const fb = $('.p-feedback', r);
      fb.textContent = w ? (w.you ? `✓ you won · ${mine}` : `${mine} · ${w.name} won`) : `✓ done! ${mine}`;
      fb.classList.toggle('good', !w || w.you); fb.classList.toggle('bad', !!w && !w.you);
      return;
    }
    if (!w) return;
    done = true;
    const fb = $('.p-feedback', r);
    fb.textContent = w.you ? '✓ you won' : `${w.name} won`;
    fb.classList.toggle('good', w.you); fb.classList.toggle('bad', !w.you);
  };
};

PG.feud = (r, v) => {
  const g = v.game;
  r.append(html(`<div class="p-screen p-game"><div class="p-eyebrow">family feud</div>
    <h2 class="p-q">${esc(g.prompt)}</h2>
    <div class="p-timer"><div class="pt-bar"><i></i></div><span class="pt-num">30</span></div>
    <form class="p-form"><input name="a" placeholder="your answer" maxlength="60" autocomplete="off" autocorrect="on" enterkeyhint="done"><button class="primary xl">lock it in</button></form>
    <div class="p-locked hidden"><div class="pl-label">${LOCK} locked in</div><div class="pl-ans"></div></div>
    <div class="p-feedback"></div></div>`));
  const f = $('form', r);
  let deadline = Date.now() + (g.remain || 0), locked = false, dT = null, seenReject = g.rejected || 0;
  f.a.addEventListener('input', () => { clearTimeout(dT); dT = setTimeout(() => sendG({ k: 'draft', v: f.a.value }), 300); });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const a = f.a.value.trim(); if (!a || locked) return;
    locked = true; sendG({ k: 'lock', v: a }); showLocked(a);
  });
  const showLocked = a => { f.classList.add('hidden'); $('.p-locked', r).classList.remove('hidden'); $('.pl-ans', r).textContent = a; f.a.blur(); };
  const tick = () => {
    const left = Math.max(0, deadline - Date.now());
    $('.pt-num', r).textContent = Math.ceil(left / 1000);
    $('.pt-bar i', r).style.transform = `scaleX(${left / 30000})`;
    $('.p-timer', r).classList.toggle('urgent', left < 10000);
    if (left <= 0 && !locked) { f.a.disabled = true; $('button', f).disabled = true; }
  };
  const iv = setInterval(tick, 200); tick();
  return {
    destroy() { clearInterval(iv); clearTimeout(dT); },
    update(v) {
      const g = v.game;
      if (g.stage === 'answer') deadline = Date.now() + g.remain;
      if ((g.rejected || 0) > seenReject) {
        // the other player already locked in this answer: unlock and try again
        seenReject = g.rejected; locked = false;
        f.classList.remove('hidden'); $('.p-locked', r).classList.add('hidden');
        const fb = $('.p-feedback', r);
        fb.textContent = 'already taken — try another'; fb.classList.remove('good', 'wrong-fade'); fb.classList.add('bad');
        void fb.offsetWidth; fb.classList.add('wrong-fade');
        f.a.select(); buzz([40, 60, 40]);
      }
      if (g.mine && g.mine.locked && !locked) { locked = true; showLocked(g.mine.text); }
      if (g.stage !== 'answer') {
        deadline = 0; f.classList.add('hidden'); $('.p-timer', r).classList.add('hidden');
        const w = v.game.winner, fb = $('.p-feedback', r);
        fb.textContent = !w ? 'watch the tv' : w.you ? '✓ you won' : `${w.name} won`;
        fb.classList.toggle('good', !!(w && w.you)); fb.classList.toggle('bad', !!(w && !w.you));
        if (!locked && g.mine && g.mine.text) { $('.p-locked', r).classList.remove('hidden'); $('.pl-ans', r).textContent = g.voided ? 'already taken' : g.mine.text; }
      }
      tick();
    },
  };
};

PG.reaction = (r, v) => {
  r.append(html(`<div class="rpad"><div class="rp-big">ready</div><div class="rp-sub">tap when green</div></div>`));
  const pad = $('.rpad', r);
  let local = 'wait', t0 = 0, greenT = null, scheduled = false, tapped = false;
  const set = (cls, big, sub) => { pad.className = 'rpad ' + cls; $('.rp-big', pad).textContent = big; if (sub != null) $('.rp-sub', pad).textContent = sub; };
  const goGreen = () => {
    if (tapped) return;
    local = 'green'; set('green', 'TAP', '');
    t0 = performance.now(); buzz(30);
  };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (tapped) return;
    if (local === 'red') { tapped = true; clearTimeout(greenT); set('early', 'too early!', ''); sendG({ k: 'tap', early: true }); }
    else if (local === 'green') { tapped = true; const ms = Math.round(performance.now() - t0); set('tapped', `${ms} ms`, ''); sendG({ k: 'tap', ms }); }
  });
  return {
    destroy() { clearTimeout(greenT); },
    update(v) {
      const g = v.game;
      if (g.stage === 'ready' && local === 'wait') set('ready', 'ready', 'tap when green');
      if (g.stage === 'set' && local === 'wait') set('ready', 'set');
      if ((g.stage === 'red' || g.stage === 'green') && !scheduled && g.greenAt) {
        scheduled = true;
        if (!tapped) { local = 'red'; set('red', 'wait', ''); }
        const localGreen = g.greenAt + (Date.now() - v.now);   // host clock → local clock
        greenT = setTimeout(goGreen, Math.max(0, localGreen - Date.now()));
      }
      if (g.stage === 'done' && g.of) {   // group game: show where you came
        clearTimeout(greenT); tapped = true;   // ignore taps on the results
        set('done', g.winner ? (g.winner.you ? 'you win!' : `${g.winner.name} wins`) : 'tie — again!',
          g.mine === 'early' ? 'too early' : g.place ? `${g.mine} ms   ·   ${WE.ord(g.place)} of ${g.of}` : g.mine == null ? '' : 'no tap');
      } else if (g.stage === 'done' && g.res) {
        clearTimeout(greenT); tapped = true;   // ignore taps on the results
        const fmt = x => x.r === 'early' ? 'too early' : x.r == null ? '—' : x.r >= 9999 ? 'no tap' : `${x.r} ms`;
        set('done', g.winner ? (g.winner.you ? 'you win!' : `${g.winner.name} wins`) : 'tie — again!', g.res.map(x => `${x.name}: ${fmt(x)}`).join('   ·   '));
      }
    },
  };
};

const RPS = [['r', '✊', 'rock'], ['p', '✋', 'paper'], ['s', '✌️', 'scissors']];
PG.rps = r => {
  r.append(html(`<div class="p-screen p-game center"><div class="p-eyebrow">rock · paper · scissors</div>
    <div class="rps-row">${RPS.map(([k, e, n]) => `<button class="rps-btn" data-k="${k}"><span class="re">${e}</span><span>${n}</span></button>`).join('')}</div>
    <div class="p-feedback"></div></div>`));
  let sent = false;
  $('.rps-row', r).addEventListener('click', e => {
    const b = e.target.closest('.rps-btn'); if (!b || sent) return;
    sent = true; b.classList.add('picked'); $$('.rps-btn', r).forEach(x => x.disabled = true);
    sendG({ k: 'rps', v: b.dataset.k });
  });
  return v => {
    const g = v.game, em = k => (RPS.find(x => x[0] === k) || [])[1] || '?';
    $$('.rps-btn', r).forEach(b => { if (g.mine) b.disabled = true; b.classList.toggle('picked', g.mine === b.dataset.k); });
    $('.p-feedback', r).textContent = g.stage === 'show' ? `you ${em(g.mine)}  vs  ${em(g.opp)}${g.mine === g.opp ? ' — tie! again…' : ''}` : g.mine ? 'locked in' : '';
  };
};

// ───────────────────────── boot ─────────────────────────
WE.lockdown();
if (typeof Peer === 'undefined') {
  setScreen('err', r => r.append(html('<div class="p-screen center"><h1 class="p-title">can’t connect</h1><p class="p-sub">couldn’t load the connection library. check your internet and reload.</p></div>')));
} else if (!room || !name) showJoin();
else connect();
})();
