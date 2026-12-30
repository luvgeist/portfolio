// Una demo por cartucho. Cada una recibe el contenedor y devuelve:
//   a / b  -> { label, run }  los dos botones de la demo (a es el principal)
//   stop   -> limpia temporizadores al sacar el cartucho
import { analyse } from './sound.js';
import { COVERS } from './covers.js';
import { PROJECTS } from './projects.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ghost = '<svg class="ghost" viewBox="0 0 100 110" aria-hidden="true"><use href="#ghost"/><g class="eyes"><ellipse cx="35" cy="43" rx="7" ry="10"/><path d="m59 37 12 13m0-13L59 50" stroke="var(--ink)" stroke-width="4.500" stroke-linecap="round"/></g></svg>';

// El workflow preview.yml de Mayfly, con sus jobs y pasos reales a cámara rápida.
function mayfly(el, t) {
  const up = [
    ['build', [t('Tests unitarios', 'Unit tests'), t('Imagen Docker', 'Docker image'), t('Subir a GHCR', 'Push to GHCR')]],
    ['deploy', [t('Registro DNS', 'DNS record'), t('Contenedor', 'Container'), 'HTTPS']],
    ['e2e', ['Playwright', 'axe-core', t('Capturas', 'Screenshots')]],
    ['report', [t('Resultados', 'Results'), t('Enlace en la PR', 'Link on the PR'), t('Comentario', 'Comment')]],
  ];
  const down = [['teardown', [t('Borrar contenedor', 'Remove container'), t('Borrar DNS', 'Remove DNS record'), t('Borrar imagen', 'Delete image')]]];
  let last = 12, full = false, prs = [{ n: last, step: 0 }], shown = prs[0];
  const jobs = p => p.closing ? down : up, size = p => jobs(p).length * 3, live = p => !p.closing && p.step >= size(p);

  const draw = () => {
    if (!prs.length) { el.innerHTML = `<div class="empty"><h4>${t('No hay entornos activos.', 'No active environments.')}</h4></div>`; return; }
    const p = shown, status = live(p) ? t('en línea', 'live') : p.closing ? t('cerrando', 'closing') : t('en marcha', 'running');
    el.innerHTML = `<div class="line"><h4>PR #${p.n}</h4><span class="tiny">${full ? t('Máximo 3 a la vez aquí', 'Max 3 at once here') : `preview.yml, ${status}`}</span></div>
      <div class="ci">${jobs(p).map(([name, steps], j) => {
        const at = p.step - j * 3, cls = at >= 3 ? 'ok' : at >= 0 ? 'on' : '';
        return `<section class="${cls}"><h5><i></i>${name}</h5><p>${at < 0 ? t('en espera', 'waiting') : steps[Math.min(at, 2)]}</p><ol>${steps.map((x, i) => `<li class="${i < at ? 'ok' : i === at ? 'on' : ''}">${x}</li>`).join('')}</ol></section>`;
      }).join('')}</div>
      <div class="envs">${prs.map(x => `<button type="button" data-n="${x.n}" aria-pressed="${x === p}" class="${live(x) ? 'live' : ''}"><i></i>pr-${x.n}<span>.dev.luvgeist.com</span></button>`).join('')}</div>`;
  };
  draw();
  const timer = setInterval(() => {
    const busy = prs.filter(p => p.closing || !live(p));
    if (!busy.length) return;
    busy.forEach(p => p.step++);
    prs = prs.filter(p => !(p.closing && p.step > 3));
    if (!prs.includes(shown)) shown = prs.at(-1);
    draw();
  }, 480);
  el.onclick = e => {
    const n = e.target.closest('[data-n]')?.dataset.n;
    if (!n) return;
    shown = prs.find(p => p.n === +n);
    draw();
    el.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true });
  };
  return {
    a: { label: t('Abrir PR', 'Open PR'), run() { full = prs.length >= 3; if (!full) prs.push(shown = { n: ++last, step: 0 }); draw(); } },
    b: { label: t('Cerrar PR', 'Close PR'), run() { full = false; if (shown && !shown.closing) { shown.closing = true; shown.step = 0; } draw(); } },
    stop() { clearInterval(timer); el.onclick = null; },
  };
}

