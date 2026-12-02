export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type Remote = "up" | "down" | "left" | "right" | "back" | "red" | "green" | "yellow" | "blue" | Digit;

const BY_KEY: Record<string, Remote> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Backspace: "back",
  r: "red",
  g: "green",
  y: "yellow",
  b: "blue",
};

// Colour buttons send 403-406 on both Tizen and webOS. Back is 10009 on Tizen, 461 on webOS.
const BY_CODE: Record<number, Remote> = {
  403: "red",
  404: "green",
  405: "yellow",
  406: "blue",
  10009: "back",
  461: "back",
};

// Digits arrive as keyCode 48-57 from the remote's number pad (once registered) and a keyboard.
export function remoteKey(e: { key: string; keyCode: number }): Remote | undefined {
  if (e.keyCode >= 48 && e.keyCode <= 57) return String(e.keyCode - 48) as Digit;
  return BY_KEY[e.key] ?? BY_CODE[e.keyCode];
}
