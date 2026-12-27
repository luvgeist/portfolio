# dev.luvgeist.com

Portfolio: una consola de cristal negro con un cartucho por proyecto. Cada cartucho carga una demo
pequeña que funciona en el navegador.

HTML, CSS y JavaScript nativos, sin dependencias ni compilación. Se publica la carpeta `public/`.

## Verlo en local

```bash
npx serve public
```

## Publicarlo

Va en Cloudflare Workers como sitio estático, según `wrangler.jsonc`.

```bash
npx wrangler deploy
```

## Dónde está cada cosa

| Archivo | Qué contiene |
|---|---|
| `public/projects.js` | Textos en español e inglés, icono y estado de cada proyecto |
| `public/demos.js` | La demo de cada cartucho y lo que hacen los botones A y B |
| `public/tree.js` | El cielo de habilidades y la constelación de cada proyecto |
| `public/covers.js` | Películas inventadas y sus portadas, para la demo de Nitewick |
| `public/app.js` | La consola: insertar, arrastrar, inclinación e idioma |
| `public/sound.js` | Analizador de audio para el ecualizador de Limusic |
| `public/logbook/` | Demo de Logbook, el panel de Mayfly. `sim.js` hace de servidor con datos simulados |
| `public/lang.js` | Elige el idioma antes de pintar la página |
| `public/_headers` | Cabeceras de seguridad: solo se carga lo que sale de esta web |
| `public/shots/` | Capturas reales de las aplicaciones, con datos inventados |
| `public/style.css` | Estilos |

Para añadir un proyecto: una entrada en `projects.js` y una función con el mismo `id` en `demos.js`. Sus habilidades se añaden en `tree.js`.

La música de `public/music/` son fragmentos de [HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/) en dominio público (CC0 1.0).

La tipografía, Geist, tiene licencia SIL OFL.
