// Host (laptop / TV) — owns the whole game state. Phones send intents; host broadcasts views.
(() => {
'use strict';
const { esc, html, GAMES, DIE_ORDER, LOCK, pips } = WE;
const C = window.CONTENT || {};
const SAVE_PREFIX = 'we-host:';
const TTL = 12 * 60 * 60 * 1000;   // a saved game survives refreshes for 12 hours after its last change
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let S = null;                 // game state (persisted)
let peer = null, peerGen = 0, peerOpen = false, everOpen = false;
const conns = new Map();      // pid -> DataConnection
let timers = [];
let history = [];

const later = (ms, fn) => { const id = setTimeout(() => { timers = timers.filter(t => t !== id); fn(); }, ms); timers.push(id); return id; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ───────────────────────── lookups ─────────────────────────
const P = id => S.players.find(p => p.id === id);
const G = id => S.gifts.find(g => g.id === id);
const giftOf = p => (p && p.giftId) ? G(p.giftId) : null;
const nm = id => (P(id) || {}).name || '?';
const isLocked = g => g.steals >= 2;
const canSteal = g => !!g && !isLocked(g) && g.id !== S.blocked;
const online = id => { const c = conns.get(id); return !!(c && c.open); };
const stealTargets = () => S.players.filter(p => p.id !== S.active && p.giftId && G(p.giftId));
const anyStealable = () => stealTargets().some(p => canSteal(G(p.giftId)));
// normally the stealer and the defender; some arcade games can have a whole group
const contestants = g => g.group || [g.a, g.b];
const isContestant = pid => !!S.game && contestants(S.game).includes(pid);
// who brought a gift (older saves only stored the name)
const giverOf = g => g.fromId || ((S.players.find(p => p.name === g.from) || {}).id) || null;
const broughtOpened = pid => S.gifts.some(g => giverOf(g) === pid);
const giftPub = g => ({ name: g.name, from: g.from, left: Math.max(0, 2 - g.steals), locked: isLocked(g) });

function fresh(room, players = []) {
  return { v: 1, room, phase: 'lobby', players, gifts: [], order: [], active: null, blocked: null, chain: false,
    revealPid: null, lastGift: null, steal: null, die: null, game: null, result: null, count: 0, notice: '', used: {}, sel: [] };
}

// ───────────────────────── persistence / commit ─────────────────────────
const save = () => { try { S.savedAt = Date.now(); localStorage.setItem(SAVE_PREFIX + S.room, JSON.stringify(S)); } catch {} };
const load = room => {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_PREFIX + room));
    return s && s.v === 1 && s.room === room && Date.now() - (s.savedAt || 0) < TTL ? s : null;
  } catch { return null; }
};
function purgeExpired() {
  try {
    localStorage.removeItem('we-host-v1');
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith(SAVE_PREFIX)) continue;
      let ok = false;
      try { ok = Date.now() - (JSON.parse(localStorage.getItem(k)).savedAt || 0) < TTL; } catch {}
      if (!ok) localStorage.removeItem(k);
    }
  } catch {}
}
let pending = false;
function commit() { if (pending) return; pending = true; setTimeout(flush, 0); }
function flush() { pending = false; save(); render(); broadcast(); }
function checkpoint() { history.push(JSON.stringify(S)); if (history.length > 50) history.shift(); }
function undo() {
  if (!history.length) return toast('nothing to undo');
  clearTimers();
  const used = S.used;   // undo never brings back questions/puzzles already shown
  S = JSON.parse(history.pop());
  S.used = used;
  resume();
  commit();
  toast('undone');
}

// ───────────────────────── networking ─────────────────────────
function connectPeer() {
  const gen = ++peerGen;
  try { peer && peer.destroy(); } catch {}
  peerOpen = false; renderTop();
  const p = new Peer(WE.PEER_PREFIX + S.room, WE.PEER_OPTS);
  peer = p;
  p.on('open', () => { if (gen !== peerGen) return; peerOpen = true; renderTop(); });
  p.on('connection', conn => {
    if (gen !== peerGen) return;
    conn.on('data', d => { try { handle(conn, d); } catch (e) { console.error(e); } });
    conn.on('close', () => dropConn(conn));
    conn.on('error', () => dropConn(conn));
  });
  p.on('disconnected', () => {
    if (gen !== peerGen) return;
    peerOpen = false; renderTop();
    setTimeout(() => { if (gen === peerGen && !p.destroyed) { try { p.reconnect(); } catch { connectPeer(); } } }, 1500);
  });
  p.on('error', err => {
    if (gen !== peerGen) return;
    console.warn('peer error:', err.type, err);
    if (!['network', 'server-error', 'socket-error', 'socket-closed', 'unavailable-id', 'disconnected', 'browser-incompatible'].includes(err.type)) return;
    if (err.type === 'unavailable-id') toast('reclaiming the room — one moment…');
    peerOpen = false; renderTop();
    setTimeout(() => { if (gen === peerGen) connectPeer(); }, 3000);
  });
}
function dropConn(conn) {
  if (conn.pid && conns.get(conn.pid) === conn) { conns.delete(conn.pid); commit(); }
}
function broadcast() {
  for (const [pid, c] of conns) {
    if (!c.open) continue;
    try { c.send({ t: 'v', v: viewFor(pid) }); } catch (e) { console.warn(e); }
  }
}
function uniqueName(name, pid) {
  let n = name, i = 2;
  while (S.players.some(p => p.id !== pid && p.name.toLowerCase() === n.toLowerCase())) n = `${name} ${i++}`;
  return n;
}
function insertLate(p) {
  // Put a late arrival at a random spot among the players who haven't been revealed yet.
  let start = 0;
  S.order.forEach((id, i) => { const q = P(id); if (q && (q.revealed || id === S.revealPid || id === S.active)) start = i + 1; });
  const pos = start + Math.floor(Math.random() * (S.order.length - start + 1));
  S.order.splice(pos, 0, p.id);
}

function handle(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'hello') {
    const pid = String(m.pid || '').slice(0, 40);
    if (!pid) return;
    const name = String(m.name || '').trim().slice(0, 24) || 'Player';
    let p = P(pid);
    if (!p) {
      p = { id: pid, name: uniqueName(name, pid), revealed: false, giftId: null };
      S.players.push(p);
      if (S.phase !== 'lobby') insertLate(p);
    } else if (p.name !== name) {
      p.name = uniqueName(name, pid);
    }
    const old = conns.get(pid);
    if (old && old !== conn) { old.pid = null; try { old.close(); } catch {} }
    conn.pid = pid;
    conns.set(pid, conn);
    commit();
    return;
  }
  const pid = conn.pid;
  if (!pid || !P(pid)) return;
  switch (m.t) {
    case 'open':   if (pid === S.active) chooseOpen(); break;
    case 'steal':  if (pid === S.active) chooseSteal(); break;
    case 'back':   if (pid === S.active) backToChoose(); break;
    case 'victim': if (pid === S.active) pickVictim(String(m.id)); break;
    case 'roll':   if (S.steal && pid === S.steal.stealer) rollDie(); break;
    case 'pick':   if (S.steal && pid === S.steal.stealer) pickGame(String(m.g)); break;
    case 'ready':  markReady(pid); break;
    case 'g':      if (S.phase === 'game' && S.game && HG[S.game.type]) HG[S.game.type].msg(S.game, pid, m); break;
  }
}

// the gift name inside the status line, so phones can colour it like the TV does
function statusGift() {
  if (S.steal && ['die', 'intro', 'countdown', 'game', 'result'].includes(S.phase)) return (G(S.steal.gift) || {}).name || '';
  if (S.phase === 'opened') return (G(S.lastGift) || {}).name || '';
  return '';
}
function statusLine() {
  const a = S.active ? nm(S.active) : '';
  const st = S.steal, gname = st ? (G(st.gift) || {}).name : '';
  switch (S.phase) {
    case 'lobby': return 'you’re in! waiting for the host to start.';
    case 'shuffle': return 'shuffling the turn order…';
    case 'reveal': return 'who’s up next?';
    case 'choose': return `${a} is deciding…`;
    case 'record': return `${a} is opening a gift`;
    case 'opened': { const g = G(S.lastGift); return g ? `${a} opened ${g.name}` : ''; }
    case 'pick': return `${a} is about to steal…`;
    case 'die': return `${nm(st.stealer)} is stealing ${gname} from ${nm(st.victim)}`;
    case 'intro': case 'countdown': case 'game': if (S.game.group) return `${S.game.group.length} players — ${GAMES[S.game.type].name}`;
      return `${nm(st.stealer)} vs ${nm(st.victim)} — ${GAMES[S.game.type].name}`;
    case 'result': return S.result.winner === st.stealer ? `${nm(st.stealer)} stole the ${gname}` : `${nm(st.victim)} kept the ${gname}`;
    case 'over': return 'that’s a wrap!';
  }
  return '';
}

function viewFor(pid) {
  const p = P(pid);
  if (!p) return null;
  const g = giftOf(p);
  const isActive = S.active === pid && ['choose', 'record', 'pick', 'opened'].includes(S.phase);
  // the defender gets their own line while the stealer spins
  const defending = S.phase === 'die' && S.steal && pid === S.steal.victim;
  const v = { phase: S.phase, now: Date.now(), status: defending ? `get ready to protect your ${(G(S.steal.gift) || {}).name || 'gift'}` : statusLine(), statusGift: statusGift(), me: { name: p.name, gift: g ? giftPub(g) : null },
    isActive, notice: isActive ? S.notice : '', canBack: S.phase === 'record' && !S.mustOpen };
  if (isActive && S.phase === 'choose') v.canSteal = anyStealable();
  if (isActive && S.phase === 'pick') v.options = stealTargets().map(q => {
    const gg = G(q.giftId);
    return { id: q.id, name: q.name, gift: gg.name, left: Math.max(0, 2 - gg.steals), locked: isLocked(gg), blocked: gg.id === S.blocked };
  });
  const st = S.steal;
  if (st && ['die', 'intro', 'countdown', 'game', 'result'].includes(S.phase)) {
    v.steal = { a: nm(st.stealer), b: nm(st.victim), gift: (G(st.gift) || {}).name || '',
      role: pid === st.stealer ? 'a' : pid === st.victim ? 'b' : null };
  }
  if (S.phase === 'die' && S.die) v.die = { rollId: S.die.rollId, face: S.die.face, rolling: S.die.rolling, jitter: S.die.jitter,
    choosing: !!S.die.choosing, picked: S.die.picked || null, allowed: allowedGames() };
  if (S.game && ['intro', 'countdown', 'game'].includes(S.phase)) {
    const gm = S.game;
    let role = pid === gm.a ? 'a' : pid === gm.b ? 'b' : null;
    if (gm.group) role = gm.group.includes(pid) ? 'p' : null;
    if (!role && gm.type === 'feud' && (S.phase !== 'game' || (gm.aud || []).includes(pid))) role = 'aud';
    const rd = gm.ready || {};
    v.game = { type: gm.type, round: gm.round || 0, role, ready: { me: !!rd[pid], a: !!rd[gm.a], b: !!rd[gm.b] }, winner: gm.winner ? { name: nm(gm.winner), you: gm.winner === pid } : null };
    if (gm.group) v.game.waiting = gm.group.filter(id => !rd[id]).length;
    if (S.phase === 'game' && role) Object.assign(v.game, HG[gm.type].view(gm, pid, role));
    if (S.phase === 'countdown') v.count = S.count;
  }
  if (S.phase === 'result' && S.result && st) {
    v.result = { you: S.result.winner === pid, winner: nm(S.result.winner), stole: S.result.winner === st.stealer };
  }
  return v;
}

