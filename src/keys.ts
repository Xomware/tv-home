export type Remote = "up" | "down" | "left" | "right" | "back" | "red" | "green" | "yellow" | "blue";

const BY_KEY: Record<string, Remote> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Backspace: "back",
  "1": "red",
  "2": "green",
  "3": "yellow",
  "4": "blue",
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

export function remoteKey(e: { key: string; keyCode: number }): Remote | undefined {
  return BY_KEY[e.key] ?? BY_CODE[e.keyCode];
}
