import type { AppKey } from "../config";

export interface Platform {
  launch(app: AppKey): void;
}

const browser: Platform = {
  launch(app) {
    console.info(`launch ${app}`);
  },
};

// Tizen (window.tizen, tizen.application.launch) and webOS (luna applicationManager) adapters
// slot in here once the on-TV spikes confirm app ids and launch calls (PLAN pieces 1, 1b, 8).
export const platform: Platform = browser;
