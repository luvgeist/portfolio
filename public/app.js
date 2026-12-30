import { PROJECTS, SECRET } from './projects.js';
import { DEMOS } from './demos.js';
import { createTree } from './tree.js';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const t = (es, en) => root.lang === 'en' ? en : es;
const tr = pair => t(...pair);
const keys = document.querySelectorAll('[data-k]');

let current = -1, demo = null, swap = 0;
const tree = createTree($('tree'), $('skill'), $('chips'), t, id => insert(PROJECTS.findIndex(p => p.id === id)));

const inside = p => `<svg viewBox="0 0 64 64" aria-hidden="true">${p.art}</svg><span>${tr(p.name)}</span>`;

function insert(i) {
  i = (i + PROJECTS.length) % PROJECTS.length;
  if (i === current) return;
  const first = current < 0, id = ++swap, slot = $('slot');
  current = i;
  $('stage').dataset.section = $('notes').dataset.section = PROJECTS[i].id; // para contar cuánto retiene cada cartucho
  [...$('shelf').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  followShelf(first);

  slot.querySelectorAll('.out').forEach(e => e.remove());
  const old = slot.querySelector('.cart');
  if (old && !calm.matches) {
    old.classList.replace('in', 'out') || old.classList.add('out');
    setTimeout(() => old.remove(), 280);
  } else old?.remove();
  slot.insertAdjacentHTML('beforeend', `<div class="cart${first ? '' : ' in'}">${inside(PROJECTS[i])}</div>`);

  if (!first) {
    history.replaceState(null, '', '#' + PROJECTS[i].id);
    setTimeout(() => {
      if (id !== swap) return;
      $('console').classList.remove('clunk');
      void $('console').offsetWidth; // reinicia la animación
      $('console').classList.add('clunk');
    }, 380);
  }
  render();
  tree.light(PROJECTS[i].id);
}

// En pantallas estrechas la fila de cartuchos se desliza: el que está metido queda en el centro.
function followShelf(first) {
  const shelf = $('shelf'), box = shelf.getBoundingClientRect(), cart = shelf.children[current].getBoundingClientRect();
  shelf.scrollBy({ left: cart.left + cart.width / 2 - box.left - box.width / 2, behavior: first || calm.matches ? 'instant' : 'smooth' });
}

function render() {
  const p = PROJECTS[current];
  root.style.setProperty('--glow', p.color);
  $('name').textContent = tr(p.name);
  $('state').textContent = tr(p.state);
  $('lead').textContent = tr(p.lead);
  $('notes').classList.toggle('pic', !!p.shot);
  $('notes').hidden = !p.more;
  $('notes').innerHTML = !p.more ? '' : `<div class="more"><p>${tr(p.more)}</p><p>${p.stack ?? ''}</p>${p.link ? `<a class="pill" href="${p.link.url}">${tr(p.link.text)}</a>` : ''}</div>`
    + (p.shot ? `<figure><a href="shots/${p.id}.webp" target="_blank"><img src="shots/${p.id}.webp" width="${p.shot[0]}" height="${p.shot[1]}" loading="lazy" alt="${t('Captura de', 'Screenshot of')} ${tr(p.name)}"></a><figcaption>${t('La aplicación real, con datos inventados.', 'The real app, with made-up data.')}</figcaption></figure>` : '')
    + (p.notes ?? []).map(([a, b]) => `<div><h3>${tr(a)}</h3><p>${tr(b)}</p></div>`).join('');
  demo?.stop?.();
  $('demo').innerHTML = '';
  demo = DEMOS[p.id]($('demo'), t);
  renderKeys();
}

function renderKeys() {
  keys.forEach(b => {
    const { label } = demo[b.dataset.k];
    if (b.classList.contains('metal')) b.setAttribute('aria-label', `${b.textContent}: ${label}`);
    else b.textContent = label;
  });
}

function renderShelf() {
  $('shelf').innerHTML = PROJECTS.map((p, i) => `<button type="button" class="cart" style="--glow:${p.color}" data-i="${i}" aria-pressed="${i === current}">${inside(p)}</button>`).join('');
}

function renderAll() {
  document.querySelectorAll('[data-es]').forEach(e => { e.dataset.en ??= e.innerHTML; e.innerHTML = e.dataset[root.lang]; });
  document.querySelectorAll('[data-es-label]').forEach(e => { e.dataset.enLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', t(e.dataset.esLabel, e.dataset.enLabel)); });
  document.title = t('luvgeist · Proyectos de desarrollo', 'luvgeist · Dev projects');
  $('lang').textContent = t('English', 'Español');
  renderShelf();
  tree.render();
  if (current < 0) return;
  followShelf(true);
  $('slot').innerHTML = `<div class="cart">${inside(PROJECTS[current])}</div>`;
  render();
}

function drawBoard() {
  let s = '';
  const half = flip => {
    const x = n => flip ? 980 - n : n;
    for (let i = 0; i < 9; i++) {
      const g = i * 9;
      const up = `M${x(34 + g)} 0V${74 + g * .6}L${x(74 + g)} ${114 + g * .6}H${x(300)}`;
      const down = `M${x(34 + g)} 430V${356 - g * .6}L${x(74 + g)} ${316 - g * .6}H${x(300)}`;
      s += `<path class="t" d="${up}"/><path class="t" d="${down}"/>`;
      if (i === 2 || i === 6) s += `<path class="pulse" style="animation-delay:${-i * .9 - flip * 2}s" d="${up}"/>`;
      if (i === 4) s += `<path class="pulse" style="animation-delay:${-3.4 - flip * 1.5}s" d="${down}"/>`;
    }
    for (const [a, b] of [[22, 150], [22, 280], [150, 40], [150, 392]]) s += `<circle class="p" cx="${x(a)}" cy="${b}" r="4"/>`;
    s += `<rect class="k" x="${Math.min(x(120), x(164))}" y="48" width="44" height="26" rx="3"/><rect class="k" x="${Math.min(x(120), x(164))}" y="356" width="44" height="26" rx="3"/>`;
  };
  half(0);
  half(1);
  $('pcb').innerHTML = s;
}

$('prev').onclick = () => insert(current - 1);
$('next').onclick = () => insert(current + 1);
function press(k) {
  const metal = document.querySelector(`.metal[data-k=${k}]`);
  metal.classList.add('on');
  setTimeout(() => metal.classList.remove('on'), 130);
  demo[k].run();
  renderKeys();
}
// En el juego (demo.fast) el botón cuenta al pulsar, no al soltar; el clic posterior se ignora.
let early = false;
keys.forEach(b => {
  b.addEventListener('pointerdown', e => { early = !!demo.fast && !e.button; if (early) press(b.dataset.k); });
  b.addEventListener('click', e => { if (!(early && e.detail)) press(b.dataset.k); early = false; });
});
$('lang').onclick = () => {
  root.lang = t('en', 'es');
  try { localStorage.setItem('lang', root.lang); } catch {}
  renderAll();
};
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText('dev@luvgeist.com'); } catch { location.href = 'mailto:dev@luvgeist.com'; return; }
  $('copy').textContent = t('Copiado', 'Copied');
  setTimeout(() => { $('copy').textContent = t($('copy').dataset.es, $('copy').dataset.en); }, 2000);
};
// Al ir al contacto desde un enlace de la página, el correo parpadea en cuanto se ve entero.
document.addEventListener('click', e => {
  if (!e.target.closest('a[href="#contact"]')) return;
  const mail = document.querySelector('.mail');
  mail.classList.remove('blink');
  new IntersectionObserver(([entry], seen) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    setTimeout(() => mail.classList.add('blink'), 250);
  }, { threshold: 1 }).observe(mail);
});
addEventListener('demochange', renderKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && demo.pause) { demo.pause(); renderKeys(); }
});
$('stage').addEventListener('keydown', e => {
  if (e.target.matches('input') || e.altKey || e.ctrlKey || e.metaKey) return;
  const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (dir) { e.preventDefault(); insert(current + dir); }
});

