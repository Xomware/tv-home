import { TIME_ZONE } from "../config";
import { esc } from "../html";
import type { Game, Side } from "../scores/espn";
import type { Entry, Extras } from "../scores/extras";
import { type Card, daysUntil, orderCards, statusText } from "../scores/games";
import { LEAGUES } from "../scores/leagues";
import { logo, type LogoVariant } from "../scores/view";
import type { PetName } from "../top/pets";
import { describe, skyIcon, type Weather } from "../top/weather";

export interface HeroContext {
  cards: Card[];
  weather?: Weather;
  extras?: Extras;
  logos: LogoVariant;
  now: number;
  quip?: { pet: PetName; line: string };
}

export interface HeroText {
  eyebrow: string;
  title: string;
  meta: string[];
  // Pre-built markup under the title, such as the forecast row.
  strip?: string;
  // Set the title at the smaller hero size regardless of length.
  long?: boolean;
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

export function quipHero({ quip }: HeroContext): HeroText | undefined {
  if (!quip) return undefined;
  return { eyebrow: quip.pet, title: quip.line, meta: [], long: true };
}

const keyOf = (c: Card) => `${c.team.league}-${c.team.team}`;

// A pinned team earns a turn when it's playing now, plays within the week, or finished since this morning.
function worthShowing(c: Card, now: number): boolean {
  const g = c.game;
  if (!g) return false;
  if (g.state === "pre") return daysUntil(g.start, now) < 7;
  return g.state === "in" || daysUntil(g.start, now) >= -1;
}

const ORD = ["th", "st", "nd", "rd"];
const ordinal = (n: number) => `${n}${(n % 100 > 10 && n % 100 < 14) || n % 10 > 3 ? "th" : ORD[n % 10]}`;

// The top `n` rows, with the highlighted team swapped in last when it sits below them.
function topRows(rows: Entry[], id: string, n: number): Entry[] {
  const own = rows.find((r) => r.id === id);
  if (!own || own.place <= n) return rows.slice(0, n);
  return [...rows.slice(0, n - 1), own];
}

function entryStrip(rows: Entry[], id: string, v: LogoVariant): string {
  const cells = rows.map(
    (r) =>
      `<li${r.id === id ? ' class="me"' : ""}><b>${r.place}</b>${logo(r.logo, r.abbr, r.color, 48, v)}` +
      `<span>${esc(r.abbr)}</span><i>${esc(r.record)}</i></li>`,
  );
  return `<ol class="ranks">${cells.join("")}</ol>`;
}

export function pollHeroes(ctx: HeroContext): HeroText[] {
  return (ctx.extras?.polls ?? []).map(({ team, ranks }) => {
    const own = ranks.find((r) => r.id === team.team);
    return {
      eyebrow: `AP Top 25 ${LEAGUES[team.league].path.split("/")[0]}`,
      title: own ? `${team.abbr} is No. ${own.place}` : `${team.abbr} unranked`,
      meta: [],
      strip: entryStrip(topRows(ranks, team.team, 10), team.team, ctx.logos),
    };
  });
}

export function standingHeroes(ctx: HeroContext): HeroText[] {
  return (ctx.extras?.standings ?? []).flatMap(({ team, group }) => {
    const own = group.rows.find((r) => r.abbr.toLowerCase() === team.team || r.id === team.team);
    if (!own) return [];
    return [
      {
        eyebrow: team.name,
        title: `${ordinal(own.place)} in the ${group.name}`,
        meta: [],
        strip: entryStrip(topRows(group.rows, own.id, 6), own.id, ctx.logos),
      },
    ];
  });
}

const DAY_MS = 86_400_000;

function age(t: number, now: number): string {
  const min = Math.max(1, Math.round((now - t) / 60_000));
  if (min < 60) return `${min}m ago`;
  if (min < 1440) return `${Math.floor(min / 60)}h ago`;
  return `${Math.floor(min / 1440)}d ago`;
}

// Two lines of the 64px title hold about 50 characters in the widest theme face.
export function clip(s: string, max = 50): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

// One slot for news; each full turn of the rotation shows the next team's latest story.
export function storyHero(ctx: HeroContext, turn: number): HeroText | undefined {
  const fresh = (ctx.extras?.stories ?? []).filter((s) => ctx.now - s.story.published < 3 * DAY_MS);
  const pick = fresh[turn % fresh.length];
  if (!pick) return undefined;
  return { eyebrow: pick.team.name, title: clip(pick.story.title), meta: [age(pick.story.published, ctx.now)] };
}

const defined = <T>(x: T | undefined): x is T => x !== undefined;

const interleave = <T>(a: T[], b: T[]): T[] =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]])
    .flat()
    .filter(defined);

// The theme's own teams lead (all of them when it names none), then a pet, then the forecast, then
// the other teams alternating with news, polls and standings.
export function heroPanels(ctx: HeroContext, lead: string[]): HeroText[] {
  const all = ctx.cards.map(keyOf);
  const first = teamHero(ctx, lead.length ? lead : all);
  const rest = orderCards(ctx.cards)
    .filter((c) => worthShowing(c, ctx.now) && !lead.includes(keyOf(c)))
    .map((c) => teamHero(ctx, [keyOf(c)]));
  const teams = [first, ...rest].filter(defined);
  const [head, ...others] = teams.filter((p, i) => teams.findIndex((q) => q.title === p.title) === i);
  const base = [head, quipHero(ctx), forecastHero(ctx)].filter(defined);
  const extras = [...pollHeroes(ctx), ...standingHeroes(ctx)];
  // panelAt shows the story slot once per full turn, so the turn count picks the team.
  const turn = Math.floor(ctx.now / (PANEL_MS * (base.length + others.length + extras.length + 1)));
  return [...base, ...interleave(others, [storyHero(ctx, turn), ...extras].filter(defined))];
}

export const PANEL_MS = 20_000;

export const panelAt = (panels: HeroText[], now: number) => panels[Math.floor(now / PANEL_MS) % panels.length];

export function heroHtml(h: HeroText | undefined): string {
  if (!h) return "";
  const meta = h.meta.map(esc).join("<i></i>");
  // Long matchup titles ("Arkansas at North Carolina") drop a size so they stay clear of the scene art.
  // A strip leaves room for one title line only, so those drop sooner.
  const long = h.long || h.title.length > (h.strip ? 16 : 22) ? " long" : "";
  return (
    `<p class="eyebrow">${esc(h.eyebrow)}</p><h1 class="title${long}">${esc(h.title)}</h1>` +
    (meta ? `<p class="meta">${meta}</p>` : "") +
    (h.strip ?? "")
  );
}
