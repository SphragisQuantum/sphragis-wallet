// The moving parts of the look: the website's grain over the whole app, the banknote's rosette and foil,
// and the two layouts that hold a scene (the ink plate inside the app, and the stage before the wallet opens:
// an engraved floor in front of the scene, and on the unlock screen engraved rays of light behind the crystal).
// Everything stops when the window is hidden and stays still for people who ask for reduced motion.
import { esc, icon } from './dom.js';
import { sigil } from './sigil.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
export const MARK = '<svg class="mk" viewBox="0 0 700 700" aria-hidden="true"><path fill="currentColor" d="M364 0c6-0 0-7 20 3c20 10 78 45 97 57c19 12 12 8 19 16c7 8 16 21 21 31c5 10 6 20 6 30c0 10-3 21-7 31c-4 10-10 18-20 28c-10 10-24 21-38 29c-14 8-28 14-44 19c-16 5-35 10-53 13c-18 3-36 4-55 4c-19 0-41-3-58-5c-17-2-31-6-44-10c-13-4-13-2-34-13c-21-11-76-44-94-54c-18-10-26 1-17-7c9-8 54-33 68-41c14-8 11-5 18-5c7 0 7-1 23 7c16 8 56 34 72 43c16 9 19 8 27 10c8 2 11 3 20 4c9 1 25 1 35 0c10-1 18-2 27-4c9-2 18-6 25-10c7-4 12-7 18-12c6-5 12-14 15-20c3-6 4-11 4-17c0-6 0-12-4-19c-4-7-1-10-19-23c-18-13-83-40-90-53c-7-13 36-22 46-27c10-5 10-5 16-5ZM488 43c21 10 122 64 149 80c27 16 10 11 13 16c3 5 3 13 3 17c0 4-1 6-2 8c-1 2 9-4-6 5c-15 9-64 36-85 49c-21 13-26 16-40 30c-14 14-33 33-47 52c-14 19-29 44-39 63c-10 19-16 36-21 54c-5 18-10 33-12 52c-2 19-2 43 0 60c2 17 6 29 11 40c5 11 14 22 20 29c6 7 8 7 13 11c5 4 10 8 19 11c9 3 28 5 37 6c9 1 11 0 19-1c8-1 45-19 27-7c-18 12-111 66-137 80c-26 14-11 2-16 2c-5 0-9-2-12-5c-3-3-6 11-8-10c-2-21 1-84-1-113c-2-29-4-39-10-59c-6-20-15-43-24-62c-9-19-19-37-31-54c-12-17-26-33-39-46c-13-13-27-25-39-34c-12-9-21-14-34-20c-13-6-31-12-44-14c-13-2-27-1-36 0c-9 1-12 2-19 5c-7 3-13 6-20 12c-7 6-19 20-25 27c-6 7-6 10-9 18c-3 8-7 51-9 29c-2-22-2-128 0-158c2-30 6-15 9-19c3-4 7-5 11-6c4-1-10-10 10 0c20 10 85 49 110 62c25 13 23 9 39 13c16 4 43 9 59 11c16 2 24 2 39 2c15 0 38-2 54-4c16-2 31-6 44-9c13-3 20-6 32-11c12-5 29-13 40-20c11-7 20-14 29-23c9-9 18-20 23-29c5-9 8-17 10-27c2-10 3-23 1-34c-2-11-6-23-12-33c-6-10-15-20-22-28c-7-8-43-28-22-18ZM277 50c6-2 11-1 16 0c5 1-1-4 14 5c15 9 63 37 77 47c14 10 7 7 9 11c2 4 4 7 4 11c0 4-1 8-2 11c-1 3-2 6-5 10c-3 4-10 9-15 12c-5 3-6 5-14 7c-8 2-21 7-35 8c-14 1-33 0-47-3c-14-3-31-3-38-16c-7-13-1-51-1-64c0-13 1-8 4-13c3-5 8-13 13-17c5-4 14-7 20-9ZM666 175c2 12 1 68 0 84c-1 16-2 9-5 14c-3 5 5 3-11 13c-16 10-66 37-84 49c-18 12-17 13-25 23c-8 10-19 29-25 39c-6 10-6 12-8 21c-2 9-5 25-6 34c-1 9 0 13 2 20c2 7 7 17 11 23c4 6 9 9 15 12c6 3 12 5 20 5c8 0 9 3 28-7c19-10 72-52 87-51c15 1 1 45 1 57c0 12-2 9-4 13c-2 4-4 8-7 11c-3 3 8-3-10 8c-18 11-78 45-98 55c-20 10-15 5-22 7c-7 2-13 3-22 3c-9 0-24-2-33-5c-9-3-16-9-22-14c-6-5-11-13-15-19c-4-6-7-12-9-20c-2-8-5-21-6-31c-1-10-1-20 0-31c1-11 2-21 4-33c2-12 6-25 10-38c4-13 6-23 15-40c9-17 22-41 36-60c14-19 36-43 49-56c13-13 9-9 29-22c20-13 75-43 93-54c18-11 10-22 12-10ZM125 300c7-1 11-1 19 0c8 1 21 4 29 7c8 3 9 3 18 8c9 5 21 11 34 21c13 10 30 24 44 41c14 17 31 39 42 59c11 20 20 40 27 58c7 18 11 36 14 52c3 16 2 19 3 41c1 22-1 71 0 89c1 18 14 23 3 20c-11-3-55-30-69-39c-14-9-12-11-15-16c-3-5-4 3-5-15c-1-18 2-71 1-93c-1-22-2-24-8-38c-6-14-18-33-25-44c-7-11-11-13-17-19c-6-6-15-12-22-16c-7-4-13-7-20-8c-7-1-17-1-23 0c-6 1-10 2-15 6c-5 4-12 9-16 16c-4 7-6 5-7 26c-1 21 8 88 0 101c-8 13-37-19-47-26c-10-7-12-9-15-15c-3-6-4 1-5-19c-1-20-1-76 0-99c1-23 4-29 7-39c3-10 6-15 10-22c4-7 8-12 14-17c6-5 16-12 23-15c7-3 14-4 21-5ZM590 341c6-2 4-1 15 5c11 6 39 24 49 32c10 8 9 12 11 19c2 7 0 16-1 22c-1 6-3 10-6 15c-3 5 0 4-14 13c-14 9-58 33-72 41c-14 8-9 4-14 5c-5 1-12 2-17 0c-5-2-10-5-13-10c-3-5-6-13-7-20c-1-7-1-12 0-20c1-8 1-15 6-26c5-11 14-30 21-40c7-10 14-15 21-21c7-6 15-13 21-15ZM161 425c3 0 7-1 12 0c5 1 11 3 18 8c7 5 17 12 26 22c9 10 19 26 25 39c6 13 8 30 10 39c2 9 0 13 0 16c0 3 7-2-2 3c-9 5-40 23-51 29c-11 6-11 4-16 5c-5 1-9 0-14-1c-5-1-11-3-15-6c-4-3-8-5-11-10c-3-5-8 0-9-19c-1-19 0-76 1-95c1-19 4-15 7-20c3-5 9-7 12-9c3-2 4-1 7-1Z"/></svg>';
export const lockup = (href = '#/overview') => `<a class="lockup" href="${href}" aria-label="Sphragis Wallet">${MARK}Sphragis <span>wallet</span></a>`;
const src = art => new URL(`ui/art/${art}.webp`, document.baseURI).href;

