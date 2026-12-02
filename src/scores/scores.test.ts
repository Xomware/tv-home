import { describe, expect, it } from "vitest";
import cbbDay5 from "./__fixtures__/cbb-day-20261205.json";
import cbbTeam from "./__fixtures__/cbb-team-153.json";
import cfbBoard from "./__fixtures__/cfb-scoreboard.json";
import cfbSchedule from "./__fixtures__/cfb-schedule-153.json";
import cfbTeam from "./__fixtures__/cfb-team-153.json";
import mlbSchedule from "./__fixtures__/mlb-schedule-bal.json";
import mlbBoard from "./__fixtures__/mlb-scoreboard.json";
import mlbTeam from "./__fixtures__/mlb-team-bal.json";
import nbaDay2 from "./__fixtures__/nba-day-20261202.json";
import nbaDay7 from "./__fixtures__/nba-day-20261207.json";
import nbaBoard from "./__fixtures__/nba-scoreboard.json";
import nbaTeam from "./__fixtures__/nba-team-cha.json";
import nflBoard from "./__fixtures__/nfl-scoreboard.json";
import nflTeam from "./__fixtures__/nfl-team-bal.json";
import nflWeek13 from "./__fixtures__/nfl-week-13.json";
import cfbScheduleUnc from "./__fixtures__/cfb-schedule-153.json";
import { nextWeekQuery, parseLastResult, parseNextEvent, parseOpener, parseScoreboard, type Game } from "./espn";
import { buildCard, buildTickers, tickerGames, weekDates, withWeek } from "./feed";
import { boardClock, daysUntil, order, orderCards, refreshMs, statusText } from "./games";
import { LEAGUES, PINNED } from "./leagues";
import { quietTeams, teamCards } from "./view";

// Fixtures were captured Tue Dec 1 2026 around 3:20 PM Eastern.
const NOW = Date.parse("2026-12-01T20:20:00Z");
const [uncFootball, uncHoops, hornets, ravens, orioles] = PINNED as [
  (typeof PINNED)[number],
  (typeof PINNED)[number],
  (typeof PINNED)[number],
  (typeof PINNED)[number],
  (typeof PINNED)[number],
];

describe("parsing", () => {
  it("reads a scoreboard game", () => {
    const [g] = parseScoreboard(nbaBoard);
    expect(g).toMatchObject({
      state: "pre",
      network: "DAZN CLE",
      venue: "Rocket Arena",
      away: { abbr: "IND", score: "0" },
      home: { abbr: "CLE", name: "Cavaliers", record: "9-11" },
    });
    expect(g?.home.logo).toBe("https://a.espncdn.com/i/teamlogos/nba/500/scoreboard/cle.png");
  });

  it("reads a team's nextEvent, which nests status and scores differently", () => {
    expect(parseNextEvent(nflTeam)).toMatchObject({
      state: "post",
      detail: "Final/OT",
      network: "CBS",
      away: { abbr: "BAL", score: "23", record: "4-8" },
      home: { abbr: "HOU", score: "26" },
    });
  });

  it("returns nothing when a team has no next event", () => {
    expect(parseNextEvent(cfbTeam)).toBeUndefined();
  });

  it("keeps college rankings and drops ESPN's 99 for unranked", () => {
    const [g] = parseScoreboard(cfbBoard);
    expect([g?.away.rank, g?.home.rank]).toEqual([11, 2]);
    expect(parseScoreboard(nflBoard)[0]?.home.rank).toBeUndefined();
  });

  it("finds the next regular-season opener", () => {
    expect(parseOpener(mlbSchedule, NOW)).toBe(Date.parse("2027-03-25T20:10Z"));
    expect(daysUntil(Date.parse("2027-03-25T20:10Z"), NOW)).toBe(114);
    expect(parseOpener(cfbSchedule, NOW)).toBeUndefined();
  });
});

describe("ordering", () => {
  const nfl = parseScoreboard(nflBoard);

  it("keeps last night's final until 6 AM and drops older ones", () => {
    const early = Date.parse("2026-12-01T10:00:00Z"); // Tue 5 AM Eastern
    expect(order(nfl, early).map((g) => g.away.abbr)).toEqual(["CAR"]);
    expect(order(nfl, Date.parse("2026-12-01T11:30:00Z"))).toEqual([]);
  });

  it("puts live first, then upcoming soonest first, then finals newest first", () => {
    const [a, b, c] = parseScoreboard(nbaBoard);
    const live = { ...a!, state: "in" as const, start: c!.start };
    const final = { ...b!, state: "post" as const };
    const later = { ...c!, start: c!.start + 1 };
    expect(order([final, later, c!, live], NOW)).toEqual([live, c, later, final]);
  });

  it("refreshes every 30 seconds while anything is live, otherwise every 5 minutes", () => {
    const games = parseScoreboard(nbaBoard);
    expect(refreshMs(games)).toBe(300_000);
    expect(refreshMs([...games, { ...games[0]!, state: "in" }])).toBe(30_000);
  });
});

