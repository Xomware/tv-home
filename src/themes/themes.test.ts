import { describe, expect, it } from "vitest";
import cbbTeam from "../scores/__fixtures__/cbb-team-153.json";
import mlbTeam from "../scores/__fixtures__/mlb-team-bal.json";
import nflTeam from "../scores/__fixtures__/nfl-team-bal.json";
import cbbRankings from "../scores/__fixtures__/cbb-rankings.json";
import nbaNews from "../scores/__fixtures__/nba-news-cha.json";
import nflStandings from "../scores/__fixtures__/nfl-standings.json";
import meteo from "../top/__fixtures__/open-meteo.json";
import { parseNextEvent } from "../scores/espn";
import { type Extras, parsePoll, parseStandings, parseStory } from "../scores/extras";
import { buildCard } from "../scores/feed";
import { PINNED } from "../scores/leagues";
import { parseWeather } from "../top/weather";
import { scored, takeoverCard } from "./board";
import {
  clip,
  forecastHero,
  heroPanels,
  panelAt,
  PANEL_MS,
  pollHeroes,
  standingHeroes,
  storyHero,
  teamHero,
} from "./hero";
import { CYCLE, savedTheme, saveTheme, step, themeForDigit } from "./themes";

const NOW = Date.parse("2026-12-01T20:20:00Z");
const [, uncHoops, hornets, ravens, orioles] = PINNED;
const cards = [
  buildCard(uncHoops!, {}, [parseNextEvent(cbbTeam)], NOW),
  buildCard(ravens!, {}, [parseNextEvent(nflTeam)], NOW),
  { ...buildCard(orioles!, {}, [parseNextEvent(mlbTeam)], NOW), opener: Date.parse("2027-03-25T20:10Z") },
];

describe("theme selection", () => {
  it("steps through the cycle both ways and wraps", () => {
    expect(step("queen-city", 1)).toBe("tobacco-road");
    expect(step("queen-city", -1)).toBe(CYCLE.at(-1));
  });

  it("persists per TV and ignores unknown or Game Day values", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    };
    saveTheme(storage, "deck", "careena");
    expect(savedTheme(storage, "deck", "queen-city")).toBe("careena");
    expect(savedTheme(storage, "bedroom", "queen-city")).toBe("queen-city");
    storage.setItem("tv-home:theme:deck", "game-day");
    expect(savedTheme(storage, "deck", "queen-city")).toBe("queen-city");
  });
});

describe("Game Day takeover", () => {
  const live = { ...cards[0]!, game: { ...cards[0]!.game!, state: "in" as const } };

  it("takes over for a live pinned game", () => {
    expect(takeoverCard(cards, "")).toBeUndefined();
    expect(takeoverCard([live, ...cards.slice(1)], "")).toBe(live);
  });

  it("stays away once that game is dismissed", () => {
    expect(takeoverCard([live], live.game.id)).toBeUndefined();
  });
});

describe("heroes", () => {
  it("previews a team's next game", () => {
    expect(teamHero({ cards, now: NOW, logos: "500-dark" }, ["cbb-153", "cfb-153"])).toEqual({
      eyebrow: "Carolina Basketball",
      title: "Arkansas at North Carolina",
      meta: ["Tue, Dec 1", "7:30 PM", "ESPN"],
    });
  });

  it("puts the winner first on a final", () => {
    expect(teamHero({ cards, now: NOW, logos: "500-dark" }, ["nfl-bal"])).toMatchObject({
      title: "Texans 26, Ravens 23",
      meta: ["Final/OT", "Sun, Nov 29"],
    });
  });

  it("counts down to the opener in the offseason", () => {
    expect(teamHero({ cards, now: NOW, logos: "500-dark" }, ["mlb-bal"])).toMatchObject({
      title: "114 days to Opening Day",
    });
  });

  it("names the first wet day and lays out five days", () => {
    const h = forecastHero({ cards, weather: parseWeather(meteo), now: NOW, logos: "500-dark" });
    expect(h).toMatchObject({ eyebrow: "Charlotte this week", title: "Rain Thu" });
    expect(h?.strip?.match(/<li>/g)).toHaveLength(5);
  });

  it("leads with the theme's team, then the forecast, then other teams worth a look", () => {
    const panels = heroPanels({ cards, weather: parseWeather(meteo), now: NOW, logos: "500-dark" }, ["nfl-bal"]);
    expect(panels.map((p) => p.title)).toEqual(["Texans 26, Ravens 23", "Rain Thu", "Arkansas at North Carolina"]);
  });

  it("puts a pet quip after the lead team and ahead of the forecast", () => {
    const quip = { pet: "kabuki" as const, line: "Kabuki is not impressed." };
    const panels = heroPanels({ cards, weather: parseWeather(meteo), now: NOW, logos: "500-dark", quip }, ["nfl-bal"]);
    expect(panels.slice(0, 3).map((p) => p.title)).toEqual(["Texans 26, Ravens 23", quip.line, "Rain Thu"]);
    expect(panels[1]).toMatchObject({ eyebrow: "kabuki", long: true });
  });

  it("steps to the next panel every PANEL_MS", () => {
    const panels = heroPanels({ cards, weather: parseWeather(meteo), now: NOW, logos: "500-dark" }, []);
    const at = PANEL_MS * 1000;
    expect(panelAt(panels, at + PANEL_MS)).not.toBe(panelAt(panels, at));
    expect(panelAt(panels, at + PANEL_MS * panels.length)).toBe(panelAt(panels, at));
  });
});

