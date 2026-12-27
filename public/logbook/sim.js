// Servidor simulado: ocupa el lugar de fetch y EventSource y responde como la API de Logbook,
// con sus mismos formatos y límites (128 MB y media CPU por entorno), pero a cámara rápida.
(() => {
  const LIMIT = 128, streams = new Set();
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const sha = () => [...Array(7)].map(() => pick('0123456789abcdef')).join('');
  const iso = (ago = 0) => new Date(Date.now() - ago * 1000).toISOString();
  const make = (pr, ago, base) => ({ pr, sha: sha(), at: iso(ago), health: 'healthy', base, mem: base, cpu: .3, load: 0, leak: false, bug: false, logs: [] });

  let next = 48, list = [make(47, 540, 43), make(45, 9200, 41), make(42, 93000, 46)];
  const host = p => `pr-${p.pr}.dev.luvgeist.com`;
  const [a, b, c] = list;
  const events = [
    [470, 'tests-pass', 47, `9 of 9 passed on ${a.sha}`], [540, 'deploy', 47, `${a.sha} at ${host(a)}`],
    [4100, 'teardown', 46, 'merged'], [9120, 'tests-pass', 45, `9 of 9 passed on ${b.sha}`],
    [9200, 'redeploy', 45, `${b.sha} at ${host(b)}`], [9900, 'tests-fail', 45, '7 of 9 passed on 1be04c9'],
    [43000, 'expire', 39, 'no deploy for the TTL'], [93000, 'deploy', 42, `${c.sha} at ${host(c)}`],
  ].map(([ago, action, pr, detail]) => ({ ts: iso(ago), action, pr, detail }));

  const send = (kind, data, type = 'message') => streams.forEach(s => { if (s.kind === kind) s.emit(type, data); });
  const event = (action, p, detail) => { const e = { ts: iso(), action, pr: p.pr, detail }; events.unshift(e); send('events', e); };
  const log = (p, msg, stream = 'stdout', ts = iso()) => {
    const line = { ts, stream, msg };
    p.logs.push(line);
    if (p.logs.length > 200) p.logs.shift();
    send(p.pr, line);
  };
  const REASON = { 200: 'OK', 404: 'Not Found', 500: 'Internal Server Error' };
  const TRACE = ['ERROR:    Exception in ASGI application', 'Traceback (most recent call last):', '  File "/app/main.py", line 19, in env_info', '    "pr_number": int(PR_NUMBER),', "ValueError: invalid literal for int() with base 10: ''"];
  const hit = (p, path, code, ts) => log(p, `INFO:     172.18.0.2:${Math.floor(rnd(32000, 60000))} - "GET ${path} HTTP/1.1" ${code} ${REASON[code]}`, 'stdout', ts);
  const visit = (p, ts) => {
    const path = pick(['/', '/', '/', '/api/info', '/api/info', '/health', '/favicon.ico', '/wp-login.php']);
    const known = ['/', '/api/info', '/health'].includes(path);
    hit(p, path, !known ? 404 : p.bug ? 500 : 200, ts);
    if (p.bug && known && Math.random() < .4) TRACE.forEach(m => log(p, m, 'stderr', ts));
  };
  const boot = (p, ts) => ['Started server process [1]', 'Waiting for application startup.', 'Application startup complete.', 'Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)']
    .forEach(m => log(p, `INFO:     ${m}`, 'stderr', ts));
  list.forEach(p => { boot(p, p.at); for (let i = 24; i; i--) visit(p, iso(i * 9)); });

  const later = (p, s, f) => setTimeout(() => list.includes(p) && f(), s * 1000);
  const start = (p, bug) => {
    Object.assign(p, { sha: sha(), at: iso(), health: 'starting', mem: p.base * .6, cpu: 22, load: 0, leak: false, bug });
    boot(p);
    const mine = p.sha, check = (s, f) => later(p, s, () => p.sha === mine && f());
    check(3, () => { if (!bug) p.health = 'healthy'; });
    check(5, () => { if (bug) { p.health = 'unhealthy'; event('unhealthy', p, 'health check failing'); } });
    check(7, () => event(bug ? 'tests-fail' : 'tests-pass', p, `${bug ? 3 : 9} of 9 passed on ${mine}`));
    return mine;
  };

  setInterval(() => list.forEach(p => {
    if (p.load > 0) p.load--;
    if (p.leak) p.mem += rnd(7, 11);
    else p.mem += (p.base + (p.load ? 14 : 0) + rnd(-1.5, 1.5) - p.mem) * .3;
    p.cpu += ((p.load ? rnd(36, 48) : rnd(.2, 1.6)) - p.cpu) * .55;
    for (let i = p.load ? 7 : p.bug || Math.random() < .45 ? 1 : 0; i; i--) visit(p);
    if (p.mem >= LIMIT) {
      event('oom', p, '128 MB limit reached, restarting');
      Object.assign(p, { leak: false, mem: p.base * .6, health: 'starting', at: iso() });
      boot(p);
      later(p, 3, () => { p.health = p.bug ? 'unhealthy' : 'healthy'; });
    }
  }), 1000);

  const find = pr => list.find(p => p.pr === pr);
  window.fetch = async url => {
    const data = String(url).startsWith('api/previews')
      ? list.map(p => ({ pr: p.pr, sha: p.sha, deployed_at: p.at, state: 'running', health: p.health, url: `https://${host(p)}`, cpu_pct: +p.cpu.toFixed(1), mem_mb: +Math.min(LIMIT, p.mem).toFixed(1), mem_limit_mb: LIMIT }))
      : events.slice(0, 100);
    return { ok: true, json: async () => data };
  };
  window.EventSource = class {
    constructor(url) {
      const pr = +(url.match(/logs\/(\d+)/)?.[1] ?? 0);
      this.kind = pr || 'events';
      this.on = {};
      // Se apunta al canal al enviar el historial, para que ninguna línea llegue dos veces.
      this.timer = setTimeout(() => { streams.add(this); this.emit('ready', {}); find(pr)?.logs.forEach(l => this.emit('message', l)); }, 120);
    }
    addEventListener(type, f) { this.on[type] = f; }
    emit(type, data) { (type === 'message' ? this.onmessage : this.on[type])?.({ data: JSON.stringify(data) }); }
    close() { clearTimeout(this.timer); streams.delete(this); }
  };

  window.lab = {
    open() {
      if (list.length >= 6) return null;
      const p = make(next++, 0, rnd(39, 47));
      list.unshift(p);
      start(p, false);
      event('deploy', p, `${p.sha} at ${host(p)}`);
      return p.pr;
    },
    traffic(pr) { find(pr).load = 14; },
    leak(pr) { find(pr).leak = true; },
    bug(pr) {
      const p = find(pr), bad = start(p, true);
      event('redeploy', p, `${p.sha} at ${host(p)}`);
      later(p, 16, () => { if (p.sha === bad) { start(p, false); event('redeploy', p, `${p.sha} at ${host(p)}`); } });
    },
    close(pr) {
      const p = find(pr);
      list = list.filter(x => x !== p);
      send(pr, { reason: 'container stopped' }, 'end');
      event('teardown', p, 'merged');
    },
  };
})();
