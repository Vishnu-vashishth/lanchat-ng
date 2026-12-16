// Dev helper: drive the real chat UI on fake terminals and save screenshots
// (HTML in color, plus plain text) of the arcade, a lobby and every game
// mid-match. Three players, so the party games that need three can start.
// Usage: npx tsx scripts/screens.ts <outDir> [cols] [rows]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ChatNode } from '../src/core/node.js';
import { createIdentity } from '../src/crypto/identity.js';
import { TrustStore } from '../src/core/trust.js';
import { History } from '../src/core/history.js';
import { Tui } from '../src/ui/tui.js';
import { GAMES } from '../src/games/registry.js';
import { fakeTty, KEY, until, wait } from '../test/vt.js';

const out = process.argv[2] ?? '.';
const cols = Number(process.argv[3] ?? 120);
const rows = Number(process.argv[4] ?? 36);
const mk = (nick: string) => new ChatNode({ identity: createIdentity(), nick, port: 0, trust: new TrustStore(join(tmpdir(), `scr-${nick}-${Date.now()}.json`)), history: new History(null), discovery: false, discoveryPort: 0, autoConnect: true });
const nodes = ['alice', 'bob', 'carol'].map(mk);
for (const n of nodes) await n.start();
const ttys = nodes.map(() => fakeTty(cols, rows));
const uis = nodes.map((n, i) => {
  const u = new Tui(n, { quiet: true, notifyBody: false, color: true }, new History(null), 'x', { input: ttys[i]!.input, output: ttys[i]!.output });
  u.banner(n.fingerprint, n.boundPort, { discovery: false, history: false });
  return u;
});
const [ta, tb, tc] = ttys as [ReturnType<typeof fakeTty>, ReturnType<typeof fakeTty>, ReturnType<typeof fakeTty>];
for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) await nodes[j]!.connect('127.0.0.1', nodes[i]!.boundPort);
await until(() => nodes.every((n) => n.listPeers().length === 2 && n.listPeers().every((p) => p.nick !== '(unknown)')), 6000, 'mesh');
const shot = (name: string, t = ta) => {
  writeFileSync(join(out, `${name}.html`), t.vt.html());
  writeFileSync(join(out, `${name}.txt`), t.vt.text());
  console.log('saved', name);
};
tb.type('hey, anyone up for a game?\r');
await wait(150);
ta.type('/games\r');
await until(() => ta.vt.text().includes('START A NEW GAME'));
ta.type(KEY.down); await wait(60);
shot('arcade');

// How long to let each game run before the shot, and a few moves to make it interesting.
const ticks: Record<string, number> = { snake: 5200, blast: 6000, paddle: 5000, blocks: 6000, sprint: 4500, tanks: 4500, doodle: 1500, chain: 600, imposter: 9000, wordrush: 4500, lexicon: 7000 };
const moves: Record<string, () => Promise<void>> = {
  doodle: async () => {
    tb.type('sun\r'); ta.type(KEY.enter); await wait(300);
    ta.type(' '); for (let i = 0; i < 12; i++) ta.type(KEY.right); for (let i = 0; i < 6; i++) ta.type(KEY.down);
    await wait(300); tb.type('pizza\r'); await wait(200);
  },
  chain: async () => {
    ta.type('a cat riding a scooter\r'); tb.type('uncle dancing at a wedding\r'); tc.type('chai in the rain\r');
    await until(() => ta.vt.text().includes('DRAW'), 8000, 'draw phase').catch(() => undefined);
    ta.type(' '); for (let i = 0; i < 14; i++) ta.type(KEY.right); for (let i = 0; i < 5; i++) ta.type(KEY.down); ta.type(' ');
    await wait(300);
  },
  lexicon: async () => {
    tb.type('everywhere\r'); await wait(300); ta.type('?\r'); await wait(300);
  },
  imposter: async () => {
    for (const t of [ta, tb, tc]) t.type('spicy\r');
    await wait(400);
  },
};

for (const g of GAMES) {
  // host from the arcade: Esc to chat, then /play <id>
  ta.type(KEY.esc); await wait(650);
  ta.type(`/play ${g.id}\r`);
  await until(() => ta.vt.text().includes(g.title.toUpperCase()));
  await until(() => tb.vt.text().includes(`${g.title} table`));
  if (g.id === 'snake') shot('chat-invite', tb);
  const three = g.min >= 3;
  const guests = three ? [tb, tc] : [tb];
  for (const t of guests) t.type('/play\r');
  await until(() => ta.vt.text().includes(`PLAYERS ${guests.length + 1}/`));
  if (g.bots) { ta.type('b'); await wait(80); }
  if (g.id === 'snake') { await wait(100); shot('lobby'); }
  ta.type(KEY.enter);
  await wait(ticks[g.id] ?? 1500);
  await moves[g.id]?.();
  shot(`${g.id}-alice`); shot(`${g.id}-bob`, tb);
  // the guests leave, alice closes
  for (const t of guests) { t.type(KEY.esc); await wait(650); t.type('y'); await wait(100); t.type(KEY.esc); await wait(650); }
  ta.type(KEY.esc); await wait(650); ta.type('y'); await wait(100);
  if (!ta.vt.text().includes('START A NEW GAME')) { console.log('alice not in arcade after', g.id); console.log(ta.vt.text()); }
}
for (const u of uis) u.close();
for (const n of nodes) n.stop();
process.exit(0);