describe("tickers", () => {
  it("asks for the week after the one a football board shows", () => {
    expect(nextWeekQuery(nflBoard)).toBe("seasontype=2&week=13");
    expect(nextWeekQuery({ events: [] })).toBeUndefined();
  });

  it("keeps the NFL in the ticker between Monday night and the board flipping", () => {
    const games = tickerGames("nfl", withWeek(parseScoreboard(nflBoard), parseScoreboard(nflWeek13), NOW), NOW);
    expect(games.map((g) => `${g.away.abbr}@${g.home.abbr}`)).toEqual(["KC@LAR", "DET@ATL", "JAX@CHI"]);
  });

  it("lists only leagues with current games and keeps college tickers to the top 25", () => {
    const nba = parseScoreboard(nbaBoard);
    const tickers = buildTickers(
      { nfl: parseScoreboard(nflBoard), nba, cfb: [...parseScoreboard(cfbBoard), nba[0]!] },
      NOW,
    );
    expect(tickers.map((t) => t.league)).toEqual(["nba", "cfb"]);
    expect(tickers[1]?.games.map((g) => g.away.abbr)).toEqual(["TTU", "WAKE", "TEX", "IU"]);
  });

  it("asks for each day of the week in Eastern time", () => {
    expect(weekDates(NOW)).toEqual([
      "20261201",
      "20261202",
      "20261203",
      "20261204",
      "20261205",
      "20261206",
      "20261207",
    ]);
    // 11:30 PM Eastern is already Dec 2 in UTC.
    expect(weekDates(Date.parse("2026-12-02T04:30:00Z"))[0]).toBe("20261201");
    expect(weekDates(Date.parse("2026-12-28T15:00:00Z")).slice(3, 5)).toEqual(["20261231", "20270101"]);
  });

  it("merges the week behind the live board and only keeps week games that haven't started", () => {
    const [a, b, c] = parseScoreboard(nbaBoard);
    const stale = { ...a!, detail: "stale" };
    const started = { ...c!, start: NOW - 1 };
    const later = parseScoreboard(nbaDay2)[0]!;
    expect(withWeek([a!, b!], [stale, started, { ...later, state: "in" as const }, later], NOW)).toEqual([a, b, later]);
  });

  it("shows all of today then up to six games from the rest of the week, pinned teams first", () => {
    const today = parseScoreboard(nbaBoard);
    const week = [...parseScoreboard(nbaDay2), ...parseScoreboard(nbaDay7)];
    const games = tickerGames("nba", withWeek(today, week, NOW), NOW);
    expect(games.slice(0, today.length)).toEqual(order(today, NOW));
    expect(games.slice(today.length).map((g) => `${g.away.abbr}@${g.home.abbr}`)).toEqual([
      "MEM@DET",
      "DEN@PHI",
      "CHA@BOS",
      "ORL@DAL",
      "NY@MIL",
      "CHA@TOR",
    ]);
  });

  it("keeps a league with nothing today, picking the best-ranked college games", () => {
    const [cbb] = buildTickers({ cbb: parseScoreboard(cbbDay5) }, NOW);
    expect(cbb?.games.map((g) => g.away.abbr)).toEqual(["ARIZ", "LOU", "HOF", "DRKE", "TXST", "GONZ"]);
    expect(statusText(cbb!.games[0]!, LEAGUES.cbb, NOW)).toBe("Sat 12:00 PM");
  });

  it("hides a league whose next games are more than a week out", () => {
    expect(parseScoreboard(mlbBoard).length).toBeGreaterThan(0);
    expect(buildTickers({ mlb: parseScoreboard(mlbBoard) }, NOW)).toEqual([]);
  });
});

