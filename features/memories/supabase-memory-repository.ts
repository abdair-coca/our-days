import type { SupabaseClient } from "@supabase/supabase-js";

import { isMemoryMood } from "@/features/memories/details";
import type {
  MemoryMutationInput,
  MemoryPhotoInput,
  MemorySongMutationInput,
  MemoryRepository,
} from "@/features/memories/repository";
import { isAllowedArtworkUrl } from "@/features/music/song-metadata";
import { resolveSongLink } from "@/features/music/song-source";
import { isPhotoPlaceholder } from "@/features/photos/photo-placeholder";
import { demoGradients } from "@/lib/images/demo-art";
import type {
  MemoryNoteRow,
  MemoryPhotoRow,
  MemoryRow,
  MemorySongRow,
} from "@/types/database";
import type { Memory, MemoryNote, MemoryPhoto, MemorySong } from "@/types/memory";

const PHOTO_BUCKET = "memory-photos";
const SIGNED_URL_TTL_SECONDS = 60 * 60;

type ProfileJoin =
  | { display_name: string | null }
  | { display_name: string | null }[]
  | null;

type MemoryQueryRow = MemoryRow & {
  memory_photos: MemoryPhotoRow[] | null;
  memory_songs: MemorySongRow[] | null;
  profiles: ProfileJoin;
};

type InsertedPhotoResult = {
  insertedIds: string[];
  retainedStoragePaths: string[];
  uploadedPaths: string[];
};

function visualValueToBackground(value: string | null): string {
  if (!value) {
    return demoGradients.sunset;
  }

  return value.startsWith("url(") ||
    value.startsWith("linear-gradient") ||
    value.startsWith("radial-gradient")
    ? value
    : `url(${value})`;
}

async function mapPhoto(
  client: SupabaseClient,
  row: MemoryPhotoRow,
): Promise<MemoryPhoto> {
  let background = visualValueToBackground(row.visual_value);
  let src: string | undefined;

  if (row.storage_path) {
    const { data } = await client.storage
      .from(PHOTO_BUCKET)
      .createSignedUrl(row.storage_path, SIGNED_URL_TTL_SECONDS);

    if (data?.signedUrl) {
      src = data.signedUrl;
      background = `url(${data.signedUrl})`;
    }
  }

  return {
    alt: row.alt_text,
    byteSize: row.byte_size ?? undefined,
    gradient: background,
    height: row.height ?? undefined,
    id: row.id,
    mimeType: row.mime_type ?? undefined,
    placeholder:
      row.storage_path && isPhotoPlaceholder(row.visual_value) ? row.visual_value : undefined,
    src,
    storagePath: row.storage_path ?? undefined,
    width: row.width ?? undefined,
  };
}

function mapSong(row: MemorySongRow): MemorySong {
  return {
    addedAt: row.created_at,
    addedBy: row.added_by,
    artist: row.artist,
    artworkUrl: isAllowedArtworkUrl(row.artwork_url) ? row.artwork_url : undefined,
    id: row.id,
    title: row.title,
    url: row.url,
  };
}

function canonicalSongInput(input: MemorySongMutationInput): MemorySongMutationInput {
  const title = input.title.trim();
  const artist = input.artist.trim();
  const url = input.url.trim();

  if (!title || !url) {
    throw new Error("La canción necesita un título y un enlace compatible.");
  }

  const source = resolveSongLink(url);

  if (!source.ok) {
    throw new Error("Usa un enlace de una canción de Spotify o YouTube Music.");
  }

  const artworkUrl =
    input.artworkUrl === undefined
      ? undefined
      : isAllowedArtworkUrl(input.artworkUrl)
        ? input.artworkUrl
        : null;

  return { artist, artworkUrl, title, url: source.canonicalUrl };
}

/** Database columns for a song; the cover is only written when known. */
function songColumns(song: MemorySongMutationInput): Record<string, unknown> {
  return {
    artist: song.artist,
    title: song.title,
    url: song.url,
    ...(song.artworkUrl !== undefined ? { artwork_url: song.artworkUrl } : {}),
  };
}

function isMissingArtworkColumn(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "PGRST204" || error.code === "42703") &&
    "message" in error &&
    String(error.message).includes("artwork_url")
  );
}

/**
 * Writes song columns, retrying without the cover if the artwork migration has
 * not been applied yet, so saving a song never fails because of artwork.
 */
