import "./styles.css";
import "./apps/apps.css";
import "./scores/scores.css";
import "./top/top.css";
import "./themes/themes.css";
import "./ambience/ambience.css";
import "./ambience/motion.css";
import pets from "./art/pets.svg?raw";
import { type Ambience, overrideAmbience, resolveAmbience } from "./ambience/ambience";
import { ambienceLayers, ambienceTop } from "./ambience/layers";
import { APPS, appRow } from "./apps/apps";
import { allAppsGrid } from "./apps/installed";
import { type AppKey, type ThemeSlug, tvFromQuery } from "./config";
import { type Dir, focusFirst, moveFocus } from "./focus";
import { remoteKey } from "./keys";
import { platform } from "./platform/platform";
import { EXTRAS_MS, type Extras, loadExtras } from "./scores/extras";
import { loadScores, type Ticker } from "./scores/feed";
import { type Card, refreshMs } from "./scores/games";
import { quietTeams, teamCards, ticker } from "./scores/view";
import { board, scored, takeoverCard } from "./themes/board";
import { heroHtml, heroPanels, PANEL_MS, panelAt } from "./themes/hero";
import { picker, savedTheme, saveTheme, step, themeForDigit, THEMES } from "./themes/themes";
import { type PetContext, petAt } from "./top/pets";
import { startClock, startWeather, topBar } from "./top/top";
import type { Weather } from "./top/weather";

const stage = document.querySelector("#stage") as HTMLElement;
const tv = tvFromQuery(location.search);

// The layout is a fixed 1920x1080 TV frame; in a desktop browser, letterbox it to fit.
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  const x = (innerWidth - 1920 * s) / 2;
  const y = (innerHeight - 1080 * s) / 2;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
}
addEventListener("resize", fit);
fit();

document.body.insertAdjacentHTML("afterbegin", pets);
stage.innerHTML =
  `<div class="scene" aria-hidden="true"><div class="backdrop"><div class="art"></div><div class="fx"></div>` +
  `${ambienceLayers()}</div>${ambienceTop()}</div>` +
  topBar(tv) +
  `<section class="hero" aria-label="Featured"></section><div class="takeover-slot"></div>` +
  appRow(tv.apps) +
  `<div class="section"><h2>My Teams</h2><p class="quiet"></p></div>` +
  `<section class="cards" data-row aria-label="My teams"><p class="cards-empty">Loading scores</p></section>` +
  `<footer class="rail"><div class="ticker" aria-label="League scores"></div>` +
  `<div class="keys" hidden><kbd>0</kbd><span class="keys-label">Themes</span></div></footer>` +
  `<div class="picker-slot"></div><div class="all-apps-slot"></div><p class="toast" role="status"></p>` +
  `<img class="popup popup-melo pet-photo" src="pets/melo-happy.webp" alt="">` +
  `<img class="popup popup-kaia pet-photo" src="pets/kaia-yell.webp" alt="">` +
  `<img class="popup popup-kabuki pet-photo" src="pets/kabuki-chair.webp" alt="">`;

const $ = (sel: string) => stage.querySelector(sel) as HTMLElement;

const state = {
  cards: [] as Card[],
  tickers: [] as Ticker[],
  loaded: false,
  weather: undefined as Weather | undefined,
  extras: undefined as Extras | undefined,
  theme: savedTheme(localStorage, tv.id, tv.theme),
  shown: "" as ThemeSlug | "",
  dismissed: "",
  live: "",
  allApps: false,
  ambience: undefined as Ambience | undefined,
  // "away-home" score last drawn on the Game Day board, keyed by game id.
  score: {} as Record<string, string>,
};

// Re-rendering a row replaces its buttons, so put focus back on the same item by key.
function swap(el: HTMLElement, html: string) {
  const key = (document.activeElement as HTMLElement | null)?.dataset.key;
  el.innerHTML = html;
  if (key) el.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
}

const scenes = import.meta.glob<string>("./art/scenes/*.svg", { query: "?raw", import: "default" });
const fx = import.meta.glob<string>("./art/fx/*.html", { query: "?raw", import: "default" });
const fonts = document.createElement("link");
fonts.rel = "stylesheet";
document.head.append(fonts);

const plates = (slug: ThemeSlug, photo: "one" | "pair") =>
  photo === "one"
    ? `<img class="plate" src="scenes/${slug}.jpg" alt="">`
    : `<img class="plate" src="scenes/${slug}-day.jpg" alt=""><img class="plate night" src="scenes/${slug}-night.jpg" alt="">`;

