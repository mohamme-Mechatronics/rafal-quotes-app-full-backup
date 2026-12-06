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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          text_value: string | null
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          key: string
          text_value?: string | null
          updated_at?: string
          value: number
        }
        Update: {
          key?: string
          text_value?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      catalog_items: {
        Row: {
          active: boolean
          auto_rules: NonNullable<Json>
          category: string
          category_title: string | null
          key: string
          kind: string
          label: string | null
          name: string
          pdf_url: string | null
          price: number | null
          sort: number
          specs: NonNullable<Json>
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          auto_rules?: NonNullable<Json>
          category?: string
          category_title?: string | null
          key: string
          kind?: string
          label?: string | null
          name: string
          pdf_url?: string | null
          price?: number | null
          sort?: number
          specs?: NonNullable<Json>
          unit?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          auto_rules?: NonNullable<Json>
          category?: string
          category_title?: string | null
          key?: string
          kind?: string
          label?: string | null
          name?: string
          pdf_url?: string | null
          price?: number | null
          sort?: number
          specs?: NonNullable<Json>
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          bot_paused: boolean
          channel: string
          city: string | null
          created_at: string
          id: string
          last_at: string
          last_message: string | null
          name: string | null
          notes: string | null
          phone: string
          stage: string
          system: string | null
          unread: number
        }
        ComputedFields: never
        Insert: {
          bot_paused?: boolean
          channel?: string
          city?: string | null
          created_at?: string
          id?: string
          last_at?: string
          last_message?: string | null
          name?: string | null
          notes?: string | null
          phone: string
          stage?: string
          system?: string | null
          unread?: number
        }
        Update: {
          bot_paused?: boolean
          channel?: string
          city?: string | null
          created_at?: string
          id?: string
          last_at?: string
          last_message?: string | null
          name?: string | null
          notes?: string | null
          phone?: string
          stage?: string
          system?: string | null
          unread?: number
        }
        Relationships: []
      }
      quotes: {
        Row: {
          city: string | null
          created_at: string
          customer_id: string | null
          customer_name: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          phone: string | null
          quote_no: string
          total: number
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          phone?: string | null
          quote_no?: string
          total?: number
        }
        Update: {
          city?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          phone?: string | null
          quote_no?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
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
  public: {
    Enums: {},
  },
} as const
