import type { AppKey } from "../config";
import { MARKS } from "./marks";

const YT_PLAY =
  `<svg viewBox="0 0 24 24" class="play" aria-hidden="true"><rect x="7" y="7" width="10" height="10" fill="#fff"/>` +
  `<path fill="#FF0033" d="${MARKS.youtube}"/></svg>`;

const mark = (name: keyof typeof MARKS, color: string, cls: string) =>
  `<svg viewBox="0 0 24 24" class="mk ${cls}" aria-hidden="true"><path fill="${color}" d="${MARKS[name]}"/></svg>`;

const GRID =
  `<svg viewBox="0 0 24 24" class="grid" aria-hidden="true" fill="currentColor">` +
  [3, 10, 17].flatMap((y) => [3, 10, 17].map((x) => `<rect x="${x}" y="${y}" width="4" height="4" rx="1"/>`)).join("") +
  `</svg>`;

export const APPS: Record<AppKey, { name: string; art: string }> = {
  yttv: { name: "YouTube TV", art: `${YT_PLAY}<span class="wt dark">YouTube TV</span>` },
  appletv: { name: "Apple TV", art: mark("appletv", "#F5F5F7", "w-apple") },
  netflix: { name: "Netflix", art: mark("netflix", "#E50914", "w-netflix") },
  hulu: { name: "Hulu", art: mark("hulu", "#0B0C0F", "w-hulu") },
};

export function appRow(keys: AppKey[]): string {
  const tiles = keys.map(
    (key) =>
      `<li><button type="button" class="tile t-${key}" data-focus data-app="${key}">` +
      `<span class="tile-in">${APPS[key].art}</span><span class="tile-name">${APPS[key].name}</span></button></li>`,
  );
  tiles.push(
    `<li><button type="button" class="tile t-all" data-focus data-all-apps>` +
      `<span class="tile-in">${GRID}<span class="all-label">All Apps</span></span></button></li>`,
  );
  return `<ul class="apps" data-row aria-label="Apps">${tiles.join("")}</ul>`;
}
