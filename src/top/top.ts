import { GREETING, type Tv } from "../config";
import { formatDate, formatTime } from "./clock";
import { icon, loadWeather, type Weather } from "./weather";

export function topBar(tv: Tv): string {
  return (
    `<header class="top"><div class="greet"><p class="hello">${GREETING}</p><p class="room">${tv.room}</p></div>` +
    `<p class="status"><span class="clock"></span><span class="when"></span><span class="cluster" hidden></span></p></header>`
  );
}

export function startClock(root: HTMLElement) {
  const tick = () => {
    const now = Date.now();
    const [hm, ampm] = formatTime(now).split(" ");
    (root.querySelector(".clock") as HTMLElement).textContent = hm ?? "";
    (root.querySelector(".when") as HTMLElement).textContent = `${ampm} · ${formatDate(now)}`;
    setTimeout(tick, 60_000 - (now % 60_000));
  };
  tick();
}

export function startWeather(root: HTMLElement, onWeather: (w: Weather) => void) {
  const cluster = root.querySelector(".status .cluster") as HTMLElement;
  const refresh = async () => {
    try {
      const w = await loadWeather();
      cluster.innerHTML = `&nbsp;·&nbsp;${icon(w)}${w.temp}&deg;`;
      cluster.hidden = false;
      onWeather(w);
    } catch (err) {
      // Keep the last reading on screen; with none yet the cluster just stays hidden.
      console.warn(err);
    }
    setTimeout(refresh, 15 * 60_000);
  };
  refresh();
}
