// Opens the wallet, draws the app shell (side bar and top bar), picks the screen, and keeps the numbers fresh.
import { cut } from '../../core/money.js';
import { $, $$, esc, eyes, icon, modal, nf, speed, toast, dropdowns } from './dom.js';
import { ask, isUnlocked, lock, setAutoLock, setUnlocked, whenLocked } from './keys.js';
import { idbGet } from './idb.js';
import { DESKTOP, DOWNLOAD_PAGE, checkUpdate, host, updateOut, useAdapter } from './host.js';
import { accountActs, accountName, explorerURL, forgetFaucet, go, isWatch, loadAccount, loadData, me, netName, noReserve, node, onMain, reopen, saveAccounts, shownAccounts, state, thisWallet, tryAgain } from './state.js';
import { MAX_ACCOUNTS, NAME_MAX, defaultName, nextIndex, cleanName, nameTaken } from '../../core/accounts.js';
import { readLink } from '../../core/money.js';
import { incomingWords, newIncoming } from '../../core/notify.js';
import { nameFor } from '../../core/book.js';
import { applyTheme, effectiveTheme, setTheme } from './theme.js';
import { animate, grain, lockup, stagePlain } from './scene.js';
import { askPassword, close as closeSheet, openSheet, sheetOpen } from './wallets.js';
import { sigil } from './sigil.js';
import { create, importOld, restore, unlock, watch, welcome } from './screens/start.js';

applyTheme();
grain();

const NAV = [
['overview', 'Overview', 'home'], ['send', 'Send', 'send'], ['receive', 'Receive', 'recv'], ['history', 'History', 'hist'],
  ['grp', 'Protection'], ['security', 'Security', 'shield'],
  ...(DESKTOP ? [['grp', 'Mining'], ['mine', 'Miner', 'pick']] : []), // the desktop app mines on this computer
]; // Settings opens from the Wallets sheet's footer (design/wallet-flows.md); the rail keeps what people do with money
const KEYS = NAV.filter(n => n[0] !== 'grp').map(n => n[0]);
// The screens after unlocking load the first time they're opened, so the first screen needs only start.js.
// A page left open across an update holds old file hashes, so a screen it hasn't loaded yet is refused.
// Reload once to pick up the new page. The session keeps which build already reloaded (app.js's own hash), so a
// broken file can't loop, and a later update still gets its one reload.
const BUILD = document.querySelector('script[type="module"][src$="app.js"]')?.integrity || 'dev';
const stale = e => { if (sessionStorage.getItem('sphragis-wallet-reloaded') !== BUILD) { sessionStorage.setItem('sphragis-wallet-reloaded', BUILD); location.reload(); } throw e; };
const later = (file, name) => (...args) => ({ later: import(file).then(m => { sessionStorage.removeItem('sphragis-wallet-reloaded'); return m[name](...args); }, stale) });
const overview = later('./screens/overview.js', 'overview'), send = later('./screens/wallet.js', 'send'), receive = later('./screens/wallet.js', 'receive'),
  history = later('./screens/wallet.js', 'history'), payment = later('./screens/wallet.js', 'payment'), security = later('./screens/security.js', 'security'), settings = later('./screens/settings.js', 'settings');
const miner = later('./screens/mine.js', 'mine'); // the Miner (the header's mining pill links to it)
const OPEN = { overview, send, receive, history, security, settings, mine: miner };
const ALIAS = { home: 'overview', portfolio: 'history/charts' };
const BEFORE = { welcome, create, restore, import: importOld, watch };
// Watch-only: an address and no keys. These screens work; Send and the key parts of Security explain why not.
const WATCH_OK = ['overview', 'receive', 'history', 'settings', 'send', 'security', 'mine'];

// Wires one part of the shell, if this page has it.
const wire = (sel, f) => { const el = $(sel); if (el) f(el); };
wire('#nav', el => { el.innerHTML = NAV.map(([k, t, i]) => (k === 'grp' ? `<div class="grp">${t}</div>` : `<a href="#/${k}" data-k="${k}" title="${t} (${KEYS.indexOf(k) + 1})" aria-label="${t}">${icon(i)}<span>${t}</span><kbd aria-hidden="true">${KEYS.indexOf(k) + 1}</kbd></a>`)).join('')
; });