// La consola se inclina hacia el cursor; con ella van el brillo, la placa y el fantasma.
addEventListener('pointermove', e => {
  if (calm.matches || e.pointerType === 'touch') return;
  root.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3));
  root.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3));
}, { passive: true });

// Un cartucho puede tener sus propios controles: los botones A y B se ponen al día con ellos.
$('demo').addEventListener('click', () => queueMicrotask(renderKeys));

// Clic para cargar o, con ratón, arrastrar el cartucho hasta la consola.
let dragged = false;
$('shelf').addEventListener('click', e => {
  const b = e.target.closest('.cart');
  if (b && !dragged) insert(+b.dataset.i);
});
$('shelf').addEventListener('pointerdown', e => {
  dragged = false;
  const b = e.target.closest('.cart');
  if (!b || e.pointerType === 'touch' || e.button) return;
  const box = b.getBoundingClientRect(), dx = e.clientX - box.left, dy = e.clientY - box.top;
  let fly;
  const over = ev => { const r = $('rig').getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; };
  const move = ev => {
    if (!fly) {
      if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 7) return;
      dragged = true;
      fly = b.cloneNode(true);
      fly.classList.add('fly');
      document.body.append(fly);
      b.classList.add('gone');
    }
    fly.style.left = ev.clientX - dx + 'px';
    fly.style.top = ev.clientY - dy + 'px';
    $('console').classList.toggle('drop', over(ev));
  };
  const end = ev => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', end);
    removeEventListener('pointercancel', end);
    if (!fly) return;
    setTimeout(() => { dragged = false; }); // el clic que sigue al arrastre ya ha pasado
    fly.remove();
    b.classList.remove('gone');
    $('console').classList.remove('drop');
    if (ev.type === 'pointerup' && over(ev)) insert(+b.dataset.i);
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
});

