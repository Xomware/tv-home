import { describe, expect, it } from "vitest";
import { remoteKey } from "./keys";

describe("remoteKey", () => {
  it("maps laptop stand-ins", () => {
    expect(remoteKey({ key: "ArrowLeft", keyCode: 37 })).toBe("left");
    expect(remoteKey({ key: "Backspace", keyCode: 8 })).toBe("back");
    expect(remoteKey({ key: "3", keyCode: 51 })).toBe("yellow");
  });

  it("maps TV remote key codes", () => {
    expect(remoteKey({ key: "ColorF0Red", keyCode: 403 })).toBe("red");
    expect(remoteKey({ key: "XF86Back", keyCode: 10009 })).toBe("back");
    expect(remoteKey({ key: "GoBack", keyCode: 461 })).toBe("back");
  });

  it("ignores everything else", () => {
    expect(remoteKey({ key: "a", keyCode: 65 })).toBeUndefined();
  });
});