async function applyTheme(slug: ThemeSlug) {
  const t = THEMES[slug];
  state.shown = slug;
  document.body.style.cssText = t.vars;
  document.body.className = `theme-${slug}${slug === "game-day" ? " takeover" : ""}`;
  fonts.href = `https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800${t.fonts}&display=swap`;
  const [svg, moving] = await Promise.all([scenes[`./art/scenes/${slug}.svg`]?.(), fx[`./art/fx/${slug}.html`]?.()]);
  if (state.shown !== slug) return;
  $(".scene").classList.toggle("photo", Boolean(t.photo));
  $(".art").innerHTML = t.photo ? plates(slug, t.photo) : (svg ?? "");
  $(".fx").innerHTML = t.photo ? "" : (moving ?? "");
}

function petContext(): PetContext {
  const live = state.cards.filter((c) => c.game?.state === "in");
  const unc = live.find((c) => c.team.abbr === "UNC");
  const g = unc?.game;
  let diff = 0;
  if (unc && g) {
    const home = g.home.abbr === unc.team.abbr || g.home.id === unc.team.team;
    diff = (Number(g.home.score) - Number(g.away.score)) * (home ? 1 : -1);
  }
  return { ambience: state.ambience, live: live.length > 0, unc: diff < 0 ? "down" : diff > 0 ? "up" : undefined };
}

// Scene lighting, weather, season and holiday, as data attributes the theme CSS reads.
function ambience(now: number) {
  const w = state.weather;
  const a = overrideAmbience(resolveAmbience(now, w?.today, w?.code), location.search);
  state.ambience = a;
  Object.assign(stage.dataset, { tod: a.timeOfDay, wx: a.weather, season: a.season, holiday: a.holiday });
}

// Only touch the hero when its content changes, so the fade-in plays on a new panel and not on every score refresh.
let heroShown = "";
function showHero(html: string) {
  if (html === heroShown) return;
  heroShown = html;
  $(".hero").innerHTML = html;
}

function render() {
  const now = Date.now();
  ambience(now);
  const live = takeoverCard(state.cards, state.dismissed);
  const slug = live ? "game-day" : state.theme;
  if (slug !== state.shown) applyTheme(slug);
  const t = THEMES[slug];

  showHero(
    live
      ? ""
      : heroHtml(
          panelAt(
            heroPanels(
              {
                cards: state.cards,
                weather: state.weather,
                extras: state.extras,
                logos: t.logos,
                now,
                quip: t.pets.length ? petAt(now, t.pets, petContext()) : undefined,
              },
              t.lead,
            ),
            now,
          ),
        ),
  );
  const g = live?.game;
  const flash = g ? scored(state.score[g.id], g) : [];
  if (g) state.score[g.id] = `${g.away.score}-${g.home.score}`;
  swap($(".takeover-slot"), live ? board(live, flash) : "");
  if (state.loaded) {
    swap($(".cards"), teamCards(state.cards, now, t.logos));
    $(".quiet").innerHTML = quietTeams(state.cards, now)
      .map((q) => `<span>${q}</span>`)
      .join("");
    swap($(".ticker"), ticker(state.tickers, now, t.logos));
  }

  // Focus jumps to "Watch" once per game, when the takeover starts, not on every refresh.
  const liveId = live?.game?.id ?? "";
  if (liveId && liveId !== state.live && !state.allApps) $(".cta [data-focus]").focus({ preventScroll: true });
  if (!liveId && state.live && !stage.contains(document.activeElement)) focusFirst(stage);
  state.live = liveId;
}

async function refreshScores() {
  const { cards, tickers } = await loadScores(Date.now());
  Object.assign(state, { cards, tickers, loaded: true });
  render();
  const games = [...cards.flatMap((c) => (c.game ? [c.game] : [])), ...tickers.flatMap((t) => t.games)];
  setTimeout(refreshScores, refreshMs(games));
}

async function refreshExtras() {
  state.extras = await loadExtras(Date.now());
  render();
  setTimeout(refreshExtras, EXTRAS_MS);
}

// A permanent key hint reads as a dev build, so "0 Themes" only shows for a moment.
let hintTimer = 0;
function hint(label: string, ms: number) {
  const keys = $(".keys");
  $(".keys-label").textContent = label;
  keys.hidden = false;
  clearTimeout(hintTimer);
  hintTimer = window.setTimeout(() => (keys.hidden = true), ms);
}

function setTheme(slug: ThemeSlug) {
  state.theme = slug;
  saveTheme(localStorage, tv.id, slug);
  hint(THEMES[slug].name, 3000);
  render();
}

