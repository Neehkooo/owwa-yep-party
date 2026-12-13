# 2026 Year-End Party digital backdrop

React + Vite + Tailwind CSS 4. Install Node.js 20+ then run `npm install` and `npm run dev`. Open the local URL printed by Vite.

## Two tabs: backdrop + remote

1. Open the site and click **Fullscreen** (or press F11). Escape exits fullscreen.
2. Open `/remote` (or click **Remote** in the bottom-right corner of the backdrop, or add `#/remote` to the URL) in a second tab, on a phone, or on another display.
3. Tap a scene on the remote. The backdrop crossfades to it with a soft fade/blur animation.

The two tabs talk over `BroadcastChannel` (plus `localStorage` as a fallback), so no server is needed. The remote shows **Backdrop connected** while a backdrop tab is open, and the last chosen scene is remembered across reloads. Keys `1`–`9` on the remote jump to a scene and the arrow keys step through all of them.

Scenes follow the 2026 programme: Landing, then Part 1 Arrival, 2 Opening Program, 3 Grand Promenade, 3.1 Runaway, 4 Grand Cotillion, 5 Games, 6 Dinner, 7 Continuation of Games, 8 Awarding Ceremony, 9 Dance for All, and the finale. On the remote, keys 1–9 jump to a scene and the arrow keys step through all of them.

## Look, type and time of day

The palette follows the computer's clock and crossfades over 8 seconds: **dawn** (5–8), **morning** (8–12), **afternoon** (12–17), **dusk** (17–19) and **night** (19–5). Stars fade out during the day and back in at dusk. The gradients live in `.sky-layer--*` in `src/style.css`; the hour ranges are `PHASES` in `src/main.jsx`.

Type is the poster's pairing: **Playfair Display** for the year, headlines and theme, **Montserrat** for the small letterspaced labels. Both are self-hosted from `public/fonts/` (latin subset), so nothing loads from the internet. A dancing-couple silhouette (`.couple`, drawn as SVG in `src/main.jsx`) stands centre stage.

## Editing

- `scenes` in `src/main.jsx` holds every backdrop: its remote label (`idxLabel`, `short`), its title and its note line. Add an entry and it appears on both the backdrop and the remote automatically.
- `event` in `src/main.jsx` holds the year, title, theme and date used by the landing backdrop.
- All decorative elements are CSS/SVG; no external images are required. The layout is intended for a landscape display. Reduced-motion preferences are respected.

## Official logos and artwork

`public/logos/owwa.svg` and `public/logos/bagong-pilipinas.webp` sit in cream medallions on the landing backdrop; delete a file and a labeled placeholder appears. The dancing couple is `public/images/couple.webp` — a transparent PNG-style silhouette whose ink box is cropped by the `.couple` wrapper in `src/style.css`; replace it with any silhouette of the same proportions.

## Production

Run `npm run build` and deploy `dist`. Since routing uses the URL hash, any static host works without rewrite rules.
