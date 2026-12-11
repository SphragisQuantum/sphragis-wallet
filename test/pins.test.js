import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const WALLET = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', WALLET), 'utf8');

test('every sha384 pin in wallet/index.html matches its file', () => {
  const pins = [...html.matchAll(/"(\/[^"]+)":"(sha384-[^"]+)"/g), ...html.matchAll(/(?:src|href)="([^"]+)" integrity="(sha384-[^"]+)"/g)]
    .map(([, p, h]) => [p.replace(/^\//, ''), h]);
  assert.ok(pins.length > 50, 'found the pins');
  const missing = [];
  for (const [p, pin] of pins) {
    const file = new URL(p, WALLET);
    if (!existsSync(file)) { missing.push(`/${p}`); continue; }
    assert.equal(`sha384-${createHash('sha384').update(readFileSync(file)).digest('base64')}`, pin, p);
  }
  assert.deepEqual(missing, [], 'pins for files that are missing from wallet/');
});
