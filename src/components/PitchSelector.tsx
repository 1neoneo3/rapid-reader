'use client'

import { memo } from 'react'

interface PitchSelectorProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export const PitchSelector = memo(function PitchSelector({
  value,
  onChange,
  disabled = false,
}: PitchSelectorProps) {
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value)
    onChange(newValue)
  }

  // ピッチの説明を取得
  const getPitchDescription = () => {
    if (value < 0.8) return '低め（落ち着いた声）'
    if (value < 1.0) return 'やや低め'
    if (value === 1.0) return '標準'
    if (value <= 1.2) return 'やや高め'
    return '高め'
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-cyan-400 uppercase tracking-wider font-['Orbitron']">
        Pitch: {value.toFixed(2)} <span className="text-gray-500 normal-case">({getPitchDescription()})</span>
      </label>
      
      {/* スライダー */}
      <div className="relative">
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.05"
          value={value}
          onChange={handleSliderChange}
          disabled={disabled}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-gradient-to-r
            [&::-webkit-slider-thumb]:from-green-400
            [&::-webkit-slider-thumb]:to-teal-500
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:shadow-green-500/50
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-green-300
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:hover:scale-110
            disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>低</span>
          <span>標準</span>
          <span>高</span>
        </div>
      </div>

      {/* ヒント */}
      <p className="text-xs text-gray-500">
        💡 高速再生時は低めのピッチで聞き取りやすくなります
      </p>
    </div>
  )
})

