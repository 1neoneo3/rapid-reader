'use client'

import { memo } from 'react'
import type { Language } from '@/hooks/useSpeechSynthesis'

interface LanguageSelectorProps {
  value: Language
  onChange: (value: Language) => void
  disabled?: boolean
}

const LANGUAGES: { value: Language; label: string; flag: string }[] = [
  { value: 'ja-JP', label: '日本語', flag: '🇯🇵' },
  { value: 'en-US', label: 'English', flag: '🇺🇸' },
]

export const LanguageSelector = memo(function LanguageSelector({
  value,
  onChange,
  disabled = false,
}: LanguageSelectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-cyan-400 uppercase tracking-wider font-['Orbitron']">
        Language
      </label>
      <div className="flex gap-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            onClick={() => onChange(lang.value)}
            disabled={disabled}
            className={`
              px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300
              border-2 flex items-center gap-2
              ${value === lang.value
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white shadow-lg shadow-cyan-500/30'
                : 'bg-transparent border-purple-500/30 text-purple-300 hover:border-purple-400 hover:bg-purple-400/10'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className="text-lg">{lang.flag}</span>
            <span>{lang.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
})


