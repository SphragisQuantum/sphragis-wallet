// Payments coming in: which ones haven't been announced yet. Pure, so it can be tested without a browser.
// A payment is announced once, when the wallet first sees it, whether it is still waiting or already in a block.
// The first time an address is checked, everything there is taken as already known, so an old history stays quiet.
import { coins } from './money.js';

export const SEEN_MAX = 500; // ids kept per address: far more than arrive between two checks

// A release from the swap reserve has no sender but counts as coming in.
// payments: the account's list (newest first, as the node gives it); seen: the ids kept so far, or null the first time.
// Returns the payments to announce and the ids to keep.
export function newIncoming({ payments = [], me, seen }) {
  const incoming = payments.filter(p => p?.id && p.to === me && p.from !== me && p.kind !== 'keyChange');
  if (!Array.isArray(seen)) return { fresh: [], seen: incoming.map(p => p.id).slice(0, SEEN_MAX) };
  const known = new Set(seen);
  const fresh = incoming.filter(p => !known.has(p.id));
  return { fresh, seen: [...fresh.map(p => p.id), ...seen].slice(0, SEEN_MAX) };
}

// The words for a notice: one payment by its sender, several as a count and a total.
//   name: the sender's name in the address book, if any
export function incomingWords(fresh, name = () => '') {
  if (fresh.length === 1) {
    const [p] = fresh, who = p.kind === 'release' ? 'the swap reserve' : name(p.from) || `${p.from.slice(0, 8)}…${p.from.slice(-4)}`;
    return { title: `Received ${coins(p.amount)} SPHR`, body: `From ${who}${p.height ? '' : ', on its way'}.`, id: p.id };
  }
  const total = fresh.reduce((sum, p) => sum + BigInt(p.amount), 0n);
  return { title: `Received ${fresh.length} payments`, body: `${coins(total)} SPHR in all.`, id: '' };
}
