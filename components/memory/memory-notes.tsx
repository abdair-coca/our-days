"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  addMemoryNoteAction,
  deleteMemoryNoteAction,
} from "@/features/memories/mutations";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "@/components/ui/icons";
import { Textarea } from "@/components/ui/textarea";
import { formatMemoryDate } from "@/lib/utils/format-memory-date";
import type { MemoryNote } from "@/types/memory";

type MemoryNotesProps = {
  memoryId: string;
  notes: readonly MemoryNote[];
};

type Status = { text: string; tone: "error" | "success" };

export function MemoryNotes({ memoryId, notes }: MemoryNotesProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatus(null);

    const formData = new FormData();
    formData.set("body", body);
    const result = await addMemoryNoteAction(memoryId, formData);

    setIsSaving(false);

    if (!result.ok) {
      setStatus({ text: result.message, tone: "error" });
      return;
    }

    setBody("");
    setStatus({ text: result.message, tone: "success" });

    if (result.mode === "supabase") {
      router.refresh();
    }
  }

  async function handleDelete(note: MemoryNote) {
    if (!window.confirm("¿Eliminar tu nota? Esta acción no se puede deshacer.")) {
      return;
    }

    setDeletingId(note.id);
    setStatus(null);
    const result = await deleteMemoryNoteAction(memoryId, note.id);
    setDeletingId(null);

    if (!result.ok) {
      setStatus({ text: result.message, tone: "error" });
      return;
    }

    setStatus({ text: result.message, tone: "success" });

    if (result.mode === "supabase") {
      router.refresh();
    }
  }

  return (
    <section aria-labelledby="notes-title" className="mt-12 sm:mt-16">
      <div className="mb-5">
        <p className="text-xs font-bold tracking-[0.16em] text-olive uppercase">
          Al margen
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold" id="notes-title">
          Lo que cada uno recuerda
        </h2>
      </div>

      {notes.length > 0 ? (
        <ol className="grid gap-4">
          {notes.map((note) => (
            <li key={note.id}>
              <article className="rounded-[var(--radius-card)] border border-border-soft border-l-2 border-l-[var(--rose-paper)] bg-surface-soft/60 p-5 sm:p-6">
                <header className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-base font-semibold text-accent-hover"
                  >
                    {note.authorName.slice(0, 1).toLocaleUpperCase("es")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {note.isMine ? "Tú" : note.authorName}
                    </p>
                    <time
                      className="text-xs text-text-soft"
                      dateTime={note.createdAt}
                    >
                      {formatMemoryDate(note.createdAt.slice(0, 10))}
                    </time>
                  </div>
                  {note.isMine ? (
                    <Button
                      aria-label="Eliminar mi nota"
                      className="p-3 text-error"
                      disabled={deletingId !== null}
                      onClick={() => handleDelete(note)}
                      title="Eliminar mi nota"
                      variant="quiet"
                    >
                      <TrashIcon size={18} />
                    </Button>
                  ) : null}
                </header>
                <p className="mt-4 whitespace-pre-line font-serif text-xl leading-8 text-text">
                  {note.body}
                </p>
              </article>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-[var(--radius-card)] border border-dashed border-border p-5 text-sm leading-6 text-text-soft">
          Todavía no hay notas. Cuéntale a la otra persona qué recuerdas de este día.
        </p>
      )}

      <form aria-busy={isSaving} className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <Textarea
          helpText="Unas líneas bastan. Hasta 500 caracteres."
          id="memory-note"
          label="Tu nota"
          maxLength={500}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Lo que recuerdas de este día…"
          value={body}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            disabled={!body.trim()}
            loading={isSaving}
            loadingLabel="Guardando…"
            type="submit"
          >
            Dejar nota
          </Button>
          {status ? (
            <p
              aria-live="polite"
              className={
                status.tone === "error"
                  ? "text-sm font-semibold text-error"
                  : "text-sm text-text-soft"
              }
              role={status.tone === "error" ? "alert" : "status"}
            >
              {status.text}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
