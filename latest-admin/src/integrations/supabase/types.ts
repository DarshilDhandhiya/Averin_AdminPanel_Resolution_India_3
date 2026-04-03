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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          filters: string[] | null
          id: string
          image: string | null
          name: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          filters?: string[] | null
          id?: string
          image?: string | null
          name: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          filters?: string[] | null
          id?: string
          image?: string | null
          name?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string
          company_name: string | null
          created_at: string
          created_by: string | null
          email: string
          gst_no: string | null
          id: string
          name: string
          phone: string
          updated_at: string | null
          updated_by: string | null
          user_id: string
        }
        Insert: {
          address: string
          company_name?: string | null
          created_at?: string
          created_by?: string | null
          email: string
          gst_no?: string | null
          id?: string
          name: string
          phone: string
          updated_at?: string | null
          updated_by?: string | null
          user_id: string
        }
        Update: {
          address?: string
          company_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string
          gst_no?: string | null
          id?: string
          name?: string
          phone?: string
          updated_at?: string | null
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lead_products: {
        Row: {
          available_stock: number
          created_at: string
          id: string
          lead_id: string
          price_per_unit: number
          product_id: string
          quantity_ordered: number
          required_quantity: number
          total_value: number
        }
        Insert: {
          available_stock: number
          created_at?: string
          id?: string
          lead_id: string
          price_per_unit: number
          product_id: string
          quantity_ordered: number
          required_quantity: number
          total_value: number
        }
        Update: {
          available_stock?: number
          created_at?: string
          id?: string
          lead_id?: string
          price_per_unit?: number
          product_id?: string
          quantity_ordered?: number
          required_quantity?: number
          total_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_products_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assigned_to: string | null
          available_stock: number
          category: string
          created_at: string
          created_by: string | null
          created_time: string | null
          customer_email: string
          customer_id: string
          customer_name: string
          customer_phone: string
          due_date: string | null
          hsn_code: string
          id: string
          lead_id: string
          notes: string | null
          price_per_unit: number
          product_id: string
          product_name: string
          quantity_ordered: number
          required_quantity: number
          status: string
          total_value: number
          updated_at: string | null
          updated_by: string | null
          updated_time: string | null
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          available_stock: number
          category: string
          created_at?: string
          created_by?: string | null
          created_time?: string | null
          customer_email: string
          customer_id: string
          customer_name: string
          customer_phone: string
          due_date?: string | null
          hsn_code: string
          id?: string
          lead_id: string
          notes?: string | null
          price_per_unit: number
          product_id: string
          product_name: string
          quantity_ordered: number
          required_quantity: number
          status?: string
          total_value: number
          updated_at?: string | null
          updated_by?: string | null
          updated_time?: string | null
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          available_stock?: number
          category?: string
          created_at?: string
          created_by?: string | null
          created_time?: string | null
          customer_email?: string
          customer_id?: string
          customer_name?: string
          customer_phone?: string
          due_date?: string | null
          hsn_code?: string
          id?: string
          lead_id?: string
          notes?: string | null
          price_per_unit?: number
          product_id?: string
          product_name?: string
          quantity_ordered?: number
          required_quantity?: number
          status?: string
          total_value?: number
          updated_at?: string | null
          updated_by?: string | null
          updated_time?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link: string | null
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          link?: string | null
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          customer_name: string
          gst: number
          id: string
          invoice_no: string | null
          items: Json
          order_no: string
          order_status: string
          payment_amount: number
          payment_status: string
          quotation_id: string | null
          shipped_no: string | null
          subtotal: number
          total: number
          updated_at: string | null
          updated_by: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          customer_name: string
          gst: number
          id?: string
          invoice_no?: string | null
          items: Json
          order_no: string
          order_status?: string
          payment_amount?: number
          payment_status?: string
          quotation_id?: string | null
          shipped_no?: string | null
          subtotal: number
          total: number
          updated_at?: string | null
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          customer_name?: string
          gst?: number
          id?: string
          invoice_no?: string | null
          items?: Json
          order_no?: string
          order_status?: string
          payment_amount?: number
          payment_status?: string
          quotation_id?: string | null
          shipped_no?: string | null
          subtotal?: number
          total?: number
          updated_at?: string | null
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      price_lists: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          document_name: string
          document_size: number
          document_type: string
          document_url: string
          id: string
          image_url: string
          name: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_name: string
          document_size: number
          document_type: string
          document_url: string
          id?: string
          image_url: string
          name: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_name?: string
          document_size?: number
          document_type?: string
          document_url?: string
          id?: string
          image_url?: string
          name?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      product_groups: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          series_name: string
          spec_table_data: Json
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          series_name: string
          spec_table_data?: Json
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          series_name?: string
          spec_table_data?: Json
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          availability: string
          barcode_no: string | null
          category: string
          certifications: string[] | null
          company: string | null
          created_at: string
          created_by: string | null
          filter_values: Json | null
          hsn_code: string
          id: string
          images: string[] | null
          name: string
          on_sale: boolean | null
          price: number
          quantity_pricing: Json | null
          sale_discount: number | null
          short_description: string | null
          stock: number
          technical_specification: string | null
          unit: string
          updated_at: string | null
          updated_by: string | null
          user_id: string
        }
        Insert: {
          availability?: string
          barcode_no?: string | null
          category: string
          certifications?: string[] | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          filter_values?: Json | null
          hsn_code: string
          id?: string
          images?: string[] | null
          name: string
          on_sale?: boolean | null
          price: number
          quantity_pricing?: Json | null
          sale_discount?: number | null
          short_description?: string | null
          stock?: number
          technical_specification?: string | null
          unit: string
          updated_at?: string | null
          updated_by?: string | null
          user_id: string
        }
        Update: {
          availability?: string
          barcode_no?: string | null
          category?: string
          certifications?: string[] | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          filter_values?: Json | null
          hsn_code?: string
          id?: string
          images?: string[] | null
          name?: string
          on_sale?: boolean | null
          price?: number
          quantity_pricing?: Json | null
          sale_discount?: number | null
          short_description?: string | null
          stock?: number
          technical_specification?: string | null
          unit?: string
          updated_at?: string | null
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          updated_at: string
          username: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          updated_at?: string
          username: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      quotation_files: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id: string
          tags: string[] | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id?: string
          tags?: string[] | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string
          file_size?: number
          file_type?: string
          file_url?: string
          id?: string
          tags?: string[] | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      quotations: {
        Row: {
          assigned_salesperson: string | null
          attachments: string[] | null
          company_email: string
          company_name: string
          contact_number: string
          created_at: string
          created_by: string | null
          customer_email: string | null
          customer_id: string
          customer_name: string
          customer_phone: string | null
          date: string
          discount: number | null
          end_user: string | null
          gst: number
          gst_percentage: number
          id: string
          items: Json
          lead_id: string | null
          notes: string | null
          prepared_by: string
          quotation_no: string
          reference_no: string | null
          revision_no: number | null
          status: string
          subject: string
          subtotal: number
          terms_conditions: Json
          total: number
          updated_at: string | null
          updated_by: string | null
          user_id: string
        }
        Insert: {
          assigned_salesperson?: string | null
          attachments?: string[] | null
          company_email: string
          company_name: string
          contact_number: string
          created_at?: string
          created_by?: string | null
          customer_email?: string | null
          customer_id: string
          customer_name: string
          customer_phone?: string | null
          date: string
          discount?: number | null
          end_user?: string | null
          gst: number
          gst_percentage?: number
          id?: string
          items: Json
          lead_id?: string | null
          notes?: string | null
          prepared_by: string
          quotation_no: string
          reference_no?: string | null
          revision_no?: number | null
          status?: string
          subject: string
          subtotal: number
          terms_conditions: Json
          total: number
          updated_at?: string | null
          updated_by?: string | null
          user_id: string
        }
        Update: {
          assigned_salesperson?: string | null
          attachments?: string[] | null
          company_email?: string
          company_name?: string
          contact_number?: string
          created_at?: string
          created_by?: string | null
          customer_email?: string | null
          customer_id?: string
          customer_name?: string
          customer_phone?: string | null
          date?: string
          discount?: number | null
          end_user?: string | null
          gst?: number
          gst_percentage?: number
          id?: string
          items?: Json
          lead_id?: string | null
          notes?: string | null
          prepared_by?: string
          quotation_no?: string
          reference_no?: string | null
          revision_no?: number | null
          status?: string
          subject?: string
          subtotal?: number
          terms_conditions?: Json
          total?: number
          updated_at?: string | null
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_primary: boolean | null
          name: string
          phone: string
          supplier_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name: string
          phone: string
          supplier_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name?: string
          phone?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_contacts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string
          company_name: string
          contact_person: string
          created_at: string
          created_by: string | null
          email: string
          gst_no: string | null
          id: string
          last_interaction: string | null
          notes: string | null
          pan_no: string | null
          phone: string
          product_categories: string[] | null
          rating: number | null
          updated_at: string | null
          updated_by: string | null
          user_id: string
        }
        Insert: {
          address: string
          company_name: string
          contact_person: string
          created_at?: string
          created_by?: string | null
          email: string
          gst_no?: string | null
          id?: string
          last_interaction?: string | null
          notes?: string | null
          pan_no?: string | null
          phone: string
          product_categories?: string[] | null
          rating?: number | null
          updated_at?: string | null
          updated_by?: string | null
          user_id: string
        }
        Update: {
          address?: string
          company_name?: string
          contact_person?: string
          created_at?: string
          created_by?: string | null
          email?: string
          gst_no?: string | null
          id?: string
          last_interaction?: string | null
          notes?: string | null
          pan_no?: string | null
          phone?: string
          product_categories?: string[] | null
          rating?: number | null
          updated_at?: string | null
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_user_active: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