wire('#lockup', el => { el.outerHTML = lockup(); });
// Phones: five screens in a bar at the bottom; the Menu button opens the rest.
const TABS = [['overview', 'Overview', 'home'], ['send', 'Send', 'send'], ['receive', 'Receive', 'recv'], ['history', 'History', 'hist'], ['security', 'Security', 'shield']];
// The footer every Sphragis app shares (kit: footer nav[aria-label="Footer"]), at the end of each screen's scroll.
const NMARK = '<svg class="ic" viewBox="0 0 700 700" aria-hidden="true"><path fill="currentColor" d="M364 0c6-0 0-7 20 3c20 10 78 45 97 57c19 12 12 8 19 16c7 8 16 21 21 31c5 10 6 20 6 30c0 10-3 21-7 31c-4 10-10 18-20 28c-10 10-24 21-38 29c-14 8-28 14-44 19c-16 5-35 10-53 13c-18 3-36 4-55 4c-19 0-41-3-58-5c-17-2-31-6-44-10c-13-4-13-2-34-13c-21-11-76-44-94-54c-18-10-26 1-17-7c9-8 54-33 68-41c14-8 11-5 18-5c7 0 7-1 23 7c16 8 56 34 72 43c16 9 19 8 27 10c8 2 11 3 20 4c9 1 25 1 35 0c10-1 18-2 27-4c9-2 18-6 25-10c7-4 12-7 18-12c6-5 12-14 15-20c3-6 4-11 4-17c0-6 0-12-4-19c-4-7-1-10-19-23c-18-13-83-40-90-53c-7-13 36-22 46-27c10-5 10-5 16-5ZM488 43c21 10 122 64 149 80c27 16 10 11 13 16c3 5 3 13 3 17c0 4-1 6-2 8c-1 2 9-4-6 5c-15 9-64 36-85 49c-21 13-26 16-40 30c-14 14-33 33-47 52c-14 19-29 44-39 63c-10 19-16 36-21 54c-5 18-10 33-12 52c-2 19-2 43 0 60c2 17 6 29 11 40c5 11 14 22 20 29c6 7 8 7 13 11c5 4 10 8 19 11c9 3 28 5 37 6c9 1 11 0 19-1c8-1 45-19 27-7c-18 12-111 66-137 80c-26 14-11 2-16 2c-5 0-9-2-12-5c-3-3-6 11-8-10c-2-21 1-84-1-113c-2-29-4-39-10-59c-6-20-15-43-24-62c-9-19-19-37-31-54c-12-17-26-33-39-46c-13-13-27-25-39-34c-12-9-21-14-34-20c-13-6-31-12-44-14c-13-2-27-1-36 0c-9 1-12 2-19 5c-7 3-13 6-20 12c-7 6-19 20-25 27c-6 7-6 10-9 18c-3 8-7 51-9 29c-2-22-2-128 0-158c2-30 6-15 9-19c3-4 7-5 11-6c4-1-10-10 10 0c20 10 85 49 110 62c25 13 23 9 39 13c16 4 43 9 59 11c16 2 24 2 39 2c15 0 38-2 54-4c16-2 31-6 44-9c13-3 20-6 32-11c12-5 29-13 40-20c11-7 20-14 29-23c9-9 18-20 23-29c5-9 8-17 10-27c2-10 3-23 1-34c-2-11-6-23-12-33c-6-10-15-20-22-28c-7-8-43-28-22-18ZM277 50c6-2 11-1 16 0c5 1-1-4 14 5c15 9 63 37 77 47c14 10 7 7 9 11c2 4 4 7 4 11c0 4-1 8-2 11c-1 3-2 6-5 10c-3 4-10 9-15 12c-5 3-6 5-14 7c-8 2-21 7-35 8c-14 1-33 0-47-3c-14-3-31-3-38-16c-7-13-1-51-1-64c0-13 1-8 4-13c3-5 8-13 13-17c5-4 14-7 20-9ZM666 175c2 12 1 68 0 84c-1 16-2 9-5 14c-3 5 5 3-11 13c-16 10-66 37-84 49c-18 12-17 13-25 23c-8 10-19 29-25 39c-6 10-6 12-8 21c-2 9-5 25-6 34c-1 9 0 13 2 20c2 7 7 17 11 23c4 6 9 9 15 12c6 3 12 5 20 5c8 0 9 3 28-7c19-10 72-52 87-51c15 1 1 45 1 57c0 12-2 9-4 13c-2 4-4 8-7 11c-3 3 8-3-10 8c-18 11-78 45-98 55c-20 10-15 5-22 7c-7 2-13 3-22 3c-9 0-24-2-33-5c-9-3-16-9-22-14c-6-5-11-13-15-19c-4-6-7-12-9-20c-2-8-5-21-6-31c-1-10-1-20 0-31c1-11 2-21 4-33c2-12 6-25 10-38c4-13 6-23 15-40c9-17 22-41 36-60c14-19 36-43 49-56c13-13 9-9 29-22c20-13 75-43 93-54c18-11 10-22 12-10ZM125 300c7-1 11-1 19 0c8 1 21 4 29 7c8 3 9 3 18 8c9 5 21 11 34 21c13 10 30 24 44 41c14 17 31 39 42 59c11 20 20 40 27 58c7 18 11 36 14 52c3 16 2 19 3 41c1 22-1 71 0 89c1 18 14 23 3 20c-11-3-55-30-69-39c-14-9-12-11-15-16c-3-5-4 3-5-15c-1-18 2-71 1-93c-1-22-2-24-8-38c-6-14-18-33-25-44c-7-11-11-13-17-19c-6-6-15-12-22-16c-7-4-13-7-20-8c-7-1-17-1-23 0c-6 1-10 2-15 6c-5 4-12 9-16 16c-4 7-6 5-7 26c-1 21 8 88 0 101c-8 13-37-19-47-26c-10-7-12-9-15-15c-3-6-4 1-5-19c-1-20-1-76 0-99c1-23 4-29 7-39c3-10 6-15 10-22c4-7 8-12 14-17c6-5 16-12 23-15c7-3 14-4 21-5ZM590 341c6-2 4-1 15 5c11 6 39 24 49 32c10 8 9 12 11 19c2 7 0 16-1 22c-1 6-3 10-6 15c-3 5 0 4-14 13c-14 9-58 33-72 41c-14 8-9 4-14 5c-5 1-12 2-17 0c-5-2-10-5-13-10c-3-5-6-13-7-20c-1-7-1-12 0-20c1-8 1-15 6-26c5-11 14-30 21-40c7-10 14-15 21-21c7-6 15-13 21-15ZM161 425c3 0 7-1 12 0c5 1 11 3 18 8c7 5 17 12 26 22c9 10 19 26 25 39c6 13 8 30 10 39c2 9 0 13 0 16c0 3 7-2-2 3c-9 5-40 23-51 29c-11 6-11 4-16 5c-5 1-9 0-14-1c-5-1-11-3-15-6c-4-3-8-5-11-10c-3-5-8 0-9-19c-1-19 0-76 1-95c1-19 4-15 7-20c3-5 9-7 12-9c3-2 4-1 7-1Z"/></svg>';
const ic = k => icon(k).replace('<svg ', '<svg class="ic" ');
// The footer is one quiet line: every way out is in the rail (example.com, Docs) and the header (Explorer).
// It names the network in use; the faucet and the browser miner are for test networks only. netState redraws it
// when the network changes (data-net).
const MARK = '<svg class="nm" viewBox="0 0 700 700" role="img" aria-label="SPHR"><path fill="currentColor" d="M364 0c6-0 0-7 20 3c20 10 78 45 97 57c19 12 12 8 19 16c7 8 16 21 21 31c5 10 6 20 6 30c0 10-3 21-7 31c-4 10-10 18-20 28c-10 10-24 21-38 29c-14 8-28 14-44 19c-16 5-35 10-53 13c-18 3-36 4-55 4c-19 0-41-3-58-5c-17-2-31-6-44-10c-13-4-13-2-34-13c-21-11-76-44-94-54c-18-10-26 1-17-7c9-8 54-33 68-41c14-8 11-5 18-5c7 0 7-1 23 7c16 8 56 34 72 43c16 9 19 8 27 10c8 2 11 3 20 4c9 1 25 1 35 0c10-1 18-2 27-4c9-2 18-6 25-10c7-4 12-7 18-12c6-5 12-14 15-20c3-6 4-11 4-17c0-6 0-12-4-19c-4-7-1-10-19-23c-18-13-83-40-90-53c-7-13 36-22 46-27c10-5 10-5 16-5ZM488 43c21 10 122 64 149 80c27 16 10 11 13 16c3 5 3 13 3 17c0 4-1 6-2 8c-1 2 9-4-6 5c-15 9-64 36-85 49c-21 13-26 16-40 30c-14 14-33 33-47 52c-14 19-29 44-39 63c-10 19-16 36-21 54c-5 18-10 33-12 52c-2 19-2 43 0 60c2 17 6 29 11 40c5 11 14 22 20 29c6 7 8 7 13 11c5 4 10 8 19 11c9 3 28 5 37 6c9 1 11 0 19-1c8-1 45-19 27-7c-18 12-111 66-137 80c-26 14-11 2-16 2c-5 0-9-2-12-5c-3-3-6 11-8-10c-2-21 1-84-1-113c-2-29-4-39-10-59c-6-20-15-43-24-62c-9-19-19-37-31-54c-12-17-26-33-39-46c-13-13-27-25-39-34c-12-9-21-14-34-20c-13-6-31-12-44-14c-13-2-27-1-36 0c-9 1-12 2-19 5c-7 3-13 6-20 12c-7 6-19 20-25 27c-6 7-6 10-9 18c-3 8-7 51-9 29c-2-22-2-128 0-158c2-30 6-15 9-19c3-4 7-5 11-6c4-1-10-10 10 0c20 10 85 49 110 62c25 13 23 9 39 13c16 4 43 9 59 11c16 2 24 2 39 2c15 0 38-2 54-4c16-2 31-6 44-9c13-3 20-6 32-11c12-5 29-13 40-20c11-7 20-14 29-23c9-9 18-20 23-29c5-9 8-17 10-27c2-10 3-23 1-34c-2-11-6-23-12-33c-6-10-15-20-22-28c-7-8-43-28-22-18ZM277 50c6-2 11-1 16 0c5 1-1-4 14 5c15 9 63 37 77 47c14 10 7 7 9 11c2 4 4 7 4 11c0 4-1 8-2 11c-1 3-2 6-5 10c-3 4-10 9-15 12c-5 3-6 5-14 7c-8 2-21 7-35 8c-14 1-33 0-47-3c-14-3-31-3-38-16c-7-13-1-51-1-64c0-13 1-8 4-13c3-5 8-13 13-17c5-4 14-7 20-9ZM666 175c2 12 1 68 0 84c-1 16-2 9-5 14c-3 5 5 3-11 13c-16 10-66 37-84 49c-18 12-17 13-25 23c-8 10-19 29-25 39c-6 10-6 12-8 21c-2 9-5 25-6 34c-1 9 0 13 2 20c2 7 7 17 11 23c4 6 9 9 15 12c6 3 12 5 20 5c8 0 9 3 28-7c19-10 72-52 87-51c15 1 1 45 1 57c0 12-2 9-4 13c-2 4-4 8-7 11c-3 3 8-3-10 8c-18 11-78 45-98 55c-20 10-15 5-22 7c-7 2-13 3-22 3c-9 0-24-2-33-5c-9-3-16-9-22-14c-6-5-11-13-15-19c-4-6-7-12-9-20c-2-8-5-21-6-31c-1-10-1-20 0-31c1-11 2-21 4-33c2-12 6-25 10-38c4-13 6-23 15-40c9-17 22-41 36-60c14-19 36-43 49-56c13-13 9-9 29-22c20-13 75-43 93-54c18-11 10-22 12-10ZM125 300c7-1 11-1 19 0c8 1 21 4 29 7c8 3 9 3 18 8c9 5 21 11 34 21c13 10 30 24 44 41c14 17 31 39 42 59c11 20 20 40 27 58c7 18 11 36 14 52c3 16 2 19 3 41c1 22-1 71 0 89c1 18 14 23 3 20c-11-3-55-30-69-39c-14-9-12-11-15-16c-3-5-4 3-5-15c-1-18 2-71 1-93c-1-22-2-24-8-38c-6-14-18-33-25-44c-7-11-11-13-17-19c-6-6-15-12-22-16c-7-4-13-7-20-8c-7-1-17-1-23 0c-6 1-10 2-15 6c-5 4-12 9-16 16c-4 7-6 5-7 26c-1 21 8 88 0 101c-8 13-37-19-47-26c-10-7-12-9-15-15c-3-6-4 1-5-19c-1-20-1-76 0-99c1-23 4-29 7-39c3-10 6-15 10-22c4-7 8-12 14-17c6-5 16-12 23-15c7-3 14-4 21-5ZM590 341c6-2 4-1 15 5c11 6 39 24 49 32c10 8 9 12 11 19c2 7 0 16-1 22c-1 6-3 10-6 15c-3 5 0 4-14 13c-14 9-58 33-72 41c-14 8-9 4-14 5c-5 1-12 2-17 0c-5-2-10-5-13-10c-3-5-6-13-7-20c-1-7-1-12 0-20c1-8 1-15 6-26c5-11 14-30 21-40c7-10 14-15 21-21c7-6 15-13 21-15ZM161 425c3 0 7-1 12 0c5 1 11 3 18 8c7 5 17 12 26 22c9 10 19 26 25 39c6 13 8 30 10 39c2 9 0 13 0 16c0 3 7-2-2 3c-9 5-40 23-51 29c-11 6-11 4-16 5c-5 1-9 0-14-1c-5-1-11-3-15-6c-4-3-8-5-11-10c-3-5-8 0-9-19c-1-19 0-76 1-95c1-19 4-15 7-20c3-5 9-7 12-9c3-2 4-1 7-1Z"/></svg>';
const foot = () => `<footer class="appfoot slim" data-net="${esc(state.status?.network ?? '')}"><div class="fb"><span class="fl">${NMARK}<b>Sphragis</b> <i>wallet</i></span><p class="end">${onMain() ? `${esc(netName())}: real coins.` : netName() ? `${esc(netName())} ${MARK} has no value.` : ''}</p></div><nav aria-label="Footer">${[
  ...(noReserve() ? [['https://example.com/faucet', ic('in'), 'Faucet'], ['https://example.com/miner.html', ic('pick'), 'Miner']] : []), ['https://example.com/coin.html', ic('chart'), '$SPHR'],
].map(([h, i, t]) => `<a href="${h}" rel="noopener">${i}<span>${t}</span></a>`).join('')}</nav></footer>`;
// The ways out to the rest of Sphragis sit at the foot of the rail, just above the account box (founder, 7 Dec).
wire('.rail-foot', el => { if ($('#sitelinks')) return;
  const SITES = [['', 'Explorer', 'Every block and payment on this network', ic('search'), 'phone explink'], ['https://example.com', 'example.com', 'The Sphragis website', NMARK], ['https://docs.example.com', 'Docs', 'Guides and how it works', ic('doc')]];
  el.insertAdjacentHTML('beforebegin', `<nav id="sitelinks" class="sitelinks" aria-label="Sphragis"><div class="grp">Sphragis</div>${SITES.map(([h, t, d, i, c]) => `<a class="ext${c ? ` ${c}` : ''}" href="${h}" rel="noopener" title="${d}" aria-label="${t}"${h ? '' : ' hidden'}>${i}<span>${t}</span></a>`).join('')}</nav>`); });

