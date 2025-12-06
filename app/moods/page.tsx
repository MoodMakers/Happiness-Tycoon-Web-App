'use client'

import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Button, Textarea, Spinner } from '@heroui/react'
import MoodPicker from '@/components/MoodPicker'
import { createSupabaseClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database'

type MoodEntry = Database['public']['Tables']['mood_entries']['Row']

const MOOD_EMOJIS: Record<number, string> = {
  1: '😢',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
}

export default function MoodSubmissionPage() {
  const [selectedMood, setSelectedMood] = useState<number | undefined>()
  const [context, setContext] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)

  const supabase = createSupabaseClient()

  // Ensure profile exists for the current user
  const ensureProfileExists = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.user) {
        return
      }

      const userId = session.user.id
      const userEmail = session.user.email
      const userMetadata = session.user.user_metadata

      // Check if profile exists
      const { data: existingProfile, error: profileCheckError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .maybeSingle()

      // If profile doesn't exist, create it
      // maybeSingle() returns null data (not error) when no row is found
      if (!existingProfile && !profileCheckError) {
        const authProvider = session.user.app_metadata?.provider || 'google'
        const authType = authProvider === 'google' ? 'google' : 'google'
        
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
            role: 'roblox-player',
          })

        if (profileCreateError) {
          console.error('Error creating profile:', profileCreateError)
        }
      }
    } catch (error) {
      console.error('Error ensuring profile exists:', error)
      // Don't throw - this is a safety check
    }
  }

  // Fetch mood history
  const fetchMoodHistory = async () => {
    try {
      setIsLoadingHistory(true)
      setHistoryError(null)

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        setHistoryError('Not authenticated')
        return
      }

      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error

      setMoodHistory(data || [])
    } catch (error) {
      console.error('Error fetching mood history:', error)
      setHistoryError(
        error instanceof Error ? error.message : 'Failed to load mood history'
      )
    } finally {
      setIsLoadingHistory(false)
    }
  }

  // Load mood history and ensure profile exists on mount
  useEffect(() => {
    ensureProfileExists().then(() => {
      fetchMoodHistory()
    })
  }, [])

  // Handle mood submission
  const handleSubmit = async () => {
    if (!selectedMood) {
      setSubmitError('Please select a mood')
      return
    }

    try {
      setIsSubmitting(true)
      setSubmitError(null)
      setSubmitSuccess(false)

      // Get session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session) {
        throw new Error('Not authenticated. Please sign in again.')
      }

      // Get Supabase URL from environment
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      if (!supabaseUrl) {
        throw new Error('Supabase URL not configured')
      }

      // Call Edge Function
      const response = await fetch(`${supabaseUrl}/functions/v1/submitMood`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          moodValue: selectedMood,
          context: context.trim() || null,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to submit mood')
      }

      // Success
      setSubmitSuccess(true)
      setSelectedMood(undefined)
      setContext('')

      // Refresh mood history
      await fetchMoodHistory()

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSubmitSuccess(false)
      }, 3000)
    } catch (error) {
      console.error('Error submitting mood:', error)
      setSubmitError(
        error instanceof Error ? error.message : 'Failed to submit mood'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            How are you feeling?
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Share your mood and track your happiness
          </p>
        </div>

        {/* Submission Card */}
        <Card>
          <CardHeader className="pb-4">
            <h2 className="text-2xl font-semibold">Submit Your Mood</h2>
          </CardHeader>
          <CardBody className="space-y-6">
            {/* Mood Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Select your mood (1-5)
              </label>
              <MoodPicker
                onSelect={setSelectedMood}
                selectedMood={selectedMood}
                disabled={isSubmitting}
              />
            </div>

            {/* Context Textarea */}
            <div>
              <label
                htmlFor="context"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Optional Context
              </label>
              <Textarea
                id="context"
                placeholder="What's on your mind? (optional)"
                value={context}
                onValueChange={setContext}
                disabled={isSubmitting}
                minRows={3}
                maxRows={6}
                className="w-full"
              />
            </div>

            {/* Submit Button */}
            <Button
              color="primary"
              size="lg"
              onPress={handleSubmit}
              disabled={!selectedMood || isSubmitting}
              className="w-full sm:w-auto"
              startContent={
                isSubmitting ? (
                  <Spinner size="sm" color="white" />
                ) : undefined
              }
            >
              {isSubmitting ? 'Submitting...' : 'Submit Mood'}
            </Button>

            {/* Success Message */}
            {submitSuccess && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-green-800 dark:text-green-200 font-medium">
                  ✓ Mood submitted successfully!
                </p>
              </div>
            )}

            {/* Error Message */}
            {submitError && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200 font-medium">
                  ✗ {submitError}
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Mood History Card */}
        <Card>
          <CardHeader className="pb-4">
            <h2 className="text-2xl font-semibold">Recent Mood History</h2>
          </CardHeader>
          <CardBody>
            {isLoadingHistory ? (
              <div className="flex items-center justify-center py-8">
                <Spinner size="lg" />
              </div>
            ) : historyError ? (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-yellow-800 dark:text-yellow-200">
                  {historyError}
                </p>
              </div>
            ) : moodHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>No mood entries yet. Submit your first mood above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {moodHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div className="text-4xl flex-shrink-0">
                      {MOOD_EMOJIS[entry.mood_value]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          Mood {entry.mood_value}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(entry.created_at)}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded">
                          {entry.source}
                        </span>
                      </div>
                      {entry.context && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {entry.context}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

