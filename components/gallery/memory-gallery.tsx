"use client";

import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useState } from "react";


import { fadeUp, staggerContainer } from "@/components/motion/variants";
import { Button } from "@/components/ui/button";
import { FadeImage, placeholderStyle } from "@/components/ui/fade-image";
import { ExpandIcon } from "@/components/ui/icons";
import { useLightbox } from "@/components/gallery/photo-lightbox";
import { StatusPanel } from "@/components/ui/status-panel";
import { classNames } from "@/lib/utils/class-names";
import type { MemoryPhoto } from "@/types/memory";

type MemoryGalleryProps = {
  emptyAction?: ReactNode;
  featured?: boolean;
  photos: readonly MemoryPhoto[];
  /**
   * "print" mounts each photo like a snapshot in an album: a paper border, a
   * slight tilt, a strip of tape on the cover and a rhythm of wide and narrow
   * frames in the gallery.
   */
  tone?: "default" | "print";
  state?: "loaded" | "loading" | "error";
};

export function MemoryGallery({
  emptyAction,
  featured = true,
  photos,
  state = "loaded",
  tone = "default",
}: MemoryGalleryProps) {
  const router = useRouter();
  const lightbox = useLightbox();
  const shouldReduceMotion = useReducedMotion();
  const [failedPhotoIds, setFailedPhotoIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [refreshingPhotoIds, setRefreshingPhotoIds] = useState<Set<string>>(
    () => new Set(),
  );

  function handlePhotoError(id: string) {
    if (!refreshingPhotoIds.has(id)) {
      setRefreshingPhotoIds((current) => new Set(current).add(id));
      router.refresh();
      return;
    }

    setFailedPhotoIds((current) => new Set(current).add(id));
  }

  function handlePhotoLoad(id: string) {
    setRefreshingPhotoIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setFailedPhotoIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  function retryPhoto(id: string) {
    setFailedPhotoIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setRefreshingPhotoIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    router.refresh();
  }

  if (state === "loading") {
    return (
      <motion.div
        aria-busy="true"
        aria-label="Cargando galería"
        animate={shouldReduceMotion ? undefined : { opacity: [0.58, 1, 0.58] }}
        className="grid gap-4 sm:grid-cols-2"
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 1.8, ease: "easeInOut", repeat: Infinity }
        }
      >
        <div className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] bg-border-soft motion-reduce:animate-none sm:col-span-2" />
        <div className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] bg-border-soft motion-reduce:animate-none" />
      </motion.div>
    );
  }

  if (state === "error") {
    return (
      <StatusPanel title="No pudimos mostrar las imágenes" tone="error">
        Intenta cargar esta página de nuevo.
      </StatusPanel>
    );
  }

  if (photos.length === 0) {
    return (
      <StatusPanel action={emptyAction} title="Este recuerdo todavía no tiene fotos">
        Puedes añadirlas desde Editar recuerdo cuando quieras.
      </StatusPanel>
    );
  }

  const isPrint = tone === "print";

  return (
    <motion.div
      className={isPrint ? "grid gap-5 sm:grid-cols-2 sm:gap-7" : "grid gap-4 sm:grid-cols-2"}
      initial={shouldReduceMotion ? false : "hidden"}
      variants={staggerContainer}
      viewport={{ margin: "0px 0px -10% 0px", once: true }}
      whileInView="visible"
    >
      {photos.map((photo, index) => {
        const isCover = featured && index === 0;
        // In the gallery, every third photo takes the full row for rhythm.
        const isWide = isPrint && !featured ? index % 3 === 0 : isCover;
        const hasImage = Boolean(photo.src) && !failedPhotoIds.has(photo.id);

        const photoProps = {
          "aria-busy": refreshingPhotoIds.has(photo.id) || undefined,
          "aria-label": failedPhotoIds.has(photo.id)
            ? `${photo.alt}. No pudimos cargar esta foto.`
            : photo.src
              ? undefined
              : photo.alt,
          role: hasImage ? undefined : ("img" as const),
          style: {
            backgroundImage: hasImage
              ? placeholderStyle(photo)?.backgroundImage
              : photo.gradient,
          },
        };

        const photoContent = (
          <>
            {hasImage ? (
              <FadeImage
                alt={photo.alt}
                className="size-full object-cover"
                decoding="async"
                loading={isCover ? "eager" : "lazy"}
                onError={() => handlePhotoError(photo.id)}
                onLoad={() => handlePhotoLoad(photo.id)}
                src={photo.src}
              />
            ) : failedPhotoIds.has(photo.id) ? (
              <div className="grid size-full place-items-center bg-surface/75 p-6 text-center">
                <div>
                  <p className="text-sm font-semibold text-text">No pudimos cargar esta foto.</p>
                  <Button
                    className="mt-3 px-4 py-2"
                    onClick={() => retryPhoto(photo.id)}
                    variant="secondary"
                  >
                    Reintentar
                  </Button>
                </div>
              </div>
            ) : null}
            {lightbox && !failedPhotoIds.has(photo.id) ? (
              <>
                <button
                  aria-label={`Ver en pantalla completa: ${photo.alt}`}
                  className="photo-open"
                  onClick={() => lightbox.open(photo.id)}
                  type="button"
                />
                <span aria-hidden="true" className="photo-open-hint">
                  <ExpandIcon size={16} />
                </span>
              </>
            ) : null}
          </>
        );

        if (isPrint) {
          return (
            <motion.div
              className={classNames(
                "relative rounded-[6px] bg-surface p-2.5 shadow-[var(--shadow-floating)] sm:p-3",
                isWide && "sm:col-span-2",
                index % 2 === 0 ? "-rotate-[0.6deg]" : "rotate-[0.5deg]",
              )}
              key={photo.id}
              variants={fadeUp}
            >
              {isCover ? <span aria-hidden="true" className="tape" /> : null}
              <div
                {...photoProps}
                className={classNames(
                  "relative aspect-[4/3] overflow-hidden rounded-[3px] bg-surface-soft bg-cover bg-center",
                  isWide && "sm:aspect-[16/9]",
                )}
              >
                {photoContent}
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            {...photoProps}
            className={
              isCover
                ? "relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface-soft bg-cover bg-center shadow-[var(--shadow-floating)] sm:col-span-2 sm:aspect-[16/9]"
                : "relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface-soft bg-cover bg-center shadow-[var(--shadow-card)]"
            }
            key={photo.id}
            variants={fadeUp}
          >
            {photoContent}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
