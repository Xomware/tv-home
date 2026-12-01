import "./styles.css";
import "./apps/apps.css";
import "./scores/scores.css";
import "./top/top.css";
import pets from "./art/pets.svg?raw";
import { appRow } from "./apps/apps";
import type { AppKey } from "./config";
import { tvFromQuery } from "./config";
import { focusFirst, moveFocus } from "./focus";
import { remoteKey } from "./keys";
import { platform } from "./platform/platform";
import { loadScores } from "./scores/feed";
import { refreshMs } from "./scores/games";
import { teamCards, ticker } from "./scores/view";
import { startClock, startPets, startWeather, topBar } from "./top/top";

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
  topBar(tv) +
  appRow(tv.apps) +
  `<h2 class="section">My Teams</h2>` +
  `<section class="cards" data-row aria-label="My teams"><p class="cards-empty">Loading scores</p></section>` +
  `<footer class="rail"><div class="ticker" aria-label="League scores"></div></footer>`;

const $ = (sel: string) => stage.querySelector(sel) as HTMLElement;

// Re-rendering a row replaces its buttons, so put focus back on the same item by key.
function swap(el: HTMLElement, html: string) {
  const key = (document.activeElement as HTMLElement | null)?.dataset.key;
  el.innerHTML = html;
  if (key) el.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
}

async function refreshScores() {
  const now = Date.now();
  const { cards, tickers } = await loadScores(now);
  swap($(".cards"), teamCards(cards, now, "500-dark"));
  swap($(".ticker"), ticker(tickers, now, "500-dark"));
  const games = [...cards.flatMap((c) => (c.game ? [c.game] : [])), ...tickers.flatMap((t) => t.games)];
  setTimeout(refreshScores, refreshMs(games));
}
refreshScores();
startClock(stage);
startWeather(stage);
startPets(stage, ["kabuki", "melo", "kaia"]);

// A logo ESPN doesn't have falls back to the team's colour chip (see .lo in scores.css).
stage.addEventListener(
  "error",
  (e) => {
    if (e.target instanceof HTMLImageElement && e.target.parentElement?.classList.contains("lo")) e.target.remove();
  },
  true,
);

stage.addEventListener("click", (e) => {
  const app = (e.target as HTMLElement).closest<HTMLElement>("[data-app]")?.dataset.app;
  if (app) platform.launch(app as AppKey);
});

addEventListener("keydown", (e) => {
  const key = remoteKey(e);
  if (!key) return;
  e.preventDefault();
  if (key === "up" || key === "down" || key === "left" || key === "right") moveFocus(stage, key);
});

focusFirst(stage);