function unlock() {
  if (PROJECTS.includes(SECRET)) return;
  PROJECTS.push(SECRET);
  try { localStorage.setItem('secret', 1); } catch {}
  renderShelf();
}
addEventListener('unlock', unlock);
try { if (localStorage.getItem('secret')) PROJECTS.push(SECRET); } catch {}

const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
let typed = [];
addEventListener('keydown', e => {
  typed = [...typed, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10);
  const said = typed.join(' ');
  if (said === KONAMI) { unlock(); insert(PROJECTS.indexOf(SECRET)); return; }
  if (said.endsWith(KONAMI.slice(0, -2))) return; // la B del código no pulsa la B de la consola
  const k = e.key.toLowerCase();
  if ((k === 'a' || k === 'b') && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest?.('input:not([type=range])')) press(k);
});

// Soplar el cartucho: tres clics en el que está metido.
let blows = 0;
$('slot').addEventListener('click', () => {
  const c = $('slot').querySelector('.cart:not(.out)');
  c.classList.remove('in', 'puff');
  void c.offsetWidth;
  c.classList.add('puff');
  if (++blows % 3) return;
  const screen = document.querySelector('.screen'), id = swap;
  screen.classList.add('blown');
  $('state').textContent = t('Contactos limpios', 'Contacts cleaned');
  setTimeout(() => { screen.classList.remove('blown'); if (id === swap) $('state').textContent = tr(PROJECTS[current].state); }, 2600);
});

// Medio minuto sin tocar nada y el reflejo abre los ojos.
let idle;
const awake = () => {
  root.classList.remove('idle');
  clearTimeout(idle);
  idle = setTimeout(() => root.classList.add('idle'), 30000);
};
['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach(n => addEventListener(n, awake, { passive: true }));
awake();

console.log('%c   .-.\n  (o x)   boo.\n  |   |   dev@luvgeist.com\n  \'~~~\'   ↑ ↑ ↓ ↓ ← → ← → B A', 'color:#ebe6da;font:14px monospace');

const fromHash = () => PROJECTS.findIndex(p => '#' + p.id === location.hash);
addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0) insert(i); });

drawBoard();
renderAll();
insert(Math.max(0, fromHash()));