// The side bar folds to a thin strip (desktop and tablet widths): the mark, the screens as icons, the account as its
// portrait. The choice is kept on this device; boot-theme.js puts html.slim on before the first frame.
const RAIL_KEY = 'sphragis-wallet-rail';
// the node connection, shown as a dot on the wallet picture in the rail (see netState)
const NET = { kind: 'soon', say: 'Looking for the node' };
const netDot = () => `<i class="sgdot ${NET.kind}" title="${esc(NET.say)}"></i>`;
const isSlim = () => document.documentElement.classList.contains('slim') && matchMedia('(min-width: 861px)').matches;
const FOLD = '<svg viewBox="0 0 6 5" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 0h1v1h-1zM5 0h1v1h-1zM1 1h1v1h-1zM4 1h1v1h-1zM0 2h1v1h-1zM3 2h1v1h-1zM1 3h1v1h-1zM4 3h1v1h-1zM2 4h1v1h-1zM5 4h1v1h-1z"/></svg>';
function foldLabel() {
  const slim = document.documentElement.classList.contains('slim');
  wire('#railtog', b => { const t = slim ? 'Expand the side bar' : 'Collapse the side bar'; b.setAttribute('aria-label', t); b.title = `${t} ([)`; b.setAttribute('aria-expanded', String(!slim)); });
}
// The fold's motion: one spring (320 ms, cubic-bezier(.2,.9,.25,1) in style.css) for the button, the [ key and a drag
// let go. html.railanim is on only while it runs; at its end 'railsettle' tells the balance card to draw once more.
const SPRING_MS = 320, OPEN_W = 244, SLIM_W = 72;
function settle() {
  const root = document.documentElement;
  root.classList.add('railanim'); clearTimeout(fold.t);
  fold.t = setTimeout(() => { root.classList.remove('railanim'); dispatchEvent(new Event('railsettle')); }, SPRING_MS + 60);
}
function fold(slim = !document.documentElement.classList.contains('slim')) {
  settle();
  document.documentElement.classList.toggle('slim', slim);
  try { slim ? localStorage.setItem(RAIL_KEY, 'slim') : localStorage.removeItem(RAIL_KEY); } catch { /* private mode */ }
  closeAcctMenu(); hideRailTip(); foldLabel();
}
// The rail's whole right edge is a handle (founder, 7 Dec): the rail follows the pointer 1:1 (a CSS variable, no
// transition), the labels fade and slide with it, and on release it springs to folded or open: a quick flick decides
// by its direction, a slow drag by which side of halfway it ends. Mouse, pen and touch (tablets); phones have the tab bar.
function railGrip(g) {
  if (g.dataset.on) return; g.dataset.on = '1';
  const root = document.documentElement, app = g.closest('.app') ?? $('.app');
  let s = null;
  g.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !matchMedia('(min-width: 861px)').matches) return;
    e.preventDefault(); g.setPointerCapture(e.pointerId);
    s = { x: e.clientX, w0: root.classList.contains('slim') ? SLIM_W : OPEN_W, w: 0, moved: false, pts: [[e.clientX, e.timeStamp]] };
  });
  g.addEventListener('pointermove', e => {
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!s.moved) {
      if (Math.abs(dx) < 3) return;
      s.moved = true; clearTimeout(fold.t); root.classList.remove('railanim', 'slim'); root.classList.add('raildrag'); closeAcctMenu(); hideRailTip();
    }
    let w = s.w0 + dx; // past either end it gives a little, like a rubber band
    if (w < SLIM_W) w = SLIM_W - Math.min(14, (SLIM_W - w) * 0.25); else if (w > OPEN_W) w = OPEN_W + Math.min(14, (w - OPEN_W) * 0.25);
    s.w = w;
    app.style.setProperty('--rw', `${w.toFixed(1)}px`);
    root.style.setProperty('--railp', Math.max(0, Math.min(1, (w - SLIM_W) / (OPEN_W - SLIM_W))).toFixed(3));
    s.pts.push([e.clientX, e.timeStamp]); if (s.pts.length > 5) s.pts.shift();
  });
  const end = e => {
    if (!s) return; const d = s; s = null;
    if (!d.moved) return;
    const [x0, t0] = d.pts[0], v = (e.clientX - x0) / Math.max(1, e.timeStamp - t0); // px per ms over the last moves
    const slim = Math.abs(v) > 0.4 ? v < 0 : d.w < (SLIM_W + OPEN_W) / 2;
    root.classList.remove('raildrag');
    settle(); // on before the width lets go, so the spring starts from where the pointer left it
    app.style.removeProperty('--rw'); root.style.removeProperty('--railp');
    root.classList.toggle('slim', slim);
    try { slim ? localStorage.setItem(RAIL_KEY, 'slim') : localStorage.removeItem(RAIL_KEY); } catch { /* private mode */ }
    foldLabel();
  };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  g.addEventListener('lostpointercapture', e => { if (s) end(e); });
}
wire('.rail', el => {
  if (!$('#railtog')) el.insertAdjacentHTML('afterend', `<button class="railtog" id="railtog" type="button" aria-controls="nav">${FOLD}</button>`);
  $('#railtog').onclick = () => fold();
  if (!$('#railgrip')) el.insertAdjacentHTML('afterend', '<div class="railgrip" id="railgrip" aria-hidden="true"></div>');
  railGrip($('#railgrip'));
  foldLabel();
  // Folded, each icon says its name beside it (the browser's own slow tooltip is held back meanwhile).
  const show = e => {
    const it = e.target.closest?.('#nav a, #sitelinks a, #acct, .lockup, #hstat'); if (!it || !isSlim() || it.contains(e.relatedTarget)) return;
    const t = it.dataset.tip ?? it.getAttribute('title') ?? '', lab = it.querySelector(':scope>span:not(.sgav):not(.sr)')?.textContent.trim();
    if (it.hasAttribute('title')) { it.dataset.title = it.title; it.removeAttribute('title'); }
    const text = it.dataset.tip ? t : lab && !(it.dataset.title ?? '').startsWith(lab) ? `${lab}\n${it.dataset.title ?? ''}`.trim() : it.dataset.title || lab || '';
    const tip = $('#tip'); if (!tip || !text) return;
    // The name sits beside its own icon, just outside the folded bar: never over the logo or the Testnet tag. An
    // item with no place on screen, or a bar that is open (it shows the names itself), gets no tip.
    const r = it.getBoundingClientRect(), bar = el.getBoundingClientRect();
    if (!r.width || !r.height || bar.width > 140) return;
    tip.textContent = text; tip.classList.add('railtip');
    tip.style.left = `${Math.min(Math.max(bar.right, r.right) + 10, innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${Math.max(8, Math.min(innerHeight - tip.offsetHeight - 8, r.top + r.height / 2 - tip.offsetHeight / 2))}px`; tip.style.opacity = 1;
    railTipOn = it;
  };
  const hide = e => { if (railTipOn && (!e.relatedTarget || !railTipOn.contains(e.relatedTarget))) hideRailTip(); };
  el.addEventListener('pointerover', show); el.addEventListener('focusin', show);
  el.addEventListener('pointerout', hide); el.addEventListener('focusout', hide);
  // A tip never outlives what it names: any click, key, scroll, new screen or change of size takes it away.
  for (const what of ['pointerdown', 'keydown', 'wheel', 'hashchange', 'resize', 'blur']) addEventListener(what, () => { if (railTipOn) hideRailTip(); }, { capture: true, passive: true });
});
let railTipOn = null;
function hideRailTip() {
  if (railTipOn?.dataset.title !== undefined) { railTipOn.setAttribute('title', railTipOn.dataset.title); delete railTipOn.dataset.title; }
  railTipOn = null;
  const tip = $('#tip'); if (tip?.classList.contains('railtip')) { tip.style.opacity = 0; tip.classList.remove('railtip'); }
}
function closeAcctMenu() { if (sheetOpen()) closeSheet(); }
// Explorer: a button in the header, next to the night switch (founder, 7 Dec).
wire('#theme', el => { if (!$('#explore')) el.insertAdjacentHTML('beforebegin', `<a class="btn sm explore explink" id="explore" href="" rel="noopener" title="Every block and payment on this network" hidden>${icon('search')}<span>Explorer</span></a>`); });
wire('#tabbar', el => { el.innerHTML = TABS.map(([k, t, i]) => `<a href="#/${k}" data-k="${k}">${icon(i)}<span>${t}</span></a>`).join(''); });
wire('#menubtn', el => { el.onclick = () => { const open = document.body.classList.toggle('navopen'); el.setAttribute('aria-expanded', String(open)); el.textContent = open ? 'Close' : 'Menu'; }; });
const closeNav = () => { document.body.classList.remove('navopen'); wire('#menubtn', el => { el.setAttribute('aria-expanded', 'false'); el.textContent = 'Menu'; }); };
wire('#mode', el => { el.hidden = true; });
// Log out: one name everywhere (header, Wallets sheet, the L key). It locks the wallet and shows Unlock.
wire('#lock', el => { el.className = 'ib logout'; el.innerHTML = icon('lock'); el.title = 'Log out (L)'; el.setAttribute('aria-label', 'Log out'); el.onclick = () => lock(); });
// Phones: the wallet chip sits in the header row, beside the theme switch.
wire('#menubtn', el => { if (!$('#hchip')) el.insertAdjacentHTML('beforebegin', '<button class="hchip" id="hchip" type="button" aria-haspopup="dialog" aria-expanded="false" hidden></button>'); $('#hchip').onclick = () => openSheet(); });
// Phones: the theme switch sits in the top row beside Menu, the same plaque size (the header row under it is gone).
wire('#menubtn', el => { if (!$('#railtheme')) el.insertAdjacentHTML('beforebegin', '<button class="ib railtheme" id="railtheme" type="button" aria-label="Switch light or dark theme" title="Theme"></button>'); });
const THEMES = ['#theme', '#railtheme'];
const themeIcon = () => THEMES.forEach(s => wire(s, el => { el.innerHTML = icon(effectiveTheme() === 'dark' ? 'sun' : 'moon'); }));
THEMES.forEach(s => wire(s, el => { el.onclick = () => setTheme(effectiveTheme() === 'dark' ? 'light' : 'dark'); }));
addEventListener('theme', () => { themeIcon(); current?.live?.().catch(() => {}); current?.onTheme?.(); });
themeIcon();

