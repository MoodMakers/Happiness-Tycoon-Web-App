import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const error = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Handle OAuth errors
  if (error) {
    console.error('OAuth error:', error, errorDescription)
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(errorDescription || error)}`, request.url)
    )
  }

  // Handle missing code
  if (!code) {
    console.error('OAuth callback missing code parameter')
    return NextResponse.redirect(
      new URL('/login?error=missing_code', request.url)
    )
  }

  try {
    const supabase = await createServerSupabaseClient()

    // Exchange code for session
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Error exchanging code for session:', exchangeError)
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(exchangeError.message)}`, request.url)
      )
    }

    // Ensure profile exists for the user
    if (data.session?.user) {
      const userId = data.session.user.id
      const userEmail = data.session.user.email
      const userMetadata = data.session.user.user_metadata
      
      // Check if profile exists
      const { data: existingProfile, error: profileCheckError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .maybeSingle()

      // If profile doesn't exist, create it
      // maybeSingle() returns null data (not error) when no row is found
      if (!existingProfile && !profileCheckError) {
        // Determine auth_type from provider
        const authProvider = data.session.user.app_metadata?.provider || 'google'
        const authType = authProvider === 'google' ? 'google' : 'google' // Default to google for web OAuth
        
        // Get display name from metadata or email
        const displayName = 
          userMetadata?.full_name || 
          userMetadata?.name || 
          userEmail?.split('@')[0] || 
          'User'

        const { error: profileCreateError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            auth_type: authType,
            email: userEmail,
            display_name: displayName,
            role: 'roblox-player', // Default role for web users
          })

        if (profileCreateError) {
          console.error('Error creating profile:', profileCreateError)
          // Don't fail the auth flow, but log the error
          // The profile might be created by a database trigger or on next request
        }
      }
    }

    // Successfully authenticated, redirect to moods page
    return NextResponse.redirect(new URL('/moods', request.url))
  } catch (err) {
    console.error('Unexpected error in OAuth callback:', err)
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(errorMessage)}`, request.url)
    )
  }
}

