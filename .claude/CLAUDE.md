# tv-home

> Custom TV home screen for the living-room Samsung and the deck LG.

## What This Is
A single-screen 1920×1080 web app: app tiles, pinned-team scores and league tickers from
ESPN, clock and Open-Meteo weather, and nine themes. Packaged later as a Tizen `.wgt` and a
webOS `.ipk`. Plan and approved mockups: `xom-research/tv-launcher/`.

## Stack
- Vite, TypeScript (strict), no framework
- Vitest for logic tests

## Key Commands
```bash
npm run dev     # http://localhost:5173, ?tv=deck for the deck TV
npm run build
npm test
npm run lint
```

## Project Config
```yaml
pm_tool: none
base_branch: main
test_commands:
  - npm test
  - npm run lint
  - npm run build
```

## Constraints
- No framework. Rendering is template strings into the DOM; escape anything from ESPN.
- Everything TV-specific goes through the `platform` interface. Only `browser` exists until
  the Tizen and webOS spikes run on the real TVs.
- ESPN and Open-Meteo are fetched straight from the browser (both send CORS headers). No proxy.
- Fixed 1920×1080 layout. Text no smaller than 24px so it reads from the couch.
- No emoji anywhere.

## Lessons
- Headless Chrome gets an Akamai 403 from site.api.espn.com, which surfaces as a CORS error.
  Screenshot harnesses serve curl snapshots through `page.route` instead.
