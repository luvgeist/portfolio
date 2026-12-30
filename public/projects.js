// Todo el texto de los proyectos. Cada campo de texto es [español, inglés].

export const PROJECTS = [
  {
    id: 'hola', color: '#ebe6da', name: ['Hola', 'Hello'],
    art: '<path d="M32 5C17 5 9 16 9 30v26c0 5 5 6 8 2l3-3 6 6 6-6 6 6 6-6 3 3c3 4 8 3 8-2V30C55 16 47 5 32 5Z" fill="currentColor"/><circle cx="24" cy="28" r="4" fill="#121216"/><circle cx="40" cy="28" r="4" fill="#121216"/>',
    state: ['', ''],
    lead: ['Elige un cartucho para probar un proyecto.', 'Pick a cartridge to try a project.'],
  },
  {
    id: 'sister-arson', shot: [1440, 900], color: '#f0995a', name: ['Sister Arson', 'Sister Arson'],
    art: '<path d="M12 59V29C12 17 21 8 32 3c11 5 20 14 20 26v30Z" fill="currentColor"/><path d="M32 20c8 7 10 12 10 18a10 10 0 0 1-20 0c0-6 2-11 10-18Z" fill="#121216"/>',
    state: ['Marca ficticia', 'Fictional brand'],
    lead: ['Una tienda de perfumes para una marca inventada.', 'A perfume shop for a made-up brand.'],
    more: ['Una marca hecha de principio a fin: nombre, logo, imágenes y la tienda entera.', 'A brand made from start to finish: name, logo, images and the whole shop.'],
    link: { url: 'https://sisterarson.luvgeist.com', text: ['Entrar en la tienda', 'Visit the shop'] },
    stack: 'Next.js, React, TypeScript, Tailwind CSS, WebGL, Blender, Playwright',
    notes: [
      [['Una marca desde cero', 'A brand from scratch'], ['Cuatro perfumes de un convento que se quemó. Al bajar, cada uno llega en su elemento: fuego, vino, agua o polvo.', 'Four perfumes from a convent that burned down. As you scroll, each one arrives in its own element: fire, wine, water or dust.']],
      [['Se compra de principio a fin', 'You can shop start to finish'], ['Un test para elegir, tus iniciales grabadas en el cristal, notas de regalo y un carrito que se acuerda de ti.', 'A quiz to choose, your initials engraved on the glass, gift notes and a cart that remembers you.']],
      [['Con panel para la dueña', 'With a panel for the owner'], ['Precios, textos, existencias y pedidos en una pantalla. Cambias algo y la tienda cambia al momento.', 'Prices, texts, stock and orders on one screen. Change something and the shop changes right away.']],
    ],
  },
  {
    id: 'mayfly', color: '#86cfc2', name: ['Mayfly', 'Mayfly'],
    art: '<path d="M32 22v34" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="16" r="6" fill="currentColor"/><path d="M29 27C12 6 2 14 6 23c3 7 13 9 23 7ZM35 27C52 6 62 14 58 23c-3 7-13 9-23 7Z" fill="currentColor" opacity=".55"/><path d="m31 56-7 7m9-7 7 7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    state: ['Funciona, repositorio privado', 'Working, private repository'],
    lead: ['Entornos de prueba para cada Pull Request.', 'Preview environments for every pull request.'],
    more: ['Abres una PR y a los pocos pasos tiene su propia URL. La cierras y se borran el contenedor, el DNS y la imagen.', 'Open a PR and a few steps later it has its own URL. Close it and the container, the DNS record and the image are deleted.'],
    link: { url: '/logbook/', text: ['Probar Logbook, su panel de control', 'Try Logbook, its dashboard'] },
    stack: 'AWS (EC2, S3, IAM, SSM), Terraform, GitHub Actions, Docker, Caddy, Cloudflare, FastAPI, Playwright, Pytest',
    notes: [
      [['Sin claves de AWS en CI', 'No AWS keys in CI'], ['GitHub Actions entra por OIDC con un rol limitado a este repositorio, y al servidor se llega por SSM, sin SSH.', 'GitHub Actions signs in through OIDC with a role scoped to this repository, and the host is reached through SSM, without SSH.']],
      [['Tests en cada entorno', 'Tests on every preview'], ['Playwright y axe-core recorren cada entorno ya publicado y dejan el resultado en la PR.', 'Playwright and axe-core go through each live environment and report back on the PR.']],
      [['Coste: 0 €', 'Cost: €0'], ['Cabe en la capa gratuita de AWS, y una limpieza nocturna retira lo que nadie ha tocado en 7 días.', 'It fits in the AWS Free Tier, and a nightly job removes anything untouched for 7 days.']],
    ],
  },
  {
    id: 'visitant', shot: [1440, 900], color: '#c3a5f2', name: ['Visitant', 'Visitant'],
    art: '<path d="M6 26c7 11 16 16 26 16s19-5 26-16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="m13 40-5 8m17-3-2 9m16-9 2 9m10-14 5 8" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
    state: ['Uso personal, código privado', 'Personal use, private code'],
    lead: ['Cuenta visitas sin saber quién eres.', 'It counts visits without knowing who you are.'],
    more: ['Mide cuánto retiene cada cartucho de esta web, y también Sister Arson. El panel solo lo veo yo.', 'It measures how long each cartridge on this site holds attention, and Sister Arson too. Only I can see the dashboard.'],
    link: { url: '/visitant/', text: ['Qué se guarda', 'What it keeps'] },
    stack: 'JavaScript, Cloudflare Workers, D1, SQLite, Node.js',
    notes: [
      [['Sin cookies ni identificadores', 'No cookies, no identifiers'], ['Tu navegador solo dice «alguien ha llegado a 15 segundos aquí». Nada une un mensaje con otro.', 'Your browser only says “someone got to 15 seconds here”. Nothing ties one message to another.']],
      [['Solo totales por día', 'Daily totals only'], ['Cada visita se suma a un contador. No hay una lista de visitas que perder o filtrar.', 'Each visit is added to a counter. There is no list of visits to lose or leak.']],
      [['Y sin banner', 'And no banner'], ['Mide tan poco que no hace falta interrumpirte para pedir permiso.', 'It measures so little that there’s no need to interrupt you for permission.']],
    ],
  },
  {
    id: 'chartmoth', shot: [1440, 734], color: '#8db4f0', name: ['Chartmoth', 'Chartmoth'],
    art: '<path d="M8 56V34h11v22zM26 56V20h11v36zM44 56V8h11v48z" fill="currentColor"/><path d="M4 61h56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    state: ['En construcción', 'In progress'],
    lead: ['Un editor de gráficas de arrastrar y soltar para datos de empresa.', 'A drag-and-drop chart builder for business data.'],
    more: ['Un lienzo para montar gráficas, sobre un pipeline que limpia y ordena los datos.', 'A canvas for building charts, on top of a pipeline that cleans and models the data.'],
    stack: 'React, TypeScript, Vega-Lite, Python, PySpark, Delta Lake, MinIO, Vitest, Pytest',
    notes: [
      [['Primero la interfaz', 'Frontend first'], ['Se construyó contra un proveedor de datos en memoria, con la misma interfaz que usará la API.', 'It was built against an in-memory data provider, with the same interface the API will use.']],
      [['Compartir sin servidor', 'Sharing without a server'], ['El tablero entero viaja codificado en la URL: páginas, gráficas y filtros.', 'The whole board travels encoded in the URL: pages, charts and filters.']],
      [['Lo que falta', 'What’s left'], ['La API, ClickHouse y el conector de HubSpot. Por ahora trabaja con datos sintéticos.', 'The API, ClickHouse and the HubSpot connector. For now it runs on synthetic data.']],
    ],
  },
  {
    id: 'nitewick', shot: [1440, 900], color: '#f2b566', name: ['Nitewick', 'Nitewick'],
    art: '<path d="M32 2c9 9 11 13 11 17a11 11 0 0 1-22 0c0-4 2-8 11-17Z" fill="currentColor"/><path d="M18 34h28a3 3 0 0 1 3 3v24H15V37a3 3 0 0 1 3-3Z" fill="currentColor"/><path d="M27 40v15l13-7.500z" fill="#121216"/>',
    state: ['Funciona en la red de casa', 'Working on the home network'],
    lead: ['Una videoteca propia para la red de casa.', 'A self-hosted video library for the home network.'],
    more: ['Saca título, año y episodio del nombre del archivo, y convierte lo que el navegador no entiende.', 'It reads title, year and episode from the file name, and converts whatever the browser can’t play.'],
    stack: 'Node.js, JavaScript, SQLite, ffmpeg, Docker, Caddy, GitHub Actions, Trivy',
    notes: [
      [['Cero dependencias npm', 'Zero npm dependencies'], ['Node ya trae servidor, base de datos y tests: hay menos que actualizar y menos por donde fallar.', 'Node already ships a server, a database and a test runner, so there’s less to update and less to break.']],
      [['Convertir al subir', 'Convert on upload'], ['Cuesta disco, pero reproducir apenas gasta procesador y saltar en el vídeo es inmediato.', 'It costs disk space, but playback barely uses the CPU and seeking is instant.']],
      [['Subidas que se retoman', 'Uploads that resume'], ['El vídeo va en trozos de 8 MB. Si se corta, eliges el mismo archivo y sigue donde iba.', 'Videos go up in 8 MB chunks. If the connection drops, pick the same file and it carries on.']],
    ],
  },
  {
    id: 'ghostcent', shot: [1280, 800], color: '#b9cc85', name: ['Ghostcent', 'Ghostcent'],
    art: '<circle cx="32" cy="32" r="27" fill="currentColor"/><circle cx="32" cy="32" r="21" fill="none" stroke="#121216" stroke-width="2.500"/><path d="M40 25a10.500 10.500 0 1 0 0 14M32 15.500v6m0 21v6" fill="none" stroke="#121216" stroke-width="5" stroke-linecap="round"/>',
    state: ['Uso personal', 'Personal use'],
    lead: ['Un presupuesto mensual a partir del CSV del banco.', 'A monthly budget from your bank’s CSV.'],
    more: ['Importas los movimientos, pones un límite por categoría y ves cuánto queda.', 'Import your transactions, set a limit per category and see what’s left.'],
    stack: 'FastAPI, Python, SQLAlchemy, Postgres, Docker, JavaScript',
    notes: [
      [['Autoalojado', 'Self-hosted'], ['Se arranca con Docker Compose, junto a su propia base de datos Postgres.', 'It starts with Docker Compose, next to its own Postgres database.']],
      [['Entra por CSV', 'CSV in'], ['Se importa el archivo de movimientos, sin dar acceso a la cuenta del banco.', 'You import a file of transactions, without giving access to the bank account.']],
    ],
  },
  {
    id: 'limusic', color: '#f08d86', name: ['Limusic', 'Limusic'],
    art: '<path d="M22 48V14l32-7v34" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><ellipse cx="14" cy="49" rx="10" ry="8" fill="currentColor"/><ellipse cx="46" cy="42" rx="10" ry="8" fill="currentColor"/>',
    state: ['En construcción, GPL-3.0', 'In progress, GPL-3.0'],
    lead: ['Versión para iOS de un reproductor de música libre.', 'An iOS port of an open-source music player.'],
    more: ['Parte de limusic-android, de SimoHypers. Yo trabajo en la versión de iOS, que todavía no es oficial.', 'Based on limusic-android by SimoHypers. I’m working on an iOS version, which isn’t official yet.'],
    stack: 'Kotlin Multiplatform, Compose, Ktor, Koin, Swift, AVPlayer, GitHub Actions',
    notes: [
      [['Un solo código', 'One codebase'], ['Lo que dependía de la JVM pasa detrás de expect/actual, y Android conserva sus llamadas de siempre.', 'Whatever relied on the JVM moves behind expect/actual, and Android keeps the calls it always had.']],
      [['Reproductor nativo', 'Native player'], ['AVPlayer por debajo, con pantalla de bloqueo y centro de control. Como no lee WebM, en iOS se pide AAC.', 'AVPlayer underneath, with the lock screen and Control Center. It can’t read WebM, so iOS asks for AAC.']],
      [['Lo que falta', 'What’s left'], ['Vídeo, descargas, copias de seguridad y Cast.', 'Video, downloads, backups and Cast.']],
    ],
  },
];

export const SECRET = {
  id: 'boogs', color: '#ff6b57', name: ['Boogs', 'Boogs'],
  art: '<path d="M32 6 8 32l24 26 24-26Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="25" cy="31" r="4" fill="currentColor"/><path d="m35 27 8 8m0-8-8 8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  state: ['Cartucho secreto', 'Secret cartridge'],
  lead: ['Salta los bugs.', 'Jump over the bugs.'],
};
