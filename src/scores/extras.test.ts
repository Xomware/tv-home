import { describe, expect, it } from "vitest";
import cbbRankings from "./__fixtures__/cbb-rankings.json";
import cfbRankings from "./__fixtures__/cfb-rankings.json";
import mlbStandings from "./__fixtures__/mlb-standings.json";
import nbaNews from "./__fixtures__/nba-news-cha.json";
import nbaStandings from "./__fixtures__/nba-standings.json";
import nflNews from "./__fixtures__/nfl-news-bal.json";
import nflStandings from "./__fixtures__/nfl-standings.json";
import { parsePoll, parseStandings, parseStory } from "./extras";

// Fixtures were captured Tue Dec 1 2026 around 9:30 PM Eastern.
const NOW = Date.parse("2026-12-02T03:00:00Z");

describe("polls", () => {
  it("reads the AP poll, not the CFP rankings listed ahead of it", () => {
    const ranks = parsePoll(cfbRankings, NOW);
    expect(ranks).toHaveLength(25);
    expect(ranks[0]).toMatchObject({ place: 1, abbr: "UGA", id: "61", record: "11-1" });
    expect(ranks[2]?.abbr).toBe("ND");
    expect(ranks[0]?.logo).toBe("https://a.espncdn.com/i/teamlogos/ncaa/500/61.png");
  });

  it("drops the poll once its season is over", () => {
    expect(parsePoll(cbbRankings, NOW)[24]).toMatchObject({ place: 25, abbr: "PITT" });
    expect(parsePoll(cbbRankings, Date.parse("2027-05-01T12:00:00Z"))).toEqual([]);
  });
});

describe("standings", () => {
  it("finds the division and orders it by seed", () => {
    const g = parseStandings(nflStandings, "bal", NOW);
    expect(g?.name).toBe("AFC North");
    expect(g?.rows.map((r) => `${r.place} ${r.abbr} ${r.record}`)).toEqual([
      "1 CIN 8-3",
      "2 PIT 7-4",
      "3 CLE 6-5",
      "4 BAL 4-8",
    ]);
  });

  it("re-sorts the NBA conference, which ESPN lists worst-first", () => {
    const g = parseStandings(nbaStandings, "cha", NOW);
    expect(g?.name).toBe("East");
    expect(g?.rows[0]).toMatchObject({ abbr: "PHI", record: "17-5" });
    expect(g?.rows.find((r) => r.abbr === "CHA")?.place).toBe(13);
  });

  it("skips MLB in the offseason, when ESPN still serves last year's table", () => {
    expect(parseStandings(mlbStandings, "bal", NOW)).toBeUndefined();
  });
});

describe("stories", () => {
  it("takes the newest written story and skips video clips", () => {
    expect(parseStory(nbaNews)).toEqual({
      title: "Charlotte faces Boston on 7-game road slide",
      published: Date.parse("2026-12-01T07:02:49Z"),
    });
    expect(parseStory(nflNews)?.title).toBe("Ngata suffered medical emergency at home prior to his death");
  });

  it("returns nothing for an empty feed", () => {
    expect(parseStory({ articles: [] })).toBeUndefined();
  });
});
