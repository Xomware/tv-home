import { TIME_ZONE, type ThemeSlug } from "../config";
import type { LogoVariant } from "../scores/view";
import type { PetName } from "../top/pets";
import { type HeroContext, type HeroText, teamHero, teamsSummary, weatherHero } from "./hero";
import { wallTime } from "../top/weather";

export interface Theme {
  name: string;
  // Extra Google Fonts families for the display face, appended to Inter.
  fonts: string;
  vars: string;
  // Avatar rotation; empty when the pets are already in the scene.
  pets: PetName[];
  line?: string;
  logos: LogoVariant;
  hero: (ctx: HeroContext) => HeroText | undefined;
}

const DARK =
  "--ink:#F3F1EC;--glass:rgba(16,18,28,.42);--glass-line:rgba(255,255,255,.12);--card:rgba(16,18,28,.5);--chip:rgba(255,255,255,.12);";

const weekday = (now: number) => new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long" }).format(now);

// Ported from the approved mockups (xom-research/tv-launcher/mockups/gen.py).
export const THEMES: Record<ThemeSlug, Theme> = {
  "queen-city": {
    name: "Queen City",
    fonts: "&family=Instrument+Serif",
    vars:
      DARK +
      "--scene-y:-40px;--base:#08090D;--muted:#B9B6AE;--accent:#E3C795;--display:'Instrument Serif',serif;--display-w:400;--display-ls:0;--av-bg:linear-gradient(160deg,#C9BFAE,#6E6658);--av-rim:#FFF6E4",
    pets: ["kabuki", "melo", "kaia"],
    logos: "500-dark",
    hero: weatherHero,
  },
  "tobacco-road": {
    name: "Tobacco Road",
    fonts: "&family=Fraunces:opsz,wght@9..144,600",
    vars:
      DARK +
      "--scene-y:-80px;--base:#0A1626;--muted:#AFC3D6;--accent:#8EC1E6;--display:Fraunces,serif;--display-ls:-.01em;--av-bg:linear-gradient(160deg,#BFD9EE,#6E9EC6);--av-rim:#FFFFFF",
    pets: ["melo", "kaia", "kabuki"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["cbb-153", "cfb-153"]),
  },
  "purple-reign": {
    name: "Purple Reign",
    fonts: "&family=Inter+Tight:wght@700",
    vars:
      DARK +
      "--scene-y:-40px;--f1:50%;--f2:72%;--base:#0B0716;--muted:#B9AED6;--accent:#D4AF4F;--display:'Inter Tight',sans-serif;--display-w:700;--display-ls:-.03em;--av-bg:linear-gradient(160deg,#5D3FA0,#2A1A52);--av-rim:#F5D98C",
    pets: ["kaia", "melo", "kabuki"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["nfl-bal"]),
  },
  "buzz-city": {
    name: "Buzz City",
    fonts: "&family=Sora:wght@600",
    vars:
      DARK +
      "--scene-y:-40px;--base:#0A0818;--muted:#B5B3D6;--accent:#3FD3D0;--display:Sora,sans-serif;--display-ls:-.03em;--av-bg:linear-gradient(160deg,#2CB9B8,#3C2A7A);--av-rim:#BFFFFA",
    pets: ["kabuki", "kaia", "melo"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["nba-cha"]),
  },
  "camden-yards": {
    name: "Camden Yards",
    fonts: "&family=DM+Serif+Display",
    vars:
      DARK +
      "--scene-y:-90px;--base:#110B0A;--muted:#D9C2AE;--accent:#F2853A;--display:'DM Serif Display',serif;--display-w:400;--display-ls:0;--av-bg:linear-gradient(160deg,#F6C07E,#C8623A);--av-rim:#FFF1D2",
    pets: ["melo", "kabuki", "kaia"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["mlb-bal"]),
  },
  careena: {
    name: "Careena",
    fonts: "&family=Playfair+Display:ital,wght@1,500",
    vars:
      DARK +
      "--f1:68%;--f2:86%;--base:#24111B;--muted:#E6C3CC;--accent:#F4A7B9;--display:'Playfair Display',serif;--display-w:500;--display-ls:-.01em;--glass:rgba(48,20,34,.42);--card:rgba(48,20,34,.5)",
    pets: [],
    logos: "500-dark",
    hero: () => ({ eyebrow: "For Careena", title: "A cozy night in", meta: ["Pick up where you left off on Hulu"] }),
  },
  "the-crew": {
    name: "The Crew",
    fonts: "&family=Fraunces:opsz,wght@9..144,600",
    vars:
      DARK +
      "--f1:70%;--f2:88%;--base:#140D08;--muted:#E2C6A6;--accent:#F6B65E;--display:Fraunces,serif;--display-ls:-.01em;--glass:rgba(32,20,12,.4);--card:rgba(32,20,12,.5)",
    pets: [],
    logos: "500-dark",
    hero: ({ weather }) => ({
      eyebrow: "Melo, Kaia and Kabuki",
      title: "The crew's all here",
      meta: ["Golden hour on the deck", ...(weather ? [`Sunset ${wallTime(weather.today.sunset)}`] : [])],
    }),
  },
  "sunday-funnies": {
    name: "Sunday Funnies",
    fonts: "&family=Kalam:wght@700",
    vars: "--base:#F2EBDA;--ink:#1D1B18;--muted:#5A534A;--accent:#C8321F;--glass:#FBF7EC;--glass-line:#1D1B18;--card:#FBF7EC;--chip:#EDE4CF;--display:Kalam,cursive;--display-w:700;--display-ls:0;--av-bg:#F7D774;--av-rim:#FFFFFF;--scrim:0%",
    pets: ["melo", "kaia", "kabuki"],
    logos: "500",
    hero: (ctx) => ({ eyebrow: "The funny pages", title: `A lazy ${weekday(ctx.now)}`, meta: teamsSummary(ctx) }),
  },
  "game-day": {
    name: "Game Day",
    fonts: "",
    vars:
      DARK +
      "--base:#060A14;--muted:#A9B6CC;--accent:#8EC1E6;--display:Inter,sans-serif;--scrim:0%;--av-bg:linear-gradient(160deg,#BFD9EE,#6E9EC6);--av-rim:#FFFFFF",
    pets: ["kaia"],
    line: "Kaia is watching too",
    logos: "500-dark",
    hero: () => undefined,
  },
};

// Order the colour buttons step through. Game Day only appears on its own, when a pinned team is live.
export const CYCLE: ThemeSlug[] = [
  "queen-city",
  "tobacco-road",
  "purple-reign",
  "buzz-city",
  "camden-yards",
  "careena",
  "the-crew",
  "sunday-funnies",
];

export function step(slug: ThemeSlug, dir: 1 | -1): ThemeSlug {
  const i = CYCLE.indexOf(slug);
  return CYCLE[(i + dir + CYCLE.length) % CYCLE.length] ?? "queen-city";
}

const storageKey = (tvId: string) => `tv-home:theme:${tvId}`;

export function savedTheme(store: Pick<Storage, "getItem">, tvId: string, fallback: ThemeSlug): ThemeSlug {
  const slug = store.getItem(storageKey(tvId));
  return CYCLE.find((s) => s === slug) ?? fallback;
}

export function saveTheme(store: Pick<Storage, "setItem">, tvId: string, slug: ThemeSlug) {
  store.setItem(storageKey(tvId), slug);
}
