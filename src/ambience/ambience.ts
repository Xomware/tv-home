import { TIME_ZONE } from "../config";

export const TIMES = ["dawn", "day", "golden", "dusk", "night"] as const;
export const SKIES = ["clear", "partly", "overcast", "fog", "rain", "storm", "snow"] as const;
export const SEASONS = ["spring", "summer", "fall", "winter"] as const;
export const HOLIDAYS = [
  "none",
  "christmas",
  "newyear",
  "valentines",
  "stpatricks",
  "july4",
  "halloween",
  "thanksgiving",
] as const;

export type TimeOfDay = (typeof TIMES)[number];
export type Sky = (typeof SKIES)[number];
export type Season = (typeof SEASONS)[number];
export type Holiday = (typeof HOLIDAYS)[number];

export interface Ambience {
  timeOfDay: TimeOfDay;
  weather: Sky;
  season: Season;
  holiday: Holiday;
}

// Open-Meteo's daily sunrise and sunset, local wall-clock ISO ("2026-12-01T07:13").
export interface SunTimes {
  sunrise: string;
  sunset: string;
}

// Charlotte's mid-month sunrise and sunset in local minutes, for when the forecast hasn't loaded.
const TYPICAL_SUN: [number, number][] = [
  [452, 1059],
  [433, 1090],
  [452, 1174],
  [417, 1197],
  [384, 1220],
  [372, 1239],
  [384, 1238],
  [408, 1210],
  [431, 1168],
  [455, 1127],
  [424, 1035],
  [447, 1033],
];

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

function local(now: number) {
  const p = Object.fromEntries(parts.formatToParts(now).map((x) => [x.type, Number(x.value)]));
  return { year: p.year ?? 0, month: p.month ?? 1, day: p.day ?? 1, minutes: (p.hour ?? 0) * 60 + (p.minute ?? 0) };
}

const minutesOf = (iso: string) => {
  const [h = NaN, m = NaN] = (iso.split("T")[1] ?? "").split(":").map(Number);
  return h * 60 + m;
};

function timeOfDay(minutes: number, rise: number, set: number): TimeOfDay {
  if (minutes >= rise - 45 && minutes < rise + 30) return "dawn";
  if (minutes >= rise + 30 && minutes < set - 60) return "day";
  if (minutes >= set - 60 && minutes < set) return "golden";
  if (minutes >= set && minutes < set + 40) return "dusk";
  return "night";
}

// WMO weather interpretation codes, as Open-Meteo documents them.
export function skyFor(code: number): Sky {
  if (code <= 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "overcast";
  if (code <= 48) return "fog";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rain";
  if (code <= 86) return "snow";
  return "storm";
}

// Charlotte's leaves turn late, so fall is October and November.
function season(month: number): Season {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 9) return "summer";
  return "fall";
}

function holiday(year: number, month: number, day: number): Holiday {
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return "newyear";
  if (month === 12) return "christmas";
  if (month === 2 && day >= 12 && day <= 14) return "valentines";
  if (month === 3 && day === 17) return "stpatricks";
  if (month === 7 && day === 4) return "july4";
  if (month === 10 && day >= 15) return "halloween";
  if (month === 11) {
    // Thanksgiving is the fourth Thursday; its week runs Monday to Sunday.
    const first = new Date(Date.UTC(year, 10, 1)).getUTCDay();
    const thursday = 1 + ((4 - first + 7) % 7) + 21;
    if (day >= thursday - 3 && day <= thursday + 3) return "thanksgiving";
  }
  return "none";
}

export function resolveAmbience(now: number, sun: SunTimes | undefined, code: number | undefined): Ambience {
  const { year, month, day, minutes } = local(now);
  const [typicalRise, typicalSet] = TYPICAL_SUN[month - 1] ?? [420, 1080];
  const rise = sun ? minutesOf(sun.sunrise) : NaN;
  const set = sun ? minutesOf(sun.sunset) : NaN;
  return {
    timeOfDay: timeOfDay(minutes, Number.isNaN(rise) ? typicalRise : rise, Number.isNaN(set) ? typicalSet : set),
    weather: code === undefined ? "clear" : skyFor(code),
    season: season(month),
    holiday: holiday(year, month, day),
  };
}

const find = <T extends string>(list: readonly T[], word: string) => list.find((x) => x === word);

// ?ambience=night,snow,winter,christmas pins any of the four for previewing; the rest stay live.
export function overrideAmbience(a: Ambience, search: string): Ambience {
  const out = { ...a };
  for (const raw of (new URLSearchParams(search).get("ambience") ?? "").split(",")) {
    const w = raw.trim().toLowerCase();
    out.timeOfDay = find(TIMES, w) ?? out.timeOfDay;
    out.weather = find(SKIES, w) ?? out.weather;
    out.season = find(SEASONS, w) ?? out.season;
    out.holiday = find(HOLIDAYS, w) ?? out.holiday;
  }
  return out;
}
