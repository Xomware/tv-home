// Parses ESPN's unofficial site API (site.api.espn.com). Scoreboards and a team's nextEvent
// describe the same game in slightly different shapes, so both funnel into Game here.

export type State = "pre" | "in" | "post";

export interface Side {
  id: string;
  abbr: string;
  name: string;
  logo: string;
  color: string;
  score: string;
  record: string;
  rank?: number;
}

export interface Game {
  id: string;
  start: number;
  timeValid: boolean;
  state: State;
  status: string;
  detail: string;
  period: number;
  clock: string;
  seasonType: number;
  away: Side;
  home: Side;
  network: string;
  venue: string;
}

interface EspnStatus {
  period?: number;
  displayClock?: string;
  type: { name: string; state: State; shortDetail: string };
}

interface EspnCompetitor {
  homeAway: "home" | "away";
  score?: string | { displayValue: string };
  records?: { type: string; summary: string }[];
  record?: { type: string; displayValue: string }[];
  curatedRank?: { current: number };
  team: {
    id: string;
    abbreviation: string;
    shortDisplayName: string;
    color?: string;
    logo?: string;
    logos?: { href: string }[];
  };
}

interface EspnEvent {
  id: string;
  date: string;
  timeValid?: boolean;
  status?: EspnStatus;
  season?: { type: number };
  seasonType?: { type: number };
  competitions: {
    status?: EspnStatus;
    timeValid?: boolean;
    venue?: { fullName?: string };
    competitors: EspnCompetitor[];
    broadcasts?: { names?: string[]; media?: { shortName: string } }[];
  }[];
}

function side(c: EspnCompetitor | undefined): Side {
  if (!c) throw new Error("ESPN competition is missing a side");
  const rank = c.curatedRank?.current;
  return {
    id: c.team.id,
    abbr: c.team.abbreviation,
    name: c.team.shortDisplayName,
    logo: c.team.logo ?? c.team.logos?.[0]?.href ?? "",
    color: c.team.color ? `#${c.team.color}` : "",
    score: typeof c.score === "object" ? c.score.displayValue : (c.score ?? ""),
    record:
      c.records?.find((r) => r.type === "total")?.summary ??
      c.record?.find((r) => r.type === "total")?.displayValue ??
      "",
    rank: rank && rank <= 25 ? rank : undefined,
  };
}

function game(e: EspnEvent): Game {
  const comp = e.competitions[0];
  const status = e.status ?? comp?.status;
  if (!comp || !status) throw new Error(`ESPN event ${e.id} has no competition status`);
  const b = comp.broadcasts?.[0];
  return {
    id: e.id,
    start: Date.parse(e.date),
    timeValid: comp.timeValid ?? e.timeValid ?? true,
    state: status.type.state,
    status: status.type.name,
    detail: status.type.shortDetail,
    period: status.period ?? 0,
    clock: status.displayClock ?? "",
    seasonType: e.season?.type ?? e.seasonType?.type ?? 2,
    away: side(comp.competitors.find((c) => c.homeAway === "away")),
    home: side(comp.competitors.find((c) => c.homeAway === "home")),
    network: b?.names?.[0] ?? b?.media?.shortName ?? "",
    venue: comp.venue?.fullName ?? "",
  };
}

// The week after the one a football scoreboard is showing, as the query that fetches it.
export function nextWeekQuery(json: unknown): string | undefined {
  const { week, season } = json as { week?: { number: number }; season?: { type: number } };
  return week && season ? `seasontype=${season.type}&week=${week.number + 1}` : undefined;
}

export function parseScoreboard(json: unknown): Game[] {
  return ((json as { events?: EspnEvent[] }).events ?? []).map(game);
}

export function parseNextEvent(json: unknown): Game | undefined {
  const e = (json as { team: { nextEvent?: EspnEvent[] } }).team.nextEvent?.[0];
  return e && game(e);
}

// The team's most recent finished game, from teams/{id}/schedule.
export function parseLastResult(json: unknown): Game | undefined {
  const events = (json as { events?: EspnEvent[] }).events ?? [];
  const done = events.filter((e) => (e.status ?? e.competitions[0]?.status)?.type.state === "post");
  const last = done.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
  return last && game(last);
}

// First regular-season game still ahead, from teams/{id}/schedule?seasontype=2.
export function parseOpener(json: unknown, now: number): number | undefined {
  const events = (json as { events?: { date: string }[] }).events ?? [];
  return events.map((e) => Date.parse(e.date)).find((t) => t > now);
}
