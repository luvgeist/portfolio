# dev.luvgeist.com

My portfolio: a black glass console with one cartridge per project. Each cartridge loads a small demo
that runs in the browser.

Plain HTML, CSS and JavaScript, with no dependencies and no build step. In English and Spanish.

## Run it locally

```bash
npx serve public
```

## Deploy

It runs on Cloudflare Workers as a static site, set up in `wrangler.jsonc`.

```bash
npx wrangler deploy
```

## What's where

| File | What it does |
|---|---|
| `public/projects.js` | Name, texts, colour and icon of each project |
| `public/demos.js` | The demo in each cartridge and what the A and B buttons do |
| `public/tree.js` | The skills sky and each project's constellation |
| `public/covers.js` | Made-up films and their covers, for the Nitewick demo |
| `public/app.js` | The console: inserting, dragging, tilt and language |
| `public/sound.js` | Audio analyser behind Limusic's sound wave |
| `public/lang.js` | Picks the language before the first paint |
| `public/style.css` | Styles |
| `public/logbook/` | Demo of Logbook, Mayfly's dashboard. `sim.js` stands in for the server with simulated data |
| `public/shots/` | Screenshots of the real apps, with made-up data |
| `public/github/` | Animated images for my GitHub profile |
| `public/_headers` | Security headers: the page only loads what this site serves |
| `src/worker.js` | Serves the music in ranges, which Safari on iOS needs |

To add a project, add an entry to `projects.js` and a function with the same `id` to `demos.js`. Its skills go in `tree.js`.

## Visit counts

Pages load `/visitant/count.js`, which counts visits and how long each `data-section` holds attention, without cookies or identifiers. It comes from a separate private project, so it isn't in this repository and is simply missing when you run the site locally.

## Credits

The clips in `public/music/` are by [HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/), in the public domain (CC0 1.0).

The typeface is Geist, under the SIL Open Font License.
