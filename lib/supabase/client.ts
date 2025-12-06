import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/types/database'

/**
 * Creates a Supabase client for use in client components and browser
 * 
 * @returns Supabase client instance
 */
export function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set in environment variables')
  }

  if (!supabaseAnonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not set in environment variables')
  }

  // Validate anon key length (Supabase anon keys are typically 200+ characters)
  if (supabaseAnonKey.length < 100) {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_ANON_KEY appears to be invalid or truncated. ` +
      `Expected length: 200+ characters, got: ${supabaseAnonKey.length}. ` +
      `Please check your .env.local file and ensure the full key is copied from Supabase dashboard.`
    )
  }

  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey
  )
}

// Default export for convenience
const supabase = createSupabaseClient()
export default supabase

