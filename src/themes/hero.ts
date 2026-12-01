import { TIME_ZONE } from "../config";
import { esc } from "../html";
import type { Game, Side } from "../scores/espn";
import { type Card, daysUntil, orderCards, statusText } from "../scores/games";
import { LEAGUES } from "../scores/leagues";
import { describe, wallTime, type Weather } from "../top/weather";

export interface HeroContext {
  cards: Card[];
  weather?: Weather;
  now: number;
}

export interface HeroText {
  eyebrow: string;
  title: string;
  meta: string[];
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

export function weatherHero({ weather: w, now }: HeroContext): HeroText | undefined {
  if (!w) return undefined;
  const local = fmt(now, { hour: "2-digit", hourCycle: "h23", minute: "2-digit" });
  // Before today's sunrise "tonight" still means today's low; after dark it means tomorrow's.
  const night = w.isDay ? undefined : local < (w.today.sunrise.split("T")[1] ?? "") ? w.today : w.tomorrow;
  return {
    eyebrow: night ? "Tonight in Charlotte" : "Today in Charlotte",
    title: `${describe(w.code).text} and ${w.temp}°`,
    meta: night
      ? [`Low of ${night.low}°`, `Sunrise ${wallTime(night.sunrise)}`]
      : [`High of ${w.today.high}°`, `Sunset ${wallTime(w.today.sunset)}`],
  };
}

// "Ravens lost", "Hornets play Wed": one phrase per pinned team with a game, for the funnies.
export function teamsSummary({ cards, now }: HeroContext): string[] {
  return orderCards(cards)
    .flatMap((c) => {
      const g = c.game;
      if (!g) return [];
      if (g.state === "in") return [`${c.team.short} are on now`];
      if (g.state === "pre") {
        const day = daysUntil(g.start, now) === 0 ? "tonight" : fmt(g.start, { weekday: "long" });
        return [`${c.team.short} play ${day}`];
      }
      const mine = [g.home, g.away].find((s) => s.abbr === c.team.abbr || s.id === c.team.team);
      const won = mine && leader(g)[0] === mine;
      return [`${c.team.short} ${won ? "won" : "lost"}`];
    })
    .slice(0, 2);
}

export function heroHtml(h: HeroText | undefined): string {
  if (!h) return "";
  const meta = h.meta.map(esc).join("<i></i>");
  // Long matchup titles ("Arkansas at North Carolina") drop a size so they stay clear of the scene art.
  const long = h.title.length > 22 ? " long" : "";
  return (
    `<p class="eyebrow">${esc(h.eyebrow)}</p><h1 class="title${long}">${esc(h.title)}</h1>` +
    (meta ? `<p class="meta">${meta}</p>` : "")
  );
}
