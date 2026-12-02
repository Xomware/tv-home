import { TIME_ZONE } from "../config";
import type { Game } from "./espn";
import type { League, Pinned } from "./leagues";

export const dayKey = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(t);
const fmt = (t: number, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...o }).format(t);

const HOUR = 3_600_000;
export const DAY = 24 * HOUR;

// A final stays up until 6 AM the morning after: shift "now" back six hours and compare days.
export const fresh = (g: Game, now: number) => g.state !== "post" || dayKey(g.start) >= dayKey(now - 6 * HOUR);

const RANK = { in: 0, pre: 1, post: 2 };
const byPriority = (a: Game, b: Game) =>
  RANK[a.state] - RANK[b.state] || (a.state === "post" ? b.start - a.start : a.start - b.start);

export const order = (games: Game[], now: number) => games.filter((g) => fresh(g, now)).sort(byPriority);

export const refreshMs = (games: Game[]) => (games.some((g) => g.state === "in") ? 30_000 : 300_000);

export const inSeason = (g: Game) => g.seasonType === 2 || g.seasonType === 3;

export const involves = (g: Game, team: string) =>
  [g.home, g.away].some((s) => s.id === team || s.abbr.toLowerCase() === team);

export function daysUntil(t: number, now: number): number {
  const utc = (k: string) => Date.parse(`${k}T00:00Z`);
  return Math.round((utc(dayKey(t)) - utc(dayKey(now))) / DAY);
}

export interface Card {
  team: Pinned;
  game?: Game;
  // Shown in turn with game: the next game behind a result, or the last result behind a next game.
  alt?: Game;
  opener?: number;
  unavailable?: boolean;
}

// A live game takes the card. Otherwise the card alternates between the latest result and the next
// game, leading with the result while it's fresh (until 6 AM the morning after). A result older than
// RECENT_DAYS is dropped, so an offseason card counts down to the opener instead of showing September.
const RECENT_DAYS = 10;

export function pickGames(team: Pinned, candidates: Game[], now: number): Pick<Card, "game" | "alt"> {
  const mine = candidates.filter((g) => inSeason(g) && involves(g, team.team));
  const live = mine.find((g) => g.state === "in");
  if (live) return { game: live };
  const last = mine
    .filter((g) => g.state === "post" && daysUntil(g.start, now) >= -RECENT_DAYS)
    .sort((a, b) => b.start - a.start)[0];
  const next = mine.filter((g) => g.state === "pre").sort((a, b) => a.start - b.start)[0];
  if (!last || !next) return { game: last ?? next };
  return fresh(last, now) ? { game: last, alt: next } : { game: next, alt: last };
}

const CARD_RANK = (c: Card) => (c.game ? RANK[c.game.state] : 3);
export const orderCards = (cards: Card[]) => [...cards].sort((a, b) => CARD_RANK(a) - CARD_RANK(b));

const ORDINAL = ["", "1st", "2nd"];

function periodLabel(g: Game, periods: League["periods"]): string {
  const regulation = periods === "halves" ? 2 : 4;
  if (g.period > regulation) return g.period === regulation + 1 ? "OT" : `${g.period - regulation}OT`;
  return periods === "halves" ? (ORDINAL[g.period] ?? "") : `Q${g.period}`;
}

const LONG = ["", "1st", "2nd", "3rd", "4th"];

// The Game Day board splits the status into a period line and a big clock.
export function boardClock(g: Game, league: League): { period: string; clock: string } {
  if (g.state !== "in" || league.periods === "innings" || g.status !== "STATUS_IN_PROGRESS") {
    return { period: g.detail, clock: "" };
  }
  const label = periodLabel(g, league.periods);
  const period = label.endsWith("OT") ? label : `${LONG[g.period]} ${league.periods === "halves" ? "Half" : "Quarter"}`;
  return { period, clock: g.clock };
}

export function statusText(g: Game, league: League, now: number): string {
  if (g.state === "in") {
    // Halftime, end of period, delays and every baseball state already read well from ESPN.
    if (league.periods === "innings" || g.status !== "STATUS_IN_PROGRESS") return g.detail;
    return `${periodLabel(g, league.periods)} ${g.clock}`;
  }
  if (g.state === "post") return fresh(g, now) ? g.detail : `${fmt(g.start, { weekday: "short" })} ${g.detail}`;

  const days = daysUntil(g.start, now);
  const time = g.timeValid ? fmt(g.start, { hour: "numeric", minute: "2-digit" }) : "TBD";
  if (days === 0) return time;
  if (days < 7) return `${fmt(g.start, { weekday: "short" })} ${time}`;
  return fmt(g.start, { month: "short", day: "numeric" });
}
