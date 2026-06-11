export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          email: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          username: string;
          email: string;
          avatar_url?: string | null;
        };
        Update: {
          username?: string;
          avatar_url?: string | null;
          updated_at?: string | null;
        };
      };
      rooms: {
        Row: {
          id: string;
          code: string;
          name: string;
          host_id: string;
          is_private: boolean;
          password_hash: string | null;
          is_locked: boolean;
          is_chat_muted: boolean;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          host_id: string;
          is_private: boolean;
          password_hash?: string | null;
          is_locked?: boolean;
          is_chat_muted?: boolean;
        };
        Update: {
          name?: string;
          host_id?: string;
          is_private?: boolean;
          password_hash?: string | null;
          is_locked?: boolean;
          is_chat_muted?: boolean;
          updated_at?: string | null;
        };
      };
      room_members: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          joined_at: string;
          is_host: boolean;
          is_muted: boolean;
          active: boolean;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          joined_at?: string;
          is_host?: boolean;
          is_muted?: boolean;
          active?: boolean;
        };
        Update: {
          is_host?: boolean;
          is_muted?: boolean;
          active?: boolean;
        };
      };
      room_state: {
        Row: {
          id: string;
          room_id: string;
          youtube_id: string;
          is_playing: boolean;
          current_time: number;
          playback_rate: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          youtube_id: string;
          is_playing?: boolean;
          current_time?: number;
          playback_rate?: number;
        };
        Update: {
          youtube_id?: string;
          is_playing?: boolean;
          current_time?: number;
          playback_rate?: number;
        };
      };
      messages: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          parent_id: string | null;
          content: string;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          parent_id?: string | null;
          content: string;
        };
        Update: {
          content?: string;
          parent_id?: string | null;
        };
      };
      comments: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          parent_id: string | null;
          content: string;
          likes_count: number;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          parent_id?: string | null;
          content: string;
        };
        Update: {
          content?: string;
          likes_count?: number;
        };
      };
      likes: {
        Row: {
          id: string;
          comment_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          comment_id: string;
          user_id: string;
        };
        Update: {
          comment_id?: string;
          user_id?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          user_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          status?: string;
        };
        Update: {
          status?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