describe("pinned cards", () => {
  const boards = { nfl: parseScoreboard(nflBoard), nba: parseScoreboard(nbaBoard), cfb: parseScoreboard(cfbBoard) };

  it("keeps a team's latest final when nothing newer is scheduled", () => {
    expect(buildCard(ravens, boards, [parseNextEvent(nflTeam)], NOW).game?.detail).toBe("Final/OT");
  });

  it("falls back to nextEvent when the scoreboard doesn't carry the team", () => {
    expect(buildCard(uncHoops, boards, [parseNextEvent(cbbTeam)], NOW).game).toMatchObject({
      state: "pre",
      away: { abbr: "ARK" },
      home: { abbr: "UNC" },
    });
    expect(buildCard(hornets, boards, [parseNextEvent(nbaTeam)], NOW).game?.away.abbr).toBe("CHA");
  });

  it("treats spring training and an empty schedule as the offseason", () => {
    expect(buildCard(orioles, boards, [parseNextEvent(mlbTeam)], NOW).game).toBeUndefined();
    expect(buildCard(uncFootball, boards, [parseNextEvent(cfbTeam)], NOW).game).toBeUndefined();
  });

  it("orders cards live, upcoming, final, then offseason", () => {
    const cards = [
      buildCard(uncFootball, boards, [undefined], NOW),
      buildCard(ravens, boards, [parseNextEvent(nflTeam)], NOW),
      buildCard(uncHoops, boards, [parseNextEvent(cbbTeam)], NOW),
    ];
    expect(orderCards(cards).map((c) => c.team)).toEqual([uncHoops, ravens, uncFootball]);
  });

  it("reads the last finished game off a schedule", () => {
    expect(parseLastResult(cfbScheduleUnc)).toMatchObject({ state: "post", away: { abbr: "NCSU" } });
  });

  it("alternates last result and next game, leading with a result from tonight", () => {
    const next = parseNextEvent(cbbTeam) as Game;
    const tonight = { ...next, id: "final", state: "post" as const, detail: "Final" };
    const sunday = { ...next, id: "next", start: next.start + 5 * 86_400_000 };
    const late = Date.parse("2026-12-02T04:00:00Z");
    expect(buildCard(uncHoops, {}, [tonight, sunday], late)).toMatchObject({
      game: { id: "final" },
      alt: { id: "next" },
    });
    const thursday = Date.parse("2026-12-03T20:00:00Z");
    expect(buildCard(uncHoops, {}, [tonight, sunday], thursday)).toMatchObject({
      game: { id: "next" },
      alt: { id: "final" },
    });
  });

  it("drops a result more than ten days old", () => {
    expect(
      buildCard(uncFootball, {}, [parseLastResult(cfbScheduleUnc)], Date.parse("2026-12-20T12:00Z")).game,
    ).toBeUndefined();
  });

  it("cards only the teams with a game and folds the rest into one line", () => {
    const cards = [
      buildCard(uncFootball, boards, [undefined], NOW),
      buildCard(ravens, boards, [parseNextEvent(nflTeam)], NOW),
      { ...buildCard(orioles, boards, [parseNextEvent(mlbTeam)], NOW), opener: Date.parse("2027-03-25T20:10Z") },
      { ...buildCard(hornets, {}, [undefined], NOW), unavailable: true },
    ];
    expect(teamCards(cards, NOW, "500-dark").match(/class="card"/g)).toHaveLength(1);
    expect(quietTeams(cards, NOW)).toEqual([
      "NCAAF · No games scheduled",
      "MLB · 114 days to Opening Day",
      "NBA · Scores unavailable",
    ]);
  });
});

describe("statusText", () => {
  const nba = parseScoreboard(nbaBoard)[0]!;

  it("shows today's games as a time and later ones with a weekday", () => {
    expect(statusText(nba, LEAGUES.nba, NOW)).toBe("7:00 PM");
    expect(statusText(parseScoreboard(cfbBoard)[0]!, LEAGUES.cfb, NOW)).toBe("Fri 8:00 PM");
  });

  it("dates a stale final", () => {
    const final = parseNextEvent(nflTeam)!;
    expect(statusText(final, LEAGUES.nfl, NOW)).toBe("Sun Final/OT");
    expect(statusText(final, LEAGUES.nfl, Date.parse("2026-11-29T23:00:00Z"))).toBe("Final/OT");
  });

  it("formats a running clock by league", () => {
    const live = { ...nba, state: "in" as const, status: "STATUS_IN_PROGRESS", period: 4, clock: "2:31" };
    expect(statusText(live, LEAGUES.nba, NOW)).toBe("Q4 2:31");
    expect(statusText({ ...live, period: 2, clock: "4:12" }, LEAGUES.cbb, NOW)).toBe("2nd 4:12");
    expect(statusText({ ...live, period: 3 }, LEAGUES.cbb, NOW)).toBe("OT 2:31");
    expect(statusText({ ...live, status: "STATUS_HALFTIME", detail: "Halftime" }, LEAGUES.nba, NOW)).toBe("Halftime");
  });

  it("splits the Game Day board into a period line and a big clock", () => {
    const live = { ...nba, state: "in" as const, status: "STATUS_IN_PROGRESS", period: 2, clock: "4:12" };
    expect(boardClock(live, LEAGUES.cbb)).toEqual({ period: "2nd Half", clock: "4:12" });
    expect(boardClock({ ...live, period: 4 }, LEAGUES.nfl)).toEqual({ period: "4th Quarter", clock: "4:12" });
    expect(boardClock({ ...live, period: 5 }, LEAGUES.nba)).toEqual({ period: "OT", clock: "4:12" });
    expect(boardClock({ ...live, status: "STATUS_HALFTIME", detail: "Halftime" }, LEAGUES.cbb)).toEqual({
      period: "Halftime",
      clock: "",
    });
  });
});