// The approved full-size art files only (smaller copies changed how the art looks).
// An engraved picture: the right size for the screen, decoded off the main thread, lazy unless it is the first thing seen.
export const pic = (name, { alt = '', cls = '', style = '', sizes = '100vw', eager = false, high = false } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="ui/art/${name}.webp" alt="${esc(alt)}"${alt ? '' : ' aria-hidden="true"'} decoding="async"${eager ? '' : ' loading="lazy"'}${high ? ' fetchpriority="high"' : ''}${style ? ` style="${style}"` : ''}>`;

// The website's grain: a small sheet of fine violet noise, moved a few times a second.
export function grain() {
  if (document.querySelector('.grain')) return;
  const sheet = document.createElement('canvas'), g = sheet.getContext('2d'); sheet.width = sheet.height = 160;
  const d = g.createImageData(160, 160);
  for (let k = 0; k < 160 * 160; k++) { const r = Math.random(); d.data.set([84, 70, 140, r > 0.5 ? (r - 0.5) * 2 * 18 : 0], k * 4); }
  g.putImageData(d, 0, 0);
  const n = document.createElement('div'); n.className = 'grain'; n.setAttribute('aria-hidden', 'true');
  n.style.backgroundImage = `url(${sheet.toDataURL()})`;
  document.body.append(n);
}

// The screen pictures (7 Dec, second version): one wide engraved crystal scene per screen, rendered with the site's
// engraver (shapes + live.js) into ui/art/scena-*.webp. A crystal ledge runs the whole width, the screen's object
// stands on the right and crystal formations recede to the left, where they fade out under the words.
// "-t" files frame the same scene taller, for the start screens. Old art names map onto the new scenes.
const SCENA = {
  nummus: { tall: true, alt: 'Engraving of a hexagonal crystal coin standing on a prism plinth, stacks of crystal coins and a row of crystal clusters on the ledge' },
  cista: { alt: 'Engraving of an open geode with a crystal cluster inside and crystal coins heaped in it, coin stacks beside it' },
  horologium: { tall: true, alt: 'Engraving of a goniometer, the instrument that measures crystal angles, on a crystal prism, coin stacks beside it' },
  claustrum: { tall: true, alt: 'Engraving of a closed geode, two crystal seals of different kinds on its seam' },
  rotae: { alt: 'Engraving of three wheels cut from crystal plates, meshing on their piers' },
  mola: { alt: 'Engraving of a grinding wheel cut from crystal, a pick and a crystal cluster beside it, coin stacks on the ledge' },
  trutina: { tall: true, alt: 'Engraving of a balance on a crystal prism, a cluster in one pan and an octahedron in the other' },
  claves: { tall: true, alt: 'Engraving of two crystal keys crossed on a hexagonal plinth' },
};
const FROM_ART = { mint: 'nummus', forum: 'nummus', denar: 'nummus', arca: 'cista', sundial: 'horologium', murus: 'claustrum', 'temple-hi': 'claustrum', gears: 'rotae', officina: 'mola', janus: 'trutina', 'sunken-key': 'claves' };
// On the start screens the tall frame is used, except between 601 and 860px wide, where the panel becomes a
// wide strip above the form and the wide frame fits it without cutting the object off.
const STRIP = '(min-width:601px) and (max-width:860px)';
const scena = (art, tall = false) => {
  const k = FROM_ART[art] || (SCENA[art] ? art : 'nummus'), s = SCENA[k], t = tall && s.tall, wide = `ui/art/scena-${k}.webp`, file = t ? `ui/art/scena-${k}-t.webp` : wide;
  const url = f => new URL(f, document.baseURI).href, img = `<img src="${file}" alt="${esc(s.alt)}" decoding="async" fetchpriority="high">`;
  return `<div class="scena${tall ? ' alta' : ''}" data-scena="${k}" style="--art:url('${url(file)}');--art-w:url('${url(wide)}')">${t ? `<picture><source media="${STRIP}" srcset="${wide}">${img}</picture>` : img}<i class="lux" aria-hidden="true"></i></div>`;
};

// The top of every main screen (7 Dec): a white plate with the words on the left and the screen's wide
// engraved scene across the plate behind them, fading out under the words.
export function band({ art, title, la = '', sub = '', acts = '', back = '', hero = '' }) {
  // The scene comes first so that on phones it can sit at the top of the plate with the words under it.
  return `<section class="plate vista">
    ${scena(art)}
    <div class="plate-text">${back ? `<a class="back" href="${esc(String(back[0]).startsWith('#/') ? back[0] : '#/overview')}">${icon('back')} ${esc(back[1])}</a>` : ''}${hero || `${la ? `<p class="la" lang="el">${la}</p>` : ''}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}`}${acts ? `<div class="acts">${acts}</div>` : ''}</div>
  </section>`;
}

// The floor in front of the scene: square slabs in true perspective, every other slab shaded with
// engraved lines that close up as they recede, the way a banknote engraver shades a pavement. Drawn once, still.
let FLOOR = '';
function floor() {
  if (FLOOR) return FLOOR;
  const W = 2400, H = 600, cx = W / 2, yh = -260, K = H - yh, d = 0.46, top = K / -yh;
  const y = z => yh + K / z, x = (X, z) => cx + (X * K) / z, n = v => Math.round(v * 10) / 10;
  let joints = '', shade = '';
  const rows = []; for (let z = 1 - d; y(z) > 0; z += d) rows.push(z);
  for (const z of rows) if (y(z) < H) joints += `M0 ${n(y(z))}H${W}`;
  const reach = Math.ceil(cx / (K / top) / d) + 1;
  for (let j = -reach; j <= reach; j++) joints += `M${n(x(j * d, top))} 0L${n(x(j * d, 1 - d))} ${n(y(1 - d))}`;
  rows.forEach((z, k) => {
    const lines = Math.max(5, Math.round(14 / z));
    for (let j = -reach; j < reach; j++) {
      if ((j + k) & 1) continue;
      for (let m = 1; m <= lines; m++) {
        const zz = z + (d * m) / (lines + 1), yy = y(zz);
        if (yy > H || yy < 0) continue;
        shade += `M${n(x(j * d, zz))} ${n(yy)}H${n(x((j + 1) * d, zz))}`;
      }
    }
  });
  return (FLOOR = `<div class="pavimentum" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" focusable="false"><path class="sh" d="${shade}"/><path class="jt" d="${joints}"/></svg></div>`);
}

