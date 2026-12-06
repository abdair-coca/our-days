import { describe, expect, it } from "vitest";

import { memoryFormSchema, memoryNoteSchema } from "./memory";

const base = {
  companions: "",
  description: "Una historia suficientemente larga.",
  memoryDate: "2026-08-16",
  mood: "",
  place: "",
  quote: "",
  songArtist: "",
  songTitle: "",
  songUrl: "",
  title: "Recuerdo",
};

function firstIssue(values: Partial<typeof base>) {
  const parsed = memoryFormSchema.safeParse({ ...base, ...values });
  return parsed.success ? null : parsed.error.issues[0];
}

describe("memory story details", () => {
  it("accepts a memory without any detail", () => {
    expect(memoryFormSchema.safeParse(base).success).toBe(true);
  });

  it("accepts up to six companions and rejects a seventh", () => {
    expect(firstIssue({ companions: "a, b, c, d, e, f" })).toBeNull();
    expect(firstIssue({ companions: "a, b, c, d, e, f, g" })?.message).toBe("Añade hasta 6 nombres.");
  });

  it("rejects a companion name longer than 40 characters", () => {
    expect(firstIssue({ companions: "x".repeat(41) })?.message).toBe(
      "Cada nombre puede tener 40 caracteres o menos.",
    );
  });

  it("accepts only known moods, or none", () => {
    expect(firstIssue({ mood: "nostalgic" })).toBeNull();
    expect(firstIssue({ mood: "" })).toBeNull();
    expect(firstIssue({ mood: "happy" })?.message).toBe("Elige un ánimo de la lista.");
  });

  it("limits the place and the quote", () => {
    expect(firstIssue({ place: "x".repeat(121) })?.message).toBe("Usa 120 caracteres o menos.");
    expect(firstIssue({ quote: "x".repeat(281) })?.message).toBe("Usa 280 caracteres o menos.");
  });
});

describe("memory note", () => {
  it("requires text and caps it at 500 characters", () => {
    expect(memoryNoteSchema.safeParse({ body: "   " }).success).toBe(false);
    expect(memoryNoteSchema.safeParse({ body: "Gracias." }).success).toBe(true);
    expect(memoryNoteSchema.safeParse({ body: "x".repeat(501) }).success).toBe(false);
  });
});