let current = null, ends = [], drawn = 0;
// State C of design/wallet-flows.md: a wallet is open (unlocked, or a watched address). Then start screens are plain pages.
const inside = () => Boolean(state.vault) && (isUnlocked() || isWatch());

// Cancel in an add-a-wallet page inside the app: back to the screen they were on, as if the flow was never opened.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a.addcancel'); if (!a || !inside()) return;
  e.preventDefault(); state.adding = false;
  if (window.history.state?.addflow) window.history.back(); else location.replace(state.addFrom || '#/overview');
});
// A payment id in an address: 64 hex digits, with or without 0x.
const txId = arg => (/^(?:0x)?[0-9a-f]{64}$/i.test(arg ?? '') ? arg.toLowerCase().replace(/^0x/, '') : null);
const isTx = h => (h ?? '').startsWith('#/tx/');
// Each history step remembers where its screen was scrolled, so stepping back (from a payment to its list, say)
// lands where it was left. On phones the page itself scrolls; on wider screens the view does. Both are kept.
try { window.history.scrollRestoration = 'manual'; } catch { /* an old browser keeps its own way */ }
const places = new Map(); // history step → { v, d }
let steps = 0;
const stepKey = () => window.history.state?.step;
addEventListener('scroll', () => { const k = stepKey(), v = $('#view'); if (k && v) places.set(k, { v: v.scrollTop, d: document.scrollingElement?.scrollTop ?? 0 }); }, { passive: true, capture: true });
function putBack(view, place, mine) {
  const d = document.scrollingElement; let n = 0;
  const step = () => {
    if (mine !== drawn || !view.isConnected) return;
    // the list may still be loading: wait (a second and a half at most) until the page is tall enough
    const fits = view.scrollHeight - view.clientHeight >= place.v - 1 && d.scrollHeight - d.clientHeight >= place.d - 1;
    if (fits || ++n > 90) { view.scrollTop = place.v; d.scrollTop = place.d; return; }
    setTimeout(step, 16);
  };
  step();
}
function pick() {
  const [, raw = '', ...rest] = location.hash.split('/');
  const arg = rest.join('/') || undefined;
  if (ALIAS[raw]) { location.replace(`#/${ALIAS[raw]}`); return null; }
  // A payment request link (#/pay/sphragis:0x…?amount=…): kept, then Send fills itself in.
  if (raw === 'pay') { const link = readLink(decodeURIComponent(arg ?? '')); if (link) state.payLink = link; else setTimeout(() => toast('That payment link can’t be read, so nothing was filled in.', 'bad'), 600); location.replace('#/send'); return null; }
  const name = raw.split('?')[0];
  // Inside the app (design/wallet-flows.md) start screens are plain pages: no stage, logo or picture.
  stagePlain(inside());
  // Adding a wallet: in the app it starts in the Wallets sheet; from Unlock it is the start stage, with a way back.
  if (raw === 'add') {
    if (!host.multi) { location.replace('#/settings/wallets'); return null; }
    if (inside()) { location.replace(state.lastScreen || '#/overview'); openSheet('add'); return null; }
    state.adding = true; location.replace('#/welcome'); return null;
  }
  if (raw === 'back') { state.adding = false; location.replace('#/overview'); return null; }
  // In the app, a start address is a step of adding a wallet (picked in the sheet); otherwise it came from Back or was
  // typed, and goes to Overview. Its Cancel (#/welcome) returns to the screen they were on. Its steps keep the open
  // wallet open: making, restoring or opening the new one replaces the keys in memory, and watching logs out first.
  if (inside() && BEFORE[name] && !(isWatch() && name === 'restore')) {
    if (!state.adding) { location.replace('#/overview'); return null; }
    if (name === 'welcome') { state.adding = false; location.replace(state.addFrom || '#/overview'); return null; }
    // marks this history step as the flow's, so Cancel can step back to the screen they came from (no extra step)
    if (!window.history.state?.addflow) window.history.replaceState({ ...window.history.state, addflow: 1 }, ''); // (history is the History screen here)
    return BEFORE[name]();
  }
  if (state.adding && state.vault && BEFORE[name]) return BEFORE[name]();
  if (state.adding && state.vault && name !== 'settings') state.adding = false;
  if (!state.vault) return BEFORE[name] ? BEFORE[name]() : (location.replace('#/welcome'), welcome());
  if (isWatch()) {
    if (BEFORE[name] && name !== 'restore') { location.replace('#/overview'); return null; }
    if (name === 'restore') return restore();
    if (name === 'history' && txId(arg)) { location.replace(`#/tx/${txId(arg)}`); return null; } // the payment page's old address
    if (name === 'tx') return payment(txId(arg) ?? '');
    if (!WATCH_OK.includes(name)) { location.replace('#/overview'); return null; }
    return OPEN[name](arg ? decodeURIComponent(arg) : undefined);
  }
  if (name === 'settings' && !isUnlocked()) return settings();
  if (BEFORE[name] && !(name === 'restore' && state.replacing)) { location.replace('#/overview'); return null; }
  if (name === 'restore' && state.replacing) return restore();
  if (!isUnlocked()) { state.after = location.hash; return unlock(); }
  if (name === 'history' && txId(arg)) { location.replace(`#/tx/${txId(arg)}`); return null; } // the payment page's old address
  if (name === 'tx') return payment(txId(arg) ?? '');
  if (!OPEN[name]) { location.replace('#/overview'); return null; }
  return OPEN[name](arg ? decodeURIComponent(arg) : undefined);
}

function shell() {
  const a = me();
  const many = isUnlocked() && state.info?.kind === 'phrase';
  // Locked (the Settings screen is the only one open then): no screen links, no account names, no switcher.
  // Only a short public address and a way back to unlock.
  const locked = Boolean(state.vault) && !isWatch() && !isUnlocked();
  document.body.classList.toggle('locked', locked);
  wire('#who', el => {
    if (!a) { el.innerHTML = ''; return; }
    if (locked) { // the account that opens on unlock, as on the unlock screen
      const o = state.accounts.find(x => x.index === state.active)?.address ?? a;
      const wn = thisWallet()?.name ?? 'Locked';
      el.innerHTML = `<a class="acct" id="acct" href="#/unlock" aria-label="${esc(wn)} is locked. Back to unlock" data-tip="${esc(wn)}, locked\n${esc(cut(o, 6, 4))}"><span class="sgav" aria-hidden="true">${sigil(o, 40)}<i class="sglock">${icon('lock')}</i></span><b>${esc(wn)}</b><span class="a">Locked · ${esc(cut(o, 6, 4))}</span></a>`;
      return;
    }
    // The wallet chip: its seal, the wallet's name, the account in use (or the short address), a down arrow.
    // It opens the Wallets sheet (ui/js/wallets.js), the one place for wallets, accounts, Settings and Log out.
    const wn = thisWallet()?.name ?? (isWatch() ? 'Watching' : 'My wallet');
    const sub = !isWatch() && shownAccounts().length > 1 ? `${accountName()} · ${cut(a, 4, 4)}` : cut(a, 6, 4);
    const subHtml = !isWatch() && shownAccounts().length > 1 ? `<span class="an">${esc(accountName())}</span><span class="ad"> · ${esc(cut(a, 4, 4))}</span>` : esc(sub);
    const lab = `Wallets: ${esc(wn)}, ${esc(sub)}${isWatch() ? ', watch only' : ''}`;
    el.innerHTML = `<button class="acct" type="button" id="acct" aria-haspopup="dialog" aria-expanded="false" aria-label="${lab}. ${esc(NET.say)}" data-label="${lab}" data-tip="${esc(wn)}\n${esc(sub)}"><span class="sgav" aria-hidden="true">${sigil(a, 40)}${netDot()}</span><b><span class="wn">${esc(wn)}</span></b><span class="chev" aria-hidden="true">${icon('down')}</span><span class="a">${subHtml}${isWatch() ? '<span class="wtag">Watch only</span>' : ''}</span></button>`;
    $('#acct').onclick = e => { e.stopPropagation(); openSheet(); };
  });
  wire('#hchip', el => { const open = Boolean(a) && !locked; el.hidden = !open; if (open) { el.innerHTML = `${sigil(a, 28)}<span class="chev" aria-hidden="true">${icon('down')}</span>`; el.setAttribute('aria-label', `Wallets: ${thisWallet()?.name ?? 'this wallet'}`); } });
  // One status line under the account: watch wallets say so here, so the box needs no extra tag (founder, 7 Dec).
  // (the line under the box is gone, founder 7 Dec: where the keys live is said in the Wallets sheet's header card)
  wire('#mode', el => { el.hidden = true; el.textContent = ''; });
  const [, name = 'overview'] = location.hash.split('/');
  $$('#nav a, #tabbar a').forEach(el => (el.dataset.k === (name === 'tx' ? 'history' : name.split('?')[0]) ? el.setAttribute('aria-current', 'page') : el.removeAttribute('aria-current')));
  wire('#lock', el => { el.hidden = !isUnlocked(); });
}

