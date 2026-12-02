import type { ThemeSlug } from "../config";
import type { LogoVariant } from "../scores/view";
import type { PetName } from "../top/pets";
import { type HeroContext, type HeroText, teamHero, weatherHero } from "./hero";
import { wallTime } from "../top/weather";

export interface Theme {
  name: string;
  // Extra Google Fonts families for the display face, appended to Inter.
  fonts: string;
  vars: string;
  // Avatar rotation; empty when the pets are already in the scene.
  pets: PetName[];
  logos: LogoVariant;
  hero: (ctx: HeroContext) => HeroText | undefined;
}

const DARK =
  "--ink:#F3F1EC;--glass:rgba(16,18,28,.42);--glass-line:rgba(255,255,255,.12);--card:rgba(16,18,28,.5);--chip:rgba(255,255,255,.12);";

// Ported from the approved mockups (xom-research/tv-launcher/mockups/gen.py).
export const THEMES: Record<ThemeSlug, Theme> = {
  "queen-city": {
    name: "Queen City",
    fonts: "&family=Big+Shoulders+Display:wght@800",
    vars:
      DARK +
      "--scene-y:-40px;--base:#08090D;--muted:#B9B6AE;--accent:#E3C795;--display:'Big Shoulders Display',sans-serif;--display-w:800;--display-ls:0;--display-tt:uppercase;--av-bg:linear-gradient(160deg,#C9BFAE,#6E6658);--av-rim:#FFF6E4",
    pets: ["kabuki", "melo", "kaia"],
    logos: "500-dark",
    hero: weatherHero,
  },
  "tobacco-road": {
    name: "Tobacco Road",
    fonts: "&family=Graduate",
    vars:
      DARK +
      "--scene-y:-80px;--base:#0A1626;--muted:#AFC3D6;--accent:#8EC1E6;--display:Graduate,serif;--display-w:400;--display-ls:.01em;--display-tt:uppercase;--av-bg:linear-gradient(160deg,#BFD9EE,#6E9EC6);--av-rim:#FFFFFF",
    pets: ["melo", "kaia", "kabuki"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["cbb-153", "cfb-153"]),
  },
  "purple-reign": {
    name: "Purple Reign",
    fonts: "&family=Teko:wght@600",
    vars:
      DARK +
      "--scene-y:-40px;--f1:50%;--f2:72%;--base:#0B0716;--muted:#B9AED6;--accent:#D4AF4F;--display:Teko,sans-serif;--display-w:600;--display-ls:.01em;--display-tt:uppercase;--av-bg:linear-gradient(160deg,#5D3FA0,#2A1A52);--av-rim:#F5D98C",
    pets: ["kaia", "melo", "kabuki"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["nfl-bal"]),
  },
  "buzz-city": {
    name: "Buzz City",
    fonts: "&family=Chakra+Petch:ital,wght@1,700",
    vars:
      DARK +
      "--scene-y:-40px;--base:#0A0818;--muted:#B5B3D6;--accent:#3FD3D0;--display:'Chakra Petch',sans-serif;--display-style:italic;--display-w:700;--display-ls:-.01em;--display-tt:uppercase;--av-bg:linear-gradient(160deg,#2CB9B8,#3C2A7A);--av-rim:#BFFFFA",
    pets: ["kabuki", "kaia", "melo"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["nba-cha"]),
  },
  "camden-yards": {
    name: "Camden Yards",
    fonts: "&family=Yellowtail",
    vars:
      DARK +
      "--scene-y:-90px;--base:#110B0A;--muted:#D9C2AE;--accent:#F2853A;--display:Yellowtail,cursive;--display-w:400;--display-ls:0;--display-tt:none;--av-bg:linear-gradient(160deg,#F6C07E,#C8623A);--av-rim:#FFF1D2",
    pets: ["melo", "kabuki", "kaia"],
    logos: "500-dark",
    hero: (ctx) => teamHero(ctx, ["mlb-bal"]),
  },
  careena: {
    name: "Careena",
    fonts: "&family=Shrikhand",
    vars:
      DARK +
      "--f1:68%;--f2:86%;--base:#24111B;--muted:#E6C3CC;--accent:#F4A7B9;--display:Shrikhand,cursive;--display-w:400;--display-ls:0;--display-tt:none;--glass:rgba(48,20,34,.42);--card:rgba(48,20,34,.5)",
    pets: [],
    logos: "500-dark",
    hero: () => ({ eyebrow: "For Careena", title: "A cozy night in", meta: ["Pick up where you left off on Hulu"] }),
  },
  "the-crew": {
    name: "The Crew",
    fonts: "&family=Bricolage+Grotesque:opsz,wght@12..96,800",
    vars:
      DARK +
      "--f1:70%;--f2:88%;--base:#140D08;--muted:#E2C6A6;--accent:#F6B65E;--display:'Bricolage Grotesque',sans-serif;--display-w:800;--display-ls:-.02em;--display-tt:none;--glass:rgba(32,20,12,.4);--card:rgba(32,20,12,.5)",
    pets: [],
    logos: "500-dark",
    hero: ({ weather }) => ({
      eyebrow: "Melo, Kaia and Kabuki",
      title: "The crew's all here",
      meta: ["Golden hour on the deck", ...(weather ? [`Sunset ${wallTime(weather.today.sunset)}`] : [])],
    }),
  },
  "game-day": {
    name: "Game Day",
    fonts: "&family=Barlow+Condensed:wght@700",
    vars:
      DARK +
      "--base:#060A14;--muted:#A9B6CC;--accent:#8EC1E6;--display:'Barlow Condensed',sans-serif;--display-w:700;--display-ls:0;--display-tt:uppercase;--scrim:0%;--av-bg:linear-gradient(160deg,#BFD9EE,#6E9EC6);--av-rim:#FFFFFF",
    pets: ["kaia", "melo"],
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

// The digit for each theme in the 0 picker is its place in CYCLE, from 1.
export const themeForDigit = (d: number): ThemeSlug | undefined => (d >= 1 ? CYCLE[d - 1] : undefined);

export function picker(current: ThemeSlug): string {
  const rows = CYCLE.map((slug, i) => {
    const on = slug === current ? " on" : "";
    return (
      `<li class="pick${on}" style="${THEMES[slug].vars}"><kbd>${i + 1}</kbd>` +
      `<span class="pick-name">${THEMES[slug].name}</span></li>`
    );
  });
  return `<div class="picker" role="dialog" aria-label="Themes"><h2>Themes</h2><ol>${rows.join("")}</ol><p>Press a number, or 0 to close</p></div>`;
}
