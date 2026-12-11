// What every screen shares: the locked wallet file, what the node last said, and a few helpers.
import { coins } from '../../core/money.js';
import { cleanAccounts } from '../../core/accounts.js';
import { cleanBook } from '../../core/book.js';
import { esc, icon } from './dom.js';
import { band } from './scene.js';
import { host, node } from './host.js';
import { NETWORKS } from '/chain/rules.js';

export const state = {
  hello: null, // what the desktop app or website said about itself
  settings: null,
  vault: null, // the locked wallet file; its address is readable without the password
  info: null, // { address, kind, generation } while unlocked
  status: null, // the node's latest status
  network: null, // the node's description of its network
  account: null, // the node's view of the account in use
  online: false,
  accounts: [], // [{ index, name, address }]: Account I, II… from the same words
  active: 0, // the account in use
  book: [], // the address book: [{ name, address }]
  labels: {}, // payment id → the owner's label
  seen: '', // the network this wallet last used, to notice a node on another network
  wrongNet: '', // set when the node is on a different network
  payLink: null, // a payment request waiting to fill in Send
  wallets: { current: '', list: [] }, // every wallet in this browser: [{ id, name, kind, address }]
  adding: false, // set while a wallet is being added next to the others
};

export const redraw = () => dispatchEvent(new Event('redraw'));
export const go = to => { if (location.hash === to) redraw(); else location.hash = to; };
export const isWatch = () => state.vault?.type === 'sphragis-watch';
// The address in use: the chosen account while unlocked, or the wallet's own address.
export const me = () => (!isWatch() && state.info?.address) || state.vault?.address || '';
export const accountName = () => state.accounts.find(a => a.index === state.active)?.name ?? 'My wallet';
// The accounts the lists show: every one the owner hasn't hidden (the one in use always shows).
export const shownAccounts = () => state.accounts.filter(a => !a.hidden || a.index === state.active);
// What can be done to accounts (add, rename, switch, hide, show, look for old ones). app.js fills this in, so the
// rail menu and Settings use the very same steps.
export const accountActs = {};
// A removed wallet leaves no note of its addresses in this browser: what the faucet button remembered goes with it.
export function forgetFaucet(addresses, last = false) {
  try {
    for (const a of new Set(addresses)) if (a) { localStorage.removeItem(`sphragis-faucet:${a}`); localStorage.removeItem(`sphragis-faucet-ids:${a}`); localStorage.removeItem(backupKey(a)); }
    if (last) localStorage.removeItem('sphragis-faucet-ids'); // the older, shared list, once no wallet is left here
  } catch { /* storage is off: nothing was kept */ }
}
// When this wallet's words last passed a check on this device (ms), or null. Kept per wallet address.
const backupKey = a => `sphragis-backup-checked:${a}`;
export function backupChecked() {
  try { return Number(localStorage.getItem(backupKey(state.vault?.address))) || null; } catch { return null; }
}
export function markBackupChecked() {
  try { localStorage.setItem(backupKey(state.vault.address), String(Date.now())); } catch { /* storage is off: it asks again */ }
}
export const thisWallet = () => state.wallets.list.find(w => w.id === state.wallets.current) ?? null;
// After the open wallet changed (another one opened, or it was removed): its file, accounts and labels.
export async function reopen() {
  state.wallets = await host.wallets();
  state.vault = await host.loadVault(); state.info = null; state.account = null; state.after = null; state.seen = ''; state.wrongNet = '';
  await loadData();
}

