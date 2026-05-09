# Atlas — Interactive 3D Country Globe

A polished, draggable 3D globe where every country is a clickable polygon. Click a country to smoothly zoom in and open a side panel with rich country info — flag, capital, languages, currencies, population, and more. Inspired by [tv.garden](https://tv.garden) / [famelack.com](https://famelack.com), but with smoother camera animation, hover-lifted polygons, and a proper info panel instead of a flat list.

Built with **React 19 + Vite + TypeScript**, **Tailwind v4**, **react-globe.gl** (Three.js / WebGL), and **Framer Motion**.

## Features

- 3D globe with all countries rendered as elevated polygons
- Drag to rotate, scroll to zoom (auto-rotate when idle)
- Hover any country — it raises and glows; tooltip shows flag + name
- Click a country — camera flies to it, side panel slides in with details
- `Cmd/Ctrl + K` search with arrow-key navigation
- Atmosphere glow + starfield background
- Country data from the free [REST Countries](https://restcountries.com) API
- Country shapes from Natural Earth (`ne_110m_admin_0_countries`)

## Stack

- [React 19](https://react.dev) + [Vite 8](https://vite.dev) + [TypeScript](https://www.typescriptlang.org)
- [react-globe.gl](https://github.com/vasturiano/react-globe.gl) for the WebGL globe
- [Tailwind CSS v4](https://tailwindcss.com) for styling
- [Framer Motion](https://www.framer.com/motion/) for the panel slide-in
- [REST Countries API](https://restcountries.com/v3.1/all) for country details

## Getting started

Requires Node 20+.

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

### Other commands

```bash
npm run build     # type-check + production build
npm run preview   # preview the production build
npm run lint      # run ESLint
```

## Project structure

```
public/
  geo/ne_110m_admin_0_countries.geojson   # country polygons (Natural Earth)
src/
  App.tsx                                  # composition root
  components/
    GlobeView.tsx                          # react-globe.gl wrapper
    CountryPanel.tsx                       # right-side info panel
    SearchBar.tsx                          # cmd-k style country search
    Header.tsx                             # branding + hints
  hooks/
    useGeoData.ts                          # GeoJSON loader
    useCountries.ts                        # REST Countries fetch hooks
  lib/
    countryService.ts                      # REST Countries client + cache
    matchByISO.ts                          # ISO_A3 / ADM0_A3 / fallback resolver
  types/country.ts
```

## How it works

```
User drag/click  ──►  GlobeView (react-globe.gl)
                        │
                        │ polygons (GeoJSON)
                        ▼
                Natural Earth countries
                        │
                        │ onPolygonClick → ISO_A3
                        ▼
                  App state (selected)
                        │
                        ├─► flyTo(lat,lng)  (camera animation)
                        │
                        └─► CountryPanel
                              │
                              ▼
                     restcountries.com/v3.1
```

When a polygon is clicked we resolve its ISO 3166-1 alpha-3 code from the GeoJSON properties (with a fallback table for disputed regions like Kosovo and Northern Cyprus), then fetch full country details from the REST Countries API. The first request loads all countries in one shot and indexes them in memory, so subsequent country clicks are instant.

## Customising

- **Globe textures** — change `globeImageUrl` / `backgroundImageUrl` in `src/components/GlobeView.tsx`. Several presets are available at [unpkg.com/three-globe/example/img/](https://unpkg.com/browse/three-globe/example/img/) (e.g. `earth-blue-marble.jpg`, `earth-day.jpg`).
- **Polygon colors** — tweak `polygonCapColor` / `polygonSideColor` in `GlobeView.tsx`.
- **Auto-rotate** — adjust `AUTO_ROTATE_SPEED` and `IDLE_RESUME_MS` constants in `GlobeView.tsx`.
- **Higher-resolution borders** — swap the `ne_110m` GeoJSON for `ne_50m` from [Natural Earth](https://www.naturalearthdata.com/) for crisper coastlines (at the cost of file size and FPS).

## Credits

- Country polygons: [Natural Earth](https://www.naturalearthdata.com/) (public domain)
- Country data: [REST Countries](https://restcountries.com)
- Globe textures: [three-globe](https://github.com/vasturiano/three-globe) by Vasco Asturiano
- Globe component: [react-globe.gl](https://github.com/vasturiano/react-globe.gl) by Vasco Asturiano
