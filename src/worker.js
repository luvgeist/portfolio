// Static assets ignore Range requests, and Safari on iOS needs them to play audio.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '');
    if (request.method !== 'GET' || res.status !== 200 || !range || !(range[1] || range[2])) return res;

    const body = await res.arrayBuffer(), size = body.byteLength;
    const start = range[1] ? +range[1] : Math.max(0, size - range[2]);
    const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.delete('Content-Length');
    if (start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return new Response(body.slice(start, end + 1), { status: 206, headers });
  },
};
