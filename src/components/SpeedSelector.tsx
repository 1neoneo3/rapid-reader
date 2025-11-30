'use client'

import { memo } from 'react'

interface SpeedSelectorProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

// 0.25刻みで細かく調整可能
const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0]

export const SpeedSelector = memo(function SpeedSelector({
  value,
  onChange,
  disabled = false,
}: SpeedSelectorProps) {
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value)
    onChange(newValue)
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-cyan-400 uppercase tracking-wider font-['Orbitron']">
        Speed: {value.toFixed(2)}x
      </label>
      
      {/* スライダー（連続調整） */}
      <div className="relative">
        <input
          type="range"
          min="0.5"
          max="3.0"
          step="0.05"
          value={value}
          onChange={handleSliderChange}
          disabled={disabled}
          className={`
            w-full h-2 rounded-lg appearance-none cursor-pointer
            bg-gradient-to-r from-cyan-900 to-purple-900
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-gradient-to-r
            [&::-webkit-slider-thumb]:from-pink-500
            [&::-webkit-slider-thumb]:to-purple-500
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:shadow-pink-500/50
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white/30
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-gradient-to-r
            [&::-moz-range-thumb]:from-pink-500
            [&::-moz-range-thumb]:to-purple-500
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white/30
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        />
        {/* スライダーの目盛り */}
        <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
          <span>0.5x</span>
          <span>1.0x</span>
          <span>1.5x</span>
          <span>2.0x</span>
          <span>2.5x</span>
          <span>3.0x</span>
        </div>
      </div>

      {/* プリセットボタン */}
      <div className="flex gap-1.5 flex-wrap mt-2">
        {SPEED_OPTIONS.map((speed) => (
          <button
            key={speed}
            onClick={() => onChange(speed)}
            disabled={disabled}
            className={`
              px-3 py-1.5 rounded-lg font-bold text-xs transition-all duration-300
              border font-['Orbitron']
              ${Math.abs(value - speed) < 0.01
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 border-pink-400 text-white shadow-lg shadow-pink-500/30'
                : 'bg-transparent border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-400/10'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {speed.toFixed(speed % 1 === 0 ? 1 : 2)}x
          </button>
        ))}
      </div>
    </div>
  )
})