// ───────────────────────── game flow ─────────────────────────
function startGame() {
  if (S.phase !== 'lobby') return;
  if (S.players.length < 2) return toast('you need at least 2 players.');
  checkpoint();
  S.order = WE.shuffle(S.players.map(p => p.id));
  S.players.forEach(p => { p.revealed = false; p.giftId = null; });
  S.gifts = [];
  S.phase = 'shuffle';
  commit();
  later(3200, nextReveal);
}

function nextReveal() {
  clearTimers();
  Object.assign(S, { steal: null, game: null, result: null, die: null, blocked: null, chain: false, notice: '' });
  const next = S.order.map(P).find(p => p && !p.revealed);
  if (!next) { S.phase = 'over'; S.active = null; commit(); return; }
  const id = next.id;
  S.phase = 'reveal'; S.revealPid = id; S.active = id;
  commit();
  const first = !S.players.some(p => p.revealed);
  const flipAt = first ? 1200 : 2600;
  later(flipAt, () => { const p = P(id); if (p) { p.revealed = true; commit(); } });
  later(flipAt + 2200, () => { if (S.phase === 'reveal') { S.phase = 'choose'; commit(); } });
}

function chooseOpen() {
  if (S.phase !== 'choose') return;
  checkpoint(); S.phase = 'record'; commit();
}
function chooseSteal() {
  if (S.phase !== 'choose' || !anyStealable()) return;
  checkpoint(); S.phase = 'pick'; commit();
}
function backToChoose() {
  if (!['pick', 'record'].includes(S.phase) || (S.phase === 'record' && S.mustOpen)) return;
  S.phase = 'choose'; commit();
}
function saveGift(name, fromId) {
  if (S.phase !== 'record') return;
  name = String(name || '').trim();
  if (!name || !fromId) return;
  checkpoint();
  S.mustOpen = false;
  const g = { id: WE.uid(8), name: name.slice(0, 60), fromId: fromId || null, from: fromId ? nm(fromId) : '', steals: 0 };
  S.gifts.push(g);
  const p = P(S.active); if (p) p.giftId = g.id;
  S.lastGift = g.id; S.phase = 'opened'; S.notice = '';
  commit();
  later(4500, nextReveal);
}
function pickVictim(vid) {
  if (S.phase !== 'pick') return;
  const v = P(vid), g = giftOf(v);
  if (!v || vid === S.active || !canSteal(g)) return;
  checkpoint();
  S.steal = { stealer: S.active, victim: vid, gift: g.id };
  S.die = { rollId: 0, rolling: false, face: null };
  S.phase = 'die';
  commit();
}
function audience() {
  const st = S.steal || {};
  return S.players.filter(p => online(p.id) && p.id !== st.stealer && p.id !== st.victim).map(p => p.id);
}
function allowedGames() { return DIE_ORDER.filter(k => k !== 'feud' || audience().length > 0); }
// The wheel (state still lives in S.die): spin, land on a game or on "Player's choice".
function rollDie() {
  if (S.phase !== 'die' || !S.die || S.die.rolling || S.die.face != null) return;
  const opts = [...allowedGames(), 'choice'];
  landDie(opts[Math.floor(Math.random() * opts.length)]);
}
function landDie(type) {
  if (S.phase !== 'die' || S.die.rolling) return;
  clearTimers();
  S.die.face = WE.WHEEL.indexOf(type);
  S.die.jitter = (Math.random() - .5) * WE.SECTOR * .7;
  S.die.rollId = (S.die.rollId || 0) + 1;
  S.die.rolling = true;
  S.die.choosing = false;
  commit();
  later(4400, () => {
    S.die.rolling = false;
    if (type === 'choice') { S.die.choosing = true; commit(); }
    else { commit(); later(1500, () => startIntro(type)); }
  });
}
function pickGame(type) {
  if (S.phase !== 'die' || !S.die || !S.die.choosing || !allowedGames().includes(type)) return;
  S.die.choosing = false; S.die.picked = type;
  commit();
  later(1200, () => startIntro(type));
}
function startIntro(type) {
  clearTimers();
  S.phase = 'intro';
  S.game = { type, a: S.steal.stealer, b: S.steal.victim, round: 0, ties: 0, ready: {} };
  commit();
}
// Both contestants tap ready on their phones; the game starts once both have.
function markReady(pid) {
  const g = S.game;
  if (S.phase !== 'intro' || !g || !isContestant(pid)) return;
  g.ready = g.ready || {};
  if (g.ready[pid]) return;
  g.ready[pid] = true; commit();
  if (contestants(g).every(id => g.ready[id])) later(500, beginGame);
}
function beginGame() {
  if (S.phase !== 'intro') return;
  countIn();
}
// 3-2-1 on the TV and phones, then a fresh round
function countIn() {
  clearTimers();
  S.phase = 'countdown'; S.count = 3; commit();
  later(1000, () => { S.count = 2; commit(); });
  later(2000, () => { S.count = 1; commit(); });
  later(3000, () => { S.phase = 'game'; newRound(); });
}
function newRound() {
  const g = S.game;
  g.round = (g.round || 0) + 1;
  g.winner = null;
  HG[g.type].init(g);
  commit();
}
function finish(wid) {
  const g = S.game;
  if (!g || g.winner) return;
  g.winner = wid;
  commit();
  if (S.test) return;   // arcade results stay up until the host presses play again or done
  later(3000, () => { if (S.game === g && g.winner === wid && S.phase === 'game') toResult(); });
}
// The winner has had their moment on screen; settle the steal and move on (no continue button).
function toResult() {
  clearTimers();
  S.result = { winner: S.game.winner };
  S.phase = 'result';
  continueResult();
}
// Arcade: same players, same game, fresh round.
function playAgain() {
  const g = S.game;
  if (!S.test || S.phase !== 'game' || !g || !g.winner) return;
  if (g.type === 'rps') g.type = 'feud';   // rps only ever settles a feud
  g.ties = 0; g.winner = null; g.score = {};
  countIn();
}
function award(id) {
  if (!S.game || !['intro', 'countdown', 'game'].includes(S.phase)) return;
  clearTimers();
  if (S.phase === 'game') { S.game.winner = null; if (S.game.type === 'reaction') S.game.stage = 'done'; finish(id); return; }
  S.game.winner = id;
  toResult();
}
function restartRound() {
  if (S.phase === 'game') { clearTimers(); newRound(); }
}
function differentGame() {
  if (!S.steal) return;
  if (S.test) return endTest(false);
  clearTimers();
  S.game = null;
  S.phase = 'die';
  S.die = { rollId: (S.die && S.die.rollId) || 0, rolling: false, face: null };
  commit();
}
// Arcade mode: who plays is picked by clicking names in the lobby.
const selected = () => (S.sel || []).filter(P);
function toggleSelect(id) {
  if (!S.test || S.phase !== 'lobby' || !P(id)) return;
  const sel = selected();
  S.sel = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id];
  commit();
}
// Dice button: two random connected players in random order, never the same pair twice in a row if there are others.
function randomPair() {
  if (!S.test || S.phase !== 'lobby') return;
  const on = S.players.filter(p => online(p.id)).map(p => p.id);
  const pool = on.length >= 2 ? on : S.players.map(p => p.id);
  if (pool.length < 2) return;
  const cur = selected();
  let pair;
  do pair = WE.shuffle(pool).slice(0, 2);
  while (pool.length > 2 && cur.length === 2 && pair.every(id => cur.includes(id)));
  S.sel = pair;
  commit();
}
const GROUP_GAMES = ['reaction', 'unscramble', 'rebus', 'trivia', 'memory'];   // any number can play these at once
// Who would play this game right now (null = the selection doesn't fit it).
// Nobody selected: the first two players, or everyone connected for a group game.
function testPlayers(type) {
  const sel = selected();
  if (sel.length) return sel.length === 2 || (sel.length > 2 && GROUP_GAMES.includes(type)) ? sel : null;
  const all = S.players.map(p => p.id);
  if (all.length < 2) return null;
  const on = all.filter(online);
  return GROUP_GAMES.includes(type) && on.length > 2 ? on : all.slice(0, 2);
}
// Two players play a steal for a dummy gift (roles alternate each run); 3+ play a group game as a free-for-all.
function startTest(type) {
  if (S.phase !== 'lobby') return;
  const ids = testPlayers(type);
  if (!ids) return;
  clearTimers(); history = [];
  S.players.forEach(p => { p.revealed = ids.includes(p.id); p.giftId = null; });
  const order = [...ids, ...S.players.map(p => p.id).filter(id => !ids.includes(id))];
  const [a, b] = ids.map(P);
  if (ids.length > 2) {
    Object.assign(S, { order, gifts: [], active: null, blocked: null, chain: false, notice: '',
      steal: { stealer: a.id, victim: b.id, gift: null }, die: null });
    startIntro(type);
    S.game.group = ids;
    return;
  }
  S.gifts = [{ id: 'test', name: 'test gift', from: '', steals: 0 }];
  b.giftId = 'test';
  Object.assign(S, { order, active: a.id, blocked: null, chain: false, notice: '',
    steal: { stealer: a.id, victim: b.id, gift: 'test' }, die: { rollId: 0, rolling: false, face: null }, phase: 'die' });
  commit();
  if (type) startIntro(type);
}
function endTest(rotate = true) {
  clearTimers(); history = [];
  if (rotate) {
    S.sel = selected();
    if (!S.sel.length) S.players.push(S.players.shift());
    else if (S.sel.length === 2) S.sel.reverse();
  }
  S.players.forEach(p => { p.revealed = false; p.giftId = null; });
  Object.assign(S, { phase: 'lobby', steal: null, game: null, result: null, die: null, gifts: [], order: [], active: null, revealPid: null });
  commit();
}

