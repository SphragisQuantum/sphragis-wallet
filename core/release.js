// What a wallet release is signed over, the check of its two signatures, and the version comparison for update notices.
import { ml_dsa65 } from '../clavis/vendor/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_128s } from '../clavis/vendor/post-quantum/slh-dsa.js';
import { fromHex } from '../chain/bytes.js';

export const RELEASE_LABEL = 'Sphragis release v1\n';

export const releaseMessage = manifestText => new TextEncoder().encode(RELEASE_LABEL + manifestText);

// latest.json is { manifest: "<JSON text>", lattice: "<hex>", hash: "<hex>" }. Both signatures must check out with
// `keys` (the public keys written into the wallet); a key sent by the server is never used. Anything else: null.
export function verifyRelease(latest, keys) {
  try {
    const { manifest, lattice, hash } = latest;
    if (typeof manifest !== 'string') return null;
    const m = releaseMessage(manifest);
    if (ml_dsa65.verify(fromHex(lattice), m, fromHex(keys.lattice)) !== true) return null;
    if (slh_dsa_sha2_128s.verify(fromHex(hash), m, fromHex(keys.hash)) !== true) return null;
    const { version, published, files } = JSON.parse(manifest);
    if (typeof version !== 'string' || !Array.isArray(files)) return null;
    return { version, published, files };
  } catch {
    return null; // bad hex, a malformed key or signature, text that isn't JSON
  }
}

const V = /^\d+\.\d+\.\d+$/;
export function newerVersion(a, b) {
  if (!V.test(a) || !V.test(b)) return false;
  const [x, y] = [a, b].map(v => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
