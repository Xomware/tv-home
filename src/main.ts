import "./styles.css";
import "./apps/apps.css";
import { appRow } from "./apps/apps";
import type { AppKey } from "./config";
import { GREETING, tvFromQuery } from "./config";
import { focusFirst, moveFocus } from "./focus";
import { remoteKey } from "./keys";
import { platform } from "./platform/platform";

const stage = document.querySelector("#stage") as HTMLElement;
const tv = tvFromQuery(location.search);

// The layout is a fixed 1920x1080 TV frame; in a desktop browser, letterbox it to fit.
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  const x = (innerWidth - 1920 * s) / 2;
  const y = (innerHeight - 1080 * s) / 2;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
}
addEventListener("resize", fit);
fit();

stage.innerHTML =
  `<header class="top"><div class="greet"><p class="hello">${GREETING}</p><p class="room">${tv.room}</p></div></header>` +
  appRow(tv.apps);

stage.addEventListener("click", (e) => {
  const app = (e.target as HTMLElement).closest<HTMLElement>("[data-app]")?.dataset.app;
  if (app) platform.launch(app as AppKey);
});

addEventListener("keydown", (e) => {
  const key = remoteKey(e);
  if (!key) return;
  e.preventDefault();
  if (key === "up" || key === "down" || key === "left" || key === "right") moveFocus(stage, key);
});

focusFirst(stage);