function continueResult() {
  if (S.phase !== 'result') return;
  if (S.test) return endTest();
  clearTimers();
  const { stealer, victim, gift } = S.steal;
  const g = G(gift);
  if (S.result.winner === stealer) {
    const v = P(victim), s = P(stealer);
    if (v) v.giftId = null;
    if (s) s.giftId = gift;
    if (g) { S.moveFx = { gift, from: victim, to: stealer, left: 2 - g.steals, at: Date.now() }; g.steals++; }
    S.active = victim; S.blocked = gift; S.chain = true;
    S.notice = `${nm(victim)} lost ${g ? g.name : 'their gift'}`;
    S.phase = 'choose';
  } else {
    S.active = stealer;
    S.notice = `${nm(victim)} kept ${g ? g.name : 'the gift'}`;
    S.phase = 'record'; S.mustOpen = true;
  }
  Object.assign(S, { steal: null, game: null, result: null, die: null });
  commit();
}

function resume() {
  clearTimers();
  switch (S.phase) {
    case 'shuffle': later(1200, nextReveal); break;
    case 'reveal': { const p = P(S.revealPid); if (p) p.revealed = true; S.phase = 'choose'; break; }
    case 'opened': later(2500, nextReveal); break;
    case 'die': if (S.die) {
      S.die.rolling = false;
      const k = S.die.face != null ? WE.WHEEL[S.die.face] : null;
      if (S.die.picked) startIntro(S.die.picked);
      else if (k === 'choice') S.die.choosing = true;
      else if (k) startIntro(k);
    } break;
    case 'countdown': S.phase = 'intro'; break;
    case 'game': {
      const g = S.game;
      if (S.test && g.winner) break;   // keep the results up through a refresh
      S.phase = 'intro';
      S.game = { type: g.type, a: g.a, b: g.b, round: g.round || 0, ties: g.ties || 0 };
      if (g.group) { S.game.group = g.group; S.game.score = g.score || {}; }
      break;
    }
  }
}

// ───────────────────────── player management ─────────────────────────
function removePlayer(id) {
  const p = P(id);
  if (!p) return;
  if (id === S.active && S.phase !== 'lobby' && S.phase !== 'over') return toast('can’t remove the player whose turn it is.');
  if (S.steal && (id === S.steal.stealer || id === S.steal.victim)) return toast('can’t remove a player mid-steal.');
  checkpoint();
  if (p.giftId) S.gifts = S.gifts.filter(g => g.id !== p.giftId);
  S.players = S.players.filter(q => q.id !== id);
  S.order = S.order.filter(q => q !== id);
  const c = conns.get(id);
  if (c) { conns.delete(id); c.pid = null; try { c.send({ t: 'removed' }); } catch {} setTimeout(() => { try { c.close(); } catch {} }, 300); }
  commit();
}

// ───────────────────────── content picking ─────────────────────────
function pick(kind) {
  const bank = C[kind] || [];
  if (!bank.length) return null;
  S.used[kind] = S.used[kind] || [];
  let avail = bank.map((_, i) => i).filter(i => !S.used[kind].includes(i));
  if (!avail.length) { S.used[kind] = []; avail = bank.map((_, i) => i); }
  const i = avail[Math.floor(Math.random() * avail.length)];
  S.used[kind].push(i);
  return JSON.parse(JSON.stringify(bank[i]));
}

// ───────────────────────── mini-games (host side) ─────────────────────────
function gameHead() {
  const g = S.game, info = GAMES[g.type], gift = G(S.steal.gift);
  if (g.group) return `<div class="game-head"><span class="gh-game">${esc(info.name)}</span><span class="gh-sep"></span><span>${g.group.length} players</span>${g.type === 'trivia' ? `<span class="gh-sep"></span><span>first to ${TRIVIA_TARGET}</span>` : ''}</div>`;
  return `<div class="game-head"><span class="gh-game">${esc(info.name)}</span><span class="gh-sep"></span>
    <span>${esc(nm(g.a))} <span class="muted">vs</span> ${esc(nm(g.b))}</span><span class="gh-sep"></span>
    <span><span class="muted">for</span> <b>${esc(gift ? gift.name : '')}</b></span></div>`;
}
function duelHtml(items) {
  return items.map(([id, txt, cls, extra]) => `<div class="duel-p ${cls || ''} ${S.game.winner === id ? 'win' : ''}">
    ${S.game.group ? '' : `<div class="dp-role">${id === S.game.a ? 'stealer' : 'defender'}</div>`}
    <div class="dp-name">${esc(nm(id))}</div>${extra || ''}<div class="dp-state">${txt}</div></div>`).join(S.game.group ? '' : '<div class="duel-vs">vs</div>');
}
const rebusHtml = it => !it ? '' : it.image
  ? `<div class="rebus"><img src="${esc(it.image)}" alt=""></div>`
  : `<div class="rebus text"><pre>${esc(it.text || '')}</pre></div>`;
const tilesHtml = s => `<div class="tiles">${[...s].map(ch => ch === ' ' ? '<span class="tile-gap"></span>' : `<span class="tile">${esc(ch)}</span>`).join('')}</div>`;
const roundOk = (g, r) => () => S.game === g && g.round === r && S.phase === 'game';

const HG = {};

// a group plays trivia over several questions: first correct answer takes the point
const TRIVIA_TARGET = 3, TRIVIA_MS = 20000;
HG.trivia = {
  init(g) {
    g.q = pick('trivia') || { q: 'no trivia questions — add some in js/content.js', choices: ['ok'], answer: 0 };
    if (g.q.choices && g.q.choices.length > 1) {
      // shuffle the choices so the right one isn't always in the same spot
      const right = g.q.choices[g.q.answer];
      const ch = g.q.choices.slice();
      for (let i = ch.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ch[i], ch[j]] = [ch[j], ch[i]]; }
      g.q = { ...g.q, choices: ch, answer: ch.indexOf(right) };
    }
    g.ans = {}; g.stage = 'ask';
    if (g.group) {
      g.score = g.score || {}; g.point = null;
      g.deadline = Date.now() + TRIVIA_MS;
      const ok = roundOk(g, g.round);
      later(TRIVIA_MS, () => { if (ok() && g.stage === 'ask' && !g.winner) this.next(g); });
    }
  },
  // group only: show the answer for a moment, then the next question
  next(g) {
    g.stage = 'reveal'; commit();
    const ok = roundOk(g, g.round);
    later(3500, () => { if (ok() && !g.winner) newRound(); });
  },
  view(g, pid, role) {
    const v = { q: g.q.q, choices: g.q.choices || null, stage: g.stage };
    if (g.ans[pid]) v.mine = { v: g.ans[pid].v, ok: g.ans[pid].ok };
    if (g.group) {
      v.score = (g.score || {})[pid] || 0; v.target = TRIVIA_TARGET;
      v.remain = Math.max(0, g.deadline - Date.now());
      v.point = g.point ? { name: nm(g.point), you: g.point === pid } : null;
    }
    if (g.stage === 'reveal') v.correct = g.q.choices ? g.q.answer : (g.q.answers || [])[0];
    return v;
  },
  msg(g, pid, m) {
    if (m.k !== 'answer' || g.stage !== 'ask' || g.winner || !isContestant(pid) || g.ans[pid]) return;
    const q = g.q;
    const ok = q.choices ? Number(m.v) === q.answer : (q.answers || []).some(a => WE.squash(a) && WE.squash(a) === WE.squash(m.v));
    g.ans[pid] = { v: q.choices ? Number(m.v) : String(m.v).slice(0, 80), ok };
    if (g.group) {
      if (ok) {
        g.point = pid; g.score[pid] = (g.score[pid] || 0) + 1;
        if (g.score[pid] >= TRIVIA_TARGET) { g.stage = 'reveal'; finish(pid); } else this.next(g);
      } else if (g.group.every(id => g.ans[id] || !online(id))) this.next(g);
      else commit();
      return;
    }
    if (ok) { g.stage = 'reveal'; finish(pid); return; }
    if (g.ans[g.a] && g.ans[g.b]) {
      g.stage = 'reveal'; commit();
      const ok2 = roundOk(g, g.round);
      later(3500, () => { if (ok2()) countIn(); });
    } else commit();
  },
  build(root) {
    const g = S.game, q = g.q;
    root.append(html(`<div class="g-trivia ${g.group ? 'group' : ''}">${gameHead()}
      <h2 class="q-text center">${esc(q.q)}</h2>
      ${g.group ? '<div class="q-time"><i></i></div>' : ''}
      ${q.choices ? `<div class="choices">${q.choices.map((c, i) => `<div class="choice" data-i="${i}"><b>${'ABCDEF'[i]}</b><span class="ch-t">${esc(c)}</span><span class="ch-who"></span></div>`).join('')}</div>`
        : '<div class="text-reveal center"></div>'}
      <div class="duel ${g.group ? 'group' : ''}"></div></div>`));
    const bar = $('.q-time i', root);
    // one steady shrink from the time that's left
    if (bar) bar.animate([{ transform: `scaleX(${Math.max(0, g.deadline - Date.now()) / TRIVIA_MS})` }, { transform: 'scaleX(0)' }], { duration: Math.max(1, g.deadline - Date.now()), fill: 'forwards' });
    return () => {
      const g = S.game, rev = g.stage === 'reveal';
      if (bar) bar.parentElement.classList.toggle('off', rev || !!g.winner);
      if (q.choices) {
        $$('.choice', root).forEach(el => {
          const i = +el.dataset.i;
          const who = contestants(g).filter(id => g.ans[id] && g.ans[id].v === i).map(nm);
          el.classList.toggle('correct', rev && i === q.answer);
          el.classList.toggle('wrong', rev && who.length > 0 && i !== q.answer);
          el.querySelector('.ch-who').textContent = rev ? who.join(' · ') : '';
        });
      } else {
        const t = $('.text-reveal', root);
        t.textContent = rev ? `answer: ${(q.answers || [])[0] || ''}` : '';
      }
      $('.duel', root).innerHTML = duelHtml(contestants(g).map(id => {
        const a = g.ans[id];
        if (g.group) {
          const n = (g.score || {})[id] || 0;
          const dots = `<div class="dp-score">${Array.from({ length: TRIVIA_TARGET }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>`;
          const over = rev || g.winner;
          return [id, g.point === id ? '✓ got it first' : a && !a.ok ? '✗ wrong' : over ? '—' : 'thinking…', g.point === id ? 'good' : a && !a.ok ? 'bad' : '', dots];
        }
        if (!a) return [id, rev ? '—' : 'thinking…', ''];
        if (!rev) return [id, '✗ wrong', 'bad'];
        return [id, a.ok ? '✓ got it first' : `✗ ${q.choices ? 'wrong' : esc(a.v)}`, a.ok ? 'good' : 'bad'];
      }));
    };
  },
};

