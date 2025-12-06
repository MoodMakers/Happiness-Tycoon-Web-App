'use client'

import { Button } from '@heroui/react'

interface MoodPickerProps {
  onSelect: (mood: number) => void
  selectedMood?: number
  disabled?: boolean
}

const MOODS = [
  { value: 1, emoji: '😢', label: 'Very Sad' },
  { value: 2, emoji: '😕', label: 'Sad' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Happy' },
  { value: 5, emoji: '😄', label: 'Very Happy' },
] as const

export default function MoodPicker({
  onSelect,
  selectedMood,
  disabled = false,
}: MoodPickerProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full">
      {MOODS.map((mood) => {
        const isSelected = selectedMood === mood.value

        return (
          <Button
            key={mood.value}
            onPress={() => !disabled && onSelect(mood.value)}
            disabled={disabled}
            color={isSelected ? 'primary' : 'default'}
            variant={isSelected ? 'solid' : 'bordered'}
            size="lg"
            className={`
              flex-1 min-h-[80px] sm:min-h-[100px]
              flex flex-col items-center justify-center gap-2
              text-base sm:text-lg
              transition-all duration-200
              ${isSelected ? 'ring-2 ring-primary-500 ring-offset-2' : ''}
            `}
            aria-label={`Select mood: ${mood.label}`}
            aria-pressed={isSelected}
          >
            <span className="text-3xl sm:text-4xl" role="img" aria-hidden="true">
              {mood.emoji}
            </span>
            <span className="font-medium">{mood.label}</span>
          </Button>
        )
      })}
    </div>
  )
}

