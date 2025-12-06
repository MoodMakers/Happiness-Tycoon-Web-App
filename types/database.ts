/**
 * Database types for Supabase
 * 
 * This file should be replaced with generated types from Supabase CLI:
 * npx supabase gen types typescript --project-id <project-id> > types/database.ts
 * 
 * For now, this is a placeholder that provides the basic structure.
 */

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
          auth_type: 'google' | 'roblox'
          email: string | null
          roblox_user_id: number | null
          display_name: string
          role: 'admin' | 'manager' | 'employee' | 'roblox-player'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          auth_type: 'google' | 'roblox'
          email?: string | null
          roblox_user_id?: number | null
          display_name: string
          role?: 'admin' | 'manager' | 'employee' | 'roblox-player'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_type?: 'google' | 'roblox'
          email?: string | null
          roblox_user_id?: number | null
          display_name?: string
          role?: 'admin' | 'manager' | 'employee' | 'roblox-player'
          created_at?: string
          updated_at?: string
        }
      }
      mood_entries: {
        Row: {
          id: string
          user_id: string
          mood_value: number
          source: 'web' | 'roblox'
          context: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          mood_value: number
          source: 'web' | 'roblox'
          context?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          mood_value?: number
          source?: 'web' | 'roblox'
          context?: string | null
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

