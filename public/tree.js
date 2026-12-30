// Habilidades como un cielo: cada una es una estrella y cada proyecto une las suyas en una constelación.
import { PROJECTS } from './projects.js';

// Posición de cada estrella, en % del lienzo ancho. En móvil se intercambian los ejes.
const SKILLS = {
  'Next.js': [10, 9], 'Tailwind': [18, 32],
  'Vitest': [7, 56], 'TypeScript': [7, 30], 'React': [17, 13], 'Vega-Lite': [27, 14], 'Python': [29, 40], 'PySpark': [20, 63], 'Delta Lake': [8, 82],
  'JavaScript': [39, 18], 'Node.js': [51, 9], 'Pytest': [40, 45], 'FastAPI': [51, 42], 'Postgres': [39, 70], 'SQLite': [50, 87], 'ffmpeg': [60, 29],
  'Docker': [62, 63], 'Caddy': [76, 68], 'GitHub Actions': [73, 43], 'Cloudflare': [69, 14], 'AWS': [80, 9], 'IAM': [90, 11], 'S3': [96, 31], 'EC2': [84, 31], 'Terraform': [91, 52], 'Playwright': [86, 73],
  'Compose': [60, 88], 'Kotlin': [69, 88], 'Swift': [81, 88],
};
// El orden es el del trazo.
const USES = {
  'sister-arson': ['Tailwind', 'TypeScript', 'Next.js', 'React'],
  mayfly: ['Pytest', 'FastAPI', 'Docker', 'Caddy', 'GitHub Actions', 'Cloudflare', 'AWS', 'IAM', 'S3', 'EC2', 'Terraform', 'Playwright'],
  chartmoth: ['Vitest', 'TypeScript', 'React', 'Vega-Lite', 'Pytest', 'Python', 'PySpark', 'Delta Lake'],
  visitant: ['SQLite', 'JavaScript', 'Node.js', 'Cloudflare'],
  nitewick: ['JavaScript', 'Node.js', 'ffmpeg', 'GitHub Actions', 'Caddy', 'Docker', 'SQLite'],
  ghostcent: ['JavaScript', 'Python', 'Postgres', 'FastAPI', 'Docker'],
  limusic: ['Compose', 'Kotlin', 'GitHub Actions', 'Swift'],
};
const NAMES = Object.keys(SKILLS);
// Polvo de fondo, siempre igual.
const dust = [...Array(70)].map((_, i) => { const r = n => Math.abs(Math.sin(i * n) * 9999) % 1; return `<i style="left:${(r(12.98) * 100).toFixed(1)}%;top:${(r(78.23) * 100).toFixed(1)}%;opacity:${(.1 + r(3.71) * .3).toFixed(2)}"></i>`; }).join('');

export function createTree(el, info, chips, t, open) {
  let picked = null, now = '';
  const project = id => PROJECTS.find(p => p.id === id);
  const narrow = matchMedia('(max-width:760px)');
  const at = name => { const [x, y] = SKILLS[name]; return narrow.matches ? [11 + (y - 9) * .98, 2 + x * .97] : [x, y]; };

  function place() {
    el.querySelectorAll('.star').forEach(b => { [b.style.left, b.style.top] = at(b.dataset.s).map(v => v + '%'); });
    const w = el.clientWidth, h = el.clientHeight, sky = el.querySelector('svg');
    const line = (USES[now] ?? []).map(at).map(([x, y]) => `${(x / 100 * w).toFixed(1)} ${(y / 100 * h).toFixed(1)}`);
    sky.setAttribute('viewBox', `0 0 ${w} ${h}`);
    sky.innerHTML = line.length ? `<path pathLength="1" d="M${line.join('L')}"/>` : '';
  }

  function paint() {
    const used = USES[now] ?? [];
    el.querySelectorAll('.star').forEach(b => {
      b.classList.toggle('lit', used.includes(b.dataset.s));
      b.setAttribute('aria-pressed', picked === b.dataset.s);
    });
    const users = Object.keys(USES).filter(id => USES[id].includes(picked));
    info.innerHTML = picked ? `<b>${picked}</b> ${t('en', 'in')} ${users.map(id => t(...project(id).name)).join(', ')}`
      : used.length ? t(`Lo que usa ${project(now).name[0]}`, `What ${project(now).name[1]} is built with`)
        : t('Elige un proyecto para ver con qué está hecho', 'Pick a project to see what it is built with');
    chips.querySelectorAll('[data-open]').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.open === now);
      b.classList.toggle('off', !!picked && !users.includes(b.dataset.open));
    });
  }

  el.addEventListener('click', e => {
    const name = e.target.closest('.star')?.dataset.s ?? null;
    picked = picked === name ? null : name;
    paint();
  });
  chips.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'up') return scrollTo({ top: 0 });
    // La ficha de arriba cambia de alto con cada proyecto: se compensa para que nada se mueva.
    const y = chips.getBoundingClientRect().top;
    picked = null;
    open(b.dataset.open);
    paint();
    scrollBy({ top: chips.getBoundingClientRect().top - y, behavior: 'instant' });
  });
  let size = '';
  new ResizeObserver(() => { const s = `${el.clientWidth} ${el.clientHeight}`; if (s !== size) { size = s; place(); } }).observe(el);

  return {
    render() {
      el.innerHTML = `<div class="dust" aria-hidden="true">${dust}</div><svg aria-hidden="true"></svg>`
        + NAMES.map(n => `<button type="button" class="star" data-s="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z"/></svg><span>${n}</span></button>`).join('');
      chips.innerHTML = PROJECTS.filter(p => USES[p.id])
        .map(p => `<button type="button" data-open="${p.id}"><svg viewBox="0 0 64 64" aria-hidden="true">${p.art}</svg>${t(...p.name)}</button>`).join('')
        + `<a href="#contact">${t('Tu proyecto', 'Your project')}</a><button type="button" id="up">${t('Ir arriba', 'Back to console')}</button>`;
      place();
      paint();
    },
    light(id) { now = id; picked = null; place(); paint(); },
  };
}
