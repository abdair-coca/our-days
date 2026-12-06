import type { Memory, MemoryMood, MemoryNote, MemorySong } from "@/types/memory";

import type { MemoryCatalog } from "@/features/memories/catalog";

export type MemoryPhotoInput = {
  alt: string;
  byteSize?: number;
  file?: File;
  height?: number;
  id?: string;
  mimeType?: string;
  /** Validated data-URL preview for stored photos. */
  placeholder?: string;
  storagePath?: string;
  visualValue?: string;
  width?: number;
};

export type MemoryMutationInput = {
  /** Names of the people who were there, already parsed and de-duplicated. */
  companions: readonly string[];
  description: string;
  memoryDate: string;
  mood: MemoryMood | null;
  /** null clears the place. */
  place: string | null;
  /** null clears the quote. */
  quote: string | null;
  photos?: readonly MemoryPhotoInput[];
  songArtist: string;
  /** undefined keeps the current cover; null clears it. */
  songArtworkUrl?: string | null;
  songTitle: string;
  songUrl: string;
  title: string;
};

export type MemorySongMutationInput = {
  artist: string;
  /** undefined keeps the current cover; null clears it. */
  artworkUrl?: string | null;
  title: string;
  url: string;
};

export interface MemoryRepository extends MemoryCatalog {
  addNote(memoryId: string, body: string): Promise<MemoryNote | null>;
  addSong(memoryId: string, input: MemorySongMutationInput): Promise<MemorySong | null>;
  removeNote(memoryId: string, noteId: string): Promise<boolean>;
  create(input: MemoryMutationInput): Promise<Memory | null>;
  remove(id: string): Promise<boolean>;
  removeSong(memoryId: string, songId: string): Promise<boolean>;
  update(id: string, input: MemoryMutationInput): Promise<Memory | null>;
  updateSong(
    memoryId: string,
    songId: string,
    input: MemorySongMutationInput,
  ): Promise<MemorySong | null>;
}
