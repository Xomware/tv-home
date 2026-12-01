import type { Ambience } from "../ambience/ambience";

export type PetName = "melo" | "kaia" | "kabuki";

// Head-and-shoulders crop of each 200x200 pet symbol for the round avatar.
export const CROP: Record<PetName, string> = { melo: "34 14 140 140", kaia: "38 22 120 120", kabuki: "38 22 120 120" };

export const ROTATE_MS = 30_000;

export interface PetContext {
  ambience?: Ambience;
  // A pinned team is playing right now; unc says which way Carolina's game is going.
  live?: boolean;
  unc?: "up" | "down";
}

// Kabuki: older, dry, a little grumpy. Melo: sweet, shy, hopeful. Kaia: loud and chaotic.
const LINES: Record<PetName, string[]> = {
  kabuki: [
    "Kabuki allows you to enter.",
    "Kabuki is judging your show choice.",
    "Kabuki would like Careena back on the couch.",
    "Kabuki has seen this one.",
    "Kabuki was here first.",
    "Kabuki tolerates the dog. Barely.",
    "Kabuki says keep it down.",
    "Kabuki is not impressed.",
  ],
  melo: [
    "Melo brought you his ball.",
    "Melo is doing the eyes.",
    "Melo thinks it's fetch o'clock.",
    "Melo saved you a spot.",
    "Melo is a very good boy.",
    "Melo is waiting by the door, just in case.",
    "Melo dropped the ball. On purpose.",
    "Melo is so happy you're home.",
  ],
  kaia: [
    "Kaia is screaming. No reason.",
    "Kaia knocked the remote off. Again.",
    "Kaia demands snuggles NOW.",
    "Kaia has the zoomies.",
    "Kaia is on the counter. She knows.",
    "Kaia wants your lap. Immediately.",
    "Kaia saved you a seat. She is in it.",
    "Kaia heard a noise. It was Kaia.",
  ],
};

// Lines that only make sense right now: the time, the weather, the day, the game.
function situational(pet: PetName, ctx: PetContext): string[] {
  const { timeOfDay, weather, holiday } = ctx.ambience ?? {};
  const wet = weather === "rain" || weather === "storm";
  const fireworks = holiday === "july4" || holiday === "newyear";
  const lines: Record<PetName, [boolean, string][]> = {
    kabuki: [
      [wet, "Kabuki has filed a complaint about the rain."],
      [weather === "snow", "Kabuki is staying in. Obviously."],
      [timeOfDay === "dawn", "Kabuki would like breakfast. Now."],
      [timeOfDay === "night", "Kabuki says it's past your bedtime."],
      [holiday === "christmas", "Kabuki will not be wearing the sweater."],
      [ctx.live === true, "Kabuki does not care who is winning."],
    ],
    melo: [
      [ctx.unc === "down", "Melo is nervous. UNC is down."],
      [ctx.unc === "down", "Melo can't watch. Tell him when UNC scores."],
      [ctx.unc === "up", "Melo thinks UNC has this."],
      [timeOfDay === "dawn", "Melo says good morning with his whole tail."],
      [weather === "snow", "Melo wants to go play in the snow."],
      [wet, "Melo is going to need a towel."],
      [fireworks, "Melo is not a fan of the fireworks."],
      [holiday === "thanksgiving", "Melo is hoping for turkey."],
    ],
    kaia: [
      [ctx.live === true, "Kaia is watching too."],
      [timeOfDay === "night", "Kaia has 3 AM zoomies on the calendar."],
      [weather === "storm", "Kaia is under the bed until further notice."],
      [holiday === "christmas", "Kaia vs. the Christmas tree. Kaia is winning."],
      [holiday === "halloween", "Kaia is the scariest thing in this house."],
      [holiday === "valentines", "Kaia loves you. Loudly."],
    ],
  };
  return lines[pet].flatMap(([when, line]) => (when ? [line] : []));
}

// Derived from the clock rather than a counter so both TVs agree and a reload keeps its place.
// Each pet's turns alternate between something situational (when there is one) and a staple.
export function petAt(t: number, order: PetName[], ctx: PetContext = {}): { pet: PetName; line: string } {
  const n = Math.floor(t / ROTATE_MS);
  const pet = order[n % order.length] ?? "melo";
  const turn = Math.floor(n / order.length);
  const now = situational(pet, ctx);
  const pool = now.length && turn % 2 === 0 ? now : LINES[pet];
  const k = now.length ? Math.floor(turn / 2) : turn;
  return { pet, line: pool[k % pool.length] ?? "" };
}
