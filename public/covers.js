// Películas inventadas para la demo de Nitewick, con su portada en SVG (200 x 300).
const title = (lines, y, fill, size = 25, x = 16) => lines.map((l, i) => `<text x="${x}" y="${y + i * size * .98}" font-size="${size}" font-weight="600" letter-spacing="-1" fill="${fill}">${l}</text>`).join('');
const grad = (id, stops, attrs = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${attrs}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const halo = (id, c, mid = .35) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}"/><stop offset="${mid}" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

const windows = () => {
  let s = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
    const lit = x === 3 && y === 4;
    s += `<rect x="${22 + x * 33}" y="${20 + y * 27}" width="22" height="17" rx="1" fill="${lit ? '#ffd08a' : (x * 7 + y * 5) % 6 ? '#161b33' : '#232a4c'}"/>`;
  }
  return s;
};
const ripples = [[62, 76], [50, 100], [70, 60], [38, 124], [58, 84], [78, 44], [66, 68]].map(([x, w], i) => `<rect x="${x}" y="${178 + i * 11}" width="${w}" height="${5 - i * .4}" rx="2.500" fill="#ffc9b8" opacity="${.9 - i * .11}"/>`).join('');
const rings = [...Array(9)].map((_, i) => `<circle cx="100" cy="128" r="${18 + i * 15}" fill="none" stroke="#ff8fa3" stroke-width="${5 - i * .45}" opacity="${1 - i * .1}"/>`).join('');

export const COVERS = [
  {
    file: 'night.shift.404.2019.1080p.mkv', match: /night shift 404/i,
    art: `<defs>${grad('n1', [[0, '#0a0d1d'], [1, '#141a35']])}${halo('n2', '#ffb75e')}</defs><rect width="200" height="300" fill="url(#n1)"/>${windows()}<circle cx="132" cy="136" r="66" fill="url(#n2)" opacity=".75"/><rect x="121" y="128" width="22" height="17" rx="1" fill="#ffe2b0"/><path d="M129 145v-7a3 3 0 0 1 6 0v7z" fill="#3a2410"/>${title(['Night Shift', '404'], 262, '#ffe2b0')}`,
  },
  {
    file: 'Moth_Season_(1998).mp4', match: /moth season/i,
    art: `<defs>${grad('m1', [[0, '#2b1f4a'], [1, '#0d0a18']])}${halo('m2', '#f3e9ff', .3)}</defs><rect width="200" height="300" fill="url(#m1)"/><circle cx="100" cy="112" r="104" fill="url(#m2)" opacity=".85"/><circle cx="100" cy="112" r="45" fill="#fbf6ff"/><g fill="#1a1230"><path d="M97 104C76 72 40 70 30 82c-6 9 4 34 26 40-14 6-16 24-6 32 14 8 38-8 47-34ZM103 104c21-32 57-34 67-22 6 9-4 34-26 40 14 6 16 24 6 32-14 8-38-8-47-34Z"/><path d="M100 92c5 0 6 8 6 24s-3 36-6 42c-3-6-6-26-6-42s1-24 6-24Z"/><path d="M98 94Q92 76 80 70M102 94q6-18 18-24" fill="none" stroke="#1a1230" stroke-width="2.500" stroke-linecap="round"/></g><g fill="#c3b4f5"><circle cx="58" cy="98" r="6"/><circle cx="142" cy="98" r="6"/></g>${title(['Moth', 'Season'], 252, '#e6dcff', 32)}`,
  },
  {
    file: 'low.tide.motel.2007.x264.avi', match: /low tide motel/i,
    art: `<defs>${grad('l1', [[0, '#2a1740'], [.55, '#b04a6f'], [1, '#ff9e7d']])}${grad('l2', [[0, '#5e2a55'], [1, '#150b1f']])}</defs><rect width="200" height="300" fill="url(#l1)"/><circle cx="100" cy="130" r="56" fill="#ffd9c4"/><rect y="168" width="200" height="132" fill="url(#l2)"/>${ripples}${title(['Low Tide', 'Motel'], 40, '#ffe9df', 28)}`,
  },
  {
    file: 'The Last Lamp S01E04.mkv', match: /last lamp/i,
    art: `<defs>${grad('f1', [[0, '#06201f'], [1, '#0f4a45']])}${grad('f2', [[0, '#fff3c4', .95], [1, '#fff3c4', 0]], 'x1="1" x2="0" y2="0.200"')}</defs><rect width="200" height="300" fill="url(#f1)"/><path d="M142 92 0 34v104z" fill="url(#f2)"/><path d="M142 92 200 72v44z" fill="#fff3c4" opacity=".35"/><path d="M133 104h20l8 136h-36z" fill="#eaf4ee"/><path d="M131.500 128h23l1.500 24h-26zM128.500 178h29l1.500 24h-32z" fill="#d6573f"/><path d="M130 82h26v20h-26zM126 102h34v5h-34zM128 82l15-14 15 14z" fill="#0a1514"/><circle cx="143" cy="92" r="8" fill="#fffbe6"/><path d="M0 252q40-24 92-16 30-10 60-4t48 6v62H0z" fill="#041110"/>${title(['The Last', 'Lamp'], 262, '#dff5ec', 27)}`,
  },
  {
    file: 'velvet_static_1983.webm', match: /velvet static/i,
    art: `<defs>${grad('v1', [[0, '#4a0d22'], [1, '#17040c']])}</defs><rect width="200" height="300" fill="url(#v1)"/>${rings}<path d="M100 84c-20 0-31 14-31 33v52c0 7 6 8 9 4l4-5 8 9 10-9 10 9 8-9 4 5c3 4 9 3 9-4v-52c0-19-11-33-31-33Z" fill="#17040c"/><circle cx="89" cy="118" r="5" fill="#ff8fa3"/><circle cx="111" cy="118" r="5" fill="#ff8fa3"/>${title(['Velvet', 'Static'], 256, '#ffd3db', 32)}`,
  },
];