describe("poll, standings and news heroes", () => {
  const ranks = parsePoll(cbbRankings, NOW);
  const extras: Extras = {
    polls: [{ team: uncHoops!, ranks }],
    standings: [{ team: ravens!, group: parseStandings(nflStandings, "bal", NOW)! }],
    stories: [
      { team: hornets!, story: parseStory(nbaNews)! },
      { team: ravens!, story: { title: "Ravens sign a kicker", published: NOW - 4 * 86_400_000 } },
      { team: orioles!, story: { title: "Orioles add an arm", published: NOW - 3_600_000 } },
    ],
  };
  const ctx = { cards, weather: parseWeather(meteo), extras, now: NOW, logos: "500-dark" as const };

  it("shows the AP top 10 and says UNC is unranked", () => {
    const [h] = pollHeroes(ctx);
    expect(h).toMatchObject({ eyebrow: "AP Top 25 basketball", title: "UNC unranked" });
    expect(h?.strip?.match(/<li/g)).toHaveLength(10);
    expect(h?.strip).not.toContain('class="me"');
  });

  it("swaps a ranked UNC in as the last cell when it sits below the top 10", () => {
    const moved = ranks.map((r) => (r.place === 14 ? { ...r, id: "153", abbr: "UNC" } : r));
    const [h] = pollHeroes({ ...ctx, extras: { ...extras, polls: [{ team: uncHoops!, ranks: moved }] } });
    expect(h?.title).toBe("UNC is No. 14");
    expect(h?.strip?.match(/<li[^>]*><b>(\d+)<\/b>/g)?.at(-1)).toBe('<li class="me"><b>14</b>');
  });

  it("places the Ravens in their division with the table underneath", () => {
    const [h] = standingHeroes(ctx);
    expect(h).toMatchObject({ eyebrow: "Baltimore Ravens", title: "4th in the AFC North" });
    expect(h?.strip?.match(/<li/g)).toHaveLength(4);
    expect(h?.strip).toContain('<li class="me"><b>4</b>');
  });

  it("rotates stories across teams each turn and skips stale ones", () => {
    expect(storyHero(ctx, 0)).toEqual({
      eyebrow: "Charlotte Hornets",
      title: "Charlotte faces Boston on 7-game road slide",
      meta: ["13h ago"],
    });
    expect(storyHero(ctx, 1)).toMatchObject({ eyebrow: "Baltimore Orioles", meta: ["1h ago"] });
    expect(storyHero(ctx, 2)?.eyebrow).toBe("Charlotte Hornets");
  });

  it("clips a long headline at a word", () => {
    const long = "Coby White makes 7 3s and Hornets spoil debut of Wizards interim coach Adam Caporn with 115-103 win";
    expect(clip(long)).toBe("Coby White makes 7 3s and Hornets spoil debut of…");
    expect(clip("Short one")).toBe("Short one");
  });

  it("alternates the extras with the other teams after the forecast", () => {
    const panels = heroPanels(ctx, ["nfl-bal"]);
    expect(panels.map((p) => p.title)).toEqual([
      "Texans 26, Ravens 23",
      "Rain Thu",
      "Arkansas at North Carolina",
      expect.any(String),
      "UNC unranked",
      "4th in the AFC North",
    ]);
  });
});

describe("Game Day score flash", () => {
  const g = (away: string, home: string) => ({
    away: { ...cards[0]!.game!.away, score: away },
    home: { ...cards[0]!.game!.home, score: home },
  });

  it("flashes only the side whose score changed since the last refresh", () => {
    expect(scored("58-61", g("60", "61"))).toEqual(["away"]);
    expect(scored("58-61", g("58", "63"))).toEqual(["home"]);
    expect(scored("58-61", g("58", "61"))).toEqual([]);
  });

  it("does not flash the first time a game is drawn", () => {
    expect(scored(undefined, g("58", "61"))).toEqual([]);
  });
});

describe("theme picker digits", () => {
  it("numbers the themes from 1 in cycle order", () => {
    expect(themeForDigit(1)).toBe(CYCLE[0]);
    expect(themeForDigit(CYCLE.length)).toBe(CYCLE.at(-1));
  });

  it("leaves 0 and out-of-range digits unmapped", () => {
    expect(themeForDigit(0)).toBeUndefined();
    expect(themeForDigit(CYCLE.length + 1)).toBeUndefined();
  });
});