async function writeSongColumns<T>(
  columns: Record<string, unknown>,
  run: (columns: Record<string, unknown>) => PromiseLike<{ data: T; error: unknown }>,
): Promise<{ data: T; error: unknown }> {
  const result = await run(columns);

  if (result.error && "artwork_url" in columns && isMissingArtworkColumn(result.error)) {
    const withoutArtwork = { ...columns };
    delete withoutArtwork.artwork_url;
    return run(withoutArtwork);
  }

  return result;
}

function hasSongFields(input: MemorySongMutationInput): boolean {
  return Boolean(input.title.trim() || input.artist.trim() || input.url.trim());
}

type NoteQueryRow = MemoryNoteRow & { profiles: ProfileJoin };

function mapNote(row: NoteQueryRow, userId: string): MemoryNote {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

  return {
    authorName: profile?.display_name ?? "Nuestro espacio",
    body: row.body,
    createdAt: row.created_at,
    id: row.id,
    isMine: row.author_id === userId,
  };
}

/** Story-detail columns added by migration 20261201000000. */
const DETAIL_COLUMNS = ["companions", "mood", "place", "quote"] as const;

function detailColumns(
  input: Pick<MemoryMutationInput, "companions" | "mood" | "place" | "quote">,
): Record<string, unknown> {
  return {
    companions: input.companions,
    mood: input.mood,
    place: input.place,
    quote: input.quote,
  };
}

function isMissingDetailColumn(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "PGRST204" || error.code === "42703") &&
    "message" in error &&
    DETAIL_COLUMNS.some((column) => String(error.message).includes(column))
  );
}

/**
 * Writes memory columns, retrying without the story details if their migration
 * has not been applied yet, so saving a memory never fails because of them.
 */
async function writeMemoryColumns<T>(
  columns: Record<string, unknown>,
  run: (columns: Record<string, unknown>) => PromiseLike<{ data: T; error: unknown }>,
): Promise<{ data: T; error: unknown }> {
  const result = await run(columns);

  if (result.error && isMissingDetailColumn(result.error)) {
    const withoutDetails = { ...columns };
    for (const column of DETAIL_COLUMNS) {
      delete withoutDetails[column];
    }
    return run(withoutDetails);
  }

  return result;
}

/** Notes are optional: a database without the table shows memories without them. */
function isMissingNotesTable(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "42P01" || error.code === "PGRST205") &&
    "message" in error &&
    String(error.message).includes("memory_notes")
  );
}

function duplicateSongError(error: unknown): Error {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    return new Error("Ya añadieron esta canción a este recuerdo.");
  }

  return error instanceof Error ? error : new Error("No pudimos guardar la canción.");
}

async function mapMemory(
  client: SupabaseClient,
  row: MemoryQueryRow,
  notes: readonly MemoryNote[],
): Promise<Memory> {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const photos = [...(row.memory_photos ?? [])]
    .sort((left, right) => left.sort_order - right.sort_order)
    .map((photo) => mapPhoto(client, photo));
  const songs = [...(row.memory_songs ?? [])]
    .sort((left, right) => {
      const createdAt = left.created_at.localeCompare(right.created_at);
      return createdAt || left.id.localeCompare(right.id);
    })
    .map(mapSong);

  // The migration backfills this collection. The fallback keeps reads safe during
  // a rolling deploy and lets old memories remain visible if the child row is absent.
  const legacySong =
    row.song_title || row.song_artist || row.song_url
      ? {
          addedAt: row.created_at,
          addedBy: row.created_by,
          artist: row.song_artist ?? "",
          id: `legacy-${row.id}`,
          title: row.song_title ?? "",
          url: row.song_url ?? "",
        }
      : null;

  return {
    companions: row.companions ?? [],
    createdBy: profile?.display_name ?? "Nuestro espacio",
    description: row.description,
    id: row.id,
    memoryDate: row.memory_date,
    mood: isMemoryMood(row.mood) ? row.mood : undefined,
    notes,
    photos: await Promise.all(photos),
    place: row.place ?? undefined,
    quote: row.quote ?? undefined,
    songs: songs.length > 0 ? songs : legacySong ? [legacySong] : [],
    title: row.title,
  };
}