// Unlock: fine engraved rays behind the crystal, as on an old banknote. They come up once when the screen opens.
let RAYS = '';
function rays() {
  if (RAYS) return RAYS;
  let d = '';
  for (let k = 0; k < 144; k++) {
    const a = (k / 144) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r0 = 90, r1 = k % 2 ? 330 : k % 4 ? 420 : 500;
    d += `M${(c * r0).toFixed(1)} ${(s * r0).toFixed(1)}L${(c * r1).toFixed(1)} ${(s * r1).toFixed(1)}`;
  }
  return (RAYS = `<i class="radii" aria-hidden="true"><svg viewBox="-500 -500 1000 1000" focusable="false"><path d="${d}"/></svg></i>`);
}

// The screens before the wallet opens: a panel with the words and the form, and the scene beside it.
// close: the picture is a big close-up, cropped off the left and bottom. meta: a quiet row along the bottom of the picture.
// Inside the app (a wallet is open), the start screens are plain pages: a Cancel link, the heading, the form.
// No stage, logo, picture or feature columns (design/wallet-flows.md, rule 1). app.js sets this before each screen.
let plain = false;
export const stagePlain = on => { plain = Boolean(on); };
export function stage({ art, alt = '', la = '', en = '', lead = '', body = '', foot = '', tag = '', close = false, meta = '', gear = false, site = false }) {
  if (plain) return `<section class="addpage"><a class="more addcancel" href="#/welcome">${icon('back')} Cancel</a><h1>${en}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}<div class="addbody">${body}</div></section>`;
  // Unlock on phones: the short hero (the picture cropped to its object).
  // The CSS only applies it at 600px and below, so desktop keeps the full stage.
  const short = close;
  return `<div class="stage${close ? ' close' : ''}${short ? ' hero-short' : ''}">
    <section class="stone-side">
      <header class="stage-top">${lockup('#/welcome')}${site ? `<a class="site" href="https://example.com" rel="noopener">example.com ${icon('ext')}</a>` : ''}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}${gear ? `<a class="gear" href="#/settings" aria-label="Settings" title="Settings">${icon('gear')}</a>` : ''}</header>
      <div class="stage-body">${close ? '<i class="orn" aria-hidden="true"><b></b></i>' : ''}${la ? `<p class="la" lang="el">${la}</p>` : ''}<h1>${en}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</div>
    </section>
    <section class="stage-scene vista">
      ${/* 7 Dec: the same white plate and engraved scene as the screens inside the wallet, framed taller */ ''}
      ${scena(art, true)}
      ${foot ? `<div class="stage-foot">${foot}</div>` : ''}${meta ? `<div class="stage-meta">${meta}</div>` : ''}
    </section>
  </div>`;
}

