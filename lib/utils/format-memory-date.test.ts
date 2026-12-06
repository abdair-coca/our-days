import { describe, expect, it } from "vitest";

import { formatMemoryDate, formatMemoryStamp, getMemoryMoment } from "./format-memory-date";

const today = (value: string) => new Date(`${value}T15:00:00Z`);

describe("formatMemoryDate", () => {
  it("formats the calendar day without timezone drift", () => {
    expect(formatMemoryDate("2026-08-16")).toBe("16 de agosto de 2026");
  });
});

describe("formatMemoryStamp", () => {
  it("splits the date for a postmark, in capitals without the abbreviation dot", () => {
    expect(formatMemoryStamp("2026-08-16")).toEqual({ day: "16", month: "AGO", year: "2026" });
    expect(formatMemoryStamp("2024-12-01")).toEqual({ day: "1", month: "DIC", year: "2024" });
  });
});

describe("getMemoryMoment", () => {
  it("names the weekday and says nothing about time when the memory is today", () => {
    expect(getMemoryMoment("2026-08-16", today("2026-08-16"))).toEqual({
      anniversaryYears: null,
      summary: "Un domingo",
    });
  });

  it("uses 'ayer' and day counts for recent memories", () => {
    expect(getMemoryMoment("2026-08-15", today("2026-08-16")).summary).toBe("Un sábado, ayer");
    expect(getMemoryMoment("2026-08-10", today("2026-08-16")).summary).toBe("Un lunes, hace 6 días");
  });

  it("counts whole months, using the singular for one", () => {
    expect(getMemoryMoment("2026-06-10", today("2026-08-16")).summary).toBe("Un miércoles, hace 2 meses");
    expect(getMemoryMoment("2026-07-10", today("2026-08-16")).summary).toBe("Un viernes, hace un mes");
  });

  it("does not count a month before its day has been reached", () => {
    expect(getMemoryMoment("2026-07-20", today("2026-08-16")).summary).toBe("Un lunes, hace 27 días");
    expect(getMemoryMoment("2025-08-17", today("2026-08-16")).summary).toBe("Un domingo, hace 11 meses");
  });

  it("counts years and flags the exact anniversary", () => {
    expect(getMemoryMoment("2023-08-16", today("2026-08-16"))).toEqual({
      anniversaryYears: 3,
      summary: "Un miércoles, hace 3 años",
    });
    expect(getMemoryMoment("2025-08-16", today("2026-08-16"))).toEqual({
      anniversaryYears: 1,
      summary: "Un sábado, hace un año",
    });
  });

  it("flags anniversaries only on the exact day", () => {
    expect(getMemoryMoment("2023-08-16", today("2026-08-17")).anniversaryYears).toBeNull();
    expect(getMemoryMoment("2023-08-16", today("2026-08-16")).anniversaryYears).toBe(3);
  });

  it("does not describe a future memory as past", () => {
    expect(getMemoryMoment("2026-08-20", today("2026-08-16"))).toEqual({
      anniversaryYears: null,
      summary: "Un jueves",
    });
  });
});
