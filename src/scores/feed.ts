import { nextWeekQuery, parseLastResult, parseNextEvent, parseOpener, parseScoreboard, type Game } from "./espn";
import { type Card, DAY, dayKey, daysUntil, involves, order, orderCards, pickGames } from "./games";
import { DAILY, LEAGUES, PINNED, TICKERS, WEEKLY, type LeagueKey } from "./leagues";

export const SITE = "https://site.api.espn.com/apis/site/v2/sports";

export type Boards = Partial<Record<LeagueKey, Game[]>>;

export interface Ticker {
  league: LeagueKey;
  games: Game[];
}

export interface Scores {
  cards: Card[];
  tickers: Ticker[];
}

// Today plus the next six days.
const WEEK = 7;
const UPCOMING = 6;

// YYYYMMDD for each day of the week ahead in the TV's time zone, for the scoreboard's dates=.
export function weekDates(now: number): string[] {
  const today = Date.parse(`${dayKey(now)}T00:00Z`);
  return Array.from({ length: WEEK }, (_, i) =>
    new Date(today + i * DAY).toISOString().slice(0, 10).replaceAll("-", ""),
  );
}

// The week board can be 30 minutes stale, so it only adds games that haven't started yet.
// Anything live or final comes from the live board.
export function withWeek(live: Game[], week: Game[], now: number): Game[] {
  const ids = new Set(live.map((g) => g.id));
  return [...live, ...week.filter((g) => g.state === "pre" && g.start > now && !ids.has(g.id))];
}

const pinned = (league: LeagueKey, g: Game) => PINNED.some((p) => p.league === league && involves(g, p.team));
const rankSum = (g: Game) => (g.away.rank ?? 26) + (g.home.rank ?? 26);

// Every game today shows. The rest of the week is capped so one league doesn't own the loop:
// pinned teams first, then the best-ranked matchups, then the soonest, shown in date order.
// Anything a week or more out (MLB's February spring training in December) is dropped.
export function tickerGames(league: LeagueKey, all: Game[], now: number): Game[] {
  const games = order(LEAGUES[league].top25 ? all.filter((g) => g.home.rank || g.away.rank) : all, now);
  const later = (g: Game) => g.state === "pre" && daysUntil(g.start, now) > 0;
  const week = games
    .filter((g) => later(g) && daysUntil(g.start, now) < WEEK)
    .sort((a, b) => Number(pinned(league, b)) - Number(pinned(league, a)) || rankSum(a) - rankSum(b))
    .slice(0, UPCOMING)
    .sort((a, b) => a.start - b.start);
  return [...games.filter((g) => !later(g)), ...week];
}

export function buildTickers(boards: Boards, now: number): Ticker[] {
  return TICKERS.flatMap((league) => {
    const games = tickerGames(league, boards[league] ?? [], now);
    return games.length ? [{ league, games }] : [];
  });
}

// extra: the team's nextEvent and last result, for games the league board doesn't carry. A board copy
// of the same game wins, since it updates every refresh.
export function buildCard(
  team: (typeof PINNED)[number],
  boards: Boards,
  extra: (Game | undefined)[],
  now: number,
): Card {
  const board = boards[team.league] ?? [];
  const more = extra.filter((g): g is Game => g !== undefined && !board.some((b) => b.id === g.id));
  return { team, ...pickGames(team, [...board, ...more], now) };
}

export async function get(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ESPN ${res.status} for ${url}`);
  return res.json();
}

// One league or team failing shouldn't blank the rest, so each request settles on its own
// and a failure (null) only drops that piece until the next refresh.
export async function settled<T>(work: Promise<T>): Promise<T | null> {
  try {
    return await work;
  } catch (err) {
    console.warn(err);
    return null;
  }
}

// The schedule gives the opener and the last result. Both barely move and the MLB schedule is a big
// response, so fetch it once a day; tonight's final comes from the live board until then.
const schedules = new Map<string, { day: string; opener?: number; last?: Game }>();

async function schedule(team: (typeof PINNED)[number], now: number): Promise<{ opener?: number; last?: Game }> {
  const key = `${team.league}/${team.team}`;
  const day = new Date(now).toDateString();
  const hit = schedules.get(key);
  if (hit?.day === day) return hit;
  const json = await settled(get(`${SITE}/${LEAGUES[team.league].path}/teams/${team.team}/schedule?seasontype=2`));
  if (json === null) return {};
  const out = { day, opener: parseOpener(json, now), last: parseLastResult(json) };
  schedules.set(key, out);
  return out;
}

// ESPN answers a dates= range with a 400, so the week is one request per day. Without groups=,
// a dated college basketball board is exactly the Top 25 games, a tenth the size of groups=50.
let week: { at: number; boards: Boards } = { at: 0, boards: {} };

async function nextWeek(l: LeagueKey): Promise<Game[]> {
  const board = (q: string) =>
    get(`${SITE}/${LEAGUES[l].path}/scoreboard?${[q, LEAGUES[l].board].filter(Boolean).join("&")}`);
  const next = nextWeekQuery(await board(""));
  return next ? parseScoreboard(await board(next)) : [];
}

async function loadWeek(now: number): Promise<Boards> {
  if (now - week.at < 30 * 60_000) return week.boards;
  const dates = weekDates(now);
  const lists = await Promise.all(
    DAILY.map((l) =>
      Promise.all(
        dates.map((d) => settled(get(`${SITE}/${LEAGUES[l].path}/scoreboard?dates=${d}`).then(parseScoreboard))),
      ),
    ),
  );
  const football = await Promise.all(WEEKLY.map((l) => settled(nextWeek(l))));
  week = {
    at: now,
    boards: {
      ...Object.fromEntries(DAILY.map((l, i) => [l, lists[i]?.flatMap((g) => g ?? [])])),
      ...Object.fromEntries(WEEKLY.map((l, i) => [l, football[i] ?? []])),
    },
  };
  return week.boards;
}

export async function loadScores(now: number): Promise<Scores> {
  const [boardList, nexts, weekBoards] = await Promise.all([
    Promise.all(
      TICKERS.map((l) =>
        settled(
          get(`${SITE}/${LEAGUES[l].path}/scoreboard${LEAGUES[l].board ? `?${LEAGUES[l].board}` : ""}`).then(
            parseScoreboard,
          ),
        ),
      ),
    ),
    Promise.all(
      PINNED.map((p) => settled(get(`${SITE}/${LEAGUES[p.league].path}/teams/${p.team}`).then(parseNextEvent))),
    ),
    loadWeek(now),
  ]);
  const boards: Boards = Object.fromEntries(TICKERS.map((l, i) => [l, boardList[i] ?? undefined]));
  const cards = await Promise.all(
    PINNED.map(async (team, i) => {
      const next = nexts[i];
      const { opener, last } = await schedule(team, now);
      const card = buildCard(team, boards, [next ?? undefined, last], now);
      if (card.game) return card;
      if (next === null) return { ...card, unavailable: true };
      return { ...card, opener };
    }),
  );
  // Cards stay on the live boards: next week's game would otherwise bump last night's final.
  const merged = Object.fromEntries(TICKERS.map((l) => [l, withWeek(boards[l] ?? [], weekBoards[l] ?? [], now)]));
  return { cards: orderCards(cards), tickers: buildTickers(merged, now) };
}