function raceGame(kind) {
  return {
    init(g) {
      g.wrong = {}; g.last = {};
      if (kind === 'unscramble') { g.word = pick('unscramble') || 'secret'; g.scr = WE.scramble(g.word); }
      else {
        g.rebus = pick('rebus') || { text: 'NO REBUS', answers: ['none'] };
        // blanks at 10 s, first letters at 20 s, skip vote opens 2 s after that
        g.hint = 0; g.skip = {}; g.reveal = false;
        const ok = roundOk(g, g.round);
        [[1, 10000], [2, 20000], [3, 22000]].forEach(([n, ms]) => later(ms, () => { if (ok() && !g.winner && !g.reveal) { g.hint = n; commit(); } }));
      }
    },
    answers(g) { return kind === 'unscramble' ? [g.word] : (g.rebus.answers || []); },
    view(g, pid) {
      if (kind === 'unscramble') return { scr: g.scr, wrong: g.wrong[pid] || 0 };
      const ans = (g.rebus.answers || [])[0] || '', sk = g.skip || {};
      return { rebus: { image: g.rebus.image, text: g.rebus.text }, wrong: g.wrong[pid] || 0,
        hint: g.hint || 0, mask: g.hint ? WE.hintMask(ans, g.hint) : '', skipped: !!sk[pid],
        otherSkipped: contestants(g).some(id => id !== pid && sk[id]), skips: g.group ? { n: g.group.filter(id => sk[id]).length, of: g.group.length } : null, reveal: g.reveal ? ans.toLowerCase() : '' };
    },
    msg(g, pid, m) {
      if (m.k === 'skip' && kind === 'rebus') {
        if (g.winner || g.reveal || (g.hint || 0) < 3 || !isContestant(pid) || g.skip[pid]) return;
        g.skip[pid] = true;
        // a phone that dropped out of a group game doesn't hold up the skip
        if (contestants(g).every(id => g.skip[id] || (g.group && !online(id)))) {
          // everyone gave up: show the answer for 2 s, then a fresh puzzle
          g.reveal = true; commit();
          const ok = roundOk(g, g.round);
          later(2000, () => { if (ok()) newRound(); });
        } else commit();
        return;
      }
      if (m.k !== 'guess' || g.winner || g.reveal || !isContestant(pid)) return;
      const guess = WE.squash(m.v);
      const hit = a => kind === 'rebus' ? WE.nearly(a, m.v) : WE.squash(a) === guess;
      const match = guess && this.answers(g).find(hit);
      // show the real answer, not a near-miss spelling
      if (match) { (g.last = g.last || {})[pid] = kind === 'rebus' ? match : String(m.v).trim().slice(0, 40); finish(pid); return; }
      g.wrong[pid] = (g.wrong[pid] || 0) + 1;
      (g.last = g.last || {})[pid] = String(m.v).trim().slice(0, 40);
      commit();
    },
    build(root) {
      const g = S.game;
      const puzzle = kind === 'unscramble' ? tilesHtml(g.scr) : rebusHtml(g.rebus);
      root.append(html(`<div class="g-race ${g.group ? 'group' : ''}">${gameHead()}
        ${puzzle}${kind === 'rebus' ? '<div class="race-hint center"></div>' : ''}<div class="race-answer center"></div><div class="duel ${g.group ? 'group' : ''}"></div></div>`));
      return () => {
        const g = S.game;
        const solved = g.winner || g.reveal;
        $('.race-answer', root).textContent = solved ? (kind === 'unscramble' ? g.word.toUpperCase() : String((g.rebus.answers || [])[0] || '').toLowerCase()) : '';
        $('.race-answer', root).classList.toggle('given-up', !!g.reveal);
        if (kind === 'rebus') {
          const h = $('.race-hint', root);
          h.textContent = !solved && g.hint ? WE.hintMask((g.rebus.answers || [])[0], g.hint) : '';
        }
        $('.duel', root).innerHTML = duelHtml(contestants(g).map(id => {
          const last = (g.last || {})[id];
          const show = t => esc(kind === 'unscramble' ? t.toUpperCase() : t.toLowerCase());
          if (g.winner === id) return [id, last ? `✓ ${show(last)}` : '✓ solved it', 'good'];
          const gaveUp = kind === 'rebus' && g.skip && g.skip[id];
          return [id, last ? show(last) : 'typing…', (last ? 'bad' : '') + (gaveUp ? ' skipped' : '')];
        }));
      };
    },
  };
}
HG.unscramble = raceGame('unscramble');
HG.rebus = raceGame('rebus');

HG.memory = {
  init(g) {
    const faces = WE.shuffle(WE.FACES).slice(0, 10);
    g.decks = {}; g.boards = {};
    for (const id of contestants(g)) { g.decks[id] = WE.shuffle([...faces, ...faces]); g.boards[id] = { rev: [], mat: [], moves: 0 }; }
    g.t0 = Date.now(); g.fin = {};   // group: everyone's finishing time
  },
  // group: by finishing time, then whoever found the most pairs (a winner picked by the host goes first)
  ranked(g) {
    const key = id => g.winner === id ? -1 : g.fin[id] ?? 1e12 - g.boards[id].mat.length;
    return [...g.group].sort((x, y) => key(x) - key(y));
  },
  // group: stop waiting for whoever is still going
  end() {
    const g = S.game;
    if (S.phase === 'game' && g && g.type === 'memory' && g.group && !g.winner && Object.keys(g.fin).length) finish(this.ranked(g)[0]);
  },
  view(g, pid, role) {
    if (role !== 'a' && role !== 'b' && role !== 'p') return {};
    const v = { deck: g.decks[pid] };
    if (g.group) {
      v.of = g.group.length;
      if (g.fin[pid] != null || g.winner) v.place = this.ranked(g).indexOf(pid) + 1;
      if (g.fin[pid] != null) v.time = g.fin[pid];
    }
    return v;
  },
  msg(g, pid, m) {
    if (m.k !== 'mem' || g.winner || !isContestant(pid) || (g.group && g.fin[pid] != null)) return;
    const deck = g.decks[pid];
    const idx = a => (Array.isArray(a) ? a : []).map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < 20);
    const mat = [...new Set(idx(m.mat))];
    // only accept genuine pairs
    const valid = mat.filter(i => mat.some(j => j !== i && deck[j] === deck[i]));
    g.boards[pid] = { rev: idx(m.rev).slice(0, 2), mat: valid, moves: +m.moves || 0 };
    if (valid.length < 20) { commit(); return; }
    if (!g.group) { finish(pid); return; }
    g.fin[pid] = Date.now() - g.t0;
    if (g.group.every(id => g.fin[id] != null)) finish(this.ranked(g)[0]); else commit();
  },
  build(root) {
    const g = S.game;
    const ids = contestants(g), n = ids.length, cols = n <= 4 ? n : Math.max(4, Math.ceil(n / 2));
    root.append(html(`<div class="g-memory ${g.group ? 'group' : ''}" style="--cols:${cols};--rows:${Math.ceil(n / cols)}">${gameHead()}<div class="ranking hidden"></div><div class="mboards">${ids.map(id => `
      <div class="mboard" data-id="${esc(id)}"><div class="mb-head"><span class="mb-name">${esc(nm(id))}</span><span class="mb-pairs"></span></div>
      <div class="mgrid host">${g.decks[id].map(e => `<div class="mcell"><span class="em">${e}</span></div>`).join('')}</div></div>`).join('')}
      </div></div>`));
    return () => {
      const g = S.game;
      $$('.mboard', root).forEach(el => {
        const id = el.dataset.id, b = g.boards[id];
        $$('.mcell', el).forEach((c, i) => {
          c.classList.toggle('up', b.rev.includes(i) || b.mat.includes(i));
          c.classList.toggle('matched', b.mat.includes(i));
        });
        const fin = g.group && g.fin[id] != null;
        $('.mb-pairs', el).textContent = fin ? `${WE.ord(HG.memory.ranked(g).indexOf(id) + 1)} · ${WE.clock(g.fin[id])}` : g.group ? `${b.mat.length / 2} / 10` : `${b.mat.length / 2} / 10 pairs`;
        el.classList.toggle('won', g.winner === id || fin);
      });
      if (!g.group) return;
      $('.mboards', root).classList.toggle('hidden', !!g.winner);
      const rk = $('.ranking', root);
      rk.classList.toggle('hidden', !g.winner);
      if (g.winner) {
        const r = HG.memory.ranked(g);
        rk.style.gridTemplateRows = `repeat(${r.length > 8 ? Math.ceil(r.length / 2) : r.length}, auto)`;
        rk.innerHTML = r.map((id, i) => `<div class="rk ${i ? '' : 'first'}"><span class="rk-n">${WE.ord(i + 1)}</span><span class="rk-name">${esc(nm(id))}</span>
          <span class="rk-t">${g.fin[id] != null ? WE.clock(g.fin[id]) : `${g.boards[id].mat.length / 2} / 10 pairs`}</span></div>`).join('');
      }
    };
  },
};

