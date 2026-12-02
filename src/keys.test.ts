import { describe, expect, it } from "vitest";
import { remoteKey } from "./keys";

describe("remoteKey", () => {
  it("maps laptop stand-ins", () => {
    expect(remoteKey({ key: "ArrowLeft", keyCode: 37 })).toBe("left");
    expect(remoteKey({ key: "Backspace", keyCode: 8 })).toBe("back");
    expect(remoteKey({ key: "y", keyCode: 89 })).toBe("yellow");
  });

  it("maps TV remote key codes", () => {
    expect(remoteKey({ key: "ColorF0Red", keyCode: 403 })).toBe("red");
    expect(remoteKey({ key: "XF86Back", keyCode: 10009 })).toBe("back");
    expect(remoteKey({ key: "GoBack", keyCode: 461 })).toBe("back");
  });

  it("maps digits from the number pad", () => {
    expect(remoteKey({ key: "0", keyCode: 48 })).toBe("0");
    expect(remoteKey({ key: "7", keyCode: 55 })).toBe("7");
  });

  it("ignores everything else", () => {
    expect(remoteKey({ key: "a", keyCode: 65 })).toBeUndefined();
  });
});