const live = new Set();
let t = 0;

// Starts the moving parts inside root: the banknote. Returns a function that stops them.
export function animate(root) {
  const made = [];
  for (const n of root.querySelectorAll('.bank')) made.push(note(n));
  return () => made.forEach(m => m.stop());
}

// The banknote: a slowly turning rosette behind the balance, and a foil strip and sheen that follow the pointer.
function note(el) {
  const c = el.querySelector('canvas.rosette'), x = c?.getContext('2d');
  let w = 0, h = 0;
  const fit = () => { if (!c) return; const b = c.getBoundingClientRect(), r = Math.min(2, devicePixelRatio || 1); w = b.width; h = b.height; c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); draw(t); };
  const tone = () => getComputedStyle(el).getPropertyValue('--rosette').trim() || 'rgba(47,149,148,.12)';
  function draw(time) {
    if (!x || !w) return;
    x.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.4;
    x.lineWidth = 0.6; x.strokeStyle = tone();
    for (let k = 0; k < 34; k++) {
      x.beginPath();
      for (let s = 0; s <= 240; s++) {
        const a = (s / 240) * Math.PI * 2, r = (R + R * 0.22 * Math.sin(18 * a + k * 0.14 + time * 0.05) + R * 0.08 * Math.sin(3 * a - k * 0.05)) * (0.6 + (k / 34) * 0.44);
        const px = cx + Math.cos(a) * r * 1.25, py = cy + Math.sin(a) * r;
        s ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.stroke();
    }
  }
  const sizes = new ResizeObserver(fit); if (c) sizes.observe(c);
  // The foil's sheen (--fx) is set on the foil itself, the only thing that uses it, so each tick restyles one strip and
  // not the whole note; and nothing ticks while the note is scrolled out of view.
  const foil = el.querySelector('.foil') ?? el;
  const me = { on: true, draw: time => { draw(time); if (!hover) foil.style.setProperty('--fx', `${50 + Math.sin(time * 0.25) * 50}%`); } };
  const seen = new IntersectionObserver(([e]) => { me.on = e.isIntersecting; }); seen.observe(el);
  let hover = false;
  const holder = el.parentElement;
  const move = e => {
    if (still.matches) return;
    hover = true;
    const b = el.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    el.style.setProperty('--ry', `${(px - 0.5) * 5}deg`); el.style.setProperty('--rx', `${(0.5 - py) * 4}deg`);
    holder.style.setProperty('--tx', (px - 0.5).toFixed(3)); holder.style.setProperty('--ty', (py - 0.5).toFixed(3));
    foil.style.setProperty('--fx', `${px * 100}%`); el.style.setProperty('--mx', `${px * 100}%`); el.style.setProperty('--my', `${py * 100}%`);
  };
  const leave = () => { hover = false; holder.style.setProperty('--tx', '0'); holder.style.setProperty('--ty', '0'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); };
  holder.addEventListener('pointermove', move); holder.addEventListener('pointerleave', leave);
  me.recolour = fit;
  me.stop = () => { sizes.disconnect(); seen.disconnect(); live.delete(me); holder.removeEventListener('pointermove', move); holder.removeEventListener('pointerleave', leave); };
  live.add(me);
  return me;
}

// One clock for everything that moves. Hidden window or reduced motion: no drawing.
setInterval(() => {
  if (document.hidden || still.matches) return;
  t += 0.11;
  for (const m of live) if (m.on) m.draw(t);
}, 110);
addEventListener('theme', () => { for (const m of live) m.recolour?.(); });
document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('asleep', document.hidden));

// An address's portrait (ui/js/sigil.js): a small geometric tile, drawn from the address alone, so accounts
// and contacts can be told apart at a glance. The same one everywhere the address appears.
export const identicon = (address, size = 40) => sigil(address, size, { cls: 'idc' });