HG.feud = {
  parts(g) { return [g.a, g.b, ...g.aud]; },
  // loose match, or both answers fall in the same listed group for this prompt (couch = sofa)
  same(g, x, y) { return WE.feudSame(x, y, g.same); },
  init(g) {
    const it = pick('feud') || 'Name something you bring to a party';
    g.prompt = typeof it === 'string' ? it : it.q;
    g.same = (typeof it === 'object' && it.same) || [];
    g.aud = audience();
    g.ans = {}; g.match = {}; g.stage = 'answer'; g.showAB = false; g.revealN = 0; g.reject = {}; g.void = {};
    g.order = WE.shuffle(g.aud);
    g.deadline = Date.now() + 30000;
    const ok = roundOk(g, g.round);
    later(30000, () => { if (ok()) HG.feud.close(g); });
  },
  view(g, pid) {
    const mine = g.ans[pid];
    return { prompt: g.prompt, stage: g.stage, remain: Math.max(0, g.deadline - Date.now()), mine: mine ? { text: mine.text, locked: mine.locked } : null,
      rejected: (g.reject || {})[pid] || 0, voided: !!(g.void || {})[pid] };
  },
  msg(g, pid, m) {
    if (g.stage !== 'answer' || !this.parts(g).includes(pid)) return;
    if (g.ans[pid] && g.ans[pid].locked) return;
    const text = String(m.v || '').slice(0, 60);
    if (m.k === 'draft') { g.ans[pid] = { text, locked: false, at: Date.now() }; return; }
    if (m.k === 'lock') {
      if (!text.trim()) return;
      // the two contestants can't give the same answer: whoever locked it in first keeps it
      const rival = pid === g.a ? g.b : pid === g.b ? g.a : null, ra = rival && g.ans[rival];
      if (ra && ra.locked && HG.feud.same(g, text, ra.text)) {
        g.ans[pid] = { text, locked: false, at: Date.now() };
        (g.reject = g.reject || {})[pid] = ((g.reject || {})[pid] || 0) + 1;
        commit(); return;
      }
      g.ans[pid] = { text, locked: true, at: Date.now() };
      if (this.parts(g).every(id => g.ans[id] && g.ans[id].locked)) this.close(g); else commit();
    }
  },
  close(g) {
    if (g.stage !== 'answer') return;
    g.stage = 'reveal';
    // time ran out with matching unlocked answers: the locked (or earlier) one keeps it
    const A = g.ans[g.a], B = g.ans[g.b];
    if (A && B && A.text.trim() && B.text.trim() && HG.feud.same(g, A.text, B.text)) {
      const rank = x => (x.locked ? 0 : 1e15) + (x.at || 0);
      (g.void = g.void || {})[rank(A) <= rank(B) ? g.b : g.a] = true;
    }
    const ta = g.void[g.a] ? '' : (g.ans[g.a] || {}).text || '', tb = g.void[g.b] ? '' : (g.ans[g.b] || {}).text || '';
    const first = (() => { const rank = x => !x ? 2e15 : (x.locked ? 0 : 1e15) + (x.at || 0); return rank(A) <= rank(B) ? 'a' : 'b'; })();
    for (const id of g.aud) {
      const t = (g.ans[id] || {}).text || '';
      const sa = t && ta ? WE.feudStrength(t, ta, g.same) : 0, sb = t && tb ? WE.feudStrength(t, tb, g.same) : 0;
      g.match[id] = !sa && !sb ? '' : sa > sb ? 'a' : sb > sa ? 'b' : first;
    }
    commit();
    const ok = roundOk(g, g.round);
    later(1200, () => { if (ok()) { g.showAB = true; commit(); } });
    g.order.forEach((id, i) => later(3400 + i * 1800, () => { if (ok()) { g.revealN = i + 1; commit(); } }));
    // once everything is revealed the host decides: accept the result or ask a new question
    later(3400 + g.order.length * 1800 + 300, () => { if (ok()) { g.stage = 'tally'; commit(); } });
  },
  scores(g) {
    let a = 0, b = 0;
    g.order.slice(0, g.revealN).forEach(id => { const m = g.match[id] || ''; if (m.includes('a')) a++; if (m.includes('b')) b++; });
    return { a, b };
  },
  // host fixed any matches and pressed "lock in answers": the higher score wins, a tie asks a new question
  accept() {
    const g = S.game;
    if (!g || g.type !== 'feud' || g.stage !== 'tally' || g.winner) return;
    const sc = this.scores(g);
    if (sc.a !== sc.b) finish(sc.a > sc.b ? g.a : g.b);
    else this.tie();
  },
  // host pressed "new question": a tie counts toward the rock-paper-scissors fallback
  tie() {
    const g = S.game;
    if (!g || g.type !== 'feud' || g.stage !== 'tally' || g.winner) return;
    clearTimers();
    checkpoint();
    const sc = this.scores(g);
    if (sc.a === sc.b) g.ties = (g.ties || 0) + 1;
    if (g.ties >= 3) g.type = 'rps';
    countIn();   // 3-2-1 before the next question (or the rock paper scissors decider)
  },
  build(root) {
    const g = S.game;
    const big = id => `<div class="fcard big" data-id="${esc(id)}"><div class="fc-role">${id === g.a ? 'stealer' : 'defender'}</div>
      <div class="fc-name">${esc(nm(id))}</div><div class="fc-state"></div><div class="fc-answer"></div><div class="fc-score">0</div></div>`;
    root.append(html(`<div class="g-feud">${gameHead()}
      <div class="feud-top"><h2 class="q-text">${esc(g.prompt)}</h2>
        <div class="timer"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="t-bg"/><circle cx="22" cy="22" r="19" class="t-fg"/></svg><span class="t-num">30</span></div></div>
      <div class="feud-duel">${big(g.a)}<div class="duel-vs">vs</div>${big(g.b)}</div>
      <div class="feud-aud-head"><span class="eyebrow">the crowd</span><span class="feud-hint muted"></span></div>
      <div class="feud-tie hidden"><button class="primary feud-accept">lock in answers</button></div>
      <div class="feud-aud">${g.order.map(id => `<div class="fcard small" data-id="${esc(id)}">
        <div class="fc-name">${esc(nm(id))}</div><div class="fc-state"></div><div class="fc-answer"></div><div class="fc-match"></div></div>`).join('')
        || '<div class="muted">no audience connected.</div>'}</div>
</div>`));
    const cycle = ['', 'a', 'b'];
    $('.feud-accept', root).addEventListener('click', () => HG.feud.accept());
    $('.feud-aud', root).addEventListener('click', e => {
      const card = e.target.closest('.fcard'); const g = S.game;
      if (!card || !g || g.stage === 'answer' || g.winner) return;
      const id = card.dataset.id;
      if (g.order.indexOf(id) >= g.revealN) return;
      g.match[id] = cycle[(cycle.indexOf(g.match[id] || '') + 1) % cycle.length];
      commit();

    });
    const ring = $('.t-fg', root), num = $('.t-num', root), C2 = 2 * Math.PI * 19;
    ring.style.strokeDasharray = C2;
    const tick = () => {
      const g = S.game; if (!g || g.type !== 'feud') return;
      const left = g.stage === 'answer' ? Math.max(0, g.deadline - Date.now()) : 0;
      num.textContent = Math.ceil(left / 1000);
      ring.style.strokeDashoffset = C2 * (1 - left / 30000);
      $('.timer', root).classList.toggle('urgent', g.stage === 'answer' && left < 10000);
    };
    const iv = setInterval(tick, 200);
    return {
      destroy() { clearInterval(iv); },
      update() {
        const g = S.game; tick();
        const sc = HG.feud.scores(g);
        $('.timer', root).classList.toggle('hidden', g.stage !== 'answer');
        for (const id of [g.a, g.b]) {
          const el = $(`.fcard.big[data-id="${CSS.escape(id)}"]`, root), a = g.ans[id];
          el.classList.toggle('locked', !!(a && a.locked));
          el.classList.toggle('shown', g.showAB);
          el.classList.toggle('win', g.winner === id);
          $('.fc-state', el).innerHTML = g.stage === 'answer' ? (a && a.locked ? `${LOCK} locked in` : 'thinking…') : '';
          const real = !(g.void || {})[id] && a && a.text.trim();
          $('.fc-answer', el).textContent = g.showAB ? ((g.void || {})[id] ? 'already taken' : real ? a.text : 'no answer') : '';
          $('.fc-answer', el).classList.toggle('none', g.showAB && !real);
          $('.fc-score', el).textContent = id === g.a ? sc.a : sc.b;
        }
        $$('.fcard.small', root).forEach(el => {
          const id = el.dataset.id, a = g.ans[id], shown = g.stage !== 'answer' && g.order.indexOf(id) < g.revealN;
          const m = g.match[id] || '';
          el.classList.toggle('locked', !!(a && a.locked));
          el.classList.toggle('shown', shown);
          el.classList.toggle('hit', shown && !!m);
          $('.fc-state', el).innerHTML = g.stage === 'answer' ? (a && a.locked ? `${LOCK} locked` : 'thinking…') : '';
          $('.fc-answer', el).textContent = shown ? (a && a.text.trim() ? a.text : 'no answer') : '';
          $('.fc-answer', el).classList.toggle('none', shown && !(a && a.text.trim()));
          $('.fc-match', el).textContent = shown ? (m ? m.split('').map(k => `+1 ${nm(k === 'a' ? g.a : g.b)}`).join('  ') : 'no match') : '';
        });
        const deciding = g.stage === 'tally' && !g.winner;
        $('.feud-tie', root).classList.toggle('hidden', !deciding);
        $('.feud-hint', root).textContent = g.stage === 'answer'
          ? `${HG.feud.parts(g).filter(id => g.ans[id] && g.ans[id].locked).length} / ${HG.feud.parts(g).length} locked in`
          : '';
      },
    };
  },
};