// Opening another wallet from the Wallets sheet, without leaving the screen (design/wallet-flows.md, view 3).
// A wallet with keys: its password opens it in the key worker first, which replaces the open wallet's keys only once
// the password is right, so a wrong one changes nothing. A watched address: the open wallet logs out first.
// Either way the screen stays where it is and its numbers swap in place.
async function openWallet(id, password = '') {
  const w = state.wallets.list.find(x => x.id === id); if (!w) throw new Error('That wallet isn’t in this browser any more.');
  if (w.kind === 'watch') { if (isUnlocked()) quietLock(); }
  else {
    const vault = await idbGet(`vault:${id}`); if (!vault) throw new Error('That wallet’s file couldn’t be read.');
    const saved = await idbGet(`data:${id}:accounts`).catch(() => null);
    const info = await ask('open', { vault, password, account: saved?.main === vault.address ? saved.active ?? 0 : 0 });
    await host.useWallet(id); await reopen();
    state.info = info; state.active = info.account ?? 0; setUnlocked();
    toast(`${w.name} is open.`, 'good'); accountsChanged(); loadAccount().catch(() => {});
    return;
  }
  await host.useWallet(id); await reopen(); state.adding = false;
  toast(`Watching ${w.name}.`, 'good'); accountsChanged(); loadAccount().catch(() => {});
}
// After an account change: Settings redraws just its Accounts group (so the page doesn't jump to the top);
// every other screen draws again for the account now in use.
const accountsChanged = () => { if (screenOf() === 'settings') { shell(); dispatchEvent(new Event('accounts')); } else render(); };
const kept = () => (DESKTOP ? 'computer' : 'browser');
const takenSay = t => `${t.hidden ? 'A hidden account' : 'Another account'} is already called “${t.name}”. Pick a different name.`;
async function useAccount(index, say = true) {
  if (index === state.active && state.info?.address) return;
  state.info = await ask('useAccount', { index });
  state.active = index; state.account = null;
  await saveAccounts();
  accountsChanged();
  if (say) toast(`Now using ${accountName()}.`, 'good');
}
// A name field in a dialog: Enter saves, the problem shows under the field, and empty goes back to Account N.
function nameDialog({ title, index, value = '', hint, yes }) {
  const d = modal({ title, body: `<form id="accname" novalidate><label>Name<input name="nm" maxlength="${NAME_MAX}" value="${esc(value)}" placeholder="${esc(defaultName(index))}" autocomplete="off" spellcheck="false" aria-describedby="accname-hint"></label><p class="hint" id="accname-hint">${hint}</p><p class="say" role="status"></p></form>`,
    foot: `<button class="btn" type="button" data-no>Cancel</button><button class="btn main" type="submit" form="accname" data-yes>${esc(yes)}</button>` });
  const f = d.el.querySelector('#accname'), say = f.querySelector('.say');
  d.fail = t => { say.textContent = t; say.className = 'say bad'; f.nm.setAttribute('aria-invalid', 'true'); f.nm.disabled = false; f.nm.focus(); };
  f.nm.oninput = () => { say.textContent = ''; say.className = 'say'; f.nm.removeAttribute('aria-invalid'); };
  d.foot.querySelector('[data-no]').onclick = () => d.close();
  d.form = f; d.yes = d.foot.querySelector('[data-yes]');
  f.nm.focus(); f.nm.select();
  return d;
}
// A new account: named right away (empty keeps Account N). Its two keys take a few seconds to make.
function newAccount() {
  if (!isUnlocked()) return;
  const index = nextIndex(state.accounts);
  if (index < 0) { toast(`A wallet holds up to ${MAX_ACCOUNTS} accounts, and this one has them all. Hidden ones count too: show one again under Hidden accounts, in the Wallets list.`, 'bad'); return; }
  const d = nameDialog({ title: 'Add an account', index, yes: 'Add account',
    hint: `Leave it empty to call it ${esc(defaultName(index))}. It gets its own address and its own two keys, made from your 24 words, so the same words bring it back on any device.` });
  d.form.onsubmit = async e => {
    e.preventDefault(); if (d.busy) return;
    const name = cleanName(d.form.nm.value, index), taken = nameTaken(state.accounts, name, index);
    if (taken) return d.fail(takenSay(taken));
    const no = d.foot.querySelector('[data-no]');
    d.busy = true; d.form.nm.disabled = true; no.disabled = true; d.yes.disabled = true; d.yes.innerHTML = '<span class="spin"></span> Making its two keys…';
    try {
      const r = await ask('addAccount', { index });
      state.accounts = [...state.accounts, { index, name, address: r.address }].sort((x, y) => x.index - y.index);
      await saveAccounts();
      d.busy = false; d.close();
      await useAccount(index, false);
      toast(`${name} is ready and in use.`, 'good');
    } catch (err) { d.busy = false; no.disabled = false; d.yes.disabled = false; d.yes.textContent = 'Try again'; d.fail(err.message); }
  };
}
// Saves a new name. Returns what went wrong, or '' when it's saved.
async function setName(index, raw) {
  const a = state.accounts.find(x => x.index === index); if (!a) return 'That account isn’t in this wallet any more.';
  const name = cleanName(raw, index), taken = nameTaken(state.accounts, name, index);
  if (taken) return takenSay(taken);
  if (name === a.name) return '';
  const was = a.name; a.name = name;
  try { await saveAccounts(); } catch (e) { a.name = was; return `The name wasn’t saved: ${e.message}`; }
  accountsChanged(); toast(`Renamed to ${name}.`, 'good');
  return '';
}
function renameAccount(index = state.active) {
  const a = state.accounts.find(x => x.index === index); if (!a) return;
  const d = nameDialog({ title: 'Rename this account', index, value: a.name, yes: 'Save',
    hint: `Only you see it. It’s kept ${DESKTOP ? 'on this computer' : 'in this browser'}, next to the wallet file. Leave it empty to go back to ${esc(defaultName(index))}.` });
  d.form.onsubmit = async e => { e.preventDefault(); const problem = await setName(index, d.form.nm.value); if (problem) d.fail(problem); else d.close(); };
}
// Hiding only takes an account off the lists. Its keys come from the 24 words and its coins stay at its address,
// so nothing can be lost, and "Hidden accounts" in the Wallets sheet shows it again. Account I is the wallet's own
// address and always stays. Hiding the account in use switches to the next one on the list first.
function hideAccount(index) {
  const a = state.accounts.find(x => x.index === index); if (!a || index === 0) return;
  const inUse = index === state.active, others = shownAccounts().filter(x => x.index !== index);
  const next = others.find(x => x.index > index) ?? others.at(-1) ?? state.accounts[0];
  const d = modal({ title: `Hide ${a.name}?`,
    body: `<p class="sub">It leaves the account lists. Nothing is deleted: its coins stay at its address, and “Hidden accounts” in the Wallets list brings it back any time.</p><p class="hint mt">An account can’t be deleted. It comes from your 24 words, so anyone who has those words can still open it.</p>${inUse ? `<p class="hint mt">It’s the account in use, so the wallet switches to ${esc(next.name)} first.</p>` : ''}`,
    foot: '<p class="say" role="status"></p><button class="btn" type="button" data-no>Keep it</button><button class="btn main" type="button" data-yes>Hide it</button>' });
  d.foot.querySelector('[data-no]').onclick = () => d.close();
  d.foot.querySelector('[data-yes]').onclick = async () => {
    d.busy = true;
    try {
      if (inUse) await useAccount(next.index, false);
      a.hidden = true; await saveAccounts();
      d.busy = false; d.close(); accountsChanged(); toast(`${a.name} is hidden. Its coins are still there.`, 'good');
    } catch (err) { d.busy = false; delete a.hidden; const s = d.foot.querySelector('.say'); s.textContent = err.message; s.className = 'say bad'; }
  };
}
async function showAccount(index) {
  const a = state.accounts.find(x => x.index === index); if (!a) return;
  delete a.hidden;
  try { await saveAccounts(); } catch (e) { a.hidden = true; throw e; }
  accountsChanged(); toast(`${a.name} is back on the lists.`, 'good');
}
// Find used accounts. The words bring back every account, but the wallet can't know how many there were. This makes
// each next account's address (account 2, 3, 4 and so on) and asks the node whether it was ever used, until five in a
// row never were. Every one with a balance or any payment comes back on the list. Restore runs it on its own.
const FIND_GAP = 5;
async function findAccounts(say = () => {}) {
  if (!isUnlocked() || state.info?.kind !== 'phrase') throw new Error('Looking for accounts needs a wallet made from 24 words.');
  const found = []; let misses = 0;
  for (let index = 1; index < MAX_ACCOUNTS && misses < FIND_GAP; index++) {
    if (state.accounts.some(a => a.index === index)) { misses = 0; continue; }
    say(`Checking ${defaultName(index)}…`);
    const { address } = await ask('addAccount', { index });
    let acc;
    try { acc = await node.account(address); } catch { throw new Error('The node didn’t answer, so nothing was checked. Try again in a moment.'); }
    const used = BigInt(acc?.balance ?? 0) > 0n || Number(acc?.count ?? 0) > 0 || (acc?.payments?.length ?? 0) > 0 || Number(acc?.mined?.count ?? 0) > 0 || Number(acc?.nonce ?? 0) > 0;
    if (!used) { misses++; continue; }
    misses = 0;
    state.accounts = [...state.accounts, { index, name: defaultName(index), address }].sort((x, y) => x.index - y.index);
    await saveAccounts(); found.push(defaultName(index));
  }
  if (found.length) accountsChanged();
  return found;
}
// Wallets. Opening another locks the open one first: only one wallet's keys are ever in memory.
async function switchWallet(id) {
  if (id === state.wallets.current) return;
  closeAcctMenu();
  const w = state.wallets.list.find(x => x.id === id); if (!w) throw new Error('That wallet isn’t in this browser any more.');
  await host.useWallet(id);
  await reopen(); state.adding = false;
  lock();
  go('#/overview'); // a wallet with keys shows its own unlock screen; a watched address opens at once
  toast(w.kind === 'watch' ? `Watching ${w.name}.` : `${w.name} is ready to unlock.`, 'good');
}
function renameWallet(id) {
  const w = state.wallets.list.find(x => x.id === id); if (!w) return;
  const d = modal({ title: 'Rename this wallet', body: `<form id="wname" novalidate><label>Name<input name="nm" maxlength="${NAME_MAX}" value="${esc(w.name)}" autocomplete="off" spellcheck="false"></label><p class="hint">Only you see it. It shows in the wallet list and on the unlock screen ${DESKTOP ? 'on this computer' : 'in this browser'}.</p><p class="say" role="status"></p></form>`,
    foot: '<button class="btn" type="button" data-no>Cancel</button><button class="btn main" type="submit" form="wname">Save</button>' });
  const f = d.el.querySelector('#wname'), say = f.querySelector('.say');
  d.foot.querySelector('[data-no]').onclick = () => d.close();
  f.nm.oninput = () => { say.textContent = ''; say.className = 'say'; f.nm.removeAttribute('aria-invalid'); };
  f.nm.focus(); f.nm.select();
  f.onsubmit = async e => {
    e.preventDefault();
    const fail = t => { say.textContent = t; say.className = 'say bad'; f.nm.setAttribute('aria-invalid', 'true'); f.nm.focus(); };
    if (!f.nm.value.trim()) return fail('Give it a name, so you can tell it from the others.');
    const name = cleanName(f.nm.value, 0);
    const taken = state.wallets.list.find(x => x.id !== id && x.name.toLocaleLowerCase() === name.toLocaleLowerCase());
    if (taken) return fail(`Another wallet is already called “${taken.name}”. Pick a different name.`);
    try { await host.renameWallet(id, name); } catch (err) { return fail(err.message); }
    state.wallets = await host.wallets(); d.close(); accountsChanged(); toast(`Renamed to ${name}.`, 'good');
  };
}
// Removing deletes the locked file from this browser. For a wallet with keys, the 24 words (or its file and password)
// are the only way back, so the button stays off until the owner says they have them.
function removeWallet(id) {
  const w = state.wallets.list.find(x => x.id === id); if (!w) return;
  // A wallet with keys is removed only through the checked flow in Security > Wallet file (typing "Delete my
  // account"), which needs it open: the open one goes there at once, another one asks its password first.
  if (w.kind !== 'watch') {
    if (id !== state.wallets.current || !isUnlocked()) { askPassword(id, 'remove'); return; }
    const drop = () => { const b = $('#drop'); if (b) b.click(); else if (screenOf() === 'security') setTimeout(drop, 60); };
    if (location.hash === '#/security/file') drop(); else { location.hash = '#/security/file'; setTimeout(drop, 60); }
    return;
  }
  const keys = false;
  const d = modal({ title: keys ? `Remove ${w.name}?` : `Stop watching ${w.name}?`,
    body: keys ? `<p class="sub">Its locked file is deleted from this ${kept()}. After that, its 24 words, or a saved copy of its wallet file and its password, are the only way back. Without them, its coins are lost for good.</p><p class="hint mt">Your other wallets stay as they are.</p><label class="check mt"><input type="checkbox" id="sure"> I have this wallet’s 24 words, or its wallet file and password.</label>`
      : `<p class="sub">The address <span class="mono">${esc(cut(w.address, 8, 6))}</span> leaves this ${kept()}. Nothing can be lost: there are no keys here.</p>`,
    foot: `<p class="say" role="status"></p><button class="btn" type="button" data-no>Keep it</button><button class="btn ${keys ? 'danger ' : ''}main" type="button" data-yes${keys ? ' disabled' : ''}>${keys ? 'Remove it' : 'Stop watching'}</button>` });
  const yes = d.foot.querySelector('[data-yes]');
  d.el.querySelector('#sure')?.addEventListener('change', e => { yes.disabled = !e.target.checked; });
  d.foot.querySelector('[data-no]').onclick = () => d.close();
  yes.onclick = async () => {
    d.busy = true; yes.disabled = true;
    try {
      const open = id === state.wallets.current;
      await host.removeWallet(id);
      d.busy = false; d.close(); state.wallets = await host.wallets(); forgetFaucet([w.address], !state.wallets.list.length);
      if (open) { await reopen(); lock(); go(state.vault ? '#/overview' : '#/welcome'); }
      else { state.wallets = await host.wallets(); accountsChanged(); }
      toast(`${w.name} was removed from this ${kept()}.`, 'good');
    } catch (err) { d.busy = false; yes.disabled = false; const s = d.foot.querySelector('.say'); s.textContent = err.message; s.className = 'say bad'; }
  };
}
Object.assign(accountActs, { openWallet, logout: () => lock(), switchWallet, renameWallet, removeWallet, add: newAccount, rename: renameAccount, setName, use: useAccount, hide: hideAccount, show: showAccount, find: findAccounts });
// The desktop app has one window and no back button, so links to websites open outside it.
if (DESKTOP) addEventListener('click', e => { const a = e.target.closest?.('a[href^="https://"]'); if (a) { a.target = '_blank'; a.rel = 'noopener'; } }, true);

