// Interfaz de Logbook. Habla con la API por fetch y EventSource; en esta demo responde sim.js.
const $ = id => document.getElementById(id);
let lang = 'en';
try { lang = localStorage.getItem('lang') === 'es' ? 'es' : 'en'; } catch {}
const t = (es, en) => lang === 'es' ? es : en;
document.documentElement.lang = lang;
if (lang === 'es') document.querySelectorAll('[data-t]').forEach(e => { e.textContent = e.dataset.t; });
$('filter').placeholder = t('Filtrar, p. ej. 404', 'Filter, e.g. 404');
$('filter').setAttribute('aria-label', t('Filtrar los logs', 'Filter logs'));

const ICONS = { deploy: '▲', redeploy: '↻', teardown: '✕', fail: '!', crash: '!', oom: '!', unhealthy: '!', expire: '–', 'tests-pass': '✓', 'tests-fail': '✕' };
const VERB = {
  deploy: t('Desplegado', 'Deployed'), redeploy: t('Redesplegado', 'Redeployed'), teardown: t('Retirado', 'Torn down'), fail: t('Fallo al desplegar', 'Deploy failed'),
  crash: t('Se cayó', 'Crashed'), oom: t('Sin memoria', 'Out of memory'), unhealthy: t('No responde bien', 'Unhealthy'), expire: t('Caducado', 'Expired'),
  'tests-pass': t('Tests correctos', 'Tests passed'), 'tests-fail': t('Tests con fallos', 'Tests failed'),
};
const HEALTH = { healthy: t('sano', 'healthy'), unhealthy: t('con fallos', 'unhealthy'), starting: t('arrancando', 'starting') };
let selected = null, logSource = null, paused = false, buffer = [];

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const hhmm = ts => new Date(ts).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function ago(ts) {
  const s = Math.max(0, (Date.now() - new Date(ts)) / 1000);
  const v = s < 60 ? `${Math.floor(s)} s` : s < 3600 ? `${Math.floor(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`;
  return t(`en marcha desde hace ${v}`, `up for ${v}`);
}

async function loadPreviews() {
  const list = await (await fetch('api/previews')).json();
  $('p-count').textContent = $('s-count').textContent = list.length;
  $('s-mem').textContent = list.reduce((a, p) => a + p.mem_mb, 0).toFixed(0) + ' MB';
  $('s-cpu').textContent = list.reduce((a, p) => a + p.cpu_pct, 0).toFixed(1) + ' %';
  if (!list.some(p => p.pr === selected)) list.length ? openLogs(list[0].pr) : selected = null;
  document.querySelectorAll('.acts button').forEach(b => { b.disabled = b.dataset.do === 'open' ? list.length >= 6 : selected === null; });
  if (!list.length) return $('cards').replaceChildren(el('p', 'empty', t('No hay entornos. Abre una PR y aparecerá aquí.', 'No previews. Open a PR and it will show up here.')));
  // Las tarjetas se reutilizan para que las barras se muevan y no se pierda el foco.
  const old = new Map([...$('cards').querySelectorAll('.card')].map(c => [+c.dataset.pr, c]));
  const cards = list.map(p => {
    const c = old.get(p.pr) ?? card(p.pr), q = s => c.querySelector(s);
    c.className = `card ${p.health}`;
    c.setAttribute('aria-pressed', p.pr === selected);
    q('.badge').textContent = HEALTH[p.health];
    q('.sha').textContent = p.sha;
    q('.foot').textContent = ago(p.deployed_at);
    meter(q('.ram'), p.mem_mb, p.mem_limit_mb, `${p.mem_mb.toFixed(0)} / ${p.mem_limit_mb} MB`);
    meter(q('.cpu'), p.cpu_pct, 50, `${p.cpu_pct.toFixed(1)} %`);
    return c;
  });
  const now = $('cards').children;
  if (cards.length !== now.length || cards.some((c, i) => c !== now[i])) $('cards').replaceChildren(...cards);
}
function card(pr) {
  const c = el('button', 'card');
  c.type = 'button';
  c.dataset.pr = pr;
  c.innerHTML = `<span class="top"><b>PR #${pr}</b><span class="badge"></span><span class="sha"></span></span><span class="url">pr-${pr}.dev.luvgeist.com</span>`
    + ['ram', 'cpu'].map(k => `<span class="meter ${k}"><span class="label"><span>${k.toUpperCase()}</span><span class="val"></span></span><span class="bar"><i></i></span></span>`).join('') + '<span class="foot"></span>';
  c.onclick = () => { openLogs(pr); loadPreviews(); };
  return c;
}
function meter(m, v, max, text) {
  const pct = Math.min(100, v / max * 100);
  m.querySelector('.val').textContent = text;
  m.querySelector('i').style.width = pct + '%';
  m.classList.toggle('high', pct > 70);
  m.classList.toggle('crit', pct > 90);
}