HG.reaction = {
  init(g) {
    g.stage = 'ready'; g.res = {}; g.greenAt = null;
    const ok = roundOk(g, g.round);
    later(1300, () => { if (ok()) { g.stage = 'set'; commit(); } });
    later(2600, () => {
      if (!ok()) return;
      const delay = 1000 + Math.random() * 14000;
      g.stage = 'red'; g.greenAt = Date.now() + delay; commit();
      later(delay, () => { if (ok() && g.stage === 'red') { g.stage = 'green'; commit(); } });
      later(delay + 8000, () => {
        if (!ok() || g.stage === 'done') return;
        for (const id of contestants(g)) if (g.res[id] == null) g.res[id] = 9999;
        HG.reaction.resolve(g);
      });
    });
  },
  // fastest first, then no tap, then too early
  ranked(g) {
    const score = id => g.res[id] === 'early' ? 1e6 : g.res[id] ?? 1e5;
    return [...contestants(g)].sort((x, y) => score(x) - score(y));
  },
  view(g, pid) {
    const v = { stage: g.stage, greenAt: g.greenAt, mine: g.res[pid] ?? null };
    if (g.stage === 'done' && g.group) {
      const r = g.res[pid];
      v.of = g.group.length;
      if (typeof r === 'number' && r < 9999) v.place = 1 + g.group.filter(id => typeof g.res[id] === 'number' && g.res[id] < r).length;
    } else if (g.stage === 'done') v.res = [g.a, g.b].map(id => ({ name: nm(id), r: g.res[id] ?? null }));
    return v;
  },
  msg(g, pid, m) {
    if (m.k !== 'tap' || !isContestant(pid) || g.res[pid] != null || g.winner) return;
    if (!['red', 'green'].includes(g.stage)) return;
    g.res[pid] = m.early ? 'early' : Math.max(1, Math.min(9999, Math.round(+m.ms || 9999)));
    const ids = contestants(g);
    // over once everyone has tapped, or tapping early has left only one player in it
    if (ids.every(id => g.res[id] != null) || ids.filter(id => g.res[id] !== 'early').length < 2) this.resolve(g); else commit();
  },
  resolve(g) {
    g.stage = 'done';
    const alive = contestants(g).filter(id => g.res[id] !== 'early');
    const best = Math.min(...alive.map(id => g.res[id] ?? 9999));
    const top = alive.filter(id => (g.res[id] ?? 9999) === best);
    const w = alive.length === 1 || (top.length === 1 && best < 9999) ? top[0] : null;   // null = dead heat, go again
    if (w) finish(w);
    else { commit(); const ok = roundOk(g, g.round); later(2500, () => { if (ok()) countIn(); }); }
  },
  build(root) {
    root.append(html(`<div class="g-react">${gameHead()}<div class="rpanel"><div class="rp-big"></div></div><div class="duel ${S.game.group ? 'group' : ''}"></div></div>`));
    return () => {
      const g = S.game;
      const panel = $('.rpanel', root);
      panel.className = 'rpanel ' + g.stage;
      $('.rp-big', root).textContent = g.stage === 'done' && g.winner ? `${nm(g.winner)} won` : ({ ready: 'ready', set: 'set', red: 'wait for green', green: 'GO!', done: 'dead heat!' }[g.stage] || '');
      $('.duel', root).innerHTML = duelHtml((g.group && g.stage === 'done' ? HG.reaction.ranked(g) : contestants(g)).map(id => {
        const r = g.res[id];
        if (r == null) return [id, g.stage === 'done' ? '—' : (g.stage === 'red' || g.stage === 'green') ? 'waiting…' : '', ''];
        if (r === 'early') return [id, 'too early!', 'bad'];
        if (r >= 9999) return [id, 'no tap', 'bad'];
        return [id, `<span class="ms">${r}</span> ms`, g.winner === id ? 'good' : ''];
      }));
    };
  },
};

const RPS = { r: 'rock', p: 'paper', s: 'scissors' };
HG.rps = {
  init(g) { g.picks = {}; g.stage = 'pick'; },
  view(g, pid, role) {
    const v = { stage: g.stage, mine: g.picks[pid] || null };
    if (g.stage !== 'pick') v.opp = g.picks[role === 'a' ? g.b : g.a] || null;
    return v;
  },
  msg(g, pid, m) {
    if (m.k !== 'rps' || g.stage !== 'pick' || !isContestant(pid) || g.picks[pid] || !RPS[m.v]) return;
    g.picks[pid] = m.v;
    if (g.picks[g.a] && g.picks[g.b]) {
      g.stage = 'show';
      const a = g.picks[g.a], b = g.picks[g.b];
      if (a === b) { commit(); const ok = roundOk(g, g.round); later(2600, () => { if (ok()) newRound(); }); }
      else { const beats = { r: 's', p: 'r', s: 'p' }; finish(beats[a] === b ? g.a : g.b); }
    } else commit();
  },
  build(root) {
    const g = S.game;
    root.append(html(`<div class="g-rps">${gameHead()}
      <div class="rps-duel">${[g.a, g.b].map(id => `<div class="rps-card" data-id="${esc(id)}"><div class="rc-name">${esc(nm(id))}</div><div class="rc-hand"></div><div class="rc-state"></div></div>`).join('<div class="duel-vs">vs</div>')}</div>
      <div class="rps-note center"></div></div>`));
    return () => {
      const g = S.game, show = g.stage === 'show';
      $$('.rps-card', root).forEach(el => {
        const id = el.dataset.id, p = g.picks[id];
        el.classList.toggle('locked', !!p); el.classList.toggle('shown', show); el.classList.toggle('win', g.winner === id);
        $('.rc-hand', el).textContent = show ? RPS[p] : '?';
        $('.rc-state', el).innerHTML = show ? '' : p ? `${LOCK} locked in` : 'choosing…';
      });
      $('.rps-note', root).textContent = show && !g.winner ? 'tie! go again…' : '';
    };
  },
};

// ───────────────────────── rendering ─────────────────────────
const app = $('#app'), stage = $('#stage');
let stageKey = null, stageCtl = null;

function render() {
  renderTop();
  renderSide();
  renderStage();
  renderControls();
  renderBanner();
  renderBrought();
  // confetti lives on <body> so it covers the whole window; clear it once the end screen is gone
  if (S.phase !== 'over') document.querySelectorAll('body > .confetti').forEach(e => e.remove());
}

// Bottom strip: everyone's gift; greyed out once the gift they brought has been opened.
function renderBrought() {
  const el = $('#brought');
  const show = !['lobby', 'shuffle'].includes(S.phase);
  el.classList.toggle('hidden', !show);
  if (!show) return;
  const h = S.players.map(p => { const done = broughtOpened(p.id); return `<div class="br-item ${done ? 'br-done' : ''}"><span class="ico ${done ? 'ico-gift-open' : 'ico-gift'}"></span><span class="br-name">${esc(p.name)}</span></div>`; }).join('');
  if (el._h !== h) { el.innerHTML = h; el._h = h; }
}

function renderTop() {
  const el = $('#conn-state');
  if (!S || !el) return;
  if (peerOpen) everOpen = true;
  el.innerHTML = peerOpen ? '' : `<span class="live-dot off"></span>${everOpen ? 'reconnecting' : 'connecting'}`;
  el.classList.toggle('hidden', peerOpen);
  $('#btn-undo').disabled = !history.length;
}

const sideEls = new Map();
let fxTimer = null;
// the gift's name with its swaps-left pips (or lock) right beside it
const giftRow = (name, meta, raw) => `<span class="pc-gname">${esc(name)}</span><span class="pc-gmeta">${meta}</span>`;
function renderSide() {
  const show = !['lobby', 'shuffle'].includes(S.phase);
  app.classList.toggle('no-side', !show);
  if (!show) return;
  const list = $('#side-list');
  const ids = S.order.filter(id => P(id));
  for (const [id, el] of sideEls) if (!ids.includes(id)) { el.remove(); sideEls.delete(id); }
  const inSteal = S.steal && ['die', 'intro', 'countdown', 'game', 'result'].includes(S.phase);
  const FX_MS = 2800, age = S.moveFx ? Date.now() - S.moveFx.at : Infinity;
  const fx = age < FX_MS ? S.moveFx : null;
  if (fx) { clearTimeout(fxTimer); fxTimer = setTimeout(renderSide, FX_MS - age + 20); }
  ids.forEach((id, i) => {
    let el = sideEls.get(id);
    if (!el) {
      el = html(`<div class="pcard"><div class="pc-inner"><div class="pc-face pc-back"><span>?</span></div><div class="pc-face pc-front"></div></div></div>`);
      el.addEventListener('click', () => openEdit(id));
      sideEls.set(id, el);
    }
    const p = P(id), g = giftOf(p);
    const front = $('.pc-front', el);
    let gift = g ? giftRow(g.name, isLocked(g) ? `<span class="pc-lock">${LOCK}</span>` : pips(2 - g.steals)) : '';
    let lockedNow = !!g && isLocked(g);
    if (fx && id === fx.from && G(fx.gift)) gift = `<div class="pc-gift fx-poof">${giftRow(G(fx.gift).name, pips(fx.left), true)}</div>`;
    if (fx && id === fx.to && g && g.id === fx.gift) {
      const tick = `<span class="pips">${[0, 1].map(k => `<i class="${k < fx.left ? 'on' : ''} ${k === fx.left - 1 ? 'fx-tick' : ''}"></i>`).join('')}</span>`;
      const meta = fx.left - 1 <= 0 ? `<span class="fx-swap">${tick}<span class="pc-lock fx-lock">${LOCK}</span></span>` : tick;
      gift = `<div class="pc-gift fx-arrive">${giftRow(g.name, meta, true)}</div>`;
      lockedNow = false;
    }
    const c = `<div class="pc-num">${i + 1}</div><div class="pc-body"><div class="pc-name">${esc(p.name)}</div>
      ${gift && gift.startsWith('<div') ? gift : `<div class="pc-gift">${gift}</div>`}</div>`;
    if (front._c !== c) { front.innerHTML = c; front._c = c; }
    el.classList.toggle('revealed', !!p.revealed);
    el.classList.toggle('active', id === S.active && S.phase !== 'over' && !!p.revealed);
    el.classList.toggle('locked', lockedNow);
    el.classList.toggle('has-gift', !!giftOf(P(id)));
    el.classList.toggle('fight', !!inSteal && (S.game ? isContestant(id) : id === S.steal.stealer || id === S.steal.victim));
    if (list.children[i] !== el) list.insertBefore(el, list.children[i] || null);
  });
}

