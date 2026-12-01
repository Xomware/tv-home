import { describe, expect, it } from "vitest";
import { tvFromQuery } from "./config";

describe("tvFromQuery", () => {
  it("picks the deck TV from ?tv=deck", () => {
    expect(tvFromQuery("?tv=deck")).toMatchObject({ brand: "lg", room: "Deck" });
  });

  it("falls back to the living room for a missing or unknown id", () => {
    expect(tvFromQuery("").id).toBe("living-room");
    expect(tvFromQuery("?tv=garage").id).toBe("living-room");
  });
});
