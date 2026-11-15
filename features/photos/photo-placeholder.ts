import type { CSSProperties } from "react";

import type { MemoryPhoto } from "@/types/memory";

/** A tiny base64 JPEG/WebP/PNG (≈20 px wide) painted while the real photo loads. */
export const MAX_PLACEHOLDER_LENGTH = 3000;

/**
 * Paints a photo's tiny preview behind it; nothing when it has none.
 * Lives outside any "use client" module so Server Components can call it too.
 */
export function placeholderStyle(photo?: Pick<MemoryPhoto, "placeholder" | "src">): CSSProperties | undefined {
  return photo?.src && photo.placeholder
    ? { backgroundImage: `url(${photo.placeholder})`, backgroundPosition: "center", backgroundSize: "cover" }
    : undefined;
}

const PLACEHOLDER_PATTERN = /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+={0,2}$/;

export function isPhotoPlaceholder(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_PLACEHOLDER_LENGTH &&
    PLACEHOLDER_PATTERN.test(value)
  );
}
