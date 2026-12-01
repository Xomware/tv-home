import { describe as group, expect, it } from "vitest";
import meteo from "./__fixtures__/open-meteo.json";
import { formatDate, formatTime } from "./clock";
import { petAt, ROTATE_MS } from "./pets";
import { describe, icon, parseWeather, wallTime } from "./weather";

group("weather", () => {
  const w = parseWeather(meteo);

  it("reads current conditions and two days of highs, lows and sun times", () => {
    expect(w).toMatchObject({ temp: 57, code: 0, isDay: true, today: { high: 57, low: 36 } });
    expect(w.tomorrow).toEqual({ high: 59, low: 35, sunrise: "2026-12-02T07:14", sunset: "2026-12-02T17:11" });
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
  it("rotates pets every interval, then moves each pet to its next line", () => {
    const order = ["kabuki", "melo"] as const;
    expect(petAt(0, [...order])).toEqual({ pet: "kabuki", line: "Kabuki says come on in" });
    expect(petAt(ROTATE_MS, [...order])).toEqual({ pet: "melo", line: "Melo says come on in" });
    expect(petAt(2 * ROTATE_MS, [...order])).toEqual({ pet: "kabuki", line: "Kabuki says the couch is warm" });
  });
});
