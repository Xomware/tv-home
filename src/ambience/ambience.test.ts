import { describe, expect, it } from "vitest";
import { overrideAmbience, resolveAmbience, skyFor } from "./ambience";

const SUN = { sunrise: "2026-12-01T07:13", sunset: "2026-12-01T17:11" };
// Charlotte wall clock on Dec 1, 2026 (EST, UTC-5).
const at = (hhmm: string, date = "2026-12-01", offset = "-05:00") => Date.parse(`${date}T${hhmm}:00${offset}`);

describe("time of day", () => {
  it.each([
    ["03:00", "night"],
    ["06:27", "night"],
    ["06:28", "dawn"],
    ["07:42", "dawn"],
    ["07:43", "day"],
    ["16:10", "day"],
    ["16:11", "golden"],
    ["17:11", "dusk"],
    ["17:50", "dusk"],
    ["17:51", "night"],
    ["23:59", "night"],
  ])("%s is %s", (hhmm, expected) => {
    expect(resolveAmbience(at(hhmm), SUN, 0).timeOfDay).toBe(expected);
  });

  it("uses Charlotte time, not the machine's zone", () => {
    // 22:30 UTC is 5:30 PM in Charlotte: dusk.
    expect(resolveAmbience(Date.parse("2026-12-01T22:30:00Z"), SUN, 0).timeOfDay).toBe("dusk");
  });

  it("falls back to typical sun times before the forecast loads", () => {
    expect(resolveAmbience(at("12:00"), undefined, undefined).timeOfDay).toBe("day");
    expect(resolveAmbience(at("19:30", "2026-06-20", "-04:00"), undefined, undefined).timeOfDay).toBe("day");
    expect(resolveAmbience(at("19:30"), undefined, undefined).timeOfDay).toBe("night");
  });
});

describe("weather", () => {
  it.each([
    [0, "clear"],
    [1, "clear"],
    [2, "partly"],
    [3, "overcast"],
    [45, "fog"],
    [48, "fog"],
    [51, "rain"],
    [66, "rain"],
    [71, "snow"],
    [77, "snow"],
    [81, "rain"],
    [85, "snow"],
    [95, "storm"],
    [99, "storm"],
  ])("WMO %i is %s", (code, sky) => {
    expect(skyFor(code)).toBe(sky);
  });

  it("assumes clear skies until the forecast loads", () => {
    expect(resolveAmbience(at("12:00"), SUN, undefined).weather).toBe("clear");
  });
});

describe("season", () => {
  it.each([
    ["2027-01-15", "winter"],
    ["2027-03-01", "spring"],
    ["2027-06-01", "summer"],
    ["2027-09-30", "summer"],
    ["2026-10-01", "fall"],
    ["2026-11-30", "fall"],
    ["2026-12-01", "winter"],
  ])("%s is %s", (date, season) => {
    expect(resolveAmbience(at("12:00", date), SUN, 0).season).toBe(season);
  });
});

describe("holidays", () => {
  it.each([
    ["2026-12-01", "christmas"],
    ["2026-12-25", "christmas"],
    ["2026-12-31", "newyear"],
    ["2027-01-01", "newyear"],
    ["2027-01-02", "none"],
    ["2027-02-11", "none"],
    ["2027-02-14", "valentines"],
    ["2027-03-17", "stpatricks"],
    ["2027-07-04", "july4"],
    ["2026-10-14", "none"],
    ["2026-10-15", "halloween"],
    ["2026-10-31", "halloween"],
    ["2026-11-01", "none"],
    // Thanksgiving 2026 is Thursday the 26th: the week runs Monday the 23rd to Sunday the 29th.
    ["2026-11-22", "none"],
    ["2026-11-23", "thanksgiving"],
    ["2026-11-29", "thanksgiving"],
    ["2026-11-30", "none"],
    // 2027's falls on the 25th.
    ["2027-11-22", "thanksgiving"],
  ])("%s is %s", (date, holiday) => {
    expect(resolveAmbience(at("12:00", date), SUN, 0).holiday).toBe(holiday);
  });

  it("follows Charlotte's date across midnight UTC", () => {
    // 11 PM on Dec 30 in Charlotte is already Dec 31 in UTC.
    expect(resolveAmbience(Date.parse("2026-12-31T04:00:00Z"), SUN, 0).holiday).toBe("christmas");
  });
});

describe("override", () => {
  const live = resolveAmbience(at("12:00"), SUN, 0);

  it("pins any mix of the four from the query string", () => {
    expect(overrideAmbience(live, "?ambience=night,snow,winter,christmas")).toEqual({
      timeOfDay: "night",
      weather: "snow",
      season: "winter",
      holiday: "christmas",
    });
  });

  it("leaves the rest live and ignores unknown words", () => {
    expect(overrideAmbience(live, "?tv=deck&ambience=Dusk,%20banana")).toEqual({ ...live, timeOfDay: "dusk" });
    expect(overrideAmbience({ ...live, holiday: "christmas" }, "?ambience=none").holiday).toBe("none");
    expect(overrideAmbience(live, "")).toEqual(live);
  });
});
