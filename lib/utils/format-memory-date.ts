const memoryDateFormatter = new Intl.DateTimeFormat("es-BO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const memoryWeekdayFormatter = new Intl.DateTimeFormat("es-BO", {
  weekday: "long",
  timeZone: "UTC",
});

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatMemoryDate(value: string): string {
  return memoryDateFormatter.format(new Date(`${value}T12:00:00Z`));
}

const memoryStampFormatter = new Intl.DateTimeFormat("es-BO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** The date split for a postmark: "16", "AGO", "2026". */
export function formatMemoryStamp(value: string): { day: string; month: string; year: string } {
  const parts = memoryStampFormatter.formatToParts(new Date(`${value}T12:00:00Z`));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return {
    day: part("day"),
    month: part("month").replace(/\./g, "").toLocaleUpperCase("es"),
    year: part("year"),
  };
}

export type MemoryMoment = {
  /** Set only when today is the memory's exact anniversary (1 year or more). */
  anniversaryYears: number | null;
  /** Human summary, e.g. "Un domingo, hace 3 años". */
  summary: string;
};

/**
 * Describes when a memory happened relative to `today`, in calendar days
 * (UTC, like the rest of the date formatting in the app).
 */
export function getMemoryMoment(value: string, today: Date = new Date()): MemoryMoment {
  const memory = new Date(`${value}T12:00:00Z`);
  const weekday = memoryWeekdayFormatter.format(memory);
  const base = `Un ${weekday}`;

  const memoryYear = memory.getUTCFullYear();
  const memoryMonth = memory.getUTCMonth();
  const memoryDay = memory.getUTCDate();
  const todayYear = today.getUTCFullYear();
  const todayMonth = today.getUTCMonth();
  const todayDay = today.getUTCDate();

  const days = Math.round(
    (Date.UTC(todayYear, todayMonth, todayDay) - Date.UTC(memoryYear, memoryMonth, memoryDay)) / DAY_MS,
  );

  // Today or a future date gets no "ago" wording.
  if (days <= 0) {
    return { anniversaryYears: null, summary: base };
  }

  let years = todayYear - memoryYear;
  if (todayMonth < memoryMonth || (todayMonth === memoryMonth && todayDay < memoryDay)) {
    years -= 1;
  }

  let months = (todayYear - memoryYear) * 12 + (todayMonth - memoryMonth);
  if (todayDay < memoryDay) {
    months -= 1;
  }

  const isAnniversary = todayMonth === memoryMonth && todayDay === memoryDay && years >= 1;

  let relative: string;
  if (years >= 1) {
    relative = years === 1 ? "hace un año" : `hace ${years} años`;
  } else if (months >= 1) {
    relative = months === 1 ? "hace un mes" : `hace ${months} meses`;
  } else if (days === 1) {
    relative = "ayer";
  } else {
    relative = `hace ${days} días`;
  }

  return {
    anniversaryYears: isAnniversary ? years : null,
    summary: `${base}, ${relative}`,
  };
}
