import { describe, expect, it } from "vitest";
import cbbTeam from "../scores/__fixtures__/cbb-team-153.json";
import mlbTeam from "../scores/__fixtures__/mlb-team-bal.json";
import nflTeam from "../scores/__fixtures__/nfl-team-bal.json";
import meteo from "../top/__fixtures__/open-meteo.json";
import { parseNextEvent } from "../scores/espn";
import { buildCard } from "../scores/feed";
import { PINNED } from "../scores/leagues";
import { parseWeather } from "../top/weather";
import { scored, takeoverCard } from "./board";
import { teamHero, weatherHero } from "./hero";
import { CYCLE, savedTheme, saveTheme, step, themeForDigit } from "./themes";

const NOW = Date.parse("2026-12-01T20:20:00Z");
const [, uncHoops, , ravens, orioles] = PINNED;
const cards = [
  buildCard(uncHoops!, {}, parseNextEvent(cbbTeam)),
  buildCard(ravens!, {}, parseNextEvent(nflTeam)),
  { ...buildCard(orioles!, {}, parseNextEvent(mlbTeam)), opener: Date.parse("2027-03-25T20:10Z") },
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
    expect(teamHero({ cards, now: NOW }, ["cbb-153", "cfb-153"])).toEqual({
      eyebrow: "Carolina Basketball",
      title: "Arkansas at North Carolina",
      meta: ["Tue, Dec 1", "7:30 PM", "ESPN"],
    });
  });

  it("puts the winner first on a final", () => {
    expect(teamHero({ cards, now: NOW }, ["nfl-bal"])).toMatchObject({
      title: "Texans 26, Ravens 23",
      meta: ["Final/OT", "Sun, Nov 29"],
    });
  });

  it("counts down to the opener in the offseason", () => {
    expect(teamHero({ cards, now: NOW }, ["mlb-bal"])).toMatchObject({ title: "114 days to Opening Day" });
  });

  it("describes today or tonight from the forecast", () => {
    const weather = parseWeather(meteo);
    expect(weatherHero({ cards, weather, now: NOW })).toEqual({
      eyebrow: "Today in Charlotte",
      title: "Clear and 57°",
      meta: ["High of 57°", "Sunset 5:11 PM"],
    });
    expect(
      weatherHero({ cards, weather: { ...weather, isDay: false }, now: Date.parse("2026-12-02T01:00:00Z") }),
    ).toMatchObject({
      eyebrow: "Tonight in Charlotte",
      meta: ["Low of 35°", "Sunrise 7:14 AM"],
    });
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
