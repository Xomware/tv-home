export type AppKey = "yttv" | "appletv" | "netflix" | "hulu" | "max" | "prime" | "youtube" | "mlb";

export type ThemeSlug =
  | "queen-city"
  | "tobacco-road"
  | "purple-reign"
  | "buzz-city"
  | "camden-yards"
  | "careena"
  | "sunday-funnies"
  | "the-crew"
  | "game-day";

export interface Tv {
  id: string;
  brand: "samsung" | "lg";
  room: string;
  apps: AppKey[];
  theme: ThemeSlug;
}

// Both TVs are in Charlotte; game times and "today" are computed here, not in the browser's zone.
export const TIME_ZONE = "America/New_York";

export const GREETING = "Welcome to Dom + Careena's";

const APPS: AppKey[] = ["yttv", "appletv", "netflix", "hulu", "max", "prime", "youtube", "mlb"];

const LIVING_ROOM: Tv = { id: "living-room", brand: "samsung", room: "Living Room", apps: APPS, theme: "queen-city" };
const DECK: Tv = { id: "deck", brand: "lg", room: "Deck", apps: APPS, theme: "queen-city" };

export const TVS: Record<string, Tv> = { [LIVING_ROOM.id]: LIVING_ROOM, [DECK.id]: DECK };

// Until each TV's package sets its own id, the query string picks it: ?tv=deck.
export function tvFromQuery(search: string): Tv {
  return TVS[new URLSearchParams(search).get("tv") ?? ""] ?? LIVING_ROOM;
}