// Moving between the tabs of one screen (Send: New payment / Address book) swaps only what is under the tabs.
// The header picture and the scroll place stay, so the page doesn't flash as if it had reloaded.
let shown = '', headEnd = null;
const screenOf = () => location.hash.split('/')[1] || '';
function swapUnderTabs(view, html) {
  const page = view.querySelector(':scope > .page'), oldTabs = page?.querySelector(':scope > nav.tabs');
  if (!oldTabs) return false;
  const t = document.createElement('div'); t.innerHTML = html;
  const newTabs = t.querySelector(':scope > nav.tabs'); if (!newTabs) return false;
  const oldText = page.querySelector(':scope > .plate .plate-text'), newText = t.querySelector(':scope > .plate .plate-text');
  if (oldText && newText && oldText.innerHTML !== newText.innerHTML) oldText.innerHTML = newText.innerHTML;
  while (oldTabs.nextSibling) oldTabs.nextSibling.remove();
  const rest = document.createElement('div'); rest.className = 'tabbed';
  while (newTabs.nextSibling) rest.append(newTabs.nextSibling);
  oldTabs.replaceWith(newTabs); page.append(...rest.childNodes);
  return true;
}
async function render() {
  const mine = ++drawn;
  const cameFrom = state.lastScreen;
  let place = null;
  if (!stepKey()) {
    // a new step. A payment opened from a list also notes that list, for its Back link.
    const from = isTx(location.hash) && state.vault && cameFrom && !isTx(cameFrom) && (isUnlocked() || isWatch()) ? cameFrom : undefined;
    window.history.replaceState({ ...window.history.state, step: `${Date.now().toString(36)}-${++steps}`, ...(from && { txFrom: from }) }, '');
  } else if (location.hash !== cameFrom) place = places.get(stepKey()) ?? null; // a step come back to
  let screen = pick(); if (!screen) return; // the address was corrected; hashchange draws again
  if (screen.later) { screen = await screen.later; if (mine !== drawn) return; }
  ends.forEach(end => end()); ends = [];
  current = screen;
  closeNav();
  // With a wallet open, start screens (adding a wallet) sit inside the app as plain pages; otherwise they are bare.
  const inApp = Boolean(screen.bare) && inside(), bare = Boolean(screen.bare) && !inApp;
  if (!screen.bare) state.lastScreen = location.hash;
  document.body.classList.toggle('bare', bare);
  document.body.classList.toggle('adding', inApp);
  shell();
  const view = $('#view');
  view.classList.remove('stalled');
  if (!view.dataset.sc) { view.dataset.sc = 1; view.addEventListener('scroll', () => view.parentElement.classList.toggle('scrolled', view.scrollTop > 24), { passive: true }); }
  queueMicrotask(() => view.parentElement.classList.toggle('scrolled', view.scrollTop > 24));
  const here = bare ? '' : screenOf();
  if (here && here === shown && swapUnderTabs(view, screen.html)) {
    eyes(view); dropdowns(view);
    // only what is new under the tabs gets its moving parts started; the header keeps its own
    const fresh = [...view.querySelector(':scope > .page').children].filter(c => !c.matches('.plate'));
    ends.push(animate({ querySelectorAll: s => fresh.flatMap(c => [...(c.matches(s) ? [c] : []), ...c.querySelectorAll(s)]) }));
  } else {
    headEnd?.(); headEnd = null;
    view.innerHTML = bare ? screen.html : inApp ? `<div class="page addflow">${screen.html}</div>${foot()}` : `<div class="page">${screen.html}</div>${foot()}`;
    view.scrollTop = 0; if ((here !== shown || bare) && document.scrollingElement) document.scrollingElement.scrollTop = 0; // a new screen starts at its top, on phones too
    eyes(view); dropdowns(view);
    headEnd = animate(view);
    if (place && (place.v || place.d)) putBack(view, place, mine);
  }
  shown = here;
  try {
    await screen.run?.(end => ends.push(end));
    if (mine === drawn && screen.live && state.status && !state.wrongNet) await freshen(screen, mine);
  } catch (e) {
    if (mine === drawn && $('#view')) $('#view').querySelector('.page, .stage-body')?.insertAdjacentHTML('beforeend', `<div class="note bad mt">${esc(e.message)}</div>`);
  }
}