// Un tablero pequeño: cinco gráficas sobre los mismos datos, que se filtran juntas por canal.
function chartmoth(el, t) {
  const months = t(['ene', 'feb', 'mar', 'abr', 'may', 'jun'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']);
  const channels = t(['web', 'correo', 'ferias'], ['web', 'email', 'events']);
  const countries = ['ES', 'FR', 'PT', 'IT'];
  const byMonth = [[16, 19, 18, 24, 27, 33], [12, 10, 14, 13, 17, 16], [4, 15, 6, 5, 18, 9]];
  const byCountry = [[.46, .24, .18, .12], [.34, .31, .15, .2], [.22, .18, .42, .18]];
  const ticket = [3.1, 4.2, 6.5]; // miles de euros por venta
  const measures = [t('Ingresos', 'Revenue'), t('Ventas', 'Deals')];
  const all = n => [...Array(n).keys()];
  let only = -1, m = 0;

  // Cada mes pesa un poco distinto en cada país, para que el mapa de calor tenga relieve.
  const cell = (c, i, k) => byMonth[c][i] * byCountry[c][k] * (1 + .35 * Math.sin(i * 2 + k * 1.7)) / (m ? ticket[c] : 1);
  const sum = (cs, is, ks) => { let n = 0; for (const c of cs) for (const i of is) for (const k of ks) n += cell(c, i, k); return n; };
  const shade = [100, 66, 42, 22].map(p => `color-mix(in oklab,var(--glow) ${p}%,#17161c)`);

  const draw = () => {
    const C = only < 0 ? all(3) : [only], I = all(6), K = all(4);
    const total = sum(C, I, K), money = Math.round(total);
    const line = I.map(i => sum(C, [i], K)), bars = all(3).map(c => sum([c], I, K)), pie = K.map(k => sum(C, I, [k]));
    const top = Math.max(...line) * 1.12, pts = line.map((v, i) => `${i * 20},${(40 - v / top * 40).toFixed(1)}`).join(' ');
    const grid = K.map(k => I.map(i => sum(C, [i], [k]))), hot = Math.max(...grid.flat());
    let at = 0;
    const slices = pie.map((v, k) => `${shade[k]} ${at}% ${at += v / total * 100}%`).join(',');
    const by = x => `${measures[m]} ${t('por', 'by')} ${x}`;
    el.innerHTML = `<div class="board">
      <section class="kpi"><h4>${measures[m]}</h4><strong>${m ? money : t(`${money} k€`, `€${money}k`)}</strong><span>${only < 0 ? t('todos los canales', 'all channels') : channels[only]}</span></section>
      <section class="trend"><h4>${by(t('mes', 'month'))}</h4><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,40 ${pts} 100,40"/><polyline points="${pts}"/></svg><div class="axis">${months.map(x => `<span>${x}</span>`).join('')}</div></section>
      <section class="rows"><h4>${by(t('canal', 'channel'))}</h4>${bars.map((v, c) => `<button type="button" data-c="${c}" aria-pressed="${only === c}" class="${only < 0 || only === c ? '' : 'off'}"><span>${channels[c]}</span><i style="--v:${(v / Math.max(...bars) * 100).toFixed(1)}%"></i></button>`).join('')}</section>
      <section class="pie"><h4>${by(t('país', 'country'))}</h4><div><i style="background:conic-gradient(${slices})"></i><ul>${pie.map((v, k) => `<li><i style="background:${shade[k]}"></i>${countries[k]} ${Math.round(v / total * 100)}%</li>`).join('')}</ul></div></section>
      <section class="heat"><h4>${t('País y mes', 'Country by month')}</h4><div>${grid.map((r, k) => `<span>${countries[k]}</span>` + r.map(v => `<i style="opacity:${(.1 + .9 * v / hot).toFixed(2)}"></i>`).join('')).join('')}</div></section>
    </div><span class="tiny sample">${t('Datos de ejemplo', 'Sample data')}</span>`;
  };
  el.onclick = e => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const c = +b.dataset.c;
    only = only === c ? -1 : c;
    draw();
    el.querySelector(`[data-c="${c}"]`).focus({ preventScroll: true });
  };
  draw();
  return {
    a: { label: t('Filtrar canal', 'Filter channel'), run() { only = only === 2 ? -1 : only + 1; draw(); } },
    b: { label: t('Medida', 'Measure'), run() { m = 1 - m; draw(); } },
    stop() { el.onclick = null; },
  };
}

// Versión reducida de la idea de Nitewick: del nombre del archivo a la ficha.
export function parseName(file) {
  let s = file.replace(/\.(mkv|mp4|avi|mov|webm|m4v)$/i, '').replace(/[._]+/g, ' ');
  const ep = s.match(/\bs(\d{1,2}) ?e(\d{1,3})\b/i) || s.match(/\b(\d{1,2})x(\d{2,3})\b/i);
  const years = [...s.matchAll(/[([]?\b((?:19|20)\d{2})\b[)\]]?/g)].filter(y => y.index > 0);
  const year = years.at(-1);
  const tag = s.search(/\b(\d{3,4}p|4k|x26[45]|h26[45]|bluray|web-?dl|webrip|hdtv|dvdrip)\b/i);
  const cuts = [ep?.index, year?.index, tag].filter(i => i > 0);
  if (cuts.length) s = s.slice(0, Math.min(...cuts));
  s = s.replace(/[\s([-]+$/, '').trim();
  return { title: s && s[0].toUpperCase() + s.slice(1), year: year?.[1], season: ep && +ep[1], episode: ep && +ep[2] };
}

function nitewick(el, t) {
  const art = c => `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${c.art}</svg>`;
  let i = 0;
  el.innerHTML = `<input id="file" aria-label="${t('Nombre del archivo', 'File name')}" placeholder="${t('Escribe el nombre de un archivo', 'Type a file name')}" autocomplete="off" spellcheck="false" maxlength="60">
    <div class="film"><div class="info-film" aria-live="polite"></div><div class="covers">${COVERS.map((c, n) => `<button type="button" data-n="${n}" aria-label="${esc(parseName(c.file).title)}">${art(c)}</button>`).join('')}</div></div>`;
  const input = el.querySelector('input'), info = el.querySelector('.info-film');
  const draw = () => {
    const f = parseName(input.value.trim()), n = COVERS.findIndex(c => c.match.test(f.title));
    const cover = n >= 0 ? art(COVERS[n]) : /ghost|fantasma|casper|boo\b/i.test(f.title) ? ghost : esc(f.title?.[0] ?? '?');
    const kind = f.episode != null ? `${t('Temporada', 'Season')} ${f.season}, ${t('episodio', 'episode')} ${f.episode}` : t('Película', 'Film');
    info.innerHTML = `<div class="poster" aria-hidden="true">${cover}</div><div><h4>${esc(f.title || t('Sin título', 'Untitled'))}</h4><span class="tiny">${f.title ? kind + (f.year ? ', ' + f.year : '') : ''}</span></div>`;
    el.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
  };
  const load = n => { i = n; input.value = COVERS[i].file; draw(); };
  input.addEventListener('input', draw);
  el.onclick = e => { const b = e.target.closest('[data-n]'); if (b) load(+b.dataset.n); };
  load(0);
  return {
    a: { label: t('Otro archivo', 'Another file'), run() { load((i + 1) % COVERS.length); } },
    b: { label: t('Borrar', 'Clear'), run() { input.value = ''; draw(); input.focus({ preventScroll: true }); } },
    stop() { el.onclick = null; },
  };
}

function ghostcent(el, t) {
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const cats = [
    [t('Casa', 'Home'), 700, '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'],
    [t('Comida', 'Food'), 260, '<path d="M3 4h3l2.500 11h9L20 8H7"/><circle cx="10" cy="19" r="1.300"/><circle cx="16" cy="19" r="1.300"/>'],
    [t('Ocio', 'Fun'), 120, '<path d="M4 7h16v3.500a1.500 1.500 0 0 0 0 3V17H4v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10"/>'],
    [t('Transporte', 'Transport'), 60, '<path d="M6 4h12v13H6zM6 12h12M8 17v3m8-3v3M9 14.500h.01m5.990 0h.01"/>'],
  ];
  const rows = [[0, 620, t('Alquiler', 'Rent')], [1, 84, t('Supermercado', 'Groceries')], [2, 18, t('Cine', 'Cinema')], [3, 40, t('Abono de metro', 'Metro pass')], [1, 61, t('Mercado', 'Market')], [2, 64, t('Concierto', 'Concert')], [0, 47, t('Luz', 'Power')], [1, 72, t('Supermercado', 'Groceries')], [2, 52, t('Cena', 'Dinner')]];
  const shade = [100, 72, 48, 30].map(p => `color-mix(in oklab,var(--glow) ${p}%,#1c1a24)`);
  const euro = v => t(`${v} €`, `€${v}`), budget = cats.reduce((s, c) => s + c[1], 0);
  let n = 4;
  // El anillo mide 100 de contorno: cada categoría ocupa su parte del presupuesto total.
  el.innerHTML = `<div class="money"><div class="ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.915"/>${shade.map(c => `<circle class="seg" cx="18" cy="18" r="15.915" style="stroke:${c}"/>`).join('')}</svg><div><strong></strong><span class="tiny">${t('disponible', 'left')}</span></div></div>
    <ul>${cats.map(([name, , d], c) => `<li><i class="ico" style="color:${shade[Math.min(c, 1)]}">${icon(d)}</i><div><div class="line"><b>${name}</b><span class="tiny"></span></div><div class="bar"><i></i></div></div></li>`).join('')}</ul></div>
    <div class="last" aria-live="polite"></div>`;
  const left = el.querySelector('strong'), segs = el.querySelectorAll('.seg'), items = el.querySelectorAll('li'), last = el.querySelector('.last');
  const draw = () => {
    const sums = cats.map((_, c) => rows.slice(0, n).reduce((s, r) => s + (r[0] === c ? r[1] : 0), 0));
    left.textContent = euro(budget - sums.reduce((a, b) => a + b, 0));
    let at = 0;
    sums.forEach((sum, c) => {
      const max = cats[c][1], over = sum > max, part = sum / budget * 100;
      segs[c].style.strokeDasharray = `${Math.max(0, part - 1)} 100`;
      segs[c].style.strokeDashoffset = -at;
      at += part;
      items[c].classList.toggle('over', over);
      items[c].querySelector('.tiny').textContent = over ? t(`${euro(sum - max)} de más`, `${euro(sum - max)} over`) : t(`quedan ${euro(max - sum)}`, `${euro(max - sum)} left`);
      items[c].querySelector('.bar i').style.setProperty('--w', Math.min(100, sum / max * 100) + '%');
    });
    const r = rows[n - 1];
    last.innerHTML = r ? `<div><i class="ico">${icon(cats[r[0]][2])}</i><b>${r[2]}</b><span>-${euro(r[1])}</span></div>` : `<div><span>${t('Mes nuevo: importa el primer movimiento.', 'New month: import the first transaction.')}</span></div>`;
  };
  draw();
  return {
    a: { label: t('Importar', 'Import'), run() { n = n < rows.length ? n + 1 : 1; draw(); } },
    b: { label: t('Mes nuevo', 'New month'), run() { n = 0; draw(); } },
  };
}

function limusic(el, t) {
  // Música de HoliznaCC0 en dominio público (CC0 1.0). Fragmentos de 50 segundos. Portadas propias.
  const page = 'https://freemusicarchive.org/music/holiznacc0/';
  const songs = [
    ['Floor 1', 'haunted-mansion', 'gamer-soundtrack-haunted-mansion/floor-1', '<rect width="100" height="100" fill="#17262b"/><circle cx="70" cy="30" r="17" fill="#f0b56c"/><path d="M0 100V78l14-6V50l12-13 12 13v12l12-9 12 9V44l9-10 9 10v30l20 8v18z" fill="#08080c"/><path d="M22 55h7v10h-7zM68 50h6v9h-6zM46 68h8v11h-8z" fill="#f0b56c"/>'],
    ['First Snow', 'first-snow', 'winter-lofi/first-snowmp3', '<rect width="100" height="100" fill="#3b3d5c"/><path d="m0 74 28-34 20 24 18-20 34 36v20H0z" fill="#7f83ab"/><path d="M0 84q28-14 52-3t48-3v22H0z" fill="#eceaf6"/><g fill="#fff"><circle cx="16" cy="18" r="2.500"/><circle cx="38" cy="30" r="2"/><circle cx="58" cy="14" r="3"/><circle cx="82" cy="26" r="2.500"/><circle cx="72" cy="42" r="2"/><circle cx="12" cy="44" r="2"/></g>'],
    ['NPC Theme', 'npc-theme', 'chiptunes/npc-theme', '<rect width="100" height="100" fill="#d9705a"/><path d="M34 22h32v8h8v8h6v42h-10v-8H60v8H50v-8h-8v8H32v-8h-6v8h-6V38h6v-8h8z" fill="#140c0a"/><path d="M36 42h8v12h-8zM56 42h8v12h-8z" fill="#d9705a"/>'],
  ];
  const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = ico('M8 5v14l11-7z'), PAUSE = ico('M7 5h4v14H7zM13 5h4v14h-4z');
  const audio = new Audio();
  audio.volume = .6;
  audio.preload = 'none';
  let s = 0, frame, bands, levels = new Float32Array(48);
  el.innerHTML = `<div class="player"><svg class="art" viewBox="0 0 100 100" aria-hidden="true"></svg><div class="deck">
      <div class="track"><h4></h4><a class="tiny" target="_blank" rel="noopener">HoliznaCC0, CC0 1.0</a></div>
      <canvas aria-hidden="true"></canvas>
      <div class="seek"><span>0:00</span><input type="range" min="0" max="50" step="0.1" value="0" aria-label="${t('Posición', 'Position')}"><span>0:50</span></div>
      <div class="ctrl"><button type="button" data-p="-1" aria-label="${t('Anterior', 'Previous')}">${ico('M6 5h2.500v14H6zM19 5v14L9 12z')}</button><button type="button" data-p="0" class="big"></button><button type="button" data-p="1" aria-label="${t('Siguiente', 'Next')}">${ico('M15.500 5H18v14h-2.500zM5 5v14l10-7z')}</button></div>
    </div></div>`;
  const $ = q => el.querySelector(q), canvas = $('canvas'), c = canvas.getContext('2d'), seek = $('input'), now = $('.seek span'), big = $('.big');
  const glow = getComputedStyle(document.documentElement).getPropertyValue('--glow');

  const clock = () => {
    const sec = audio.currentTime || 0;
    if (!seek.matches(':active')) seek.value = sec;
    seek.style.setProperty('--w', seek.value / 50 * 100 + '%');
    now.textContent = '0:' + String(Math.floor(seek.value)).padStart(2, '0');
  };
  // Onda simétrica de líneas finas: los graves en el centro y los agudos hacia los lados.
  const wave = () => {
    const dpr = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight, N = levels.length;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineWidth = 2; c.lineCap = 'round'; c.strokeStyle = glow;
    const gap = w / (N * 2);
    for (let i = 0; i < N; i++) {
      const len = Math.max(.5, levels[i] * (h / 2 - 2));
      c.globalAlpha = 1 - .75 * i / N;
      c.beginPath();
      for (const x of [w / 2 + (i + .5) * gap, w / 2 - (i + .5) * gap]) { c.moveTo(x, h / 2 - len); c.lineTo(x, h / 2 + len); }
      c.stroke();
    }
  };
  const tick = () => {
    const on = !audio.paused;
    if (on && bands) {
      const data = new Uint8Array(bands.frequencyBinCount);
      bands.getByteFrequencyData(data);
      levels.forEach((v, i) => { const x = 2 * 1.09 ** i, k = Math.floor(x), f = x - k; levels[i] += ((((data[k] * (1 - f) + data[k + 1] * f) / 255) ** 1.8) - v) * .35; });
    } else levels.forEach((v, i) => { levels[i] = v * .88; });
    clock();
    wave();
    frame = on || levels.some(v => v > .01) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
  const label = () => { const on = !audio.paused; big.innerHTML = on ? PAUSE : PLAY; api.a.label = on ? t('Pausa', 'Pause') : 'Play'; big.setAttribute('aria-label', api.a.label); $('.player').classList.toggle('on', on); };
  const load = () => {
    const [name, file, link, art] = songs[s];
    audio.src = `music/${file}.mp3`;
    $('h4').textContent = name;
    $('a').href = page + link;
    $('.art').innerHTML = art;
    seek.value = 0;
    clock();
  };
  const play = () => { bands ??= analyse(audio); audio.play().catch(() => {}); label(); wake(); };
  const toggle = () => { if (audio.paused) play(); else { audio.pause(); label(); } };
  const skip = d => { const on = !audio.paused || audio.ended; s = (s + d + songs.length) % songs.length; load(); if (on) play(); else label(); };
  audio.onended = () => {
    if (s < songs.length - 1) skip(1);
    else { s = 0; load(); label(); }
    dispatchEvent(new Event('demochange'));
  };
  seek.oninput = () => { audio.currentTime = +seek.value; clock(); };
  el.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; if (+b.dataset.p) skip(+b.dataset.p); else toggle(); dispatchEvent(new Event('demochange')); };
  const api = {
    a: { label: 'Play', run: toggle },
    b: { label: t('Siguiente', 'Next'), run: () => skip(1) },
    pause() { audio.pause(); label(); },
    stop() { audio.onended = null; el.onclick = null; cancelAnimationFrame(frame); audio.pause(); audio.removeAttribute('src'); audio.load(); },
  };
  load();
  label();
  wave();
  return api;
}

function hola(el, t) {
  const lines = t(['Hola, soy luvgeist.', 'Buh.', 'uptime: 3 años', 'kill -9: no existe el proceso', 'exit code 0', 'Cartucho desbloqueado: Boogs'], ['Hi, I’m luvgeist.', 'Boo.', 'uptime: 3 years', 'kill -9: no such process', 'exit code 0', 'Cartridge unlocked: Boogs']);
  let i = 0;
  const draw = () => { el.innerHTML = `<div class="empty">${ghost}<h4>${lines[i]}</h4>${i ? '' : `<p>${t('Hago las herramientas que me gustaría tener. Luego las pongo en marcha, las rompo y las arreglo.', 'I make the tools I wish I had. Then I run them, break them and fix them.')}</p>`}</div>`; };
  draw();
  return {
    b: { label: t('Hablar', 'Talk'), run() { i = (i + 1) % lines.length; draw(); if (i === lines.length - 1) dispatchEvent(new Event('unlock')); } },
    a: { label: t('Escríbeme', 'Write to me'), run() { document.querySelector('.narrow').click(); } },
  };
}

function boogs(el, t) {
  el.innerHTML = `<canvas role="img" aria-label="${t('Juego: salta los bugs con el botón A', 'Game: jump over the bugs with the A button')}"></canvas>`;
  const canvas = el.firstChild, c = canvas.getContext('2d'), body = new Path2D('M50 4C24 4 10 23 10 48v48c0 8 8 10 13 4l4-5c3-4 8-4 11 0l5 7c4 5 10 5 14 0l5-7c3-4 8-4 11 0l4 5c5 6 13 4 13-4V48C90 23 76 4 50 4Z');
  const css = getComputedStyle(document.documentElement), glow = css.getPropertyValue('--glow'), ink = css.getPropertyValue('--ink'), muted = css.getPropertyValue('--muted');
  const SIZE = 44, X = 36;
  let y = 0, vy = 0, bugs = [], score = 0, best = 0, state = 'ready', last = 0, next = 0, want = -1e4, frame;
  try { best = +localStorage.getItem('boogs') || 0; } catch {}

  const jump = () => {
    if (state !== 'on') { if (state === 'over' && performance.now() - last < 250) return; bugs = []; score = 0; y = 0; next = .9; state = 'on'; }
    if (y === 0) vy = 560;
    else want = performance.now(); // aún en el aire: salta al aterrizar
  };
  const tick = now => {
    frame = requestAnimationFrame(tick);
    const dpr = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight, ground = h - 14;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    if (state === 'on') {
      const dt = Math.min(.04, (now - last) / 1000), speed = 250 + score * 7;
      if (y === 0 && now - want < 160) { vy = 560; want = -1e4; }
      vy -= 1650 * dt; y += vy * dt;
      if (y <= 0) { y = 0; vy = 0; }
      if ((next -= dt) <= 0) { bugs.push({ x: w + 20 }); next = Math.max(.95, 1.5 - score * .02) + Math.random() * .8; }
      for (const b of bugs) {
        b.x -= speed * dt;
        if (!b.done && b.x < X - 12) { b.done = true; score++; }
        if (Math.abs(b.x - X - SIZE / 2) < 19 && y < 12) state = 'over';
      }
      bugs = bugs.filter(b => b.x > -20);
      if (state === 'over' && score > best) { best = score; try { localStorage.setItem('boogs', best); } catch {} }
    }
    if (state !== 'over' || !tick.dead) last = now;
    tick.dead = state === 'over';

    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgb(255 255 255/.2)';
    c.fillRect(0, ground, w, 1);
    c.save();
    c.translate(X, ground - SIZE * 1.06 - y);
    c.scale(SIZE / 100, SIZE / 100);
    c.fillStyle = glow; c.fill(body);
    c.fillStyle = c.strokeStyle = ink; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.ellipse(42, 43, 7, 10, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(64, 37); c.lineTo(76, 50); c.moveTo(76, 37); c.lineTo(64, 50); c.stroke();
    c.restore();
    c.fillStyle = c.strokeStyle = '#eceaf0'; c.lineWidth = 1.5;
    for (const b of bugs) {
      c.beginPath(); c.ellipse(b.x, ground - 9, 10, 7, 0, 0, 7); c.fill();
      c.beginPath();
      for (const k of [-6, 0, 6]) { c.moveTo(b.x + k, ground - 5); c.lineTo(b.x + k * 1.5, ground); }
      c.moveTo(b.x - 7, ground - 13); c.lineTo(b.x - 13, ground - 19); c.stroke();
    }
    c.font = '500 16px Geist, sans-serif';
    c.fillStyle = muted; c.textAlign = 'right';
    c.fillText(`${score}  /  ${t('récord', 'best')} ${best}`, w, 14);
    if (state !== 'on') { c.fillStyle = '#eceaf0'; c.textAlign = 'center'; c.fillText(state === 'ready' ? t('Pulsa A para saltar', 'Press A to jump') : t('Fin. Pulsa A para repetir.', 'Game over. Press A to retry.'), w / 2, h / 2 - 12); }
  };
  frame = requestAnimationFrame(tick);
  const key = e => { if ((e.key === ' ' && !e.target.closest('button:not([data-k=a]), a')) || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); } };
  addEventListener('keydown', key);
  canvas.addEventListener('pointerdown', jump);
  return {
    fast: true,
    a: { label: t('Saltar', 'Jump'), run: jump },
    b: { label: t('Reiniciar', 'Restart'), run() { state = 'ready'; bugs = []; score = 0; y = vy = 0; } },
    stop() { cancelAnimationFrame(frame); removeEventListener('keydown', key); },
  };
}

// La tienda en pequeño: cuatro muestras que se iluminan al entrar en el carrito.
function sisterArson(el, t) {
  const scents = [
    ['candle', 'Last Candle', t('Cera de abeja, mecha apagada, miel fría', 'Beeswax, snuffed wick, cold honey')],
    ['wine', 'Communion Red', t('Uva negra, roble, azúcar quemado', 'Black grape, oak, burnt sugar')],
    ['water', 'Holy Water Damage', t('Minerales fríos, loto, yeso húmedo', 'Cold minerals, lotus, damp plaster')],
    ['alibi', 'Alibi', t('Jabón blanco, lino almidonado, piel', 'White soap, starched linen, skin')],
  ];
  const cart = new Set([0]);
  let now = 0;
  el.innerHTML = `<div class="vials">${scents.map(([id, name], i) => `<button type="button" data-i="${i}" aria-label="${name}"><img src="shots/arson/${id}.webp" alt=""></button>`).join('')}</div>
    <div class="line scent"><div><h4></h4><span class="tiny"></span></div><span class="tiny sum" aria-live="polite"></span></div>`;
  const draw = () => {
    el.querySelectorAll('.vials button').forEach((b, i) => { b.setAttribute('aria-pressed', i === now); b.classList.toggle('lit', cart.has(i)); });
    el.querySelector('h4').textContent = scents[now][1];
    el.querySelector('.scent .tiny').textContent = scents[now][2];
    const n = cart.size, total = n * 7 - (n === 4 ? 4 : 0);
    el.querySelector('.sum').textContent = n ? t(`${n} ${n === 1 ? 'muestra' : 'muestras'}, ${total} €`, `${n} ${n === 1 ? 'sample' : 'samples'}, €${total}`) : t('Carrito vacío', 'Empty cart');
  };
  el.onclick = e => {
    const b = e.target.closest('[data-i]');
    if (b) { now = +b.dataset.i; draw(); }
  };
  draw();
  return {
    a: { get label() { return cart.has(now) ? t('Quitar', 'Remove') : t('Añadir muestra', 'Add sample'); }, run() { if (!cart.delete(now)) cart.add(now); draw(); } },
    b: { label: t('Siguiente', 'Next one'), run() { now = (now + 1) % scents.length; draw(); } },
    stop() { el.onclick = null; },
  };
}

// Segundos con cada cartucho metido. Se cuenta aquí para enseñarlo en la demo y no sale del navegador.
const visit = {};
setInterval(() => {
  const id = document.getElementById('stage').dataset.section;
  if (!document.hidden) visit[id] = (visit[id] ?? 0) + 1;
}, 1000);

// Las dos caras de Visitant: lo que haces tú y lo único que queda, los totales de todo el mundo.
function visitant(el, t) {
  const steps = ['5 s', '15 s', '30 s', '1 min', '3 min'];
  const sites = [
    ['Portfolio', [['Sister Arson', 88, 65, 41, 21, 5], ['Limusic', 89, 78, 69, 48, 22], ['Nitewick', 83, 67, 45, 25, 3], ['Mayfly', 76, 52, 38, 17, 4]]],
    ['Sister Arson', [[t('Portada', 'Opening'), 92, 58, 22, 6, 1], ['Last Candle', 81, 60, 37, 12, 2], ['Alibi', 74, 49, 26, 9, 1], [t('Test', 'Quiz'), 95, 86, 61, 24, 3]]],
  ];
  const clock = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
  let all = false, n = 0;

  const draw = () => {
    if (all) {
      const [site, rows] = sites[n];
      el.innerHTML = `<div class="line"><h4>${site}</h4><span class="tiny">${t('Datos inventados', 'Made-up data')}</span></div>
        <table class="stay"><thead><tr><td></td>${steps.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map(([name, ...cells]) =>
          `<tr><th scope="row">${name}</th>${cells.map(v => `<td style="--v:${v / 2 + 4}%">${v}%</td>`).join('')}</tr>`).join('')}</tbody></table>
        <span class="tiny">${t('Cuántos siguen ahí. Tú solo sumas uno.', 'How many are still there. You just add one.')}</span>`;
      return;
    }
    const now = document.getElementById('stage').dataset.section, top = Object.entries(visit).sort((a, b) => b[1] - a[1]).slice(0, 4), max = top[0]?.[1] ?? 1;
    el.innerHTML = `<div class="line"><h4>${t('Tu visita', 'Your visit')}</h4><span class="tiny">${t('Esto solo lo ves tú', 'Only you can see this')}</span></div>
      <ul class="mine">${top.map(([id, s]) => `<li class="${id === now ? 'on' : ''}"><span>${t(...PROJECTS.find(p => p.id === id).name)}</span><div class="bar"><i style="--w:${s / max * 100}%"></i></div><b>${clock(s)}</b></li>`).join('')}</ul>`;
  };
  draw();
  const timer = setInterval(() => { if (!all) draw(); }, 1000);
  return {
    a: { get label() { return all ? t('Ver mi visita', 'See my visit') : t('Ver lo que queda', 'See what’s kept'); }, run() { all = !all; draw(); } },
    b: { get label() { return all ? t('Otra web', 'Other site') : t('Reiniciar tiempo', 'Reset timer'); }, run() { if (all) n = 1 - n; else for (const id in visit) delete visit[id]; draw(); } },
    stop() { clearInterval(timer); },
  };
}

export const DEMOS = { visitant, 'sister-arson': sisterArson, mayfly, chartmoth, nitewick, ghostcent, limusic, hola, boogs };
