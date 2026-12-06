"use client";

import { useState, type ReactNode } from "react";

import { FlipIcon } from "@/components/ui/icons";

type PostalCoverProps = {
  /** The postcard's back: postmark, place and a way back to the story. */
  back: ReactNode;
  front: ReactNode;
};

/**
 * The cover photo as a postcard that turns over. Flipping is an explicit
 * button, so tapping the photo still opens the full-screen viewer. Only the
 * visible face is reachable by keyboard and screen readers (`inert`).
 */
export function PostalCover({ back, front }: PostalCoverProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="postal relative" data-flipped={flipped || undefined}>
      <div className="postal-inner">
        <div className="postal-face" inert={flipped}>
          {front}
        </div>
        <div className="postal-face postal-face--back" inert={!flipped}>
          {back}
        </div>
      </div>
      <button
        className="postal-toggle"
        onClick={() => setFlipped((value) => !value)}
        type="button"
      >
        <FlipIcon size={16} />
        {flipped ? "Ver la foto" : "Dar la vuelta"}
      </button>
    </div>
  );
}
