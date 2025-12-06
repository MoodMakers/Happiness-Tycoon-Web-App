'use client'

import { Card, CardBody, CardHeader } from '@heroui/react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { GetAnalyticsResponse } from '@/types'

interface AnalyticsChartProps {
  analytics: GetAnalyticsResponse
}

export default function AnalyticsChart({ analytics }: AnalyticsChartProps) {
  // Format date for display (short format)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  // Prepare data for line chart
  const lineChartData = analytics.entriesByDate.map((entry) => ({
    date: formatDate(entry.date),
    fullDate: entry.date,
    avgMood: Number(entry.avgMood.toFixed(2)),
    count: entry.count,
  }))

  // Prepare data for bar chart - ensure all moods 1-5 are represented
  const moodMap = new Map(
    analytics.moodDistribution.map((item) => [item.mood, item.count])
  )
  const barChartData = [1, 2, 3, 4, 5].map((mood) => ({
    mood: mood.toString(),
    count: moodMap.get(mood) || 0,
  }))

  // Color scheme for moods
  const moodColors: Record<number, string> = {
    1: '#ef4444', // red-500
    2: '#f97316', // orange-500
    3: '#eab308', // yellow-500
    4: '#22c55e', // green-500
    5: '#3b82f6', // blue-500
  }

  return (
    <div className="space-y-6">
      {/* Line Chart: Mood Trends Over Time */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Mood Trends Over Time</h2>
        </CardHeader>
        <CardBody>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                yAxisId="left"
                label={{ value: 'Average Mood', angle: -90, position: 'insideLeft' }}
                domain={[0, 5]}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                label={{ value: 'Entry Count', angle: 90, position: 'insideRight' }}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '8px',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'avgMood') {
                    return [value.toFixed(2), 'Average Mood']
                  }
                  return [value, 'Entry Count']
                }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="avgMood"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Average Mood"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="count"
                stroke="#22c55e"
                strokeWidth={2}
                name="Entry Count"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      {/* Bar Chart: Mood Distribution */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Mood Distribution</h2>
        </CardHeader>
        <CardBody>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="mood"
                label={{ value: 'Mood Value', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                label={{ value: 'Count', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '8px',
                }}
                formatter={(value: number) => [value, 'Entries']}
              />
              <Legend />
              <Bar
                dataKey="count"
                name="Entry Count"
                radius={[8, 8, 0, 0]}
              >
                {barChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={moodColors[parseInt(entry.mood)]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>
    </div>
  )
}

