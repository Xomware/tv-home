import { APPS } from "../apps/apps";
import { esc } from "../html";
import type { Side } from "../scores/espn";
import { boardClock, type Card } from "../scores/games";
import { LEAGUES } from "../scores/leagues";

// The first live pinned game takes over the screen, unless that game was dismissed with Back.
export function takeoverCard(cards: Card[], dismissed: string): Card | undefined {
  return cards.find((c) => c.game?.state === "in" && c.game.id !== dismissed);
}

function side(s: Side, color: string): string {
  const src = s.logo.replace("/500/scoreboard/", "/500/").replace("/500/", "/500-dark/");
  return (
    `<div class="side"><span class="lo" style="--s:150px;--tc:${esc(color)}"><b>${esc(s.abbr)}</b>` +
    `<img src="${esc(src)}" alt=""></span><p class="tn">${esc(s.name)}</p>` +
    (s.record ? `<p class="tr">${esc(s.record)}</p>` : "") +
    `</div>`
  );
}

export type HomeAway = "away" | "home";

// Which side just scored, comparing this refresh's score with the last one seen for the same game.
export function scored(prev: string | undefined, g: { away: Side; home: Side }): HomeAway[] {
  if (prev === undefined) return [];
  const [a, h] = prev.split("-");
  return [...(a !== g.away.score ? ["away" as const] : []), ...(h !== g.home.score ? ["home" as const] : [])];
}

// Crowd-noise meter bars: decorative, each on its own rhythm.
const NOISE = Array.from(
  { length: 28 },
  (_, i) =>
    `<i style="--t:${(0.35 + ((i * 37) % 11) / 20).toFixed(2)}s;--d:${(-((i * 53) % 13) / 10).toFixed(1)}s"></i>`,
).join("");

export function board(card: Card, flash: HomeAway[] = []): string {
  const g = card.game;
  if (!g) return "";
  const { period, clock } = boardClock(g, LEAGUES[card.team.league]);
  const a = Number(g.away.score);
  const h = Number(g.home.score);
  const app = APPS[card.team.app].name;
  // nextEvent games carry no team colours; fall back to our accent and a neutral for the opponent.
  const mine = (s: Side) => s.abbr === card.team.abbr || s.id === card.team.team;
  const color = (s: Side) => s.color || (mine(s) ? card.team.accent : "#4A4E5A");
  return (
    `<section class="board" aria-label="Live: ${esc(`${g.away.name} ${g.away.score}, ${g.home.name} ${g.home.score}`)}">` +
    `<div class="bars"><span style="background:${esc(color(g.away))}"></span><span style="background:${esc(color(g.home))}"></span></div>` +
    side(g.away, color(g.away)) +
    `<p class="pts${a > h ? " lead" : ""}${flash.includes("away") ? " flash" : ""}">${esc(g.away.score)}</p>` +
    `<div class="mid"><span class="chip live"><i class="dot"></i>Live</span><p class="per">${esc(period)}</p>` +
    (clock ? `<p class="clk">${esc(clock)}</p>` : "") +
    (g.network ? `<p class="net">${esc(g.network)}</p>` : "") +
    `</div><p class="pts${h > a ? " lead" : ""}${flash.includes("home") ? " flash" : ""}">${esc(g.home.score)}</p>` +
    side(g.home, color(g.home)) +
    `<div class="noise" aria-hidden="true">${NOISE}</div></section>` +
    `<div class="cta" data-row><button type="button" class="btn primary" data-focus data-key="watch" data-app="${card.team.app}">` +
    `Watch on ${app}</button><span class="note">Back or blue to dismiss</span></div>`
  );
}
