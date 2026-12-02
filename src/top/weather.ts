const URL_ =
  "https://api.open-meteo.com/v1/forecast?latitude=35.14&longitude=-80.88" +
  "&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset" +
  "&temperature_unit=fahrenheit&timezone=America%2FNew_York&forecast_days=6";

export interface Day {
  date: string;
  code: number;
  high: number;
  low: number;
  sunrise: string;
  sunset: string;
}

export interface Weather {
  temp: number;
  code: number;
  isDay: boolean;
  today: Day;
  tomorrow: Day;
  // The five days after today.
  week: Day[];
}

interface OpenMeteo {
  current: { temperature_2m: number; weather_code: number; is_day: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
  };
}

export function parseWeather(json: unknown): Weather {
  const { current, daily } = json as OpenMeteo;
  const day = (i: number): Day => ({
    date: daily.time[i] ?? "",
    code: daily.weather_code[i] ?? 0,
    high: Math.round(daily.temperature_2m_max[i] ?? NaN),
    low: Math.round(daily.temperature_2m_min[i] ?? NaN),
    sunrise: daily.sunrise[i] ?? "",
    sunset: daily.sunset[i] ?? "",
  });
  return {
    temp: Math.round(current.temperature_2m),
    code: current.weather_code,
    isDay: current.is_day === 1,
    today: day(0),
    tomorrow: day(1),
    week: daily.time.slice(1, 6).map((_, i) => day(i + 1)),
  };
}

export async function loadWeather(): Promise<Weather> {
  const res = await fetch(URL_);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  return parseWeather(await res.json());
}

export type Sky = "clear" | "cloud" | "rain" | "snow" | "storm";

// WMO weather interpretation codes, as Open-Meteo documents them.
export function describe(code: number): { text: string; sky: Sky } {
  if (code <= 1) return { text: code === 0 ? "Clear" : "Mostly clear", sky: "clear" };
  if (code === 2) return { text: "Partly cloudy", sky: "cloud" };
  if (code === 3) return { text: "Cloudy", sky: "cloud" };
  if (code <= 48) return { text: "Foggy", sky: "cloud" };
  if (code <= 57) return { text: "Drizzle", sky: "rain" };
  if (code <= 67) return { text: "Rain", sky: "rain" };
  if (code <= 77) return { text: "Snow", sky: "snow" };
  if (code <= 82) return { text: "Showers", sky: "rain" };
  if (code <= 86) return { text: "Snow showers", sky: "snow" };
  return { text: "Thunderstorms", sky: "storm" };
}

// Open-Meteo already returns local wall-clock times ("2026-12-01T17:11"), so no zone math.
export function wallTime(iso: string): string {
  const [h = 0, m = 0] = (iso.split("T")[1] ?? "").split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

const CLOUD = "M9 25h15a6 6 0 0 0 .6-12A8 8 0 0 0 9.3 15 5 5 0 0 0 9 25z";

const ICONS: Record<Sky | "moon", string> = {
  clear:
    '<circle cx="16" cy="16" r="6.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
    '<path d="M16 3v3.5M16 25.5V29M3 16h3.5M25.5 16H29M6.8 6.8l2.5 2.5M22.7 22.7l2.5 2.5M6.8 25.2l2.5-2.5M22.7 9.3l2.5-2.5"/></g>',
  moon: '<path fill="currentColor" d="M20.5 4.5A12 12 0 1 0 28 22a10 10 0 0 1-7.5-17.5z"/>',
  cloud: `<path fill="currentColor" d="${CLOUD}"/>`,
  rain:
    `<path fill="currentColor" d="${CLOUD}" transform="translate(0 -4)"/>` +
    '<path d="M11 25l-1.5 4M17 25l-1.5 4M23 25l-1.5 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  snow:
    `<path fill="currentColor" d="${CLOUD}" transform="translate(0 -4)"/>` +
    '<g fill="currentColor"><circle cx="11" cy="27" r="1.6"/><circle cx="17" cy="29" r="1.6"/><circle cx="23" cy="27" r="1.6"/></g>',
  storm:
    `<path fill="currentColor" d="${CLOUD}" transform="translate(0 -4)"/>` +
    '<path fill="currentColor" d="M17 20h-4l-2 6h3l-1.5 5 6-8h-3.5z"/>',
};

export function skyIcon(code: number, isDay = true): string {
  const { sky } = describe(code);
  const key = sky === "clear" && !isDay ? "moon" : sky;
  return `<svg class="wx" viewBox="0 0 32 32" aria-hidden="true">${ICONS[key]}</svg>`;
}

export const icon = (w: Weather) => skyIcon(w.code, w.isDay);
