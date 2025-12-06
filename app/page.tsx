import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import LandingPage from '@/components/LandingPage'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // If authenticated, redirect to moods page
  if (session) {
    redirect('/moods')
  }

  // Show landing page for unauthenticated users
  return <LandingPage />
}

