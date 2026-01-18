export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: 'buyer' | 'admin' | 'viewer'
          apartment_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: 'buyer' | 'admin' | 'viewer'
          apartment_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: 'buyer' | 'admin' | 'viewer'
          apartment_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      buildings: {
        Row: {
          id: string
          name: string
          description: string
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          display_order: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      apartments: {
        Row: {
          id: string
          building_id: string
          apartment_number: string
          floor: number
          has_second_bedroom: boolean
          buyer_id: string | null
          wohnflache: number
          anzahl_zimmer: number
          etage: string
          haus: number
          status: string | null
          has_wohnen_kuche: boolean
          has_wohnen_essen: boolean
          has_zimmer: boolean
          has_flur: boolean
          has_bad: boolean
          has_gaeste_wc: boolean
          has_ankleide: boolean
          has_abstellraum: boolean
          has_terrasse: boolean
          has_garten: boolean
          has_loggia: boolean
          has_dachterrasse: boolean
          has_kellerabteil: boolean
          has_kuche: boolean
          has_zimmer_2: boolean
          has_zimmer_3: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          building_id: string
          apartment_number: string
          floor: number
          has_second_bedroom?: boolean
          buyer_id?: string | null
          wohnflache?: number
          anzahl_zimmer?: number
          etage?: string
          haus?: number
          status?: string | null
          has_wohnen_kuche?: boolean
          has_wohnen_essen?: boolean
          has_zimmer?: boolean
          has_flur?: boolean
          has_bad?: boolean
          has_gaeste_wc?: boolean
          has_ankleide?: boolean
          has_abstellraum?: boolean
          has_terrasse?: boolean
          has_garten?: boolean
          has_loggia?: boolean
          has_dachterrasse?: boolean
          has_kellerabteil?: boolean
          has_kuche?: boolean
          has_zimmer_2?: boolean
          has_zimmer_3?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          building_id?: string
          apartment_number?: string
          floor?: number
          has_second_bedroom?: boolean
          buyer_id?: string | null
          wohnflache?: number
          anzahl_zimmer?: number
          etage?: string
          haus?: number
          status?: string | null
          has_wohnen_kuche?: boolean
          has_wohnen_essen?: boolean
          has_zimmer?: boolean
          has_flur?: boolean
          has_bad?: boolean
          has_gaeste_wc?: boolean
          has_ankleide?: boolean
          has_abstellraum?: boolean
          has_terrasse?: boolean
          has_garten?: boolean
          has_loggia?: boolean
          has_dachterrasse?: boolean
          has_kellerabteil?: boolean
          has_kuche?: boolean
          has_zimmer_2?: boolean
          has_zimmer_3?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      room_categories: {
        Row: {
          id: string
          name: string
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          display_order: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          display_order?: number
          created_at?: string
        }
      }
      photos: {
        Row: {
          id: string
          building_id: string | null
          apartment_id: string | null
          room_category_id: string | null
          file_path: string
          file_url: string
          caption: string
          uploaded_by: string
          upload_date: string
          created_at: string
        }
        Insert: {
          id?: string
          building_id?: string | null
          apartment_id?: string | null
          room_category_id?: string | null
          file_path: string
          file_url: string
          caption?: string
          uploaded_by: string
          upload_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          building_id?: string | null
          apartment_id?: string | null
          room_category_id?: string | null
          file_path?: string
          file_url?: string
          caption?: string
          uploaded_by?: string
          upload_date?: string
          created_at?: string
        }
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
  }
}
