"use client";

import type { ChangeEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { FieldError, Resolver } from "react-hook-form";
import { useForm, useWatch } from "react-hook-form";

import {
  memoryMoodLabels,
  memoryMoods,
} from "@/features/memories/details";
import {
  createMemoryAction,
  updateMemoryAction,
} from "@/features/memories/mutations";
import { resolveSongLink } from "@/features/music/song-source";
import { processImage } from "@/features/photos/image-processing";
import { photoGuidelines } from "@/features/photos/photo-guidelines";
import { useDemoSubmit } from "@/hooks/use-demo-submit";
import {
  memoryFormSchema,
  type MemoryFormValues,
} from "@/lib/validations/memory";
import type { MemoryPhoto } from "@/types/memory";
import { Button } from "@/components/ui/button";
import {
  useMusicPlayer,
  useTemporaryMusic,
} from "@/components/music/music-player";
import type { MusicTrack } from "@/features/music/library";
import type { SongMetadata } from "@/features/music/song-metadata";
import { SongLinkCard } from "@/components/music/song-link-card";
import { useSongMetadata } from "@/components/music/use-song-metadata";
import { ErrorState, SuccessState } from "@/components/ui/status-panel";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ImagePlusIcon,
  PlayIcon,
  TrashIcon,
  XIcon,
} from "@/components/ui/icons";

type MemoryFormProps = {
  defaultValues?: MemoryFormValues;
  initialPhotos?: readonly MemoryPhoto[];
  memoryId?: string;
  mode: "create" | "edit";
};

type PhotoDraft = {
  byteSize?: number;
  file?: File;
  gradient?: string;
  height?: number;
  id: string;
  mimeType?: string;
  name: string;
  placeholder?: string;
  preview?: string;
  storagePath?: string;
  width?: number;
};

const emptyValues: MemoryFormValues = {
  title: "",
  memoryDate: "",
  description: "",
  companions: "",
  mood: "",
  place: "",
  quote: "",
  songTitle: "",
  songArtist: "",
  songUrl: "",
};

const memoryResolver: Resolver<MemoryFormValues> = async (values) => {
  const parsed = memoryFormSchema.safeParse(values);

  if (parsed.success) {
    return { values: parsed.data, errors: {} };
  }

  const errors: Record<string, FieldError> = {};

  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= { type: "validation", message: issue.message };
  }

  return { values: {}, errors };
};

function createInitialPhotos(
  photos: readonly MemoryPhoto[] = [],
): PhotoDraft[] {
  return photos.map((photo, index) => ({
    byteSize: photo.byteSize,
    gradient: photo.gradient,
    height: photo.height,
    id: photo.id || `initial-${index}`,
    mimeType: photo.mimeType,
    name: photo.alt,
    placeholder: photo.placeholder,
    storagePath: photo.storagePath,
    width: photo.width,
  }));
}

function PhotoPreview({ photo }: { photo: PhotoDraft }) {
  return (
    <div
      aria-label={photo.name}
      className="aspect-[4/3] w-full rounded-[var(--radius-card)] bg-cover bg-center"
      role="img"
      style={{
        backgroundImage: photo.preview
          ? `url(${photo.preview})`
          : photo.gradient,
      }}
    />
  );
}