export function createSupabaseMemoryRepository(
  client: SupabaseClient,
  userId: string,
): MemoryRepository {
  async function getSpaceId(): Promise<string | null> {
    const { data, error } = await client.rpc("ensure_current_user_workspace");

    if (error) {
      throw error;
    }

    return data ?? null;
  }

  async function fetchRows(filters?: { id?: string; spaceId?: string }) {
    const spaceId = filters?.spaceId ?? (await getSpaceId());

    if (!spaceId) {
      return [];
    }

    let query = client
      .from("memories")
      .select("*, memory_photos(*), memory_songs(*), profiles:created_by(display_name)")
      .eq("space_id", spaceId)
      .order("memory_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (filters?.id) {
      query = query.eq("id", filters.id);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return (data ?? []) as unknown as MemoryQueryRow[];
  }

  async function uploadPhoto(
    spaceId: string,
    memoryId: string,
    photo: MemoryPhotoInput,
  ) {
    if (!photo.file) {
      return { path: photo.storagePath ?? null, uploaded: false };
    }

    const extension = photo.file.type === "image/webp" ? "webp" : "jpg";
    const path = `${spaceId}/${memoryId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await client.storage.from(PHOTO_BUCKET).upload(path, photo.file, {
      cacheControl: "31536000",
      contentType: photo.file.type || "image/webp",
      upsert: false,
    });

    if (error) {
      throw error;
    }

    return { path, uploaded: true };
  }

  async function insertPhotos(
    spaceId: string,
    memoryId: string,
    photos: readonly MemoryPhotoInput[],
  ): Promise<InsertedPhotoResult> {
    const uploadedPaths: string[] = [];

    try {
      const rows = [];

      for (const [sortOrder, photo] of photos.entries()) {
        const uploaded = await uploadPhoto(spaceId, memoryId, photo);

        if (uploaded.uploaded && uploaded.path) {
          uploadedPaths.push(uploaded.path);
        }

        rows.push({
          alt_text: photo.alt,
          byte_size: photo.byteSize ?? photo.file?.size ?? null,
          height: photo.height ?? null,
          memory_id: memoryId,
          mime_type: photo.mimeType ?? photo.file?.type ?? null,
          sort_order: sortOrder,
          storage_path: uploaded.path,
          // Stored photos keep their tiny preview here; art-only photos keep
          // their decorative gradient.
          visual_value: uploaded.path
            ? isPhotoPlaceholder(photo.placeholder)
              ? photo.placeholder
              : null
            : photo.visualValue ?? null,
          width: photo.width ?? null,
        });
      }

      if (rows.length === 0) {
        return { insertedIds: [], retainedStoragePaths: [], uploadedPaths };
      }

      const { data, error } = await client
        .from("memory_photos")
        .insert(rows)
        .select("id, storage_path");

      if (error) {
        throw error;
      }

      return {
        insertedIds: (data ?? []).map((row) => row.id),
        retainedStoragePaths: rows.flatMap((row) =>
          row.storage_path ? [row.storage_path] : [],
        ),
        uploadedPaths,
      };
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await client.storage.from(PHOTO_BUCKET).remove(uploadedPaths);
      }
      throw error;
    }
  }

  async function replacePhotos(
    spaceId: string,
    memoryId: string,
    photos: readonly MemoryPhotoInput[],
  ) {
    const { data: previousRows, error: previousError } = await client
      .from("memory_photos")
      .select("id, storage_path")
      .eq("memory_id", memoryId);

    if (previousError) {
      throw previousError;
    }

    const inserted = await insertPhotos(spaceId, memoryId, photos);
    const previousIds = (previousRows ?? []).map((row) => row.id);

    if (previousIds.length > 0) {
      const { error } = await client
        .from("memory_photos")
        .delete()
        .in("id", previousIds);

      if (error) {
        throw error;
      }
    }

    const retainedPaths = new Set(inserted.retainedStoragePaths);
    const removedPaths = (previousRows ?? [])
      .map((row) => row.storage_path)
      .filter((path): path is string => Boolean(path) && !retainedPaths.has(path));

    if (removedPaths.length > 0) {
      await client.storage.from(PHOTO_BUCKET).remove(removedPaths);
    }
  }

  /** Notes grouped by memory id, oldest first. */
  async function fetchNotes(memoryIds: readonly string[]): Promise<Map<string, MemoryNote[]>> {
    const notesByMemory = new Map<string, MemoryNote[]>();

    if (memoryIds.length === 0) {
      return notesByMemory;
    }

    const { data, error } = await client
      .from("memory_notes")
      .select("*, profiles:author_id(display_name)")
      .in("memory_id", [...memoryIds])
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      if (isMissingNotesTable(error)) {
        return notesByMemory;
      }

      throw error;
    }

    for (const row of (data ?? []) as unknown as NoteQueryRow[]) {
      const notes = notesByMemory.get(row.memory_id) ?? [];
      notes.push(mapNote(row, userId));
      notesByMemory.set(row.memory_id, notes);
    }

    return notesByMemory;
  }

  async function getMemory(id: string): Promise<Memory | null> {
    const rows = await fetchRows({ id });
    const row = rows[0];

    if (!row) {
      return null;
    }

    const notes = await fetchNotes([row.id]);
    return mapMemory(client, row, notes.get(row.id) ?? []);
  }

  async function listSongs(memoryId: string): Promise<MemorySong[]> {
    const { data, error } = await client
      .from("memory_songs")
      .select("*")
      .eq("memory_id", memoryId)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      throw error;
    }

    return ((data ?? []) as unknown as MemorySongRow[]).map(mapSong);
  }

  async function insertSong(
    memoryId: string,
    input: MemorySongMutationInput,
  ): Promise<MemorySong | null> {
    const song = canonicalSongInput(input);
    const { data, error } = await writeSongColumns(
      { ...songColumns(song), added_by: userId, memory_id: memoryId },
      (columns) => client.from("memory_songs").insert(columns).select("*").single(),
    );

    if (error) {
      throw duplicateSongError(error);
    }

    return data ? mapSong(data as unknown as MemorySongRow) : null;
  }

  async function syncLegacySongColumns(memoryId: string): Promise<void> {
    const [firstSong] = await listSongs(memoryId);
    const { error } = await client
      .from("memories")
      .update({
        song_artist: firstSong?.artist ?? null,
        song_title: firstSong?.title ?? null,
        song_url: firstSong?.url ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", memoryId);

    if (error) {
      throw error;
    }
  }

  function initialSongFromMemoryInput(input: {
    songArtist: string;
    songArtworkUrl?: string | null;
    songTitle: string;
    songUrl: string;
  }): MemorySongMutationInput | null {
    const candidate = {
      artist: input.songArtist,
      artworkUrl: input.songArtworkUrl,
      title: input.songTitle,
      url: input.songUrl,
    };

    return hasSongFields(candidate) ? canonicalSongInput(candidate) : null;
  }

  const repository: MemoryRepository = {
    async create(input) {
      const spaceId = await getSpaceId();

      if (!spaceId) {
        throw new Error("No hay un espacio disponible para este usuario.");
      }

      const firstSong = initialSongFromMemoryInput(input);

      const { data, error } = await writeMemoryColumns(
        {
          created_by: userId,
          description: input.description,
          memory_date: input.memoryDate,
          song_artist: firstSong?.artist ?? null,
          song_title: firstSong?.title ?? null,
          song_url: firstSong?.url ?? null,
          space_id: spaceId,
          title: input.title,
          ...detailColumns(input),
        },
        (columns) => client.from("memories").insert(columns).select("id").single(),
      );

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error("No pudimos guardar el recuerdo.");
      }

      try {
        if (firstSong) {
          await insertSong(data.id, firstSong);
        }
      } catch (songError) {
        await client.from("memories").delete().eq("id", data.id).eq("space_id", spaceId);
        throw songError;
      }

      if (input.photos) {
        try {
          await insertPhotos(spaceId, data.id, input.photos);
        } catch (photoError) {
          await client.from("memories").delete().eq("id", data.id).eq("space_id", spaceId);
          throw photoError;
        }
      }

      return getMemory(data.id);
    },
    async getById(id) {
      return getMemory(id);
    },
    async list() {
      const rows = await fetchRows();
      const notesByMemory = await fetchNotes(rows.map((row) => row.id));
      return Promise.all(
        rows.map((row) => mapMemory(client, row, notesByMemory.get(row.id) ?? [])),
      );
    },
    async addNote(memoryId, body) {
      const { data, error } = await client
        .from("memory_notes")
        .insert({ author_id: userId, body, memory_id: memoryId })
        .select("*, profiles:author_id(display_name)")
        .single();

      if (error) {
        throw error;
      }

      return mapNote(data as unknown as NoteQueryRow, userId);
    },
    async removeNote(memoryId, noteId) {
      // Only the author may remove a note; the policy enforces it, the filter keeps the result honest.
      const { data, error } = await client
        .from("memory_notes")
        .delete()
        .eq("id", noteId)
        .eq("memory_id", memoryId)
        .eq("author_id", userId)
        .select("id")
        .maybeSingle();

      if (error) {
        throw error;
      }

      return Boolean(data);
    },
    async remove(id) {
      const spaceId = await getSpaceId();

      if (!spaceId) {
        return false;
      }

      const { data: photos, error: photoError } = await client
        .from("memory_photos")
        .select("storage_path")
        .eq("memory_id", id);

      if (photoError) {
        throw photoError;
      }

      const { error } = await client
        .from("memories")
        .delete()
        .eq("id", id)
        .eq("space_id", spaceId);

      if (error) {
        throw error;
      }

      const paths = (photos ?? [])
        .map((photo) => photo.storage_path)
        .filter((path): path is string => Boolean(path));

      if (paths.length > 0) {
        await client.storage.from(PHOTO_BUCKET).remove(paths);
      }

      return true;
    },
    async addSong(memoryId, input) {
      const song = await insertSong(memoryId, input);
      await syncLegacySongColumns(memoryId);
      return song;
    },
    async update(id, input) {
      const spaceId = await getSpaceId();

      if (!spaceId) {
        throw new Error("No hay un espacio disponible para este usuario.");
      }

      const firstSong = initialSongFromMemoryInput(input);

      const { data, error } = await writeMemoryColumns(
        {
          description: input.description,
          memory_date: input.memoryDate,
          song_artist: firstSong?.artist ?? null,
          song_title: firstSong?.title ?? null,
          song_url: firstSong?.url ?? null,
          title: input.title,
          updated_at: new Date().toISOString(),
          ...detailColumns(input),
        },
        (columns) =>
          client
            .from("memories")
            .update(columns)
            .eq("id", id)
            .eq("space_id", spaceId)
            .select("id")
            .maybeSingle(),
      );

      if (error) {
        throw error;
      }

      if (!data) {
        return null;
      }

      const [oldestSong] = await listSongs(id);

      if (firstSong) {
        if (oldestSong) {
          // A different link without fresh artwork must not keep the old cover.
          const artworkUrl =
            firstSong.artworkUrl !== undefined
              ? firstSong.artworkUrl
              : oldestSong.url !== firstSong.url
                ? null
                : undefined;
          const { error: songError } = await writeSongColumns(
            { ...songColumns({ ...firstSong, artworkUrl }), updated_at: new Date().toISOString() },
            (columns) =>
              client
                .from("memory_songs")
                .update(columns)
                .eq("id", oldestSong.id)
                .eq("memory_id", id),
          );

          if (songError) {
            throw duplicateSongError(songError);
          }
        } else {
          await insertSong(id, firstSong);
        }
      } else if (oldestSong) {
        const { error: songError } = await client
          .from("memory_songs")
          .delete()
          .eq("id", oldestSong.id)
          .eq("memory_id", id);

        if (songError) {
          throw songError;
        }
      }

      if (input.photos) {
        await replacePhotos(spaceId, id, input.photos);
      }

      return getMemory(id);
    },
    async removeSong(memoryId, songId) {
      const { data, error } = await client
        .from("memory_songs")
        .delete()
        .eq("id", songId)
        .eq("memory_id", memoryId)
        .select("id")
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!data) {
        return false;
      }

      await syncLegacySongColumns(memoryId);
      return true;
    },
    async updateSong(memoryId, songId, input) {
      const song = canonicalSongInput(input);
      const { data, error } = await writeSongColumns(
        { ...songColumns(song), updated_at: new Date().toISOString() },
        (columns) =>
          client
            .from("memory_songs")
            .update(columns)
            .eq("id", songId)
            .eq("memory_id", memoryId)
            .select("*")
            .maybeSingle(),
      );

      if (error) {
        throw duplicateSongError(error);
      }

      if (!data) {
        return null;
      }

      await syncLegacySongColumns(memoryId);
      return mapSong(data as unknown as MemorySongRow);
    },
    async years() {
      const memories = await repository.list();

      return [...new Set(memories.map((memory) => Number(memory.memoryDate.slice(0, 4))))].sort(
        (left, right) => right - left,
      );
    },
  };

  return repository;
}