// The open screen's numbers come from the node. When that request fails the screen says so at its top, with a button
// that asks again, and no spinner is left turning. The next good answer takes the notice away.
async function freshen(screen = current, mine = drawn) {
  const view = $('#view');
  try { await screen.live(); if (mine === drawn) { $('#loadfail')?.remove(); view?.classList.remove('stalled'); } }
  catch (e) {
    if (mine !== drawn || !view) return;
    let box = $('#loadfail');
    if (!box) {
      box = document.createElement('div'); box.id = 'loadfail';
      const pg = view.querySelector('.page, .stage-body'); if (!pg) return;
      const head = pg.querySelector(':scope > .plate, :scope > .ph, :scope > .tabs');
      if (head) head.after(box); else pg.prepend(box);
    }
    view.classList.add('stalled');
    tryAgain(box, { title: 'This screen may be out of date', text: e?.message || 'The node didn’t answer properly.', again: () => freshen(screen, mine) });
  }
}

// Every few seconds: the node's status. When a block arrives or a payment starts waiting, the screen updates.
let asking = false, lastTip = { id: null, at: 0 };
// The node connection as a small dot on the wallet picture in the rail (green, amber, red), said in words too.
function netState(kind, text) {
  NET.kind = kind === 'up' ? 'up' : kind === 'down' ? 'down' : 'soon';
  NET.say = NET.kind === 'up' ? 'Connected to the node' : NET.kind === 'down' ? (/^offline$/i.test(text) ? 'Offline: the node can’t be reached' : `Offline: ${text}`) : `Reconnecting: ${text}`;
  $$('.sgdot').forEach(d => { d.className = `sgdot ${NET.kind}`; d.title = NET.say; });
  wire('#acct', b => { if (b.dataset.label) b.setAttribute('aria-label', `${b.dataset.label}. ${NET.say}`); });
  wire('#net', el => { el.className = `netstate ${kind}`; el.title = text; const t = el.querySelector('.txt'); if (t) t.textContent = text; });
  wire('#hstat', el => {
    el.className = `hstat ${kind === 'up' ? 'live' : kind === 'down' ? 'down' : 'soon'}`; el.title = text; el.lastElementChild.textContent = netName() || 'Network';
    // phones show only the dot, so the connection is said for screen readers too
    if (!el.querySelector('.sr')) el.firstElementChild.insertAdjacentHTML('afterend', '<span class="sr"></span>');
    el.querySelector('.sr').textContent = `${text}. `;
  });
  const practice = /local|instant/.test(state.status?.network ?? '');
  wire('#nettag', tag => { tag.textContent = netName(); tag.hidden = !netName(); tag.classList.toggle('wait', practice); tag.title = practice ? 'A private practice network.' : (state.status?.network ?? ''); });
  // What follows the network: tags on Send and its confirmations, the explorer links, the footer. A tag's text is
  // only set when the name changes, so the edge the kit draws inside it stays.
  $$('[data-nettag]').forEach(t => { if (t.textContent !== netName()) t.textContent = netName(); t.hidden = !netName(); t.classList.toggle('wait', onMain()); });
  $$('.explink').forEach(a => { a.hidden = !explorerURL(); if (explorerURL()) a.href = explorerURL(); });
  wire('.appfoot', f => { if (f.dataset.net !== (state.status?.network ?? '')) f.outerHTML = foot(); });
}
// A clear notice when the node doesn't answer, or answers for another network, with a retry and a way to Settings.
const nodeForm = el => el.querySelector('a[href="#/settings"]')?.addEventListener('click', () => {
  if (!location.hash.startsWith('#/settings')) return;
  $('#nf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#nf input')?.focus({ preventScroll: true });
});
function offline(error, wrong = '', behind = '') {
  document.body.classList.toggle('is-offline', Boolean(error || wrong));
  wire('#offline', el => {
    el.classList.toggle('calm', Boolean(behind && !wrong && !error));
    if (behind && !wrong && !error) { // not a fault, but what the wallet shows may be old or not real
      el.innerHTML = `<div><b>${esc(behind[0])}</b><span>${esc(behind[1])}</span></div><div class="row">${DESKTOP ? '<a class="btn sm" href="#/settings">Open settings</a>' : ''}</div>`;
      el.hidden = false; return;
    }
    if (wrong) {
      el.innerHTML = `<div><b>This node is on another network</b><span>It is on ${esc(netName(wrong))} (<span class="mono">${esc(wrong)}</span>), but this wallet last used ${esc(netName(state.seen))} (<span class="mono">${esc(state.seen)}</span>). Payments made here would go to the other network.</span></div>
        <div class="row"><a class="btn sm" href="#/settings">Open settings</a><button class="btn sm ghost" type="button" data-retry>Try again</button><button class="btn sm ghost" type="button" data-accept>Use ${esc(netName(wrong))}</button></div>`;
      el.querySelector('[data-retry]').onclick = () => check(); nodeForm(el);
      el.querySelector('[data-accept]').onclick = async () => { state.seen = wrong; state.wrongNet = ''; await host.saveData('network', wrong).catch(() => {}); offline(null); render(); };
      el.hidden = false; return;
    }
    if (!error) { el.hidden = true; return; }
    const where = DESKTOP ? (state.settings?.node ?? 'the saved address') : `${location.origin}/api`;
    el.innerHTML = `<div><b>Can’t reach the node</b><span>Tried <span class="mono">${esc(where)}</span>. ${DESKTOP ? 'Start the node, or change its address in Settings.' : 'The website’s node isn’t answering. Try again in a moment.'}</span></div>
      <div class="row">${DESKTOP ? '<a class="btn sm" href="#/settings">Open settings</a>' : ''}<button class="btn sm ghost" type="button" data-retry>Try again</button></div>`;
    el.querySelector('[data-retry]').onclick = () => check(); nodeForm(el);
    el.hidden = false;
  });
}
async function check() {
  if (asking) return; asking = true;
  try {
    // the network's description is asked for at the same time as the status, not after it (one wait instead of two)
    const [now, nw] = await Promise.all([node.status(), state.network ? null : node.network().catch(() => null)]);
    // Coming back after being offline counts as a change too, so the open screen (Send's balance) refreshes at once.
    const changed = now.tip !== state.status?.tip || now.waiting !== state.status?.waiting || state.online === false, first = !state.status;
    state.status = now; state.online = true;
    if (now.tip !== lastTip.id) lastTip = { id: now.tip, at: Date.now() };
    if (nw && !state.network) state.network = nw;
    // No new block for 10 minutes on a network that aims for one every few seconds or minutes: probably catching up or stalled.
    const quiet = Date.now() - lastTip.at > 10 * 60_000;
    // The first network this wallet meets is remembered. A different one later gets a clear notice.
    if (!state.seen && now.network) { state.seen = now.network; host.saveData('network', now.network).catch(() => {}); }
    const wasWrong = state.wrongNet;
    state.wrongNet = state.seen && now.network && now.network !== state.seen ? now.network : '';
    // A node that is still reading the chain, or a private practice network, is said plainly: what shows may be old or not real.
    const practice = /local|instant/.test(now.network ?? ''), catching = now.synced === false && !practice;
    const behind = catching ? ['This node is still catching up', `It is at block ${nf(now.height)} and is still reading ${onMain() ? 'the mainnet' : 'the testnet'} from other nodes. Balances and payments here may be out of date until it has caught up.`]
      : practice ? ['Practice network', `This node is on “${now.network}”, a private network for developers, not the Sphragis testnet.`] : '';
    netState(state.wrongNet ? 'down' : quiet || catching ? 'sync' : 'up', state.wrongNet ? `Another network: ${now.network}` : catching ? `Catching up, at block ${nf(now.height)}` : quiet ? `Waiting for blocks, at ${nf(now.height)}` : `Connected, block ${nf(now.height)}`);
    offline(null, state.wrongNet, behind);
    if (state.wrongNet && !wasWrong) render(); // the open screen still shows the last network's tags and faucet
    if ((changed || first) && current?.live && (isUnlocked() || isWatch())) await freshen();
    // A payment may have come in: the account is asked for when the open screen didn't just ask (announceIncoming).
    if ((changed || first) && me() && (isUnlocked() || isWatch()) && !state.wrongNet && Date.now() - (state.accountAt ?? 0) > 2000) loadAccount().catch(() => {});
  } catch (e) {
    state.online = false;
    netState('down', 'Offline');
    offline(e);
  }
  asking = false;
}

