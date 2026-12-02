import { type AppInfo, type InstalledApp, userApps } from "../apps/installed";
import type { AppKey } from "../config";

export interface Platform {
  launch(app: AppKey): void;
  launchId(id: string): void;
  listApps(): Promise<InstalledApp[]>;
}

type TizenError = { message: string };

interface TizenApi {
  application: {
    launch(id: string, ok?: () => void, err?: (e: TizenError) => void): void;
    getAppsInfo(ok: (infos: AppInfo[]) => void, err?: (e: TizenError) => void): void;
  };
  tvinputdevice: { registerKeyBatch(keys: string[]): void };
}

declare global {
  interface Window {
    tizen?: TizenApi;
  }
}

// Read off the bedroom Samsung with tizen.application.getAppsInfo (PLAN piece 1).
const TIZEN_IDS: Record<AppKey, string> = {
  yttv: "PvWgqxV3Xa.YouTubeTV",
  netflix: "org.tizen.netflix-app",
  hulu: "LBUAQX1exg.Hulu",
  appletv: "com.samsung.tv.aria-video",
};

function tizenPlatform(tizen: TizenApi): Platform {
  // Colour and number keys only reach the page once registered; arrows, OK and Back always do.
  tizen.tvinputdevice.registerKeyBatch([
    "ColorF0Red",
    "ColorF1Green",
    "ColorF2Yellow",
    "ColorF3Blue",
    ...Array.from({ length: 10 }, (_, i) => String(i)),
  ]);
  const launchId = (id: string) =>
    tizen.application.launch(id, undefined, (e) => console.error(`launch ${id}: ${e.message}`));
  return {
    launch: (app) => launchId(TIZEN_IDS[app]),
    launchId,
    listApps: () =>
      new Promise((resolve, reject) =>
        tizen.application.getAppsInfo(
          (infos) => resolve(userApps(infos)),
          (e) => reject(new Error(e.message)),
        ),
      ),
  };
}

const swatch = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" rx="2" fill="${color}"/></svg>`)}`;

// Enough for npm run dev to show the grid; the missing icon exercises the name-only fallback.
const FAKE_APPS: InstalledApp[] = [
  { id: "com.samsung.tv.aria-video", name: "Apple TV", icon: swatch("#8e8e93") },
  { id: "MCmYXNxgcu.DisneyPlus", name: "Disney+", icon: swatch("#113ccf") },
  { id: "LBUAQX1exg.Hulu", name: "Hulu", icon: swatch("#1ce783") },
  { id: "org.tizen.netflix-app", name: "Netflix", icon: swatch("#e50914") },
  { id: "gzcc4LRFBF.Peacock", name: "Peacock", icon: "/missing-icon.png" },
  { id: "org.tizen.primevideo", name: "Prime Video", icon: swatch("#00a8e1") },
  { id: "9Ur5IzDKqV.TizenYouTube", name: "YouTube", icon: swatch("#ff0033") },
  { id: "PvWgqxV3Xa.YouTubeTV", name: "YouTube TV", icon: "" },
];

const browser: Platform = {
  launch: (app) => console.info(`launch ${app}`),
  launchId: (id) => console.info(`launch ${id}`),
  listApps: async () => FAKE_APPS,
};

export const platform: Platform = window.tizen ? tizenPlatform(window.tizen) : browser;
