import { esc } from "../html";

export interface AppInfo {
  id: string;
  name: string;
  iconPath: string;
  show: boolean;
}

export interface InstalledApp {
  id: string;
  name: string;
  icon: string;
}

// Real apps that live under the system prefixes the filter otherwise drops.
const KEEP = new Set(["org.tizen.netflix-app", "org.tizen.primevideo", "com.samsung.tv.aria-video"]);
const JUNK = /test|service|engine|dummy/i;

// getAppsInfo also returns firmware services, engines and test suites; keep what a person would open.
export function userApps(infos: AppInfo[]): InstalledApp[] {
  return infos
    .filter((a) => {
      if (KEEP.has(a.id)) return true;
      if (!a.show || !a.id.includes(".")) return false;
      if (a.id.startsWith("org.tizen.") || a.id.startsWith("com.samsung.tv.")) return false;
      return !JUNK.test(a.id) && !JUNK.test(a.name);
    })
    .map((a) => ({ id: a.id, name: a.name, icon: a.iconPath }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const COLS = 6;

export function allAppsGrid(apps: InstalledApp[] | undefined): string {
  let body = `<p class="all-note">Loading apps</p>`;
  if (apps?.length === 0) body = `<p class="all-note">No apps found</p>`;
  if (apps?.length) {
    const rows = [];
    for (let i = 0; i < apps.length; i += COLS) {
      const tiles = apps
        .slice(i, i + COLS)
        .map(
          (a) =>
            `<li><button type="button" class="app" data-focus data-launch="${esc(a.id)}" data-name="${esc(a.name)}">` +
            (a.icon ? `<span class="app-icon"><img src="${esc(a.icon)}" alt=""></span>` : "") +
            `<span class="app-name">${esc(a.name)}</span></button></li>`,
        );
      rows.push(`<ul class="all-row" data-row>${tiles.join("")}</ul>`);
    }
    body = `<div class="all-grid">${rows.join("")}</div>`;
  }
  return `<div class="all-apps" role="dialog" aria-label="All apps"><h2>All Apps</h2>${body}<p class="all-hint">Back to close</p></div>`;
}
