export type MemoryPhoto = {
  id: string;
  alt: string;
  /** Tiny data-URL preview shown while the real photo loads. */
  placeholder?: string;
  byteSize?: number;
  gradient: string;
  height?: number;
  mimeType?: string;
  src?: string;
  storagePath?: string;
  width?: number;
};

export type MemorySong = {
  addedAt: string;
  addedBy: string;
  artworkUrl?: string;
  id: string;
  title: string;
  artist: string;
  url: string;
};

/** How the people in the memory felt. Stored as a key, shown as a label. */
export type MemoryMood = "calm" | "joyful" | "nostalgic" | "moved" | "grateful";

export type MemoryNote = {
  authorName: string;
  body: string;
  createdAt: string;
  id: string;
  /** True when the signed-in person wrote the note, so only they can remove it. */
  isMine: boolean;
};

export type Memory = {
  companions: readonly string[];
  createdBy: string;
  description: string;
  id: string;
  memoryDate: string;
  mood?: MemoryMood;
  notes: readonly MemoryNote[];
  photos: readonly MemoryPhoto[];
  place?: string;
  quote?: string;
  songs: readonly MemorySong[];
  title: string;
};
