import { resolveSongLink } from "@/features/music/song-source";
import {
  isMemoryMood,
  MAX_COMPANION_LENGTH,
  MAX_COMPANIONS,
  parseCompanions,
} from "@/features/memories/details";
import { z } from "zod";

export const memoryFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Escribe un título de al menos 2 caracteres.")
      .max(80, "Usa 80 caracteres o menos."),
    memoryDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida."),
    description: z
      .string()
      .trim()
      .min(10, "Cuenta un poco más: usa al menos 10 caracteres.")
      .max(1200, "Usa 1200 caracteres o menos."),
    place: z.string().trim().max(120, "Usa 120 caracteres o menos."),
    companions: z
      .string()
      .trim()
      .max(400, "Usa menos nombres o nombres más cortos."),
    mood: z
      .string()
      .refine(
        (value) => value === "" || isMemoryMood(value),
        "Elige un ánimo de la lista.",
      ),
    quote: z.string().trim().max(280, "Usa 280 caracteres o menos."),
    songTitle: z.string().trim().max(100, "Usa 100 caracteres o menos."),
    songArtist: z.string().trim().max(100, "Usa 100 caracteres o menos."),
    songUrl: z
      .union([
        z.literal(""),
        z.string().trim().url("Usa una URL completa, por ejemplo https://…"),
      ]),
  })
  .superRefine((values, context) => {
    const companions = parseCompanions(values.companions);

    if (companions.length > MAX_COMPANIONS) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Añade hasta ${MAX_COMPANIONS} nombres.`,
        path: ["companions"],
      });
    } else if (companions.some((name) => name.length > MAX_COMPANION_LENGTH)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Cada nombre puede tener ${MAX_COMPANION_LENGTH} caracteres o menos.`,
        path: ["companions"],
      });
    }

    const hasSongFields = Boolean(
      values.songTitle.trim() || values.songArtist.trim() || values.songUrl.trim(),
    );

    if (!hasSongFields) {
      return;
    }

    if (!values.songTitle.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Escribe el nombre de la canción.",
        path: ["songTitle"],
      });
    }

    if (!values.songUrl.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Añade un enlace de Spotify o YouTube Music.",
        path: ["songUrl"],
      });
      return;
    }

    const source = resolveSongLink(values.songUrl);

    if (!source.ok) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Usa un enlace de una canción de Spotify o YouTube Music.",
        path: ["songUrl"],
      });
    }
  });

export const memorySongSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Escribe el nombre de la canción.")
    .max(100, "Usa 100 caracteres o menos."),
  artist: z.string().trim().max(100, "Usa 100 caracteres o menos."),
  url: z
    .string()
    .trim()
    .url("Usa un enlace completo de Spotify o YouTube Music."),
});

export const memoryNoteSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Escribe una nota antes de guardarla.")
    .max(500, "Usa 500 caracteres o menos."),
});

export type MemoryFormValues = z.infer<typeof memoryFormSchema>;
export type MemorySongFormValues = z.infer<typeof memorySongSchema>;
export type MemoryNoteFormValues = z.infer<typeof memoryNoteSchema>;
