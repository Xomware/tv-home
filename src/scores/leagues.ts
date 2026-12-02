import type { AppKey } from "../config";

export type LeagueKey = "nfl" | "nba" | "mlb" | "cfb" | "cbb";

export interface League {
  path: string;
  card: string;
  ticker: string;
  periods: "quarters" | "halves" | "innings";
  top25: boolean;
  opener: string;
  // Folder under a.espncdn.com/i/teamlogos/.
  logos: string;
  // College scoreboards default to a handful of featured games and skip unranked UNC.
  // groups=80 is all of FBS, groups=50 all of Division I.
  board?: string;
}

export const LEAGUES: Record<LeagueKey, League> = {
  nfl: {
    path: "football/nfl",
    logos: "nfl",
    card: "NFL",
    ticker: "NFL",
    periods: "quarters",
    top25: false,
    opener: "kickoff",
  },
  nba: {
    path: "basketball/nba",
    logos: "nba",
    card: "NBA",
    ticker: "NBA",
    periods: "quarters",
    top25: false,
    opener: "opening night",
  },
  mlb: {
    path: "baseball/mlb",
    logos: "mlb",
    card: "MLB",
    ticker: "MLB",
    periods: "innings",
    top25: false,
    opener: "Opening Day",
  },
  cfb: {
    path: "football/college-football",
    logos: "ncaa",
    card: "NCAAF",
    ticker: "CFB",
    periods: "quarters",
    top25: true,
    opener: "kickoff",
    board: "groups=80&limit=400",
  },
  cbb: {
    path: "basketball/mens-college-basketball",
    logos: "ncaa",
    card: "NCAAM",
    ticker: "CBB",
    periods: "halves",
    top25: true,
    opener: "tip-off",
    board: "groups=50&limit=400",
  },
};

export const TICKERS: LeagueKey[] = ["nfl", "nba", "mlb", "cfb", "cbb"];

// These default scoreboards hold only today.
export const DAILY: LeagueKey[] = ["nba", "mlb", "cbb"];

// Football boards hold one week and only flip to the next one mid-week, so the ticker also reads next week's.
export const WEEKLY: LeagueKey[] = ["nfl", "cfb"];

export interface Pinned {
  league: LeagueKey;
  // ESPN team id for college, lowercase abbreviation for the pros; both work in the teams/ URL.
  team: string;
  abbr: string;
  // Hero eyebrow, and the short name for one-line summaries ("Ravens won").
  name: string;
  short: string;
  accent: string;
  app: AppKey;
}

export const PINNED: Pinned[] = [
  {
    league: "cfb",
    team: "153",
    abbr: "UNC",
    name: "Carolina Football",
    short: "Tar Heels",
    accent: "#7BAFD4",
    app: "yttv",
  },
  {
    league: "cbb",
    team: "153",
    abbr: "UNC",
    name: "Carolina Basketball",
    short: "Tar Heels",
    accent: "#7BAFD4",
    app: "yttv",
  },
  {
    league: "nba",
    team: "cha",
    abbr: "CHA",
    name: "Charlotte Hornets",
    short: "Hornets",
    accent: "#00A3AD",
    app: "yttv",
  },
  {
    league: "nfl",
    team: "bal",
    abbr: "BAL",
    name: "Baltimore Ravens",
    short: "Ravens",
    accent: "#6A4FC9",
    app: "yttv",
  },
  {
    league: "mlb",
    team: "bal",
    abbr: "BAL",
    name: "Baltimore Orioles",
    short: "Orioles",
    accent: "#DF4601",
    app: "yttv",
  },
];
