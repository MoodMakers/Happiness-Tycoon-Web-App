'use client'

import { useState, useEffect } from 'react'
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Select,
  SelectItem,
  Spinner,
} from '@heroui/react'
import AnalyticsChart from '@/components/AnalyticsChart'
import { createSupabaseClient } from '@/lib/supabase/client'
import type { GetAnalyticsResponse } from '@/types'

export const dynamic = 'force-dynamic'

interface AnalyticsFilters {
  startDate?: string
  endDate?: string
  source?: 'all' | 'web' | 'roblox'
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<GetAnalyticsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<AnalyticsFilters>({
    source: 'all',
  })

  const supabase = createSupabaseClient()

  // Fetch analytics data
  const fetchAnalytics = async () => {
    try {
      setIsLoading(true)
      setError(null)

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

      // Prepare request body with filters
      const requestBody: {
        startDate?: string
        endDate?: string
        source?: 'web' | 'roblox'
      } = {}

      if (filters.startDate) {
        requestBody.startDate = filters.startDate
      }
      if (filters.endDate) {
        requestBody.endDate = filters.endDate
      }
      if (filters.source && filters.source !== 'all') {
        requestBody.source = filters.source
      }

      // Call Edge Function
      const response = await fetch(`${supabaseUrl}/functions/v1/getAnalytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(requestBody),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch analytics')
      }

      setAnalytics(result)
    } catch (error) {
      console.error('Error fetching analytics:', error)
      setError(
        error instanceof Error ? error.message : 'Failed to load analytics data'
      )
    } finally {
      setIsLoading(false)
    }
  }

  // Load analytics on mount
  useEffect(() => {
    fetchAnalytics()
  }, [])

  // Handle filter changes
  const handleFilterChange = (key: keyof AnalyticsFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }))
  }

  // Handle apply filters
  const handleApplyFilters = () => {
    fetchAnalytics()
  }

  // Format number with commas
  const formatNumber = (num: number) => {
    return num.toLocaleString()
  }

  // Format average mood to 2 decimal places
  const formatAverageMood = (avg: number) => {
    return avg.toFixed(2)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Admin Dashboard
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Analytics and insights for mood entries
          </p>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader className="pb-4">
            <h2 className="text-xl font-semibold">Filters</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Start Date */}
              <div>
                <label
                  htmlFor="startDate"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* End Date */}
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  End Date
                </label>
                <input
                  id="endDate"
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Source Filter */}
              <div>
                <label
                  htmlFor="source"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Source
                </label>
                <Select
                  id="source"
                  selectedKeys={filters.source ? [filters.source] : []}
                  onSelectionChange={(keys) => {
                    const value = Array.from(keys)[0] as string
                    handleFilterChange('source', value || 'all')
                  }}
                  className="w-full"
                  aria-label="Select source filter"
                >
                  <SelectItem key="all">
                    All Sources
                  </SelectItem>
                  <SelectItem key="web">
                    Web
                  </SelectItem>
                  <SelectItem key="roblox">
                    Roblox
                  </SelectItem>
                </Select>
              </div>

              {/* Apply Button */}
              <div className="flex items-end">
                <Button
                  color="primary"
                  size="lg"
                  onPress={handleApplyFilters}
                  disabled={isLoading}
                  className="w-full"
                  startContent={
                    isLoading ? (
                      <Spinner size="sm" color="white" />
                    ) : undefined
                  }
                >
                  {isLoading ? 'Loading...' : 'Apply Filters'}
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Error Message */}
        {error && (
          <Card>
            <CardBody>
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200 font-medium">
                  ✗ {error}
                </p>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && !analytics && (
          <Card>
            <CardBody>
              <div className="flex items-center justify-center py-12">
                <Spinner size="lg" />
              </div>
            </CardBody>
          </Card>
        )}

        {/* Summary Cards */}
        {analytics && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Entries Card */}
              <Card>
                <CardHeader className="pb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Total Entries
                  </h3>
                </CardHeader>
                <CardBody>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {formatNumber(analytics.totalEntries)}
                  </p>
                </CardBody>
              </Card>

              {/* Average Mood Card */}
              <Card>
                <CardHeader className="pb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Average Mood
                  </h3>
                </CardHeader>
                <CardBody>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {formatAverageMood(analytics.averageMood)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    out of 5.0
                  </p>
                </CardBody>
              </Card>

              {/* Entries by Source Card */}
              <Card>
                <CardHeader className="pb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Entries by Source
                  </h3>
                </CardHeader>
                <CardBody>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Web:</span>
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {formatNumber(analytics.entriesBySource.web)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Roblox:</span>
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {formatNumber(analytics.entriesBySource.roblox)}
                      </span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* Analytics Charts */}
            <AnalyticsChart analytics={analytics} />
          </>
        )}
      </div>
    </div>
  )
}

