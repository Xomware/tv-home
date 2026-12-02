import { TIME_ZONE } from "../config";
import { esc } from "../html";
import type { Game, Side } from "../scores/espn";
import { type Card, daysUntil, orderCards, statusText } from "../scores/games";
import { LEAGUES } from "../scores/leagues";
import { describe, skyIcon, type Weather } from "../top/weather";

export interface HeroContext {
  cards: Card[];
  weather?: Weather;
  now: number;
}

export interface HeroText {
  eyebrow: string;
  title: string;
  meta: string[];
  // Pre-built markup under the title, such as the forecast row.
  strip?: string;
}

const fmt = (t: number, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...o }).format(t);
const longDate = (t: number) => fmt(t, { weekday: "short", month: "short", day: "numeric" });

const leader = (g: Game): [Side, Side] =>
  Number(g.home.score) > Number(g.away.score) ? [g.home, g.away] : [g.away, g.home];

// The best of the named cards (live, then upcoming, then the latest final) as the hero.
export function teamHero(ctx: HeroContext, keys: string[]): HeroText | undefined {
  const card = orderCards(ctx.cards.filter((c) => keys.includes(`${c.team.league}-${c.team.team}`)))[0];
  if (!card) return undefined;
  const league = LEAGUES[card.team.league];
  const g = card.game;
  if (!g) {
    if (!card.opener) return { eyebrow: card.team.name, title: "See you next season", meta: [] };
    const days = daysUntil(card.opener, ctx.now);
    return { eyebrow: card.team.name, title: `${days} days to ${league.opener}`, meta: [longDate(card.opener)] };
  }
  if (g.state === "pre") {
    const time = g.timeValid ? fmt(g.start, { hour: "numeric", minute: "2-digit" }) : "Time TBD";
    return {
      eyebrow: card.team.name,
      title: `${g.away.name} at ${g.home.name}`,
      meta: [longDate(g.start), time, g.network || g.venue].filter(Boolean),
    };
  }
  const [a, b] = leader(g);
  return {
    eyebrow: card.team.name,
    title: `${a.name} ${a.score}, ${b.name} ${b.score}`,
    meta:
      g.state === "post" ? [g.detail, longDate(g.start)] : [statusText(g, league, ctx.now), g.network].filter(Boolean),
  };
}

const dayName = (date: string) => fmt(Date.parse(`${date}T12:00:00Z`), { weekday: "short" });

export function forecastHero({ weather: w }: HeroContext): HeroText | undefined {
  if (!w?.week.length) return undefined;
  const wet = w.week.find((d) => describe(d.code).sky !== "clear" && describe(d.code).sky !== "cloud");
  const title = wet ? `${describe(wet.code).text} ${dayName(wet.date)}` : "Dry all week";
  const days = w.week.map(
    (d) => `<li><b>${dayName(d.date)}</b>${skyIcon(d.code)}<span>${d.high}&deg;<i>${d.low}&deg;</i></span></li>`,
  );
  return { eyebrow: "Charlotte this week", title, meta: [], strip: `<ol class="week">${days.join("")}</ol>` };
}

const keyOf = (c: Card) => `${c.team.league}-${c.team.team}`;

// A pinned team earns a turn when it's playing now, plays within the week, or finished since this morning.
function worthShowing(c: Card, now: number): boolean {
  const g = c.game;
  if (!g) return false;
  if (g.state === "pre") return daysUntil(g.start, now) < 7;
  return g.state === "in" || daysUntil(g.start, now) >= -1;
}

// The theme's own teams lead (all of them when it names none), then the forecast, then the other teams.
export function heroPanels(ctx: HeroContext, lead: string[]): HeroText[] {
  const all = ctx.cards.map(keyOf);
  const first = teamHero(ctx, lead.length ? lead : all);
  const rest = orderCards(ctx.cards)
    .filter((c) => worthShowing(c, ctx.now) && !lead.includes(keyOf(c)))
    .map((c) => teamHero(ctx, [keyOf(c)]));
  const panels = [first, forecastHero(ctx), ...rest].filter((p): p is HeroText => p !== undefined);
  return panels.filter((p, i) => panels.findIndex((q) => q.title === p.title) === i);
}

export const PANEL_MS = 20_000;

export const panelAt = (panels: HeroText[], now: number) => panels[Math.floor(now / PANEL_MS) % panels.length];

export function heroHtml(h: HeroText | undefined): string {
  if (!h) return "";
  const meta = h.meta.map(esc).join("<i></i>");
  // Long matchup titles ("Arkansas at North Carolina") drop a size so they stay clear of the scene art.
  const long = h.title.length > 22 ? " long" : "";
  return (
    `<p class="eyebrow">${esc(h.eyebrow)}</p><h1 class="title${long}">${esc(h.title)}</h1>` +
    (meta ? `<p class="meta">${meta}</p>` : "") +
    (h.strip ?? "")
  );
}
