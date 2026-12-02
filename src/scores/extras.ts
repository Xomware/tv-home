// Polls, standings and team news for the rotating headline. These move slowly, so they load
// on their own timer, well behind the scores.
import { get, settled, SITE } from "./feed";
import { LEAGUES, PINNED, type LeagueKey, type Pinned } from "./leagues";

export const EXTRAS_MS = 30 * 60_000;

export interface Entry {
  place: number;
  id: string;
  abbr: string;
  logo: string;
  color: string;
  record: string;
}

export interface Group {
  name: string;
  rows: Entry[];
}

export interface Story {
  title: string;
  published: number;
}

export interface Extras {
  polls: { team: Pinned; ranks: Entry[] }[];
  standings: { team: Pinned; group: Group }[];
  stories: { team: Pinned; story: Story }[];
}

interface EspnTeam {
  id: string;
  abbreviation: string;
  color?: string | null;
  logos?: { href: string }[];
}

interface EspnSeason {
  year: number;
  startDate: string;
  endDate: string;
}

const entry = (t: EspnTeam, place: number, record: string): Entry => ({
  place,
  id: t.id,
  abbr: t.abbreviation,
  logo: t.logos?.[0]?.href ?? "",
  color: t.color ? `#${t.color}` : "",
  record,
});

interface EspnPoll {
  type: string;
  season: EspnSeason;
  ranks: { current: number; recordSummary?: string; team: EspnTeam }[];
}

// The AP poll, or nothing once its season is over; ESPN keeps serving the final poll all summer.
export function parsePoll(json: unknown, now: number): Entry[] {
  const ap = (json as { rankings?: EspnPoll[] }).rankings?.find((p) => p.type === "ap");
  if (!ap || now > Date.parse(ap.season.endDate)) return [];
  return ap.ranks.map((r) => entry(r.team, r.current, r.recordSummary ?? ""));
}

interface EspnGroup {
  name: string;
  shortName?: string;
  season?: EspnSeason;
  children?: EspnGroup[];
  standings?: {
    season: number;
    entries: { team: EspnTeam; stats: { type: string; displayValue: string }[] }[];
  };
}

const groups = (g: EspnGroup): EspnGroup[] => (g.standings ? [g] : (g.children ?? []).flatMap(groups));

const stat = (e: { stats: { type: string; displayValue: string }[] }, type: string) =>
  e.stats.find((s) => s.type === type)?.displayValue ?? "";

// The group (division or conference, whichever level was requested) holding the team, in seed
// order. ESPN lists the NBA conferences worst-first and MLB divisions out of order, but the
// playoff seed ranks every league correctly. Nothing outside the season or before a game is played.
export function parseStandings(json: unknown, team: string, now: number): Group | undefined {
  const root = json as EspnGroup;
  const season = root.season;
  if (!season || now < Date.parse(season.startDate) || now > Date.parse(season.endDate)) return undefined;
  const match = (t: EspnTeam) => t.id === team || t.abbreviation.toLowerCase() === team;
  const g = groups(root).find((g) => g.standings?.entries.some((e) => match(e.team)));
  if (!g?.standings || g.standings.season !== season.year) return undefined;
  const sorted = [...g.standings.entries].sort(
    (a, b) => Number(stat(a, "playoffseed")) - Number(stat(b, "playoffseed")),
  );
  const rows = sorted.map((e, i) => entry(e.team, i + 1, stat(e, "total")));
  if (rows.every((r) => /^0-0/.test(r.record))) return undefined;
  return { name: g.shortName ?? g.name.replace("ern Conference", ""), rows };
}

// Newest written piece; video clips ("Media") are titled for a player, not a headline.
export function parseStory(json: unknown): Story | undefined {
  const articles = (json as { articles?: { type: string; headline: string; published: string }[] }).articles ?? [];
  return articles
    .filter((a) => a.type !== "Media")
    .map((a) => ({ title: a.headline, published: Date.parse(a.published) }))
    .sort((a, b) => b.published - a.published)[0];
}

// The NBA race is by conference; NFL and MLB by division, which needs level=3.
const STANDINGS: Partial<Record<LeagueKey, string>> = { nba: "", nfl: "?level=3", mlb: "?level=3" };

export async function loadExtras(now: number): Promise<Extras> {
  const polled = PINNED.filter((p) => LEAGUES[p.league].top25);
  const standing = PINNED.filter((p) => STANDINGS[p.league] !== undefined);
  const [polls, standings, stories] = await Promise.all([
    Promise.all(polled.map((p) => settled(get(`${SITE}/${LEAGUES[p.league].path}/rankings`)))),
    Promise.all(
      standing.map((p) =>
        settled(
          get(`https://site.api.espn.com/apis/v2/sports/${LEAGUES[p.league].path}/standings${STANDINGS[p.league]}`),
        ),
      ),
    ),
    Promise.all(PINNED.map((p) => settled(get(`${SITE}/${LEAGUES[p.league].path}/news?team=${p.team}&limit=5`)))),
  ]);
  return {
    polls: polled.flatMap((team, i) => {
      const ranks = polls[i] ? parsePoll(polls[i], now) : [];
      return ranks.length ? [{ team, ranks }] : [];
    }),
    standings: standing.flatMap((team, i) => {
      const group = standings[i] ? parseStandings(standings[i], team.team, now) : undefined;
      return group ? [{ team, group }] : [];
    }),
    stories: PINNED.flatMap((team, i) => {
      const story = stories[i] ? parseStory(stories[i]) : undefined;
      return story ? [{ team, story }] : [];
    }),
  };
}
