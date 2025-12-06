import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { Button } from '@heroui/react'
import Link from 'next/link'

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
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-2xl mx-auto px-6 py-12 text-center">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Pulse Mood
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Track and analyze your mood with Happiness Tycoon
        </p>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-12">
          Sign in to start tracking your daily mood and see your happiness trends
        </p>
        <Link href="/login">
          <Button
            color="primary"
            size="lg"
            className="text-lg px-8 py-6"
          >
            Sign In
          </Button>
        </Link>
      </div>
    </div>
  )
}