function stageDef() {
  const ph = S.phase;
  switch (ph) {
    case 'lobby': return { key: 'lobby', build: buildLobby };
    case 'shuffle': return { key: 'shuffle', build: buildShuffle };
    case 'reveal': return { key: 'reveal-' + S.revealPid, build: buildReveal };
    case 'choose': return { key: `choose-${S.active}-${S.chain}`, build: buildChoose };
    case 'record': return { key: 'record-' + S.active, build: buildRecord };
    case 'opened': return { key: 'opened-' + S.lastGift, build: buildOpened };
    case 'pick': return { key: 'pick-' + S.active, build: buildPick };
    case 'die': return { key: `die-${S.steal.stealer}-${S.steal.victim}`, build: buildDie };
    case 'intro': case 'countdown': return { key: 'intro-' + S.game.type, build: buildIntro };
    case 'game': return { key: `game-${S.game.type}-${S.game.round}`, build: r => HG[S.game.type].build(r) };
    case 'result': return { key: 'result', build: buildResult };
    case 'over': return { key: 'over', build: buildOver };
  }
  return { key: 'none', build: () => {} };
}
function renderStage() {
  const d = stageDef();
  if (d.key !== stageKey) {
    stageCtl && stageCtl.destroy && stageCtl.destroy();
    stage.innerHTML = '';
    stage.dataset.phase = S.phase;
    stageKey = d.key;
    const r = d.build(stage);
    stageCtl = typeof r === 'function' ? { update: r } : (r || {});
    stage.firstElementChild && stage.firstElementChild.classList.add('enter');
  }
  stageCtl.update && stageCtl.update();
}

function renderControls() {
  const c = $('#controls');
  let h = '';
  const over = S.test && S.phase === 'game' && S.game && S.game.winner;
  c.classList.toggle('arcade-over', !!over);
  if (over) h = `<b>${esc(nm(S.game.winner))} won</b><button class="primary" data-c="again">play again</button><button class="ghost" data-c="done">done</button>`;
  else if (S.game && ['intro', 'countdown', 'game'].includes(S.phase)) {
    const g = S.game;
    const waiting = g.group && g.type === 'memory' && S.phase === 'game' && Object.keys(g.fin || {}).length;
    h = `${waiting ? '<button class="primary sm" data-c="end">show results now</button>' : ''}${contestants(g).map(id => `<button class="ghost sm" data-c="award" data-id="${esc(id)}">award to ${esc(nm(id))}</button>`).join('')}
      ${S.phase === 'game' ? '<button class="ghost sm" data-c="restart">restart</button>' : ''}
      <button class="ghost sm" data-c="regame">change game</button>`;
  }
  if (c._h !== h) { c.innerHTML = h; c._h = h; }
  c.classList.toggle('hidden', !h);
}

function renderBanner() {
  const b = $('#banner');
  const w = !S.test && S.phase === 'game' && S.game && !['reaction', 'trivia', 'rebus', 'unscramble', 'memory', 'feud'].includes(S.game.type) && S.game.winner;
  if (w) {
    const h = `<div class="banner-in"><span>${esc(nm(w))} won</span></div>`;
    if (b._h !== h) { b.innerHTML = h; b._h = h; }
  }
  b.classList.toggle('show', !!w);
}

// ── stage builders ──
function joinUrl() { return new URL('join.html?r=' + S.room, location.href).href; }
function qrSvg(url) {
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 8, margin: 0, scalable: true }); }
  catch (e) { console.warn(e); return '<div class="muted">qr unavailable</div>'; }
}

const DICE = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><g fill="var(--bg)"><circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/></g></svg>';
function buildLobby(root) {
  const url = joinUrl();
  root.append(html(`<div class="lobby">
    <div class="lobby-left">
      <h1 class="display">${S.test ? 'arcade' : 'white<br>elephant'}</h1>
      <div class="qr-card">${qrSvg(url)}</div>
      <div class="scan muted">scan to join</div>
    </div>
    <div class="lobby-right"><div class="player-chips"></div>${S.test ? `<div class="pick-row"><button class="dice-btn" title="pick two random players" aria-label="pick two random players">${DICE}</button><div class="pick-hint muted"></div></div>` : ''}</div>
    ${S.test ? `<div class="start-btn test-pick"><button class="primary" data-t="">spin</button>${DIE_ORDER.map(k => `<button class="ghost" data-t="${k}">${esc(GAMES[k].name)}</button>`).join('')}</div>`
      : '<button class="primary xl start-btn">everyone’s in</button>'}</div>`));
  $('.start-btn', root).addEventListener('click', e => {
    if (!S.test) return startGame();
    const b = e.target.closest('[data-t]'); if (b) startTest(b.dataset.t || null);
  });
  const dice = $('.dice-btn', root);
  if (dice) dice.addEventListener('click', () => {
    const i = dice.firstElementChild;
    i.classList.remove('roll'); void i.getBoundingClientRect(); i.classList.add('roll');
    randomPair();
  });
  $('.player-chips', root).addEventListener('click', e => {
    const x = e.target.closest('[data-rm]'); if (x) return removePlayer(x.dataset.rm);
    const c = e.target.closest('[data-sel]'); if (c) toggleSelect(c.dataset.sel);
  });
  return () => {
    const sel = S.test ? selected() : [];
    const chips = S.players.map(p => `<div class="chip ${online(p.id) ? 'on' : 'off'} ${S.test ? 'can-pick' : ''} ${sel.includes(p.id) ? 'picked' : ''}" ${S.test ? `data-sel="${esc(p.id)}"` : ''}><span class="dot"></span>${esc(p.name)}<button class="x" data-rm="${esc(p.id)}" title="remove">×</button></div>`).join('')
      || '';
    const el = $('.player-chips', root);
    if (el._h !== chips) { el.innerHTML = chips; el._h = chips; }
    $('.start-btn', root).classList.toggle('hidden', S.players.length < 2);
    if (!S.test) return;
    dice.classList.toggle('hidden', S.players.length < 2);
    $$('.test-pick [data-t]', root).forEach(b => { b.disabled = !testPlayers(b.dataset.t || null); });
    $('.pick-hint', root).textContent = S.players.length < 2 || !sel.length ? ''
      : sel.length === 1 ? 'pick at least one more'
      : sel.length === 2 ? `${nm(sel[0])} steals from ${nm(sel[1])}`
      : `${sel.length} players`;
  };
}

