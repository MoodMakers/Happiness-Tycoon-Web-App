/**
 * Shared types for the web application
 */

export interface GetAnalyticsResponse {
  totalEntries: number
  averageMood: number
  entriesBySource: {
    web: number
    roblox: number
  }
  entriesByDate: Array<{
    date: string
    count: number
    avgMood: number
  }>
  moodDistribution: Array<{
    mood: number
    count: number
  }>
}

