export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      todo: {
        Row: {
          id: number;
          title: string;
          user_id: string;
          is_complete: boolean;
          inserted_at?: string;
          created_at?: string;
        };
        Insert: {
          id?: number;
          title: string;
          user_id: string;
          is_complete?: boolean;
          inserted_at?: string;
        };
        Update: {
          id?: number;
          title?: string;
          user_id?: string;
          is_complete?: boolean;
          inserted_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
