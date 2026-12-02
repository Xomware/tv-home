import { describe as group, expect, it } from "vitest";
import meteo from "./__fixtures__/open-meteo.json";
import { formatDate, formatTime } from "./clock";
import { type PetName, petAt, ROTATE_MS } from "./pets";
import { describe, icon, parseWeather, wallTime } from "./weather";

group("weather", () => {
  const w = parseWeather(meteo);

  it("reads current conditions, highs, lows and sun times, and the five days after today", () => {
    expect(w).toMatchObject({ temp: 57, code: 0, isDay: true, today: { high: 57, low: 36 } });
    expect(w.tomorrow).toEqual({
      date: "2026-12-02",
      code: 2,
      high: 59,
      low: 35,
      sunrise: "2026-12-02T07:14",
      sunset: "2026-12-02T17:11",
    });
    expect(w.week.map((d) => d.date)).toEqual(["2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  });

  it("names WMO codes", () => {
    expect(describe(0).text).toBe("Clear");
    expect(describe(63)).toEqual({ text: "Rain", sky: "rain" });
    expect(describe(95).sky).toBe("storm");
  });

  it("draws a moon for a clear night", () => {
    expect(icon({ ...w, isDay: false })).toContain("M20.5 4.5");
    expect(icon(w)).not.toContain("M20.5 4.5");
  });

  it("formats Open-Meteo wall-clock times", () => {
    expect(wallTime("2026-12-01T17:11")).toBe("5:11 PM");
    expect(wallTime("2026-12-02T07:04")).toBe("7:04 AM");
    expect(wallTime("2026-12-02T00:30")).toBe("12:30 AM");
  });
});

group("clock", () => {
  it("formats in Charlotte time whatever the machine's zone", () => {
    const t = Date.parse("2026-12-02T00:42:00Z");
    expect(formatDate(t)).toBe("Tue, Dec 1");
    expect(formatTime(t)).toBe("7:42 PM");
  });
});

group("petAt", () => {
  const order: PetName[] = ["kabuki", "melo"];
  const quiet = { ambience: { timeOfDay: "day", weather: "clear", season: "winter", holiday: "none" } } as const;

  it("rotates pets every interval, then moves each pet to its next line", () => {
    expect(petAt(0, order, quiet)).toEqual({ pet: "kabuki", line: "Kabuki allows you to enter." });
    expect(petAt(ROTATE_MS, order, quiet)).toEqual({ pet: "melo", line: "Melo brought you his ball." });
    expect(petAt(2 * ROTATE_MS, order, quiet)).toEqual({ pet: "kabuki", line: "Kabuki is judging your show choice." });
  });

  it("alternates a situational line with a staple when the moment has one", () => {
    const rain = { ambience: { ...quiet.ambience, weather: "rain" } } as const;
    expect(petAt(0, order, rain).line).toBe("Kabuki has filed a complaint about the rain.");
    expect(petAt(2 * ROTATE_MS, order, rain).line).toBe("Kabuki allows you to enter.");
    expect(petAt(4 * ROTATE_MS, order, rain).line).toBe("Kabuki has filed a complaint about the rain.");
  });

  it("gets Melo nervous when Carolina is losing a live game", () => {
    const lines = [0, 2, 4, 6].map((n) => petAt((2 * n + 1) * ROTATE_MS, order, { live: true, unc: "down" }).line);
    expect(lines).toContain("Melo is nervous. UNC is down.");
    expect(lines).toContain("Melo can't watch. Tell him when UNC scores.");
  });

  it("knows Kaia's night and Christmas habits", () => {
    const ctx = { ambience: { ...quiet.ambience, timeOfDay: "night", holiday: "christmas" } } as const;
    const lines = [0, 2].map((n) => petAt(n * ROTATE_MS, ["kaia"], ctx).line);
    expect(lines).toEqual(["Kaia has 3 AM zoomies on the calendar.", "Kaia vs. the Christmas tree. Kaia is winning."]);
  });
});
