import type { MemoryMood } from "@/types/memory";

export const memoryMoods: readonly MemoryMood[] = [
  "calm",
  "joyful",
  "nostalgic",
  "moved",
  "grateful",
];

export const memoryMoodLabels: Record<MemoryMood, string> = {
  calm: "Tranquilos",
  joyful: "Alegres",
  nostalgic: "Nostálgicos",
  moved: "Emocionados",
  grateful: "Agradecidos",
};

export const MAX_COMPANIONS = 6;
export const MAX_COMPANION_LENGTH = 40;

export function isMemoryMood(value: unknown): value is MemoryMood {
  return typeof value === "string" && (memoryMoods as readonly string[]).includes(value);
}

/**
 * Splits what the form's "con quién" field holds (commas, semicolons or line
 * breaks) into names. Blank entries and repeats, ignoring case, are dropped.
 */
export function parseCompanions(raw: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];

  for (const part of raw.split(/[,;\n]/)) {
    const name = part.trim().replace(/\s+/g, " ");

    if (!name) {
      continue;
    }

    const key = name.toLocaleLowerCase("es");

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    names.push(name);
  }

  return names;
}

/** Joins names for display: "Ana, Luis y Marta". */
export function formatCompanions(names: readonly string[]): string {
  if (names.length <= 1) {
    return names.join("");
  }

  return `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}
