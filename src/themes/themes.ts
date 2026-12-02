import type { ThemeSlug } from "../config";
import type { LogoVariant } from "../scores/view";
import type { PetName } from "../top/pets";

export interface Theme {
  name: string;
  // Extra Google Fonts families for the display face, appended to Barlow.
  fonts: string;
  // Only --base, --muted, --accent, the --display face, --scene-y and --scrim. Components never change shape.
  vars: string;
  // Whose quips take a turn in the headline, in order.
  pets: PetName[];
  logos: LogoVariant;
  // Pinned teams (league-team) whose game leads the headline rotation; empty means whichever is most current.
  lead: string[];
  // A photo replaces the drawn plate and its effects: public/scenes/<slug>.jpg, or for "pair"
  // <slug>-day.jpg and <slug>-night.jpg, crossfaded by the time of day.
  photo?: "one" | "pair";
}

// Ported from the approved mockups (xom-research/tv-launcher/mockups/gen.py). The bottom half of the
// screen is the base colour, so each base is saturated enough to tell the themes apart once the scene fades.
export const THEMES: Record<ThemeSlug, Theme> = {
  "queen-city": {
    name: "Queen City",
    fonts: "&family=Big+Shoulders+Display:wght@800",
    vars: "--scene-y:-40px;--base:#17140F;--muted:#C2B9A8;--accent:#E3C795;--display:'Big Shoulders Display',sans-serif;--display-w:800;--display-ls:0;--display-tt:uppercase",
    pets: ["kabuki", "melo", "kaia"],
    logos: "500-dark",
    photo: "pair",
    lead: [],
  },
  "tobacco-road": {
    name: "Tobacco Road",
    fonts: "&family=Graduate",
    vars: "--scene-y:-10px;--base:#0B1B33;--muted:#AFC3D6;--accent:#8EC1E6;--display:Graduate,serif;--display-w:400;--display-ls:.01em;--display-tt:uppercase",
    pets: ["melo", "kaia", "kabuki"],
    logos: "500-dark",
    photo: "one",
    lead: ["cbb-153", "cfb-153"],
  },
  "purple-reign": {
    name: "Purple Reign",
    fonts: "&family=Teko:wght@600",
    vars: "--scene-y:0px;--base:#1A0F33;--muted:#BCB1DA;--accent:#D4AF4F;--display:Teko,sans-serif;--display-w:600;--display-ls:.01em;--display-tt:uppercase",
    pets: ["kaia", "melo", "kabuki"],
    logos: "500-dark",
    photo: "one",
    lead: ["nfl-bal"],
  },
  "buzz-city": {
    name: "Buzz City",
    fonts: "&family=Chakra+Petch:ital,wght@1,700",
    vars: "--scene-y:0px;--base:#05252B;--muted:#A9CDD0;--accent:#3FD3D0;--display:'Chakra Petch',sans-serif;--display-style:italic;--display-w:700;--display-ls:-.01em;--display-tt:uppercase",
    pets: ["kabuki", "kaia", "melo"],
    logos: "500-dark",
    lead: ["nba-cha"],
  },
  "camden-yards": {
    name: "Camden Yards",
    fonts: "&family=Yellowtail",
    vars: "--scene-y:-90px;--base:#0C1E15;--muted:#C9D6C4;--accent:#F2853A;--display:Yellowtail,cursive;--display-w:400;--display-ls:0;--display-tt:none",
    pets: ["melo", "kabuki", "kaia"],
    logos: "500-dark",
    photo: "pair",
    lead: ["mlb-bal"],
  },
  careena: {
    name: "Careena",
    fonts: "&family=Shrikhand",
    vars: "--base:#2B1222;--muted:#E6C3CC;--accent:#F4A7B9;--display:Shrikhand,cursive;--display-w:400;--display-ls:0;--display-tt:none",
    pets: ["melo", "kaia", "kabuki"],
    logos: "500-dark",
    lead: [],
  },
  "the-crew": {
    name: "The Crew",
    fonts: "&family=Bricolage+Grotesque:opsz,wght@12..96,800",
    vars: "--base:#1F130A;--muted:#E2C6A6;--accent:#F6B65E;--display:'Bricolage Grotesque',sans-serif;--display-w:800;--display-ls:-.02em;--display-tt:none",
    pets: ["kaia", "kabuki", "melo"],
    logos: "500-dark",
    lead: [],
  },
  "game-day": {
    name: "Game Day",
    fonts: "&family=Barlow+Condensed:wght@700",
    vars: "--base:#060A14;--muted:#A9B6CC;--accent:#8EC1E6;--display:'Barlow Condensed',sans-serif;--display-w:700;--display-ls:0;--display-tt:uppercase",
    pets: [],
    logos: "500-dark",
    lead: [],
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
