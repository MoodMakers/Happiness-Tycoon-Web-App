import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { Database } from '@/types/database'

/**
 * Authentication middleware for Next.js App Router
 * 
 * Protects routes based on authentication status and user roles:
 * - /dashboard/* - Admin only
 * - /moods/* - Authenticated users only
 * - /login and /auth/callback - Public (allowed to pass through)
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // Validate environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables in middleware')
    return response
  }

  // Create Supabase client for middleware
  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Get the current session
  const {
    data: { session },
  } = await supabase.auth.getSession()

  const { pathname } = request.nextUrl

  // Allow public routes to pass through
  if (pathname === '/login' || pathname.startsWith('/auth/callback')) {
    return response
  }

  // Protect /dashboard/* routes - Admin only
  if (pathname.startsWith('/dashboard')) {
    if (!session) {
      // Not authenticated, redirect to home
      return NextResponse.redirect(new URL('/', request.url))
    }

    // Check if user has admin role
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    type Profile = Database['public']['Tables']['profiles']['Row']
    if (error || !profile || (profile as Profile).role !== 'admin') {
      // Not admin, redirect to home
      return NextResponse.redirect(new URL('/', request.url))
    }

    return response
  }

  // Protect /moods/* routes - Authenticated users only
  if (pathname.startsWith('/moods')) {
    if (!session) {
      // Not authenticated, redirect to login
      return NextResponse.redirect(new URL('/login', request.url))
    }

    return response
  }

  // Allow all other routes to pass through
  return response
}

/**
 * Middleware configuration
 * Matches all routes except:
 * - Static files (_next/static)
 * - Image optimization (_next/image)
 * - Favicon and other static assets
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