// A logo ESPN doesn't have falls back to the team's colour chip (see .lo in scores.css).
stage.addEventListener(
  "error",
  (e) => {
    if (!(e.target instanceof HTMLImageElement)) return;
    const box = e.target.parentElement;
    // An app icon that won't load leaves a name-only tile.
    if (box?.classList.contains("app-icon")) box.remove();
    // Pet photos stay out of the public repo, so a build without them just drops the image.
    else if (e.target.classList.contains("pet-photo")) e.target.remove();
    else if (box?.classList.contains("lo")) e.target.remove();
  },
  true,
);

// Streaming apps take a few seconds to cold start, so say something the moment OK lands.
let toastTimer = 0;
function toast(text: string) {
  const el = $(".toast");
  el.textContent = text;
  el.classList.toggle("on", Boolean(text));
  clearTimeout(toastTimer);
  if (text) toastTimer = window.setTimeout(() => toast(""), 8000);
}
document.addEventListener("visibilitychange", () => document.hidden && toast(""));

stage.addEventListener("click", (e) => {
  const el = e.target as HTMLElement;
  if (el.closest("[data-all-apps]")) return showAllApps(true);
  const pick = el.closest<HTMLElement>("[data-launch]")?.dataset;
  if (pick?.launch) {
    showAllApps(false);
    toast(`Opening ${pick.name}`);
    return platform.launchId(pick.launch);
  }
  const app = el.closest<HTMLElement>("[data-app]")?.dataset.app as AppKey | undefined;
  if (!app) return;
  toast(`Opening ${APPS[app].name}`);
  platform.launch(app);
});

// Each row is set in its own theme's face, so the picker loads every theme's fonts on first open.
const pickerFonts = document.createElement("link");
pickerFonts.rel = "stylesheet";

let picking = false;
function showPicker(open: boolean) {
  picking = open;
  if (open && !pickerFonts.isConnected) {
    const families = Object.values(THEMES)
      .map((t) => t.fonts)
      .join("");
    pickerFonts.href = `https://fonts.googleapis.com/css2?${families.slice(1)}&display=swap`;
    document.head.append(pickerFonts);
  }
  $(".picker-slot").innerHTML = open ? picker(state.theme) : "";
}

function showAllApps(open: boolean) {
  state.allApps = open;
  const slot = $(".all-apps-slot");
  slot.innerHTML = open ? allAppsGrid(undefined) : "";
  if (!open) return $("[data-all-apps]").focus({ preventScroll: true });
  platform
    .listApps()
    .then((apps) => {
      if (!state.allApps) return;
      slot.innerHTML = allAppsGrid(apps);
      focusFirst(slot);
    })
    .catch((err: Error) => {
      showAllApps(false);
      toast(`Could not list apps: ${err.message}`);
    });
}

// Focus moves with preventScroll, so scroll the grid by hand once it outgrows the screen.
function moveInAllApps(dir: Dir) {
  moveFocus($(".all-apps-slot"), dir);
  (document.activeElement as HTMLElement | null)?.scrollIntoView({ block: "nearest" });
}

addEventListener("keydown", (e) => {
  const key = remoteKey(e);
  if (!key) return;
  e.preventDefault();
  if (state.allApps) {
    if (key === "back") showAllApps(false);
    if (key === "up" || key === "down" || key === "left" || key === "right") moveInAllApps(key);
    return;
  }
  const live = takeoverCard(state.cards, state.dismissed);
  if (/^\d$/.test(key)) {
    const slug = themeForDigit(Number(key));
    if (slug) setTheme(slug);
    return showPicker(!slug && !picking);
  }
  if (picking) return showPicker(false);
  switch (key) {
    case "up":
    case "down":
    case "left":
    case "right":
      return moveFocus(stage, key);
    case "red":
      return setTheme(step(state.theme, -1));
    case "green":
      return setTheme(step(state.theme, 1));
    case "yellow":
      return setTheme(tv.theme);
    case "back":
    case "blue":
      // Back and blue dismiss a takeover; blue brings a dismissed one back. Back otherwise does
      // nothing, since this is the home screen.
      if (live?.game) state.dismissed = live.game.id;
      else if (key === "blue") state.dismissed = "";
      else return;
      if (live) $(".tile").focus({ preventScroll: true });
      return render();
  }
});

render();
hint("Themes", 8000);
setInterval(() => ambience(Date.now()), 60_000);
setInterval(render, PANEL_MS);
focusFirst(stage);
refreshScores();
refreshExtras();
startClock(stage);
startWeather(stage, (w) => {
  state.weather = w;
  render();
});