export function MemoryForm({
  defaultValues,
  initialPhotos = [],
  memoryId,
  mode,
}: MemoryFormProps) {
  const router = useRouter();
  const { refresh: refreshMusic } = useMusicPlayer();
  const demoSubmit = useDemoSubmit();
  const [photos, setPhotos] = useState<PhotoDraft[]>(() =>
    createInitialPhotos(initialPhotos),
  );
  const previewUrls = useRef(new Set<string>());
  const {
    control,
    formState: { errors, isDirty },
    getValues,
    handleSubmit,
    register,
    setValue,
  } = useForm<MemoryFormValues>({
    defaultValues: defaultValues ?? emptyValues,
    resolver: memoryResolver,
  });
  const previewValues = useWatch({ control });
  const isSubmitting = demoSubmit.state === "submitting";
  const [isPreparingPhotos, setIsPreparingPhotos] = useState(false);
  const [songPreviewUrl, setSongPreviewUrl] = useState("");
  const [photoProgress, setPhotoProgress] = useState({
    completed: 0,
    total: 0,
  });
  const [photoError, setPhotoError] = useState("");
  const isBusy = isSubmitting || isPreparingPhotos;
  const songUrlValue = previewValues.songUrl ?? "";
  const isSongPreviewOpen =
    songPreviewUrl === songUrlValue && songUrlValue.length > 0;
  const songSource = songUrlValue.trim() ? resolveSongLink(songUrlValue) : null;
  const previewTrack: MusicTrack | null = songSource?.ok
    ? {
        id: "preview",
        key: "preview:memory-form",
        addedAt: "",
        addedBy: "",
        title: previewValues.songTitle || "Vista previa",
        artist: previewValues.songArtist || "",
        url: songUrlValue,
        source: songSource,
        memoryId: memoryId || "",
        memoryTitle: "Vista previa",
      }
    : null;
  useTemporaryMusic(previewTrack, isSongPreviewOpen);
  const savedSongSource = defaultValues?.songUrl ? resolveSongLink(defaultValues.songUrl) : null;
  const savedSongUrl = savedSongSource?.ok ? savedSongSource.canonicalUrl : undefined;
  const currentSongUrl = songSource?.ok ? songSource.canonicalUrl : undefined;
  const [songLookup, setSongLookup] = useState<{ artworkUrl: string; url: string } | null>(null);
  // Only values we filled ourselves (or empty fields) are replaced by a lookup.
  const autofilled = useRef({ songArtist: "", songTitle: "" });
  const songMetadataStatus = useSongMetadata(songUrlValue, {
    onResolved: (metadata: SongMetadata | null, resolvedUrl: string) => {
      setSongLookup({ artworkUrl: metadata?.artworkUrl ?? "", url: resolvedUrl });
      if (!metadata) return;
      const fill = (field: "songArtist" | "songTitle", value: string) => {
        const current = getValues(field).trim();
        if (!value || (current && current !== autofilled.current[field])) return;
        autofilled.current[field] = value;
        setValue(field, value, { shouldDirty: true, shouldValidate: Boolean(errors[field]) });
      };
      fill("songTitle", metadata.title);
      fill("songArtist", metadata.artist);
    },
    skipUrl: savedSongUrl,
  });
  const songArtworkUrl =
    currentSongUrl && songLookup?.url === currentSongUrl ? songLookup.artworkUrl : undefined;

  useEffect(() => {
    const urls = previewUrls.current;

    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    setPhotoError("");
    setIsPreparingPhotos(true);
    setPhotoProgress({
      completed: 0,
      total: photos.filter((photo) => photo.file).length,
    });

    try {
      const formData = new FormData();

      for (const [key, value] of Object.entries(values)) {
        formData.append(key, value);
      }

      // Sent only when known for this link; otherwise the saved cover is kept
      // (same link) or cleared by the server (different link).
      if (songArtworkUrl !== undefined) {
        formData.append("songArtworkUrl", songArtworkUrl);
      }

      const descriptors = [];
      let uploadBytes = 0;

      for (const photo of photos) {
        let processed;

        if (photo.file) {
          processed = await processImage(photo.file);
          uploadBytes += processed.file.size;
          formData.append(
            `photo:${photo.id}`,
            processed.file,
            processed.file.name,
          );
          setPhotoProgress((current) => ({
            ...current,
            completed: current.completed + 1,
          }));
        }

        descriptors.push({
          alt: photo.name,
          byteSize: processed?.byteSize ?? photo.byteSize,
          height: processed?.height ?? photo.height,
          id: photo.id,
          mimeType: processed?.mimeType ?? photo.mimeType,
          placeholder: processed?.placeholder ?? photo.placeholder,
          storagePath: photo.storagePath,
          visualValue:
            processed || photo.storagePath ? undefined : photo.gradient,
          width: processed?.width ?? photo.width,
        });
      }

      if (uploadBytes > photoGuidelines.maxUploadBytesPerSave) {
        const megabytes = (uploadBytes / (1024 * 1024)).toFixed(1).replace(".", ",");
        throw new Error(
          `Las fotos nuevas pesan ${megabytes} MB juntas y el máximo por guardado es 3,8 MB. Guarda con menos fotos y añade el resto editando el recuerdo.`,
        );
      }

      formData.append("photoOrder", JSON.stringify(descriptors));
      setIsPreparingPhotos(false);

      const result = await demoSubmit.submit(() => {
        if (mode === "edit" && memoryId) {
          return updateMemoryAction(memoryId, formData);
        }

        if (mode === "edit") {
          return Promise.resolve({
            message: "No encontramos el recuerdo que quieres editar.",
            mode: "supabase" as const,
            ok: false,
          });
        }

        return createMemoryAction(formData);
      });

      if (result.ok && result.mode === "supabase" && result.memoryId) {
        await refreshMusic();
        router.push(`/memories/${result.memoryId}`);
        router.refresh();
      }
    } catch (error) {
      setIsPreparingPhotos(false);
      setPhotoProgress({ completed: 0, total: 0 });
      setPhotoError(
        error instanceof Error
          ? error.message
          : "No pudimos preparar las fotos. Inténtalo de nuevo.",
      );
    }
  });

  function handlePhotosChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    const availableSlots = photoGuidelines.maxFiles - photos.length;
    const invalidType = selectedFiles.find(
      (file) =>
        !photoGuidelines.acceptedTypes.some((type) => type === file.type),
    );
    const oversizedFile = selectedFiles.find(
      (file) => file.size > photoGuidelines.maxSourceSizeBytes,
    );

    if (selectedFiles.length > availableSlots) {
      setPhotoError(`Puedes añadir hasta ${photoGuidelines.maxFiles} fotos.`);
      event.target.value = "";
      return;
    }

    if (invalidType) {
      setPhotoError("Usa fotos JPG, PNG o WebP.");
      event.target.value = "";
      return;
    }

    if (oversizedFile) {
      setPhotoError(
        "Cada foto debe pesar menos de 12 MB antes de optimizarla.",
      );
      event.target.value = "";
      return;
    }

    setPhotoError("");

    setPhotos((current) => [
      ...current,
      ...selectedFiles.map((file, index) => {
        const preview = URL.createObjectURL(file);
        previewUrls.current.add(preview);

        return {
          file,
          id: `file-${Date.now()}-${index}`,
          name: file.name,
          preview,
        };
      }),
    ]);
    event.target.value = "";
  }

  function movePhoto(index: number, direction: -1 | 1) {
    setPhotos((current) => {
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      const reordered = [...current];
      [reordered[index], reordered[targetIndex]] = [
        reordered[targetIndex],
        reordered[index],
      ];
      return reordered;
    });
  }

  function removePhoto(id: string) {
    setPhotos((current) => {
      const photo = current.find((item) => item.id === id);

      if (photo?.preview) {
        URL.revokeObjectURL(photo.preview);
        previewUrls.current.delete(photo.preview);
      }

      return current.filter((item) => item.id !== id);
    });
  }

  return (
    <form
      aria-busy={isBusy}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]"
      noValidate
      onSubmit={onSubmit}
    >
      <div className="space-y-8">
        <div className="rounded-[var(--radius-card)] border border-accent-soft bg-accent-soft/35 p-4 text-sm leading-6 text-text">
          Tus fotos se redimensionan y comprimen antes de subirlas para cuidar
          la calidad y el espacio.
        </div>

        <fieldset className="grid gap-5" disabled={isBusy}>
          <legend className="font-serif text-2xl font-semibold">
            El recuerdo
          </legend>
          <Input
            error={errors.title?.message}
            id="title"
            label="Título"
            placeholder="Una tarde que queremos guardar"
            required
            {...register("title")}
          />
          <Input
            error={errors.memoryDate?.message}
            id="memoryDate"
            label="Fecha"
            required
            type="date"
            {...register("memoryDate")}
          />
          <Textarea
            error={errors.description?.message}
            helpText="Escribe lo que te gustaría recordar dentro de unos años."
            id="description"
            label="Historia"
            placeholder="¿Qué hizo especial este día?"
            required
            {...register("description")}
          />
        </fieldset>

        <fieldset className="grid gap-5" disabled={isBusy}>
          <legend className="font-serif text-2xl font-semibold">
            Los detalles
          </legend>
          <p className="-mt-2 text-sm text-text-soft">
            Todo es opcional. Sirve para recordar el contexto dentro de unos años.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              error={errors.place?.message}
              id="place"
              label="Lugar"
              placeholder="La orilla del lago, la cocina de casa…"
              {...register("place")}
            />
            <Input
              error={errors.companions?.message}
              helpText="Separa los nombres con comas."
              id="companions"
              label="Con quién estábamos"
              placeholder="Abdair, Alizon…"
              {...register("companions")}
            />
          </div>
          <Select
            error={errors.mood?.message}
            id="mood"
            label="Cómo nos sentíamos"
            {...register("mood")}
          >
            <option value="">Sin elegir</option>
            {memoryMoods.map((mood) => (
              <option key={mood} value={mood}>
                {memoryMoodLabels[mood]}
              </option>
            ))}
          </Select>
          <Textarea
            error={errors.quote?.message}
            helpText="Una frase que quieras recordar siempre."
            id="quote"
            label="Frase para recordar"
            placeholder="Eso que dijiste mientras el día se apagaba…"
            {...register("quote")}
          />
        </fieldset>

        <fieldset className="grid gap-5" disabled={isBusy}>
          <legend className="font-serif text-2xl font-semibold">Fotos</legend>
          <div className="flex items-end justify-between gap-4">
            <p className="text-sm text-text-soft">
              La primera será la portada del recuerdo.
            </p>
            <span className="text-sm text-text-soft">
              {photos.length} {photos.length === 1 ? "foto" : "fotos"}
            </span>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-button)] border border-dashed border-accent px-4 py-3 text-sm font-semibold text-accent transition-[background-color,border-color,transform] duration-[var(--motion-fast)] hover:-translate-y-px hover:bg-accent-soft/45">
            <ImagePlusIcon />
            Añadir fotos
            <input
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              multiple
              onChange={handlePhotosChange}
              type="file"
            />
          </label>
          {photoError ? (
            <p className="text-sm font-semibold text-error" role="alert">
              {photoError}
            </p>
          ) : null}

          {photos.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {photos.map((photo, index) => (
                <article
                  className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-[var(--shadow-card)]"
                  key={photo.id}
                >
                  <PhotoPreview photo={photo} />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {index === 0 ? "Portada" : `Foto ${index + 1}`}
                      </p>
                      <p className="truncate text-xs text-text-soft">
                        {photo.name}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        aria-label={`Subir foto ${index + 1}`}
                        className="p-2"
                        disabled={index === 0}
                        onClick={() => movePhoto(index, -1)}
                        title="Subir foto"
                        type="button"
                        variant="quiet"
                      >
                        <ChevronUpIcon size={18} />
                      </Button>
                      <Button
                        aria-label={`Bajar foto ${index + 1}`}
                        className="p-2"
                        disabled={index === photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        title="Bajar foto"
                        type="button"
                        variant="quiet"
                      >
                        <ChevronDownIcon size={18} />
                      </Button>
                      <Button
                        aria-label={`Eliminar foto ${index + 1}`}
                        className="p-2 text-error"
                        onClick={() => removePhoto(photo.id)}
                        title="Eliminar foto"
                        type="button"
                        variant="quiet"
                      >
                        <TrashIcon size={18} />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-dashed border-border p-6 text-center text-sm text-text-soft">
              Aún no has añadido fotos. Puedes continuar y agregarlas después.
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-5" disabled={isBusy}>
          <legend className="font-serif text-2xl font-semibold">
            Canción opcional
          </legend>
          <Input
            error={errors.songUrl?.message}
            helpText="Pega una canción de Spotify o YouTube Music y completamos el resto."
            id="songUrl"
            inputMode="url"
            label="Enlace musical"
            placeholder="https://…"
            type="url"
            {...register("songUrl")}
          />

          {songSource ? (
            <SongLinkCard
              action={
                songSource.ok ? (
                  <button
                    aria-label={
                      isSongPreviewOpen
                        ? "Cerrar vista previa"
                        : "Probar canción"
                    }
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-accent transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] hover:-translate-y-px hover:border-accent hover:bg-accent-soft/50 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent active:scale-95 motion-reduce:transition-none motion-reduce:hover:transform-none"
                    onClick={() =>
                      setSongPreviewUrl(isSongPreviewOpen ? "" : songUrlValue)
                    }
                    title={
                      isSongPreviewOpen
                        ? "Cerrar vista previa"
                        : "Probar canción"
                    }
                    type="button"
                  >
                    {isSongPreviewOpen ? <XIcon /> : <PlayIcon />}
                  </button>
                ) : null
              }
              artist={previewValues.songArtist ?? ""}
              artworkUrl={songArtworkUrl || undefined}
              footer={
                songSource.ok && isSongPreviewOpen ? (
                  <p className="mt-3 text-xs text-text-soft">
                    Escucha la vista previa en el reproductor flotante.
                  </p>
                ) : null
              }
              source={songSource}
              status={songMetadataStatus}
              title={previewValues.songTitle ?? ""}
            />
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              error={errors.songTitle?.message}
              id="songTitle"
              label="Canción"
              {...register("songTitle")}
            />
            <Input
              error={errors.songArtist?.message}
              id="songArtist"
              label="Artista"
              {...register("songArtist")}
            />
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-border-soft pt-6 sm:flex-row sm:items-center">
          <Button
            disabled={isBusy}
            loading={isBusy}
            loadingLabel={
              isPreparingPhotos ? "Preparando fotos…" : "Guardando…"
            }
            type="submit"
          >
            {mode === "create" ? "Guardar recuerdo" : "Guardar cambios"}
          </Button>
          <p aria-live="polite" className="text-sm text-text-soft">
            {isPreparingPhotos
              ? photoProgress.total > 0
                ? `Preparando fotos ${photoProgress.completed}/${photoProgress.total}…`
                : "Preparando fotos…"
              : demoSubmit.state === "success"
                ? demoSubmit.message
                : demoSubmit.state === "error"
                  ? demoSubmit.message
                  : isDirty
                    ? "Cambios locales sin guardar."
                    : "Sin cambios."}
          </p>
        </div>

        {demoSubmit.state === "success" ? (
          <SuccessState title="Listo para conectar">
            {demoSubmit.message}
          </SuccessState>
        ) : null}
        {demoSubmit.state === "error" ? (
          <ErrorState title="No pudimos guardar">
            {demoSubmit.message}
          </ErrorState>
        ) : null}
      </div>

      <aside className="h-fit rounded-[var(--radius-card)] border border-border-soft bg-surface-soft p-5 lg:sticky lg:top-6">
        <p className="text-xs font-bold tracking-[0.16em] text-olive uppercase">
          Preview
        </p>
        <div className="mt-4 overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)]">
          {photos[0] ? (
            <PhotoPreview photo={photos[0]} />
          ) : (
            <div className="grid aspect-[4/3] place-items-center bg-accent-soft/35 px-5 text-center text-sm text-text-soft">
              La portada aparecerá aquí
            </div>
          )}
          <div className="p-4">
            <p className="text-xs font-bold tracking-[0.12em] text-accent-hover uppercase">
              {previewValues.memoryDate || "Fecha del recuerdo"}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight">
              {previewValues.title || "Un recuerdo más"}
            </h2>
            <p className="mt-2 line-clamp-4 text-sm leading-6 text-text-soft">
              {previewValues.description ||
                "La historia aparecerá aquí mientras la escribes."}
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-text-soft">
          <CheckIcon size={16} />
          <span>La portada se puede cambiar con los controles.</span>
        </div>
      </aside>
    </form>
  );
}
