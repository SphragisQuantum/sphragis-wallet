import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_DAYS, agoWords, backupDue, replaceFee, expiryShort, expiryWords } from '../core/reminders.js';
import { RELEASE_LABEL, newerVersion, releaseMessage, verifyRelease } from '../core/release.js';
import { existsSync } from 'node:fs';
import { ml_dsa65 } from '../clavis/vendor/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_128s } from '../clavis/vendor/post-quantum/slh-dsa.js';
import { randomBytes } from 'node:crypto';
import { toHex } from '../chain/bytes.js';
import { feeFor } from '../core/fees.js';

// Two tests use files from the main repository (its release signer, node/chain): they run where it sits around this one.
const SIGNER = new URL('../../scripts/sign-release.mjs', import.meta.url);
const MAIN = existsSync(SIGNER) || 'needs the main repository around this one (../scripts, ../node)';
const DAY = 86_400_000;
const now = new Date(2026, 11, 9, 10, 0, 0).getTime(); // local, so the day words don't depend on the time zone

test('backupDue: never backed up, 89 days, 91 days', () => {
  assert.equal(BACKUP_DAYS, 90);
  assert.equal(backupDue(null, now), true);
  assert.equal(backupDue(now - 89 * DAY, now), false);
  assert.equal(backupDue(now - 91 * DAY, now), true);
});

test('agoWords', () => {
  assert.equal(agoWords(now - 3600_000, now), 'today');
  assert.equal(agoWords(now - DAY, now), '1 day ago');
  assert.equal(agoWords(now - 3 * DAY, now), '3 days ago');
  assert.equal(agoWords(now - 30 * DAY, now), '1 month ago');
  assert.equal(agoWords(now - 120 * DAY, now), '4 months ago');
});

test('expiryWords', () => {
  assert.equal(expiryWords({ expires: 0, tip: 100, blockSeconds: 60, now }), '');
  // 60 blocks of 60 s = 1 hour: 11:00 today
  assert.equal(expiryWords({ expires: 160, tip: 100, blockSeconds: 60, now }),
    "If no block takes it by block 160, it's dropped, about 11:00 today.");
  assert.match(expiryWords({ expires: 160 + 14 * 60, tip: 100, blockSeconds: 60, now }), /about 01:00 tomorrow\.$/);
  assert.match(expiryWords({ expires: 100 + 3 * 1440, tip: 100, blockSeconds: 60, now }), /about 10:00 12 Dec\.$/);
});

test('expiryShort', () => {
  assert.equal(expiryShort({ expires: 0, tip: 100, blockSeconds: 60, now }), '');
  assert.equal(expiryShort({ expires: 160, tip: 100, blockSeconds: 60, now }), 'drops ~11:00 today');
  assert.equal(expiryShort({ expires: 160 + 14 * 60, tip: 100, blockSeconds: 60, now }), 'drops ~01:00 tomorrow');
});

test('replaceFee adds the minimum fee for the size', () => {
  const out = replaceFee({ fee: 20_000n, size: 13_210, perKB: 10_000n });
  assert.equal(typeof out, 'bigint');
  assert.equal(out, 20_000n + feeFor(13_210, 10_000n));
  assert.ok(out > 20_000n);
});

test('releaseMessage is the label then the manifest', () => {
  assert.equal(RELEASE_LABEL, 'Sphragis release v1\n');
  assert.deepEqual(releaseMessage('abc'), new TextEncoder().encode('Sphragis release v1\nabc'));
});

test('newerVersion', () => {
  assert.equal(newerVersion('0.3.0', '0.2.0'), true);
  assert.equal(newerVersion('0.10.0', '0.9.0'), true);
  assert.equal(newerVersion('0.3.0-beta', '0.2.0'), false);
  assert.equal(newerVersion('x', '0.2.0'), false);
  assert.equal(newerVersion('0.2.0', '0.2.0'), false);
  assert.equal(newerVersion('0.1.0', '0.2.0'), false);
});

// Throwaway release keys, made here: never the real ones.
const releaseKeys = () => {
  const l = ml_dsa65.keygen(randomBytes(32)), h = slh_dsa_sha2_128s.keygen(randomBytes(48));
  return { secret: { lattice: l.secretKey, hash: h.secretKey }, public: { lattice: toHex(l.publicKey), hash: toHex(h.publicKey) } };
};

test('verifyRelease: a signed manifest checks out; tampering, other keys, one bad signature and garbage fail', { skip: MAIN !== true && MAIN }, async () => {
  const { signRelease } = await import(SIGNER);
  const ours = releaseKeys(), theirs = releaseKeys();
  const manifest = JSON.stringify({ version: '0.3.0', published: '2026-12-09T00:00:00.000Z', files: [{ name: 'a.zip', sha256: '00'.repeat(32), size: 1 }] });
  const latest = signRelease(manifest, ours.secret);
  assert.equal(latest.manifest, manifest);
  assert.deepEqual(verifyRelease(latest, ours.public), JSON.parse(manifest));
  // the text changed after signing
  assert.equal(verifyRelease({ ...latest, manifest: manifest.replace('0.3.0', '9.9.9') }, ours.public), null);
  // a server that signs with its own keys (and even sends them along) is refused
  const forged = { ...signRelease(manifest.replace('0.3.0', '9.9.9'), theirs.secret), keys: theirs.public };
  assert.equal(verifyRelease(forged, ours.public), null);
  assert.equal(verifyRelease(latest, theirs.public), null);
  // one of the two signatures broken
  const flip = hex => (hex[0] === '0' ? '1' : '0') + hex.slice(1);
  assert.equal(verifyRelease({ ...latest, lattice: flip(latest.lattice) }, ours.public), null);
  assert.equal(verifyRelease({ ...latest, hash: flip(latest.hash) }, ours.public), null);
  assert.equal(verifyRelease({ ...latest, hash: forged.hash }, ours.public), null);
  // garbage
  for (const bad of [null, 'x', {}, { manifest: 1, lattice: latest.lattice, hash: latest.hash }, { ...latest, lattice: 'zz' }]) assert.equal(verifyRelease(bad, ours.public), null);
  const junk = signRelease('not json', ours.secret);
  assert.equal(verifyRelease(junk, ours.public), null);
  const noFiles = signRelease(JSON.stringify({ version: '0.3.0' }), ours.secret);
  assert.equal(verifyRelease(noFiles, ours.public), null);
});