// The small files kept next to the wallet: account names, the address book, labels and the network last seen.
export async function loadData() {
  const [acc, book, labels, network] = await Promise.all(['accounts', 'book', 'labels', 'network'].map(n => host.data(n).catch(() => null)));
  const main = state.vault?.address ?? '';
  const mine = acc?.main === main;
  state.accounts = main && !isWatch() ? cleanAccounts(mine ? acc.list : [], main) : [];
  state.active = mine && state.accounts.some(a => a.index === acc.active) ? acc.active : 0;
  state.book = cleanBook(book);
  state.labels = labels && typeof labels === 'object' ? labels : {};
  state.seen = typeof network === 'string' ? network : '';
}
export const saveAccounts = () => host.saveData('accounts', { main: state.vault.address, list: state.accounts, active: state.active });
export const saveBook = () => host.saveData('book', state.book);
export const saveLabels = () => host.saveData('labels', state.labels);
export const net = () => ({ name: state.status?.network ?? '' });
// Amounts show the number and the Sphragis mark as the coin sign. On a test network a small tag says so.
export const NM = '<svg class="nm" viewBox="0 0 700 700" role="img" aria-label="Sphragis coins"><path fill="currentColor" d="M364 0c6-0 0-7 20 3c20 10 78 45 97 57c19 12 12 8 19 16c7 8 16 21 21 31c5 10 6 20 6 30c0 10-3 21-7 31c-4 10-10 18-20 28c-10 10-24 21-38 29c-14 8-28 14-44 19c-16 5-35 10-53 13c-18 3-36 4-55 4c-19 0-41-3-58-5c-17-2-31-6-44-10c-13-4-13-2-34-13c-21-11-76-44-94-54c-18-10-26 1-17-7c9-8 54-33 68-41c14-8 11-5 18-5c7 0 7-1 23 7c16 8 56 34 72 43c16 9 19 8 27 10c8 2 11 3 20 4c9 1 25 1 35 0c10-1 18-2 27-4c9-2 18-6 25-10c7-4 12-7 18-12c6-5 12-14 15-20c3-6 4-11 4-17c0-6 0-12-4-19c-4-7-1-10-19-23c-18-13-83-40-90-53c-7-13 36-22 46-27c10-5 10-5 16-5ZM488 43c21 10 122 64 149 80c27 16 10 11 13 16c3 5 3 13 3 17c0 4-1 6-2 8c-1 2 9-4-6 5c-15 9-64 36-85 49c-21 13-26 16-40 30c-14 14-33 33-47 52c-14 19-29 44-39 63c-10 19-16 36-21 54c-5 18-10 33-12 52c-2 19-2 43 0 60c2 17 6 29 11 40c5 11 14 22 20 29c6 7 8 7 13 11c5 4 10 8 19 11c9 3 28 5 37 6c9 1 11 0 19-1c8-1 45-19 27-7c-18 12-111 66-137 80c-26 14-11 2-16 2c-5 0-9-2-12-5c-3-3-6 11-8-10c-2-21 1-84-1-113c-2-29-4-39-10-59c-6-20-15-43-24-62c-9-19-19-37-31-54c-12-17-26-33-39-46c-13-13-27-25-39-34c-12-9-21-14-34-20c-13-6-31-12-44-14c-13-2-27-1-36 0c-9 1-12 2-19 5c-7 3-13 6-20 12c-7 6-19 20-25 27c-6 7-6 10-9 18c-3 8-7 51-9 29c-2-22-2-128 0-158c2-30 6-15 9-19c3-4 7-5 11-6c4-1-10-10 10 0c20 10 85 49 110 62c25 13 23 9 39 13c16 4 43 9 59 11c16 2 24 2 39 2c15 0 38-2 54-4c16-2 31-6 44-9c13-3 20-6 32-11c12-5 29-13 40-20c11-7 20-14 29-23c9-9 18-20 23-29c5-9 8-17 10-27c2-10 3-23 1-34c-2-11-6-23-12-33c-6-10-15-20-22-28c-7-8-43-28-22-18ZM277 50c6-2 11-1 16 0c5 1-1-4 14 5c15 9 63 37 77 47c14 10 7 7 9 11c2 4 4 7 4 11c0 4-1 8-2 11c-1 3-2 6-5 10c-3 4-10 9-15 12c-5 3-6 5-14 7c-8 2-21 7-35 8c-14 1-33 0-47-3c-14-3-31-3-38-16c-7-13-1-51-1-64c0-13 1-8 4-13c3-5 8-13 13-17c5-4 14-7 20-9ZM666 175c2 12 1 68 0 84c-1 16-2 9-5 14c-3 5 5 3-11 13c-16 10-66 37-84 49c-18 12-17 13-25 23c-8 10-19 29-25 39c-6 10-6 12-8 21c-2 9-5 25-6 34c-1 9 0 13 2 20c2 7 7 17 11 23c4 6 9 9 15 12c6 3 12 5 20 5c8 0 9 3 28-7c19-10 72-52 87-51c15 1 1 45 1 57c0 12-2 9-4 13c-2 4-4 8-7 11c-3 3 8-3-10 8c-18 11-78 45-98 55c-20 10-15 5-22 7c-7 2-13 3-22 3c-9 0-24-2-33-5c-9-3-16-9-22-14c-6-5-11-13-15-19c-4-6-7-12-9-20c-2-8-5-21-6-31c-1-10-1-20 0-31c1-11 2-21 4-33c2-12 6-25 10-38c4-13 6-23 15-40c9-17 22-41 36-60c14-19 36-43 49-56c13-13 9-9 29-22c20-13 75-43 93-54c18-11 10-22 12-10ZM125 300c7-1 11-1 19 0c8 1 21 4 29 7c8 3 9 3 18 8c9 5 21 11 34 21c13 10 30 24 44 41c14 17 31 39 42 59c11 20 20 40 27 58c7 18 11 36 14 52c3 16 2 19 3 41c1 22-1 71 0 89c1 18 14 23 3 20c-11-3-55-30-69-39c-14-9-12-11-15-16c-3-5-4 3-5-15c-1-18 2-71 1-93c-1-22-2-24-8-38c-6-14-18-33-25-44c-7-11-11-13-17-19c-6-6-15-12-22-16c-7-4-13-7-20-8c-7-1-17-1-23 0c-6 1-10 2-15 6c-5 4-12 9-16 16c-4 7-6 5-7 26c-1 21 8 88 0 101c-8 13-37-19-47-26c-10-7-12-9-15-15c-3-6-4 1-5-19c-1-20-1-76 0-99c1-23 4-29 7-39c3-10 6-15 10-22c4-7 8-12 14-17c6-5 16-12 23-15c7-3 14-4 21-5ZM590 341c6-2 4-1 15 5c11 6 39 24 49 32c10 8 9 12 11 19c2 7 0 16-1 22c-1 6-3 10-6 15c-3 5 0 4-14 13c-14 9-58 33-72 41c-14 8-9 4-14 5c-5 1-12 2-17 0c-5-2-10-5-13-10c-3-5-6-13-7-20c-1-7-1-12 0-20c1-8 1-15 6-26c5-11 14-30 21-40c7-10 14-15 21-21c7-6 15-13 21-15ZM161 425c3 0 7-1 12 0c5 1 11 3 18 8c7 5 17 12 26 22c9 10 19 26 25 39c6 13 8 30 10 39c2 9 0 13 0 16c0 3 7-2-2 3c-9 5-40 23-51 29c-11 6-11 4-16 5c-5 1-9 0-14-1c-5-1-11-3-15-6c-4-3-8-5-11-10c-3-5-8 0-9-19c-1-19 0-76 1-95c1-19 4-15 7-20c3-5 9-7 12-9c3-2 4-1 7-1Z"/></svg>';
// The networks by name for people (the one function for it); any other network goes by its title.
const NAMES = { 'sphragis-mainnet-1': 'Sphragis (mainnet)', 'sphragis-testnet-1': 'Testnet', 'sphragis-testnet-2': 'Rehearsal testnet' };
const rulesOf = id => Object.values(NETWORKS).find(n => n.name === id);
export const netName = (id = state.status?.network ?? '') => NAMES[id] ?? rulesOf(id)?.title ?? ((state.network?.id === id && state.network.name) || id);
export const onMain = () => state.status?.network === 'sphragis-mainnet-1';
export const onTest = () => !onMain();
// Mined with RandomX (the mainnet even before this copy of rules.js builds it): the node's own miner, not a web page's.
export const onRandomX = () => onMain() || rulesOf(state.status?.network)?.pow === 'randomx';
// A network with a reserve has real coins: no faucet and no testnet links there. One this copy of rules.js doesn't
// build (the mainnet before its inputs are in, or a newer network) is taken to have one.
export const noReserve = () => { const n = rulesOf(state.status?.network); return Boolean(n && !n.reserve); };
// The explorer of the network in use, or '' for a network without a public one. deploy/stage-wallet.py puts the site in.
const SITE = 'https://example.com';
const SITE_HOST = SITE.replace(/^https:\/\/(mainnet\.|rehearsal\.)?/, ''); // the same on a wallet deployed for the mainnet or the rehearsal host
export const explorerURL = () => ({ 'sphragis-testnet-1': `https://${SITE_HOST}/explorer`, 'sphragis-testnet-2': `https://rehearsal.${SITE_HOST}/explorer`, 'sphragis-mainnet-1': `https://mainnet.${SITE_HOST}/explorer` })[state.status?.network] ?? '';
// The network a payment goes on, as a tag (app.js keeps every [data-nettag] up to date) and as a confirmation row.
export const netTag = () => `<span class="tag${onMain() ? ' wait' : ''}" data-nettag${netName() ? '' : ' hidden'}>${esc(netName())}</span>`;
export const netRow = () => `<div><dt>Network</dt><dd>${netTag()}</dd></div>`;
export const realNote = () => (onMain() ? `<div class="note warn" style="margin-bottom:12px"><div><b>Real coins on the Sphragis mainnet</b>What you send here has real value, and once a block holds it, it can’t be undone.</div></div>` : '');
export const testTag = () => (onTest() && netName() ? `<span class="tag nt">${esc(netName())}</span>` : '');
export const testCoins = () => 'coins';
export const amount = (units, digits = 8) => `<span class="amt">${coins(units, digits)}${NM}</span>`;
export { host, node };

