import type { AppKey } from "../config";

export interface Platform {
  launch(app: AppKey): void;
}

interface TizenApi {
  application: { launch(id: string, ok?: () => void, err?: (e: { message: string }) => void): void };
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
  return {
    launch(app) {
      tizen.application.launch(TIZEN_IDS[app], undefined, (e) => console.error(`launch ${app}: ${e.message}`));
    },
  };
}

const browser: Platform = {
  launch(app) {
    console.info(`launch ${app}`);
  },
};

export const platform: Platform = window.tizen ? tizenPlatform(window.tizen) : browser;