// Payments coming in: a note in the wallet, and the system's own notice while the wallet is out of sight, if this
// browser was allowed to show them (Settings). Each payment once; the first look at an address stays quiet.
function announceIncoming({ detail: { account, who } }) {
  const net = state.status?.network;
  if (!net || state.wrongNet || who !== me() || !(isUnlocked() || isWatch())) return;
  const key = `sphragis-seen-${net}-${who}`;
  let kept = null;
  try { kept = JSON.parse(localStorage.getItem(key)); } catch { /* none yet */ }
  const { fresh, seen } = newIncoming({ payments: account.payments, me: who, seen: kept });
  try { localStorage.setItem(key, JSON.stringify(seen)); } catch { return; } // can't remember them: better quiet than repeating
  if (!fresh.length) return;
  const words = incomingWords(fresh, a => state.accounts?.find(x => x.address === a)?.name ?? nameFor(state.book, a)); // your other account, or a contact
  toast(`${words.title}. ${words.body}`, 'good');
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    const n = new Notification(words.title, { body: words.body, tag: words.id || 'incoming', icon: 'ui/icon-192.png' });
    n.onclick = () => { focus(); if (words.id) location.hash = `#/tx/${words.id}`; n.close(); };
  }
}
addEventListener('account', announceIncoming);

// Desktop: a newer signed release, in the top bar (Settings says it too). Only a link to the download page.
function updateNote() {
  wire('#update', el => { const v = updateOut(); el.hidden = !v; if (v) { el.href = DOWNLOAD_PAGE; el.textContent = `Version ${v} is out`; } });
}
addEventListener('update', updateNote);

async function minerPill() {
  if (!host.miner) return;
  try {
    const s = await host.miner.state(); state.miner = s;
    const p = $('#minepill'); if (!p) return;
    p.hidden = !s.on;
    if (s.on) p.innerHTML = `${icon('pick')}<span class="txt">Mining, ${speed(s.speed)} H/s</span>`;
  } catch { /* closed */ }
}

// Keyboard: 1–6 open the screens, L locks, ? lists the keys.
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.body.classList.contains('bare') || document.body.classList.contains('adding') || document.querySelector('dialog[open]')) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (/^[1-9]$/.test(e.key) && KEYS[Number(e.key) - 1]) { location.hash = `#/${KEYS[Number(e.key) - 1]}`; e.preventDefault(); }
  else if (e.key === 'l' || e.key === 'L') { if (isUnlocked()) lock(); }
  else if (e.key === '[') { if (matchMedia('(min-width: 861px)').matches) { fold(); e.preventDefault(); } }
  else if (e.key === '?') {
    modal({ title: 'Keyboard shortcuts', body: `<dl class="kv">${KEYS.map((k, i) => `<div><dt><kbd>${i + 1}</kbd></dt><dd>${NAV.find(n => n[0] === k)[1]}</dd></div>`).join('')}<div><dt><kbd>L</kbd></dt><dd>Log out</dd></div><div><dt><kbd>[</kbd></dt><dd>Collapse or expand the side bar</dd></div><div><dt><kbd>?</kbd></dt><dd>This list</dd></div><div><dt><kbd>Esc</kbd></dt><dd>Close a dialog</dd></div></dl>`, foot: '<button class="btn" type="button" data-close>Close</button>' }).foot.querySelector('[data-close]').onclick = e2 => e2.target.closest('dialog').close();
  }
});

// Locking (Log out, auto-lock) redraws the screen, except a quiet lock while another wallet is opened in its place:
// that screen is redrawn once the new wallet is in.
function quietLock() { state.quietLock = true; try { lock(); } finally { state.quietLock = false; } }
whenLocked(() => {
  if (state.quietLock) return;
  // Nothing of the open wallet stays on screen or within reach: a signed payment waiting for "Send", the Wallets
  // list with its names and balances, any other dialog. (design/wallet-security-review.md, finding 2)
  for (const dlg of document.querySelectorAll('dialog[open]')) { try { dlg.close(); } catch { dlg.remove(); } }
  render();
});
addEventListener('hashchange', render);
addEventListener('redraw', render);
addEventListener('mining', minerPill);
addEventListener('nodechange', () => check()); // Settings saved another node: ask it now, not at the next tick

// The first screen is up once its styles, fonts and picture are in (at most 1.5 s): "booted" tells the loader
// (ui/js/load.js) it may glide the mark into the logo, so the screen never jumps as it appears.
async function firstPaint() {
  const css = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => (l.sheet ? 0 : new Promise(r => { l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); })));
  // the screen's big picture (the scene, or the strongbox on Overview), loaded and decoded, so it doesn't pop in after the loader
  const pics = [...document.querySelectorAll('#view .scena img, #view .vault img, #view .stage-art img')].slice(0, 2).map(i => i.decode?.().catch(() => {}));
  await Promise.race([Promise.all([...css, document.fonts?.ready, ...pics]), new Promise(r => setTimeout(r, 1500))]);
  document.documentElement.classList.add('booted');
  performance.mark('sphragis-ready');
  $('#view')?.removeAttribute('aria-busy');
}

// Screens open at once: once the first screen is up and the browser is idle, the other screens' files and pictures
// are fetched ahead, one by one. Pointing at (or pressing) a screen link fetches and decodes that screen's
// picture straight away. Data savers and 2G connections get the files only. Each screen's picture, as its page()
// call names it (a hint: a wrong name only costs a wasted fetch).
const WARM = { overview: ['./screens/overview.js', 'cista', 'sera'], send: ['./screens/wallet.js', 'scena-trutina'], receive: ['./screens/wallet.js', 'scena-cista'],
  history: ['./screens/wallet.js', 'scena-horologium'], security: ['./screens/security.js', 'scena-claustrum', 'porta'], settings: ['./screens/settings.js', 'scena-rotae'] };
const lite = () => { const c = navigator.connection; return Boolean(c?.saveData) || /2g/.test(c?.effectiveType ?? ''); };
const warmed = new Map();
function warm(k, now = false) {
  const w = WARM[k]; if (!w || !state.vault) return Promise.resolve();
  if (!warmed.has(k)) {
    import(w[0]).catch(() => {}); // a refused file is handled when the screen really opens (see stale above)
    warmed.set(k, lite() ? [] : w.slice(1).map(a => { const i = new Image(); i.decoding = 'async'; i.src = `ui/art/${a}.webp`; return i; }));
  }
  const imgs = warmed.get(k);
  return Promise.all(imgs.map(i => (now ? (i.dec ??= i.decode().catch(() => {})) : i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
}
function warmUp() {
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
  const order = KEYS.filter(k => k !== screenOf());
  const next = () => { const k = order.shift(); if (k) idle(() => warm(k).then(() => setTimeout(next, 150))); };
  // not while the loader is still gliding: its frames come first
  const begin = () => setTimeout(document.documentElement.classList.contains('n-loading') ? begin : next, 300);
  begin();
  const intent = e => { const a = e.target.closest?.('a[data-k], a[href^="#/"]'); if (a) warm((a.dataset.k || a.getAttribute('href').split('/')[1] || '').split('?')[0], true); };
  for (const t of ['pointerover', 'pointerdown', 'focusin']) addEventListener(t, intent, { passive: true });
}

async function start() {
  try {
    state.hello = await host.hello();
    state.settings = await host.settings();
    if (state.settings.adapter) useAdapter(state.settings.adapter);
    setAutoLock(state.settings.autoLock ?? 10);
    state.wallets = await host.wallets();
    state.vault = await host.loadVault();
    await loadData();
  } catch (e) {
    $('#view').innerHTML = `<div class="note bad" style="margin:40px">${esc(e.message)}</div>`; firstPaint(); return;
  }
  // The node's status, the account and the first screen's files are all asked for at once, not one after another.
  // render() draws the screen as soon as its file is in; whichever finishes last fills in the numbers.
  if (me() && (isWatch() || isUnlocked())) loadAccount().catch(() => {});
  await Promise.all([check(), render()]);
  await firstPaint();
  // Every 3 s while the wallet is in view; every 30 s while the tab is hidden, and at once when it comes back.
  let ticks = 0;
  setInterval(() => { if (!document.hidden || ++ticks % 10 === 0) check(); }, 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); minerPill(); } });
  setInterval(() => { if (!document.hidden) minerPill(); }, 3000); minerPill();
  warmUp();
  updateNote(); checkUpdate();
  // The miner lives in its own app now; the wallet no longer starts or shows one.
  // Website mode: the offline helper, so the wallet opens as an installed app without a connection.
  if (!DESKTOP && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
start();