// One question per address at a time: a screen opening while the same answer is on its way waits for that one.
// state.accountFor says whose answer state.account is, so a screen can show it at once and refresh after.
let asking = null;
export async function loadAccount() {
  const who = me(); if (!who) return null;
  if (asking?.who === who) return asking.p;
  // The node lists an address's waiting payments only when it sent them. Payments coming in (like a faucet gift) are
  // found in the node's list of waiting payments and shown too, marked as waiting, until a block takes them.
  const coming = node.waiting ? node.waiting().catch(() => []) : Promise.resolve([]);
  const p = Promise.all([node.account(who), coming]).then(([a, w]) => {
    const known = new Set((a.payments ?? []).map(x => x.id));
    const extra = (Array.isArray(w) ? w : []).filter(x => x?.to === who && x.from !== who && x.kind !== 'keyChange' && !known.has(x.id)).map(x => ({ ...x, height: null, coming: true }));
    if (extra.length) a = { ...a, payments: [...extra, ...(a.payments ?? [])] };
    if (me() === who) { state.account = a; state.accountFor = who; state.accountAt = Date.now(); }
    dispatchEvent(new CustomEvent('account', { detail: { account: a, who } })); // app.js announces payments coming in
    return a;
  })
    .finally(() => { if (asking?.p === p) asking = null; });
  asking = { who, p };
  return p;
}
// The last answer for the address in use, if there is one (shown while a fresh one is asked for).
export const cachedAccount = () => (state.account && state.accountFor === me() ? state.account : null);