function eventItem(e, fresh) {
  const li = el('li', `a-${e.action}${fresh ? ' fresh' : ''}`), what = el('div'), ico = el('span', 'ico', ICONS[e.action]);
  ico.setAttribute('aria-hidden', 'true');
  what.append(el('b', null, `${VERB[e.action]}, PR #${e.pr}`), el('small', null, e.detail));
  li.append(el('time', null, hhmm(e.ts)), ico, what);
  return li;
}
async function loadEvents() { $('timeline').replaceChildren(...(await (await fetch('api/events?limit=100')).json()).map(e => eventItem(e))); }
function connectEvents() {
  const es = new EventSource('api/events/stream');
  es.addEventListener('ready', () => { $('live-dot').className = 'dot on'; $('live-text').textContent = t('Simulación en marcha', 'Simulation running'); });
  es.onmessage = m => {
    $('timeline').prepend(eventItem(JSON.parse(m.data), true));
    while ($('timeline').childElementCount > 100) $('timeline').lastElementChild.remove();
    loadPreviews();
  };
}

const ACCESS = /^(\w+):\s+(\S+) - "(\w+) (\S+) [^"]*" (\d{3})(.*)$/, LEVEL = /^(INFO|WARNING|ERROR|CRITICAL|DEBUG):(\s+)(.*)$/;
function renderLine(d) {
  const line = el('span', 'l' + (d.stream === 'stderr' && !/^(INFO|WARNING)/.test(d.msg) ? ' err' : ''));
  line.dataset.text = d.msg;
  line.append(el('span', 't', new Date(d.ts).toLocaleTimeString('en-GB') + '  '));
  let m;
  if ((m = d.msg.match(ACCESS))) line.append(el('span', 'm', m[3] + ' '), el('span', 'p', m[4] + '  '), el('span', 's' + m[5][0], m[5] + m[6]), el('span', 't', '  ' + m[2]));
  else if ((m = d.msg.match(LEVEL))) line.append(el('span', 'lvl-' + m[1], m[1] + '  '), m[3]);
  else line.append(d.msg);
  return line;
}
function visible(line) {
  const txt = line.dataset.text, f = $('filter').value.trim().toLowerCase();
  if ($('hide-health').checked && /"GET \/health /.test(txt)) return false;
  return !f || txt.toLowerCase().includes(f);
}
function appendLine(line) {
  const term = $('term');
  line.hidden = !visible(line);
  term.append(line);
  while (term.childElementCount > 1500) term.firstElementChild.remove();
  if ($('autoscroll').checked && !line.hidden) term.scrollTop = term.scrollHeight;
}
const pauseLabel = () => { $('pause').textContent = paused ? `${t('Reanudar', 'Resume')} (${buffer.length})` : t('Pausar', 'Pause'); };
function openLogs(pr) {
  selected = pr;
  logSource?.close();
  buffer = [];
  paused = false;
  pauseLabel();
  $('logs-target').textContent = `PR #${pr}`;
  logSource = new EventSource(`api/logs/${pr}/stream?tail=300`);
  logSource.addEventListener('ready', () => $('term').replaceChildren());
  logSource.addEventListener('end', m => appendLine(renderLine({ ts: Date.now(), stream: 'stdout', msg: JSON.parse(m.data).reason })));
  logSource.onmessage = m => { const line = renderLine(JSON.parse(m.data)); if (paused) { buffer.push(line); pauseLabel(); } else appendLine(line); };
}
$('filter').oninput = $('hide-health').onchange = () => { for (const l of $('term').children) l.hidden = !visible(l); };
$('pause').onclick = () => { paused = !paused; if (!paused) { buffer.forEach(appendLine); buffer = []; } pauseLabel(); };
$('clear').onclick = () => $('term').replaceChildren();

const HINT = {
  open: n => t(`La PR #${n} se está desplegando. Mira su tarjeta y los eventos.`, `PR #${n} is deploying. Watch its card and the events.`),
  traffic: n => t(`Llegan visitas a la PR #${n}. Mira la CPU y los logs.`, `Visits are hitting PR #${n}. Watch the CPU and the logs.`),
  leak: n => t(`La memoria de la PR #${n} sube. Al llegar a 128 MB, Docker la reinicia.`, `PR #${n} is leaking memory. At 128 MB, Docker restarts it.`),
  bug: n => t(`La PR #${n} lleva un bug. Fallarán la salud y los tests, y luego llegará el arreglo.`, `PR #${n} shipped a bug. Health and tests will fail, then the fix arrives.`),
  close: n => t(`PR #${n} cerrada. Su entorno desaparece.`, `PR #${n} closed. Its environment is gone.`),
};
document.querySelector('.acts').onclick = e => {
  const k = e.target.closest('button')?.dataset.do;
  if (!k) return;
  const pr = k === 'open' ? lab.open() : selected;
  if (pr === null) return;
  if (k === 'open') openLogs(pr); else lab[k](pr);
  $('hint').textContent = HINT[k](pr);
  loadPreviews();
};

pauseLabel();
loadPreviews();
loadEvents();
connectEvents();
setInterval(loadPreviews, 1000);
