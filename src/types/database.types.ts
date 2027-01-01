export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  catalog: {
    Tables: {
      accounts: {
        Row: {
          access_token: string | null
          access_token_expires_at: string | null
          account_id: string
          created_at: string
          id: string
          id_token: string | null
          password: string | null
          provider_id: string
          refresh_token: string | null
          refresh_token_expires_at: string | null
          scope: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          access_token_expires_at?: string | null
          account_id?: string
          created_at?: string
          id?: string
          id_token?: string | null
          password?: string | null
          provider_id?: string
          refresh_token?: string | null
          refresh_token_expires_at?: string | null
          scope?: string | null
          updated_at: string
          user_id?: string
        }
        Update: {
          access_token?: string | null
          access_token_expires_at?: string | null
          account_id?: string
          created_at?: string
          id?: string
          id_token?: string | null
          password?: string | null
          provider_id?: string
          refresh_token?: string | null
          refresh_token_expires_at?: string | null
          scope?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      addresses: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          id: number
          street: string | null
          updated_at: string | null
          user_id: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: number
          street?: string | null
          updated_at?: string | null
          user_id: string
          zip_code?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: number
          street?: string | null
          updated_at?: string | null
          user_id?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      article_contents: {
        Row: {
          article: number | null
          article_id: number
          created_at: string
          heading: string | null
          id: number
          text: string | null
        }
        ComputedFields: never
        Insert: {
          article?: number | null
          article_id?: number
          created_at?: string
          heading?: string | null
          id?: number
          text?: string | null
        }
        Update: {
          article?: number | null
          article_id?: number
          created_at?: string
          heading?: string | null
          id?: number
          text?: string | null
        }
        Relationships: []
      }
      articles: {
        Row: {
          created_at: string
          id: number
          image: string | null
          introduction: string | null
          tags: string[] | null
          text: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          image?: string | null
          introduction?: string | null
          tags?: string[] | null
          text?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          image?: string | null
          introduction?: string | null
          tags?: string[] | null
          text?: string | null
          title?: string | null
        }
        Relationships: []
      }
      auth_attempts: {
        Row: {
          action: string | null
          created_at: string
          id: number
          key: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          id?: number
          key?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          id?: number
          key?: string | null
        }
        Relationships: []
      }
      contact_requests: {
        Row: {
          created_at: string
          id: number
          ip_address: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          ip_address: string
        }
        Update: {
          created_at?: string
          id?: number
          ip_address?: string
        }
        Relationships: []
      }
      countries: {
        Row: {
          label: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          label?: string | null
          value?: string | null
        }
        Update: {
          label?: string | null
          value?: string | null
        }
        Relationships: []
      }
      faq: {
        Row: {
          answer: string
          created_at: string
          id: number
          question: string
          type: string
        }
        ComputedFields: never
        Insert: {
          answer?: string
          created_at?: string
          id?: number
          question?: string
          type?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: number
          question?: string
          type?: string
        }
        Relationships: []
      }
      favourites: {
        Row: {
          created_at: string
          game_id: number
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: number
          id?: number
          user_id: string
        }
        Update: {
          created_at?: string
          game_id?: number
          id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favourites_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favourites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          category: string | null
          cover: string | null
          created_at: string
          description: string | null
          developer: string | null
          id: number
          players: number | null
          publisher: string | null
          release_date: string | null
          rom: boolean
          title: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cover?: string | null
          created_at?: string
          description?: string | null
          developer?: string | null
          id?: number
          players?: number | null
          publisher?: string | null
          release_date?: string | null
          rom?: boolean
          title?: string | null
        }
        Update: {
          category?: string | null
          cover?: string | null
          created_at?: string
          description?: string | null
          developer?: string | null
          id?: number
          players?: number | null
          publisher?: string | null
          release_date?: string | null
          rom?: boolean
          title?: string | null
        }
        Relationships: []
      }
      news: {
        Row: {
          author: string | null
          created_at: string
          date: string | null
          heading: string | null
          id: number
          image: string
          published: string | null
          text: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date?: string | null
          heading?: string | null
          id?: number
          image?: string
          published?: string | null
          text?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          date?: string | null
          heading?: string | null
          id?: number
          image?: string
          published?: string | null
          text?: string | null
        }
        Relationships: []
      }
      newsletter: {
        Row: {
          created_at: string
          email: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id?: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          birth_date: string | null
          created_at: string
          first_name: string | null
          id: number
          image: string | null
          last_name: string | null
          phone: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          birth_date?: string | null
          created_at?: string
          first_name?: string | null
          id?: number
          image?: string | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Update: {
          bio?: string | null
          birth_date?: string | null
          created_at?: string
          first_name?: string | null
          id?: number
          image?: string | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          date: string
          game_id: number
          heading: string | null
          id: number
          rating: number
          review: string | null
          reviewer_id: string | null
          reviewer_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          game_id: number
          heading?: string | null
          id?: number
          rating: number
          review?: string | null
          reviewer_id?: string | null
          reviewer_name?: string
        }
        Update: {
          created_at?: string
          date?: string
          game_id?: number
          heading?: string | null
          id?: number
          rating?: number
          review?: string | null
          reviewer_id?: string | null
          reviewer_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          impersonated_by: string | null
          ip_address: string
          token: string
          updated_at: string
          user_agent: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          impersonated_by?: string | null
          ip_address?: string
          token: string
          updated_at: string
          user_agent?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          impersonated_by?: string | null
          ip_address?: string
          token?: string
          updated_at?: string
          user_agent?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      timeline: {
        Row: {
          created_at: string
          id: number
          image: string
          text: string | null
          title: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          image?: string
          text?: string | null
          title?: string | null
          year?: number | null
        }
        Update: {
          created_at?: string
          id?: number
          image?: string
          text?: string | null
          title?: string | null
          year?: number | null
        }
        Relationships: []
      }
      users: {
        Row: {
          ban_expires: string | null
          ban_reason: string | null
          banned: boolean | null
          created_at: string
          email: string
          email_verified: boolean
          id: string
          image: string | null
          name: string
          role: string | null
          security_version: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ban_expires?: string | null
          ban_reason?: string | null
          banned?: boolean | null
          created_at?: string
          email?: string
          email_verified?: boolean
          id?: string
          image?: string | null
          name?: string
          role?: string | null
          security_version?: number
          updated_at?: string
        }
        Update: {
          ban_expires?: string | null
          ban_reason?: string | null
          banned?: boolean | null
          created_at?: string
          email?: string
          email_verified?: boolean
          id?: string
          image?: string | null
          name?: string
          role?: string | null
          security_version?: number
          updated_at?: string
        }
        Relationships: []
      }
      verifications: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          identifier: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          identifier?: string
          updated_at?: string
          value?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          identifier?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: number
          message: string
          name: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: never
          message: string
          name?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: never
          message?: string
          name?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      newsletter: {
        Row: {
          created_at: string
          email: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id?: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          birth_date: string | null
          created_at: string
          first_name: string | null
          full_name: string | null
          id: number
          image: string | null
          last_name: string | null
          phone: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          birth_date?: string | null
          created_at?: string
          first_name?: string | null
          full_name?: string | null
          id?: number
          image?: string | null
          last_name?: string | null
          phone?: string | null
          user_id?: string
        }
        Update: {
          bio?: string | null
          birth_date?: string | null
          created_at?: string
          first_name?: string | null
          full_name?: string | null
          id?: number
          image?: string | null
          last_name?: string | null
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      review_rate_limit: {
        Row: {
          actor: string
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          id?: never
        }
        Update: {
          actor?: string
          created_at?: string
          id?: never
        }
        Relationships: []
      }
    }
    Views: {
      games: {
        Row: {
          category: string | null
          cover: string | null
          created_at: string | null
          description: string | null
          developer: string | null
          id: number | null
          players: number | null
          publisher: string | null
          release_date: string | null
          rom: boolean | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cover?: string | null
          created_at?: string | null
          description?: string | null
          developer?: string | null
          id?: number | null
          players?: number | null
          publisher?: string | null
          release_date?: string | null
          rom?: boolean | null
          title?: string | null
        }
        Update: {
          category?: string | null
          cover?: string | null
          created_at?: string | null
          description?: string | null
          developer?: string | null
          id?: number | null
          players?: number | null
          publisher?: string | null
          release_date?: string | null
          rom?: boolean | null
          title?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string | null
          date: string | null
          game_id: number | null
          heading: string | null
          id: number | null
          rating: number | null
          review: string | null
          reviewer_id: string | null
          reviewer_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date?: string | null
          game_id?: number | null
          heading?: string | null
          id?: number | null
          rating?: number | null
          review?: string | null
          reviewer_id?: string | null
          reviewer_name?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          game_id?: number | null
          heading?: string | null
          id?: number | null
          rating?: number | null
          review?: string | null
          reviewer_id?: string | null
          reviewer_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_game_room: { Args: { p_game_id: number }; Returns: string }
      is_game_room_member: { Args: { p_topic: string }; Returns: boolean }
      join_game_room: {
        Args: { p_room: string }
        Returns: { game_id: number; role: string }[]
      }
      keep_game_room: { Args: { p_room: string }; Returns: boolean }
      leave_game_room: { Args: { p_room: string }; Returns: undefined }
      list_game_rooms: {
        Args: never
        Returns: {
          game_id: number
          host_name: string
          id: string
          is_full: boolean
          is_mine: boolean
        }[]
      }
    }
    Enums: {
      faq_type: "general" | "account" | "games"
      role: "admin" | "regular"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  catalog: {
    Enums: {},
  },
  public: {
    Enums: {
      faq_type: ["general", "account", "games"],
      role: ["admin", "regular"],
    },
  },
} as const
