import { GREETING, type Tv } from "../config";
import { formatDate, formatTime } from "./clock";
import { CROP, type PetContext, type PetName, petAt, ROTATE_MS } from "./pets";
import { icon, loadWeather, type Weather } from "./weather";

export function topBar(tv: Tv): string {
  return (
    `<header class="top"><div class="greet"><span class="avatar" role="img"></span>` +
    `<div><p class="hello">${GREETING}</p><p class="room">${tv.room}</p><p class="say" aria-live="polite"></p></div></div>` +
    `<div class="status"><span class="cluster" hidden></span><span class="vr" hidden></span>` +
    `<span class="date"></span><span class="vr"></span><span class="clock"></span></div></header>`
  );
}

export function startClock(root: HTMLElement) {
  const tick = () => {
    const now = Date.now();
    (root.querySelector(".date") as HTMLElement).textContent = formatDate(now);
    (root.querySelector(".clock") as HTMLElement).textContent = formatTime(now);
    setTimeout(tick, 60_000 - (now % 60_000));
  };
  tick();
}

export function startWeather(root: HTMLElement, onWeather: (w: Weather) => void) {
  const cluster = root.querySelector(".status .cluster") as HTMLElement;
  const refresh = async () => {
    try {
      const w = await loadWeather();
      cluster.innerHTML = `${icon(w)}<b>${w.temp}&deg;</b><span>Charlotte</span>`;
      cluster.hidden = false;
      onWeather(w);
    } catch (err) {
      // Keep the last reading on screen; with none yet the cluster just stays hidden.
      console.warn(err);
    }
    (cluster.nextElementSibling as HTMLElement).hidden = cluster.hidden;
    setTimeout(refresh, 15 * 60_000);
  };
  refresh();
}

let petTimer = 0;

// Shows the pet due now and schedules the next; calling it again (new theme) restarts the rotation.
// context is read at every turn, so lines follow the weather and the scores as they change.
export function showPets(root: HTMLElement, order: PetName[], context: () => PetContext) {
  clearTimeout(petTimer);
  const greet = root.querySelector(".greet") as HTMLElement;
  const avatar = root.querySelector(".avatar") as HTMLElement;
  const say = root.querySelector(".say") as HTMLElement;
  greet.classList.toggle("no-pet", !order.length);
  if (!order.length) return;
  const now = Date.now();
  const due = petAt(now, order, context());
  avatar.setAttribute("aria-label", due.pet[0]?.toUpperCase() + due.pet.slice(1));
  avatar.innerHTML = `<svg class="pet-${due.pet}" viewBox="${CROP[due.pet]}" style="--rim:var(--av-rim)"><use href="#${due.pet}" width="200" height="200"/></svg>`;
  say.textContent = due.line;
  for (const el of [avatar, say]) {
    el.classList.remove("swap");
    void el.offsetWidth; // restart the fade-in animation
    el.classList.add("swap");
  }
  petTimer = window.setTimeout(() => showPets(root, order, context), ROTATE_MS - (now % ROTATE_MS));
}
