'use client'

import { memo } from 'react'

interface PlaybackControlsProps {
  isSpeaking: boolean
  isPaused: boolean
  onPlay: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  disabled?: boolean
}

export const PlaybackControls = memo(function PlaybackControls({
  isSpeaking,
  isPaused,
  onPlay,
  onPause,
  onResume,
  onStop,
  disabled = false,
}: PlaybackControlsProps) {
  return (
    <div className="flex items-center gap-4">
      {/* Play/Pause Button */}
      {!isSpeaking || isPaused ? (
        <button
          onClick={isPaused ? onResume : onPlay}
          disabled={disabled}
          className={`
            w-16 h-16 rounded-full flex items-center justify-center
            bg-gradient-to-br from-pink-500 to-purple-600
            border-2 border-pink-400/50 shadow-lg shadow-pink-500/30
            transition-all duration-300 btn-glow
            ${disabled 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:scale-110 hover:shadow-pink-500/50 active:scale-95'
            }
          `}
          aria-label={isPaused ? 'Resume' : 'Play'}
        >
          <svg className="w-7 h-7 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      ) : (
        <button
          onClick={onPause}
          className="
            w-16 h-16 rounded-full flex items-center justify-center
            bg-gradient-to-br from-cyan-500 to-blue-600
            border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/30
            transition-all duration-300 btn-glow
            hover:scale-110 hover:shadow-cyan-500/50 active:scale-95
          "
          aria-label="Pause"
        >
          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        </button>
      )}

      {/* Stop Button */}
      <button
        onClick={onStop}
        disabled={!isSpeaking && !isPaused}
        className={`
          w-12 h-12 rounded-full flex items-center justify-center
          bg-gradient-to-br from-red-500 to-orange-600
          border-2 border-red-400/50 shadow-lg shadow-red-500/20
          transition-all duration-300
          ${!isSpeaking && !isPaused
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:scale-110 hover:shadow-red-500/40 active:scale-95'
          }
        `}
        aria-label="Stop"
      >
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 6h12v12H6z" />
        </svg>
      </button>

      {/* Speaking Indicator */}
      {isSpeaking && !isPaused && (
        <div className="flex items-center gap-1 ml-4">
          <div className="wave-bar" />
          <div className="wave-bar" />
          <div className="wave-bar" />
          <div className="wave-bar" />
          <div className="wave-bar" />
        </div>
      )}

      {isPaused && (
        <span className="ml-4 text-yellow-400 text-sm font-medium animate-pulse">
          PAUSED
        </span>
      )}
    </div>
  )
})