test('the wallet learns from /status that a node takes replacements, so Speed up and Cancel show', async () => {
  const { createNode } = await import('../core/node.js');
  const answer = features => async () => ({ ok: true, json: async () => ({ height: 1, features }) });
  const old = createNode({ fetch: answer({ keyChange: true, keysOnce: true }) });
  await old.status();
  assert.equal(old.features.replace, false, 'an older node: no buttons');
  const now = createNode({ fetch: answer({ keyChange: true, keysOnce: true, replace: true }) });
  await now.status();
  assert.equal(now.features.replace, true);
});

test('incoming payments: the first check stays quiet, then each new one is announced once', async () => {
  const { newIncoming, incomingWords, SEEN_MAX } = await import('../core/notify.js');
  const me = `0x${'a'.repeat(64)}`, ben = `0x${'b'.repeat(64)}`;
  const pay = (id, extra = {}) => ({ id, from: ben, to: me, amount: '200000000', height: 5, ...extra });
  const old = [pay('1'), pay('2')];
  const first = newIncoming({ payments: old, me, seen: null });
  assert.deepEqual([first.fresh, first.seen], [[], ['1', '2']], 'an old history is not announced');
  const waiting = pay('3', { height: null, coming: true });
  const next = newIncoming({ payments: [waiting, ...old], me, seen: first.seen });
  assert.deepEqual(next.fresh.map(p => p.id), ['3']);
  assert.equal(newIncoming({ payments: [{ ...waiting, height: 9 }, ...old], me, seen: next.seen }).fresh.length, 0, 'not again once it is in a block');
  const others = [pay('4', { from: me }), pay('5', { to: ben }), pay('6', { kind: 'keyChange' })];
  assert.equal(newIncoming({ payments: others, me, seen: [] }).fresh.length, 0, 'sent, someone else\'s and key changes are not incoming');
  assert.equal(newIncoming({ payments: [pay('new')], me, seen: Array.from({ length: SEEN_MAX }, (_, i) => `x${i}`) }).seen.length, SEEN_MAX);

  assert.deepEqual(incomingWords([waiting], a => (a === ben ? 'Ben' : '')), { title: 'Received 2 SPHR', body: 'From Ben, on its way.', id: '3' });
  assert.equal(incomingWords([pay('7')]).body, 'From 0xbbbbbb…bbbb.');
  assert.deepEqual(incomingWords([pay('8'), pay('9', { amount: '50000000' })]), { title: 'Received 2 payments', body: '2.5 SPHR in all.', id: '' });

  // A release from the swap reserve has no sender: it still counts, and the notice names the reserve.
  const release = { id: 'r', kind: 'release', to: me, amount: '300000000', fee: '1000', deposit: { hash: 'cd'.repeat(32), index: 3 }, set: 0, height: null };
  assert.deepEqual(newIncoming({ payments: [release], me, seen: [] }).fresh, [release]);
  assert.deepEqual(incomingWords([release]), { title: 'Received 3 SPHR', body: 'From the swap reserve, on its way.', id: 'r' });
});

test('a release from the swap reserve is from "swap reserve" in the CSV and in search', async () => {
  const { paymentsCsv, filterPayments } = await import('../core/csv.js');
  const me = `0x${'b'.repeat(64)}`;
  const release = { id: 'e1'.repeat(32), kind: 'release', to: me, amount: '500000000', fee: '336000', deposit: { hash: 'cd'.repeat(32), index: 3 }, set: 0, height: 41, time: 1_800_000_000 };
  assert.match(paymentsCsv([release], me).split('\r\n')[1], /^[^,]*,received,swap reserve,0xb/);
  const asked = [];
  assert.deepEqual(filterPayments([release], me, { text: 'swap', who: address => (asked.push(address), '') }), [release]);
  assert.ok(!asked.includes(undefined), 'no name is looked up for a missing sender');
});

test('the wallet and proof page copies of rules.js and networks/ follow node/chain, so they know the same networks', { skip: MAIN !== true && MAIN }, async () => {
  const { readFileSync } = await import('node:fs');
  const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const node = read('node/chain/rules.js').replace("'../vendor/hashes/sha2.js'", "'../clavis/vendor/hashes/sha2.js'");
  for (const copy of ['wallet/chain', 'public/proof-lib/chain']) {
    assert.equal(read(`${copy}/rules.js`), node, `${copy}/rules.js`);
    for (const key of ['mainnet', 'rehearsal']) assert.equal(read(`${copy}/networks/${key}.js`), read(`node/chain/networks/${key}.js`), `${copy}/networks/${key}.js`);
  }
});