function buildShuffle(root) {
  const n = S.players.length;
  const wrap = html(`<div class="shuffle"><div class="eyebrow center">shuffling the turn order</div><div class="deck"></div></div>`);
  root.append(wrap);
  const deck = $('.deck', wrap);
  const cards = Array.from({ length: n }, (_, i) => {
    const c = html('<div class="mini-card card-back"></div>');
    c.style.transform = `translate(-50%,-50%) translate(${i}px, ${-i}px)`;
    deck.append(c); return c;
  });
  let t = 0;
  const iv = setInterval(() => {
    t++;
    const spread = Math.min(26, 520 / Math.max(n, 1));
    cards.forEach((c, i) => {
      if (t > 6) {
        const k = i - (n - 1) / 2;
        c.style.transform = `translate(-50%,-50%) translate(${k * spread}px, ${Math.abs(k) * 3}px) rotate(${k * 2.5}deg)`;
        c.style.zIndex = i;
      } else {
        const x = (Math.random() - .5) * 280, y = (Math.random() - .5) * 110, r = (Math.random() - .5) * 40;
        c.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}deg)`;
        c.style.zIndex = Math.floor(Math.random() * n);
      }
    });
  }, 360);
  return { destroy() { clearInterval(iv); } };
}

function buildReveal(root) {
  const p = P(S.revealPid); if (!p) return;
  const idx = S.order.indexOf(p.id) + 1;
  const first = !S.players.some(q => q.revealed && q.id !== p.id);
  root.append(html(`<div class="reveal">
    <div class="eyebrow center">${first ? 'who goes first?' : `who’s #${idx}?`}</div>
    <div class="big-card"><div class="bc-inner">
      <div class="bc-face bc-back card-back"><span>?</span></div>
      <div class="bc-face bc-front"><div class="bc-num">#${idx}</div><div class="bc-name">${esc(p.name)}</div></div>
    </div></div></div>`));
  return () => { const q = P(S.revealPid); $('.big-card', root).classList.toggle('flipped', !!(q && q.revealed)); };
}

function buildChoose(root) {
  const p = P(S.active);
  root.append(html(`<div class="turn">
    ${S.notice ? `<div class="notice">${esc(S.notice)}</div>` : ''}
    <h1 class="display center">${esc(p.name)}</h1>
    <div class="choice-row">
      <button class="choice-btn open"><span class="ico ico-gift"></span><span class="cb-t">open</span></button>
      <button class="choice-btn steal"><span class="ico ico-devil"></span><span class="cb-t">steal</span><span class="cb-sub"></span></button>
    </div>
    </div>`));
  $('.open', root).addEventListener('click', chooseOpen);
  $('.steal', root).addEventListener('click', chooseSteal);
  return () => {
    const ok = anyStealable();
    $('.steal', root).disabled = !ok;
    $('.cb-sub', root).textContent = '';
  };
}

function buildRecord(root) {
  const p = P(S.active);
  const opts = S.players.filter(q => !broughtOpened(q.id)).map(q => `<option value="${esc(q.id)}">${esc(q.name)}</option>`).join('');
  root.append(html(`<div class="record">
    ${S.notice ? `<div class="notice">${esc(S.notice)}</div>` : ''}
    <h2 class="center">${esc(p.name)}</h2>
    <form class="panel-form">
      <label>gift<input name="gift" maxlength="60" autocomplete="off" required></label>
      <label>brought by<select name="from" required><option value=""></option>${opts}</select></label>
      <div class="row"><button type="button" class="ghost back">back</button><span class="grow"></span><button class="primary">save</button></div>
    </form></div>`));
  const f = $('form', root);
  setTimeout(() => f.gift.focus(), 60);
  f.addEventListener('submit', e => { e.preventDefault(); const from = f.from.value; saveGift(f.gift.value, from); });
  $('.back', root).addEventListener('click', backToChoose);
  $('.back', root).classList.toggle('hidden', !!S.mustOpen);
}

function buildOpened(root) {
  const g = G(S.lastGift); if (!g) return;
  root.append(html(`<div class="opened">
    <div class="eyebrow center">${esc(nm(S.active))}</div>
    <h1 class="display center">${esc(g.name)}</h1>
    <p class="sub center">${g.from ? `from ${esc(g.from)}` : ''}</p>
    <button class="ghost next">next</button></div>`));
  $('.next', root).addEventListener('click', () => { if (S.phase === 'opened') nextReveal(); });
}

function buildPick(root) {
  root.append(html(`<div class="pick">
    <h2 class="center">${esc(nm(S.active))} steals from…</h2>
    <div class="gift-grid"></div>
    <div class="center"><button class="ghost back">back</button></div></div>`));
  $('.gift-grid', root).addEventListener('click', e => { const b = e.target.closest('.gift-tile'); if (b && !b.disabled) pickVictim(b.dataset.id); });
  $('.back', root).addEventListener('click', backToChoose);
  return () => {
    const h = stealTargets().map(q => {
      const g = G(q.giftId), ok = canSteal(g), lk = isLocked(g), left = 2 - g.steals;
      const meta = lk ? `${LOCK} locked` : g.id === S.blocked ? 'just stolen' : pips(left);
      return `<button class="gift-tile ${lk ? 'locked' : ''}" data-id="${esc(q.id)}" ${ok ? '' : 'disabled'}>
        <div class="gt-holder">${esc(q.name)}</div><div class="gt-gift">${esc(g.name)}</div><div class="gt-meta">${meta}</div></button>`;
    }).join('');
    const el = $('.gift-grid', root);
    if (el._h !== h) { el.innerHTML = h; el._h = h; }
  };
}

function buildDie(root) {
  const st = S.steal, gift = G(st.gift);
  root.append(html(`<div class="die-stage">
    <div class="eyebrow center">${esc(nm(st.stealer))} is stealing <b class="hl">${esc(gift ? gift.name : '')}</b> from ${esc(nm(st.victim))}</div>
    <h2 class="center die-title"></h2>
    <div class="die-holder"></div>
  </div>`));
  const wheel = WE.wheelEl();
  $('.die-holder', root).append(wheel);
  WE.wheelSet(wheel, 0, null);
  let last = -1;
  return () => {
    const d = S.die;
    if (d.rollId !== last) { last = d.rollId; requestAnimationFrame(() => WE.wheelSet(wheel, d.rollId, d.face, d.jitter)); }
    const landed = d.face != null && !d.rolling;
    const k = WE.WHEEL[d.face];
    $('.die-title', root).innerHTML = d.rolling ? 'spinning…'
      : d.picked ? esc(GAMES[d.picked].name)
      : d.choosing ? `player’s choice — ${esc(nm(st.stealer))} is picking`
      : landed ? esc(GAMES[k].name) : '';
  };
}

function buildIntro(root) {
  const g = S.game, info = GAMES[g.type], gift = G(S.steal.gift);
  const card = (id, role) => `<div class="vs-card" data-id="${esc(id)}">${role ? `<div class="vs-role">${role}</div>` : ''}<div class="vs-name">${esc(nm(id))}</div><div class="vs-ready"></div></div>`;
  root.append(html(`<div class="intro">
    <h1 class="display center">${esc(info.name)}</h1>
    <p class="sub center rules">${esc((g.group && info.groupRules) || info.rules)}</p>
    ${g.group ? `<div class="versus group">${g.group.map(id => card(id)).join('')}</div>`
      : `<div class="versus">${card(g.a, 'stealer')}<div class="vs-mid">vs</div>${card(g.b, 'defender')}</div>
    <div class="for">for <b>${esc(gift ? gift.name : '')}</b></div>`}
    <button class="ghost sm go">start now</button>
    <div class="countdown"></div></div>`));
  $('.go', root).addEventListener('click', beginGame);
  return () => {
    const cd = S.phase === 'countdown', rd = S.game.ready || {};
    $('.go', root).classList.toggle('hidden', cd);
    for (const card of $$('.vs-card', root)) {
      const on = cd || !!rd[card.dataset.id];
      card.classList.toggle('is-ready', on);
      $('.vs-ready', card).textContent = on ? 'ready' : 'not ready';
    }
    const c = $('.countdown', root);
    c.classList.toggle('show', cd);
    if (cd && c.textContent !== String(S.count)) { c.innerHTML = `<span class="pop">${S.count}</span>`; }
  };
}

function buildResult(root) {
  const st = S.steal, w = S.result.winner, stole = w === st.stealer, g = G(st.gift);
  const willLock = stole && g && g.steals + 1 >= 2;
  root.append(html(`<div class="result">
    <div class="trophy ${stole ? 'steal' : 'keep'}"><span class="ico ${stole ? 'ico-devil' : 'ico-gift'}"></span></div>
    <h1 class="display center">${esc(stole ? `${nm(st.stealer)} takes it!` : `${nm(st.victim)} keeps it!`)}</h1>
    <p class="sub center">${esc(g ? g.name : '')}${willLock ? ` <span class="lock-note">${LOCK} now locked</span>` : ''}</p>
    <button class="primary xl cont">continue</button></div>`));
  $('.cont', root).addEventListener('click', continueResult);
}

function buildOver(root) {
  root.append(html(`<div class="over">
    <h1 class="display center">happy holidays!</h1>
    <div class="over-grid">${S.order.map(P).filter(Boolean).map(p => { const g = giftOf(p); return `
      <div class="over-item ${g && isLocked(g) ? 'locked' : ''}"><div class="oi-name">${esc(p.name)}</div><div class="oi-gift">${g ? esc(g.name) : '—'}</div>${g && g.from ? `<div class="oi-from">from ${esc(g.from)}</div>` : ''}</div>`; }).join('')}
    </div></div>`));
  confetti();
}

function confetti() {
  document.querySelectorAll('body > .confetti').forEach(e => e.remove());
  const layer = html('<div class="confetti"></div>');
  const colors = ['#f0c56a', '#e5484d', '#3dd68c', '#6ea8fe', '#f3f2ef'];
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = colors[i % colors.length];
    s.style.animationDelay = (Math.random() * 3) + 's';
    s.style.animationDuration = (3 + Math.random() * 3) + 's';
    s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    layer.append(s);
  }
  document.body.append(layer);
}

// ───────────────────────── modals / toast ─────────────────────────
function modal(inner, onMount) {
  const root = $('#modal-root');
  root.innerHTML = '';
  const m = html(`<div class="modal-bg"><div class="modal">${inner}</div></div>`);
  m.addEventListener('mousedown', e => { if (e.target === m) closeModal(); });
  root.append(m);
  onMount && onMount(m);
}
const closeModal = () => { $('#modal-root').innerHTML = ''; };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// clicking a player card edits the gift they hold (cards without a gift do nothing)
function openEdit(id) {
  const p = P(id), g = giftOf(p);
  if (!p || !g) return;
  const holderOpts = S.players.filter(q => q.revealed || q.id === id)
    .map(q => `<option value="${esc(q.id)}" ${q.id === id ? 'selected' : ''}>${esc(q.name)}</option>`).join('');
  modal(`<h3>${esc(g.name)}</h3><form class="edit-form">
    <label>gift<input name="gift" value="${esc(g.name)}" maxlength="60" required></label>
    <label>brought by<select name="from" required><option value=""></option>${S.players.map(q => `<option value="${esc(q.id)}" ${giverOf(g) === q.id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select></label>
    <label>held by<select name="holder" required>${holderOpts}</select></label>
    <label>swaps left<select name="left">${[2, 1, 0].map(n => `<option value="${n}" ${2 - g.steals === n ? 'selected' : ''}>${n === 0 ? '0 — locked' : n}</option>`).join('')}</select></label>
    <div class="row"><span class="grow"></span><button type="button" class="ghost cancel">cancel</button><button class="primary">save</button></div>
  </form>`, m => {
    const f = $('form', m);
    $('.cancel', m).addEventListener('click', closeModal);
    f.addEventListener('submit', e => {
      e.preventDefault();
      checkpoint();
      g.name = f.gift.value.trim().slice(0, 60) || g.name;
      g.fromId = f.from.value || null; g.from = g.fromId ? nm(g.fromId) : '';
      g.steals = 2 - Number(f.left.value);
      const to = P(f.holder.value);
      if (to && to.id !== p.id) {
        // moving the gift: whatever the new owner held goes back to the old owner, so nobody holds two
        const theirs = to.giftId;
        to.giftId = g.id; p.giftId = theirs || null;
      }
      closeModal(); commit();
    });
  });
}

function openQr() {
  const url = joinUrl();
  modal(`<div class="qr-card sm">${qrSvg(url)}</div><div class="row"><span class="grow"></span><button class="ghost close">done</button></div>`, m => {
    $('.close', m).addEventListener('click', closeModal);
  });
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

// ───────────────────────── boot ─────────────────────────
function showHome() {
  $('#corner').classList.add('hidden');
  stage.dataset.phase = 'home';
  stage.innerHTML = '';
  stage.append(html(`<div class="home enter"><h1 class="display center">white elephant</h1><button class="primary xl new-game">new game</button></div>`));
  $('.new-game', stage).addEventListener('click', () => { location.href = '?room=' + WE.roomCode(); });
}

function boot() {
  WE.lockdown();
  purgeExpired();
  const room = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z]/g, '');
  const isTest = new URLSearchParams(location.search).has('arcade');
  if (!room) {
    if (isTest) { location.replace('?arcade=1&room=' + WE.roomCode()); return; }
    showHome(); return;
  }
  S = load(room) || fresh(room);
  S.test = isTest;
  if (S.test && !['lobby', 'die', 'intro', 'countdown', 'game', 'result'].includes(S.phase)) endTest();
  if (!S.used) S.used = {};
  resume();
  $('#btn-qr').addEventListener('click', openQr);
  $('#btn-undo').addEventListener('click', undo);
  $('#btn-home').addEventListener('click', () => { location.href = location.pathname; });
  $('#controls').addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    if (b.dataset.c === 'award') award(b.dataset.id);
    if (b.dataset.c === 'again') playAgain();
    if (b.dataset.c === 'end') HG.memory.end();
    if (b.dataset.c === 'done' && S.test && S.phase === 'game' && S.game.winner) toResult();
    if (b.dataset.c === 'restart') restartRound();
    if (b.dataset.c === 'regame') differentGame();
  });
  if (typeof Peer === 'undefined') toast('could not load PeerJS — check the internet connection.');
  else connectPeer();
  commit();
  // keep online indicators fresh
  setInterval(() => { let changed = false; for (const [id, c] of conns) if (!c.open) { conns.delete(id); changed = true; } if (changed) commit(); }, 4000);
}
boot();

// handy for debugging from the console
window.__we = { get state() { return S; }, commit, nextReveal, landDie };
})();
