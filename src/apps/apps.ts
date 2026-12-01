import type { AppKey } from "../config";
import { MARKS } from "./marks";

const YT_PLAY =
  `<svg viewBox="0 0 24 24" class="play" aria-hidden="true"><rect x="7" y="7" width="10" height="10" fill="#fff"/>` +
  `<path fill="#FF0033" d="${MARKS.youtube}"/></svg>`;

const mark = (name: keyof typeof MARKS, color: string, cls: string) =>
  `<svg viewBox="0 0 24 24" class="mk ${cls}" aria-hidden="true"><path fill="${color}" d="${MARKS[name]}"/></svg>`;

export const APPS: Record<AppKey, { name: string; art: string }> = {
  yttv: { name: "YouTube TV", art: `${YT_PLAY}<span class="wt dark">YouTube TV</span>` },
  appletv: { name: "Apple TV", art: mark("appletv", "#F5F5F7", "w-apple") },
  netflix: { name: "Netflix", art: mark("netflix", "#E50914", "w-netflix") },
  hulu: { name: "Hulu", art: mark("hulu", "#0B0C0F", "w-hulu") },
  max: { name: "HBO Max", art: `<span class="hbo">HBO</span>${mark("hbomax", "#F5F5F7", "w-max")}` },
  prime: { name: "Prime Video", art: mark("primevideo", "#F5F5F7", "w-prime") },
  youtube: { name: "YouTube", art: `<span class="row">${YT_PLAY}<span class="wt">YouTube</span></span>` },
  mlb: { name: "MLB", art: mark("mlb", "#F5F5F7", "w-mlb") },
};

export function appRow(keys: AppKey[]): string {
  const tiles = keys.map(
    (key) =>
      `<li><button type="button" class="tile t-${key}" data-focus data-app="${key}">` +
      `<span class="tile-in">${APPS[key].art}</span><span class="tile-name">${APPS[key].name}</span></button></li>`,
  );
  return `<ul class="apps" data-row aria-label="Apps">${tiles.join("")}</ul>`;
}
