import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

/**
 * Creates a Supabase client for use in Server Components, Server Actions, and Route Handlers
 * 
 * This function handles cookie management for session persistence in Next.js App Router.
 * 
 * @returns Supabase client instance configured for server-side usage
 */
export async function createServerSupabaseClient() {
  const cookieStore = await cookies()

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

  return createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch (error) {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

