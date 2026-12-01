export type PetName = "melo" | "kaia" | "kabuki";

// Head-and-shoulders crop of each 200x200 pet symbol for the round avatar.
export const CROP: Record<PetName, string> = { melo: "34 14 140 140", kaia: "38 22 120 120", kabuki: "38 22 120 120" };

export const LINES: Record<PetName, string[]> = {
  melo: ["Melo says come on in", "Melo brought the ball"],
  kaia: ["Kaia saved you a seat", "Kaia is watching too"],
  kabuki: ["Kabuki says come on in", "Kabuki says the couch is warm"],
};

export const ROTATE_MS = 30_000;

// Derived from the clock rather than a counter so both TVs agree and a reload keeps its place.
export function petAt(t: number, order: PetName[]): { pet: PetName; line: string } {
  const n = Math.floor(t / ROTATE_MS);
  const pet = order[n % order.length] ?? "melo";
  const lines = LINES[pet];
  return { pet, line: lines[Math.floor(n / order.length) % lines.length] ?? "" };
}
