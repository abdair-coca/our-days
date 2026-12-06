import { describe, expect, it } from "vitest";

import { formatCompanions, isMemoryMood, parseCompanions } from "./details";

describe("parseCompanions", () => {
  it("splits on commas, semicolons and line breaks", () => {
    expect(parseCompanions("Abdair, Alizon; la abuela\nMarta")).toEqual([
      "Abdair",
      "Alizon",
      "la abuela",
      "Marta",
    ]);
  });

  it("drops blanks, extra spaces and repeats that differ only in case", () => {
    expect(parseCompanions("  Abdair ,, abdair  ,  Alizon   Ruiz ,")).toEqual([
      "Abdair",
      "Alizon Ruiz",
    ]);
  });

  it("returns nothing for an empty field", () => {
    expect(parseCompanions("   ")).toEqual([]);
  });
});

describe("formatCompanions", () => {
  it("reads naturally in Spanish", () => {
    expect(formatCompanions([])).toBe("");
    expect(formatCompanions(["Ana"])).toBe("Ana");
    expect(formatCompanions(["Ana", "Luis"])).toBe("Ana y Luis");
    expect(formatCompanions(["Ana", "Luis", "Marta"])).toBe("Ana, Luis y Marta");
  });
});

describe("isMemoryMood", () => {
  it("accepts only the known keys", () => {
    expect(isMemoryMood("nostalgic")).toBe(true);
    expect(isMemoryMood("happy")).toBe(false);
    expect(isMemoryMood("")).toBe(false);
    expect(isMemoryMood(undefined)).toBe(false);
  });
});
