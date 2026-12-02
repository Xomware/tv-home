import { parseNextEvent, parseOpener, parseScoreboard, type Game } from "./espn";
import { type Card, order, orderCards, pickGame } from "./games";
import { LEAGUES, PINNED, TICKERS, type LeagueKey } from "./leagues";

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

export function buildTickers(boards: Boards, now: number): Ticker[] {
  return TICKERS.flatMap((league) => {
    const all = boards[league] ?? [];
    const games = order(LEAGUES[league].top25 ? all.filter((g) => g.home.rank || g.away.rank) : all, now);
    return games.length ? [{ league, games }] : [];
  });
}

export function buildCard(team: (typeof PINNED)[number], boards: Boards, next: Game | undefined): Card {
  const candidates = [...(boards[team.league] ?? []), ...(next ? [next] : [])];
  return { team, game: pickGame(team, candidates) };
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

// The opener barely moves and the MLB schedule is a big response, so fetch it once a day.
const openers = new Map<string, { day: string; at?: number }>();

async function opener(team: (typeof PINNED)[number], now: number): Promise<number | undefined> {
  const key = `${team.league}/${team.team}`;
  const day = new Date(now).toDateString();
  const hit = openers.get(key);
  if (hit?.day === day) return hit.at;
  const json = await settled(get(`${SITE}/${LEAGUES[team.league].path}/teams/${team.team}/schedule?seasontype=2`));
  if (json === null) return undefined;
  const at = parseOpener(json, now);
  openers.set(key, { day, at });
  return at;
}

export async function loadScores(now: number): Promise<Scores> {
  const [boardList, nexts] = await Promise.all([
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
  ]);
  const boards: Boards = Object.fromEntries(TICKERS.map((l, i) => [l, boardList[i] ?? undefined]));
  const cards = await Promise.all(
    PINNED.map(async (team, i) => {
      const next = nexts[i];
      const card = buildCard(team, boards, next ?? undefined);
      if (card.game) return card;
      if (next === null) return { ...card, unavailable: true };
      return { ...card, opener: await opener(team, now) };
    }),
  );
  return { cards: orderCards(cards), tickers: buildTickers(boards, now) };
}