// The opening of each screen: Greek title, plain English, a line, and engraved art.
export function hero({ la, en, lead = '', art = '', alt = '', extra = '' }) {
  return `<header class="hero rise"><div><h1>${la}</h1><p class="en">${en}</p>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</div>${art ? `<img class="art" src="ui/art/${art}.webp" alt="${esc(alt)}" decoding="async">` : ''}</header>`;
}

// The top of each screen inside the app: an English title, its Greek name, one line, and buttons.
export function page({ title, la = '', sub = '', acts = '', back = '', art = '', alt = '', hero = '' }) {
  if (art) return band({ art, alt, title, la, sub, acts, back, hero });
  return `${back ? `<a class="back" href="${esc(String(back[0]).startsWith('#/') ? back[0] : '#/overview')}">${icon('back')} ${esc(back[1])}</a>` : ''}<header class="ph"><div><h1>${title}${la ? `<span class="la" lang="el">${la}</span>` : ''}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</header>`;
}

// An empty state: a small engraved picture, a line, and what to do next.
// An empty list: the kit's state card, with a calm line icon and no colour.
const EMPTY_ICON = '<span class="k-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 13l2.5-7h11L20 13v5H4zM4 13h5l1 2h4l1-2h5"/></svg></span>';
export const emptyState = ({ title, text = '', action = '' }) => `<div class="k-state empty">${EMPTY_ICON}<div>${title ? `<b>${title}</b>` : ''}${text ? `<p>${text}</p>` : ''}${action ? `<div class="k-act">${action}</div>` : ''}</div></div>`;

// Tabs inside a screen. items: [[key, label]]; each links to #/<screen>/<key>.
export const tabs = (screen, items, current) => `<nav class="tabs" role="tablist">${items.map(([k, label]) => `<a role="tab" href="#/${screen}/${k}" aria-selected="${k === current}">${label}</a>`).join('')}</nav>`;

// A request that failed: a plain line where the answer would have been, and a button that really asks again.
// `again` may take a while; the button waits for it, so two tries never run at once.
export function tryAgain(el, { title = '', text, again, label = 'Try again' }) {
  if (!el) return;
  el.innerHTML = `<div class="note bad retry" role="alert"><div>${title ? `<b>${esc(title)}</b>` : ''}${esc(text)}</div><button class="btn sm" type="button" data-again>${esc(label)}</button></div>`;
  const b = el.querySelector('[data-again]');
  b.onclick = async () => { b.disabled = true; b.textContent = 'Trying…'; try { await again(); } catch { /* the caller shows what went wrong */ } finally { if (b.isConnected) { b.disabled = false; b.textContent = label; } } };
}
export const loading = (text = 'Loading…') => `<p class="loading"><span class="spin"></span> ${text}</p>`;

export const needs = (text = 'Needs chain support') => `<span class="tag need">${text}</span>`;
export const dirIcon = out => `<span class="dir ${out ? 'out' : 'in'}">${icon(out ? 'out' : 'in')}</span>`;
