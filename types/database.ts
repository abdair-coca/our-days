export type ProfileRow = {
  created_at: string;
  display_name: string | null;
  id: string;
};

export type SpaceRow = {
  created_at: string;
  created_by: string;
  id: string;
  name: string;
};

export type SpaceMemberRow = {
  joined_at: string;
  profile_id: string;
  role: "member" | "owner";
  space_id: string;
  welcome_seen_at: string | null;
};

export type MemoryViewRow = {
  memory_id: string;
  profile_id: string;
  seen_at: string;
};

export type SpaceInviteRow = {
  accepted_at: string | null;
  accepted_by: string | null;
  created_at: string;
  created_by: string;
  expires_at: string;
  id: string;
  invited_email: string | null;
  space_id: string;
  token_hash: string;
};

export type MemoryRow = {
  created_at: string;
  created_by: string;
  description: string;
  id: string;
  memory_date: string;
  song_artist: string | null;
  song_title: string | null;
  song_url: string | null;
  space_id: string;
  title: string;
  updated_at: string;
  /** Absent until migration 20261201000000 is applied. */
  companions?: string[] | null;
  mood?: string | null;
  place?: string | null;
  quote?: string | null;
};

export type MemoryNoteRow = {
  author_id: string;
  body: string;
  created_at: string;
  id: string;
  memory_id: string;
  updated_at: string;
};

export type MemoryPhotoRow = {
  alt_text: string;
  byte_size: number | null;
  created_at: string;
  height: number | null;
  id: string;
  memory_id: string;
  mime_type: string | null;
  sort_order: number;
  storage_path: string | null;
  visual_value: string | null;
  width: number | null;
};

export type MemorySongRow = {
  added_by: string;
  artist: string;
  /** Absent until migration 20261110000000 is applied. */
  artwork_url?: string | null;
  created_at: string;
  id: string;
  memory_id: string;
  title: string;
  updated_at: string;
  url: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, "created_at"> & { created_at?: string };
        Update: Partial<Omit<ProfileRow, "id" | "created_at">>;
      };
      spaces: {
        Row: SpaceRow;
        Insert: Omit<SpaceRow, "id" | "created_at"> & {
          created_at?: string;
          id?: string;
        };
        Update: Partial<Omit<SpaceRow, "id" | "created_at" | "created_by">>;
      };
      space_members: {
        Row: SpaceMemberRow;
        Insert: Omit<SpaceMemberRow, "welcome_seen_at"> & {
          welcome_seen_at?: string | null;
        };
        Update: Partial<Pick<SpaceMemberRow, "role" | "welcome_seen_at">>;
      };
      space_invites: {
        Row: SpaceInviteRow;
        Insert: Omit<SpaceInviteRow, "id" | "created_at" | "accepted_at" | "accepted_by"> & {
          accepted_at?: string | null;
          accepted_by?: string | null;
          created_at?: string;
          id?: string;
        };
        Update: Partial<Pick<SpaceInviteRow, "accepted_at" | "accepted_by">>;
      };
      memories: {
        Row: MemoryRow;
        Insert: Omit<MemoryRow, "id" | "created_at" | "updated_at"> & {
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Update: Partial<
          Pick<
            MemoryRow,
            | "companions"
            | "description"
            | "memory_date"
            | "mood"
            | "place"
            | "quote"
            | "song_artist"
            | "song_title"
            | "song_url"
            | "title"
          >
        >;
      };
      memory_notes: {
        Row: MemoryNoteRow;
        Insert: Omit<MemoryNoteRow, "id" | "created_at" | "updated_at"> & {
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Update: Partial<Pick<MemoryNoteRow, "body">>;
      };
      memory_photos: {
        Row: MemoryPhotoRow;
        Insert: Omit<MemoryPhotoRow, "id" | "created_at"> & {
          created_at?: string;
          id?: string;
        };
        Update: Partial<Pick<MemoryPhotoRow, "alt_text" | "sort_order" | "storage_path" | "visual_value">>;
      };
      memory_songs: {
        Row: MemorySongRow;
        Insert: Omit<MemorySongRow, "id" | "created_at" | "updated_at"> & {
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Update: Partial<Pick<MemorySongRow, "artist" | "artwork_url" | "title" | "url">>;
      };
      memory_views: {
        Row: MemoryViewRow;
        Insert: Omit<MemoryViewRow, "seen_at"> & { seen_at?: string };
        Update: Partial<Pick<MemoryViewRow, "seen_at">>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
