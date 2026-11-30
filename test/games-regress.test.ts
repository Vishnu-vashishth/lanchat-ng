import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ChatNode } from '../src/core/node.js';
import { createIdentity } from '../src/crypto/identity.js';
import { TrustStore } from '../src/core/trust.js';
import { History } from '../src/core/history.js';
import { Tui } from '../src/ui/tui.js';
import { GameHub } from '../src/games/hub.js';
import { TableHost } from '../src/games/host.js';
import { Canvas } from '../src/games/term/canvas.js';
import { toKey } from '../src/games/term/keys.js';
import { gameById } from '../src/games/registry.js';
import { makeRng } from '../src/games/rng.js';
import type { GameDef, Settings } from '../src/games/types.js';
import type { GameMsg } from '../src/games/proto.js';
import { fakeTty, KEY, until, wait } from './vt.js';

// Regressions for bugs found in review: hostile frames, a lone survivor, seats
// for latecomers, the suit picker, stale invites, and the arcade highlight.

function makeNode(nick: string): ChatNode {
  const dir = join(tmpdir(), `lcng-reg-${nick}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return new ChatNode({
    identity: createIdentity(),
    nick,
    port: 0,
    trust: new TrustStore(join(dir, 'trust.json')),
    history: new History(null),
    discovery: false,
    discoveryPort: 0,
    autoConnect: true,
  });
}

function makeUi(node: ChatNode, tty: ReturnType<typeof fakeTty>): Tui {
  const ui = new Tui(node, { quiet: true, notifyBody: false, color: true }, new History(null), join(tmpdir(), 'unused'), { input: tty.input, output: tty.output });
  ui.banner(node.fingerprint, node.boundPort, { discovery: false, history: false });
  return ui;
}

async function pair(): Promise<{ alice: ChatNode; bob: ChatNode; ta: ReturnType<typeof fakeTty>; tb: ReturnType<typeof fakeTty>; ua: Tui; ub: Tui; done: () => void }> {
  const alice = makeNode('alice');
  const bob = makeNode('bob');
  await alice.start();
  await bob.start();
  const ta = fakeTty(120, 36);
  const tb = fakeTty(120, 36);
  const ua = makeUi(alice, ta);
  const ub = makeUi(bob, tb);
  await bob.connect('127.0.0.1', alice.boundPort);
  await until(() => bob.listPeers()[0]?.nick === 'alice' && alice.listPeers()[0]?.nick === 'bob', 4000, 'hello');
  return { alice, bob, ta, tb, ua, ub, done: () => { ua.close(); ub.close(); alice.stop(); bob.stop(); } };
}

test('a hostile host cannot crash or freeze a player with malformed frames', async () => {
  const { ta, tb, ub, done } = await pair();
  try {
    ta.type('/play blast\r');
    await until(() => tb.vt.text().includes('opened a Blast Yard table'), 4000, 'invite');
    tb.type('/play\r');
    await until(() => ta.vt.text().includes('PLAYERS 2/8'), 4000, 'seated');
    ta.type(KEY.enter);
    await until(() => !!ub.games.client?.frame, 4000, 'playing');
    const c = ub.games.client!;
    const forge = (d: unknown) => {
      c.receive({ t: 'game', room: c.room, gid: c.gid, op: 'frame', d } as GameMsg);
      ub.games.emit('change');
    };
    const good = c.frame as Record<string, unknown>;
    forge({ ...good, p: [42, null, { x: 1 }, [0, 1e9, -5, 1]], b: [[1e9, -1e9, 'x', 99]] }); // junk players and bombs
    await wait(80);
    forge({ ...good, w: 1e9, h: -4, g: 'zz', m: { evil: 1 } }); // nonsense sizes and types
    await wait(80);
    forge({ bogus: true }); // not a view at all
    await wait(80);
    assert.ok(tb.vt.altActive, 'still in the game screen, process alive');
    forge(good);
    await until(() => tb.vt.text().includes('BLAST YARD'), 2000, 'recovers on the next good frame');
  } finally {
    done();
  }
});

test('paddle frames with absurd paddle sizes draw instantly', () => {
  const def = gameById('paddle')!;
  const client = def.client();
  const frame = { W: 60, H: 22, s: [[0, 0, 4, 1e15, 3, 1, 0, 0, 0], [2, 1, -1e9, 4e8, 3, 1, 0, 0, 0]], b: [[300, 200, 0]], o: null, ph: 'play', cd: 0, L: 5, m: '' };
  const players = [{ slot: 0, nick: 'a', bot: false }, { slot: 1, nick: 'b', bot: false }];
  const t0 = Date.now();
  client.draw(new Canvas(60, 22), frame, { me: 0, players, nick: () => 'x', color: true, now: 0 });
  assert.ok(Date.now() - t0 < 200, 'no runaway loop');
});

function startLogic(id: string, n: number, bots: boolean, settings: Settings = {}) {
  const def = gameById(id) as GameDef;
  const st: Settings = {};
  for (const s of def.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const players = Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: bots }));
  return def.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(3), feed: () => undefined });
}

test('when everyone else leaves, the last player wins and the match ends', () => {
  for (const id of ['blast', 'snake', 'paddle', 'blocks', 'sprint', 'tanks']) {
    const logic = startLogic(id, 2, false);
    for (let i = 0; i < 80; i++) logic.tick(); // past the countdown
    logic.drop(1);
    let ticks = 0;
    while (!logic.done && ticks < (60 * 1000) / logic.tickMs) {
      logic.tick();
      ticks++;
    }
    assert.ok(logic.done, `${id} ends`);
    assert.equal(logic.standings()[0]!.slot, 0, `${id}: the one who stayed ranks first`);
  }
});

test('a latecomer gets a seat in a party game even after someone left', () => {
  const sent: { id: string; m: GameMsg }[] = [];
  const host = new TableHost(gameById('doodle')!, 'lobby', { selfId: 'host', send: (id, m) => sent.push({ id, m }), local: () => undefined, advertise: () => undefined }, 'host', { cols: 120, rows: 36 });
  host.join('bob', 'bob', { cols: 120, rows: 36 });
  host.join('carol', 'carol', { cols: 120, rows: 36 });
  assert.ok(host.start());
  host.leave('bob'); // bob's seat is still on the scoreboard
  host.join('eve', 'eve', { cols: 120, rows: 36 });
  const eves = sent.filter((x) => x.id === 'eve' && x.m.op === 'table').map((x) => x.m.d as { you: number | null; spec: boolean });
  const last = eves[eves.length - 1]!;
  assert.equal(last.spec, false, 'eve plays, she is not stuck watching');
  assert.notEqual(last.you, null);
  host.close('done');
});

test('leaving a room forgets its tables; joining a vanished table fails fast', async () => {
  const alice = makeNode('alice');
  const bob = makeNode('bob');
  await alice.start();
  await bob.start();
  const ha = new GameHub(alice);
  const hb = new GameHub(bob);
  try {
    await bob.connect('127.0.0.1', alice.boundPort);
    await until(() => alice.listPeers()[0]?.nick === 'bob' && bob.listPeers()[0]?.nick === 'alice', 4000, 'hello');
    ha.host('snake', 'lobby', { cols: 120, rows: 36 });
    await until(() => hb.tables().length === 1, 4000, 'ad');
    const gid = hb.tables()[0]!.gid;
    bob.leave('lobby');
    assert.equal(hb.tables().length, 0);
    ha.leave();
    bob.join('lobby');
    await wait(200);
    assert.equal(hb.tables().length, 0, 'no stale invite after coming back');
    // A join for a table that is gone gets an immediate answer.
    hb.ads.set(gid, { gid, room: 'lobby', hostId: alice.fingerprint, seen: Date.now(), kind: 'snake', title: 'Snake Arena', host: 'alice', n: 1, max: 8, phase: 'lobby' });
    const c = hb.join(gid, { cols: 120, rows: 36 })!;
    await until(() => !!c.closed, 3000, 'closed reply');
    assert.match(c.closed!, /gone/);
  } finally {
    ha.stop();
    hb.stop();
    alice.stop();
    bob.stop();
  }
});

test('the arcade highlight stays on its game when a new table appears', async () => {
  const { ta, tb, ua, done } = await pair();
  try {
    ta.type('/games\r');
    await until(() => ta.vt.text().includes('START A NEW GAME'), 2000, 'arcade');
    ta.type(KEY.down); // Snake -> Blast
    await until(() => ta.vt.lines().some((l) => l.includes('▶ Blast Yard')), 2000, 'blast highlighted');
    tb.type('/play snake\r'); // bob's table pushes a new entry onto the top of the list
    await until(() => ua.games.tables().length === 1 && ta.vt.text().includes('OPEN TABLES') && ta.vt.text().includes('Snake Arena · bob'), 4000, 'ad listed');
    ta.type(KEY.enter);
    await until(() => ta.vt.text().includes('BLAST YARD'), 2000, 'hosted Blast, not joined Snake');
    assert.equal(ua.games.hosted?.def.id, 'blast');
  } finally {
    done();
  }
});

test('a lone Esc is a plain Esc, so games can use it', () => {
  const esc = toKey('\x1b', { name: 'escape', meta: true, sequence: '\x1b' }); // what readline sends
  assert.equal(esc?.name, 'escape');
  assert.equal(esc?.meta, false);
  assert.equal(toKey('x', { name: 'x', meta: true })?.meta, true, 'Alt+x keeps its meta flag');
});

test('Enter in an empty input box reaches the game: it locks an Imposter vote', async () => {
  const nodes = ['alice', 'bob', 'carol'].map(makeNode);
  for (const n of nodes) await n.start();
  const ttys = nodes.map(() => fakeTty(120, 36));
  const uis = nodes.map((n, i) => makeUi(n, ttys[i]!));
  const [ta, tb, tc] = ttys as [ReturnType<typeof fakeTty>, ReturnType<typeof fakeTty>, ReturnType<typeof fakeTty>];
  try {
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) await nodes[j]!.connect('127.0.0.1', nodes[i]!.boundPort);
    await until(() => nodes.every((n) => n.listPeers().length === 2 && n.listPeers().every((p) => p.nick !== '(unknown)')), 6000, 'mesh');
    ta.type('/play imposter\r');
    await until(() => tb.vt.text().includes('opened an Imposter table') && tc.vt.text().includes('opened an Imposter table'), 4000, 'invites');
    tb.type('/play\r');
    tc.type('/play\r');
    await until(() => ta.vt.text().includes('PLAYERS 3/10'), 4000, 'seated');
    ta.type(KEY.enter);
    const ub = uis[1]!;
    await until(() => !!ub.games.client?.frame, 4000, 'playing');
    // Skip the clue rounds: straight to the vote.
    const logic = (uis[0]!.games.hosted as unknown as { logic: { startVote(): void; seats: { slot: number; vote: number }[] } }).logic;
    logic.startVote();
    await until(() => (ub.games.client!.frame as { ph?: string }).ph === 'vote', 3000, 'vote phase');
    const me = ub.games.client!.table!.you!;
    tb.type(KEY.enter); // nothing typed, so the key goes to the game
    await until(() => logic.seats.find((s) => s.slot === me)!.vote >= 0, 2000, 'vote locked with Enter');
    tb.type('sus\r'); // with text in the box, Enter still sends it to the table talk
    await until(() => ta.vt.text().includes('sus'), 3000, 'talk delivered');
  } finally {
    for (const u of uis) u.close();
    for (const n of nodes) n.stop();
  }
});

test('the arcade lists every game on an 80x24 screen', async () => {
  const alice = makeNode('alice');
  await alice.start();
  const t = fakeTty(80, 24);
  const u = makeUi(alice, t);
  try {
    t.type('/games\r');
    await until(() => t.vt.text().includes('START A NEW GAME'), 2000, 'arcade');
    for (const g of (await import('../src/games/registry.js')).GAMES) assert.ok(t.vt.text().includes(g.title), `${g.title} is listed`);
    assert.ok(t.vt.lines().length <= 24);
  } finally {
    u.close();
    alice.stop();
  }
});

test('mid-race the bottom line does not offer T for chat, because T types', async () => {
  const alice = makeNode('alice');
  await alice.start();
  const t = fakeTty(100, 30);
  const u = makeUi(alice, t);
  try {
    t.type('/play sprint\r');
    await until(() => t.vt.text().includes('TYPE SPRINT'), 3000, 'lobby');
    t.type('b'); // a bot to race
    await until(() => t.vt.text().includes('PLAYERS 2/'), 2000, 'bot seated');
    t.type(KEY.enter);
    await until(() => (u.games.client?.frame as { ph?: string } | null)?.ph === 'race', 8000, 'race on');
    await wait(150);
    const bottom = t.vt.lines().at(-1) ?? '';
    assert.ok(bottom.includes('Esc leave'), bottom);
    assert.ok(!bottom.includes('T chat'), `bottom line: ${bottom}`);
  } finally {
    u.close();
    alice.stop();
  }
});
