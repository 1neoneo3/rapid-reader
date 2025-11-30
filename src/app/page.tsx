'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useSpeechSynthesis, Language } from '@/hooks/useSpeechSynthesis'
import { FileUploader } from '@/components/FileUploader'
import { SpeedSelector } from '@/components/SpeedSelector'
import { LanguageSelector } from '@/components/LanguageSelector'
import { VoiceSelector } from '@/components/VoiceSelector'
import { PitchSelector } from '@/components/PitchSelector'
import { PlaybackControls } from '@/components/PlaybackControls'
import { MarkdownViewer } from '@/components/MarkdownViewer'

// Extract plain text from markdown
function extractTextFromMarkdown(markdown: string): string {
  return markdown
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`[^`]+`/g, '')
    // Remove images
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // Remove links but keep text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove headers markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic markers
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove horizontal rules
    .replace(/^(-{3,}|\*{3,}|_{3,})$/gm, '')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove list markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Clean up extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// 速度に応じた推奨ピッチを計算（高速時に聞き取りやすく）
function getRecommendedPitch(speed: number): number {
  // 速度が上がるほどピッチを下げる（聞き取りやすくするため）
  if (speed <= 1.0) return 1.0
  if (speed <= 1.5) return 1.0 - (speed - 1.0) * 0.1 // 1.5倍で0.95
  if (speed <= 2.0) return 0.95 - (speed - 1.5) * 0.1 // 2.0倍で0.9
  return 0.85 // 2.0倍以上は0.85で固定
}

export default function Home() {
  const [markdown, setMarkdown] = useState('')
  const [fileName, setFileName] = useState('')
  const [speed, setSpeed] = useState(1.0)
  const [pitch, setPitch] = useState(1.0)
  const [language, setLanguage] = useState<Language>('ja-JP')
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [autoAdjust, setAutoAdjust] = useState(true) // 自動調整モード

  const {
    speak,
    pause,
    resume,
    stop,
    isSpeaking,
    isPaused,
    isSupported,
    isLoading,
    voices,
  } = useSpeechSynthesis({
    rate: speed,
    pitch,
    language,
    selectedVoice,
  })

  const plainText = useMemo(() => extractTextFromMarkdown(markdown), [markdown])

  // 自動調整モードの場合、速度変更時にピッチを自動調整
  useEffect(() => {
    if (autoAdjust) {
      setPitch(getRecommendedPitch(speed))
    }
  }, [speed, autoAdjust])

  const handleFileLoad = useCallback((content: string, name: string) => {
    setMarkdown(content)
    setFileName(name)
    stop()
  }, [stop])

  const handlePlay = useCallback(() => {
    if (plainText) {
      speak(plainText)
    }
  }, [plainText, speak])

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed)
  }, [])

  const handleLanguageChange = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage)
    // 言語が変わったら音声選択をリセット
    setSelectedVoice(null)
    if (isSpeaking) {
      stop()
    }
  }, [isSpeaking, stop])

  const handleVoiceChange = useCallback((voice: SpeechSynthesisVoice | null) => {
    setSelectedVoice(voice)
    if (isSpeaking) {
      stop()
    }
  }, [isSpeaking, stop])

  const handlePitchChange = useCallback((newPitch: number) => {
    setPitch(newPitch)
    if (autoAdjust) {
      setAutoAdjust(false) // 手動変更したら自動調整をオフ
    }
  }, [autoAdjust])

  return (
    <main className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8 animate-slide-up">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 font-['Orbitron']">
          <span className="bg-gradient-to-r from-cyan-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            RAPID READER
          </span>
        </h1>
        <p className="text-center text-gray-400 text-sm md:text-base">
          高速音読でMarkdownを聴く
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* File Upload */}
        <section 
          className="animate-slide-up"
          style={{ animationDelay: '0.1s' }}
        >
          <FileUploader onFileLoad={handleFileLoad} />
        </section>

        {/* Controls Panel */}
        <section 
          className="bg-gradient-to-br from-gray-900/80 to-purple-900/30 rounded-2xl p-6 border border-purple-500/20 backdrop-blur-sm animate-slide-up"
          style={{ animationDelay: '0.2s' }}
        >
          {/* 初期化中の表示 */}
          {isLoading && (
            <div className="mb-4 p-4 bg-cyan-500/20 border border-cyan-500/50 rounded-lg text-cyan-300 flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              音声エンジンを初期化中...
            </div>
          )}

          {/* サポートされていない場合のエラー表示（初期化完了後のみ） */}
          {!isLoading && !isSupported && (
            <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300">
              ⚠️ お使いのブラウザは音声合成をサポートしていません
            </div>
          )}

          {/* 速度とピッチの自動調整トグル */}
          <div className="mb-4 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoAdjust}
                onChange={(e) => setAutoAdjust(e.target.checked)}
                className="w-4 h-4 rounded border-cyan-500 bg-gray-800 text-cyan-500 
                  focus:ring-cyan-500 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-cyan-300">
                速度に応じてピッチを自動調整
              </span>
            </label>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <SpeedSelector 
              value={speed} 
              onChange={handleSpeedChange}
              disabled={!isSupported || isLoading}
            />
            <LanguageSelector 
              value={language} 
              onChange={handleLanguageChange}
              disabled={isSpeaking || isLoading}
            />
          </div>

          {/* ピッチ調整 */}
          <div className="mb-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50">
            <PitchSelector
              value={pitch}
              onChange={handlePitchChange}
              disabled={!isSupported || isLoading}
            />
          </div>

          {/* Voice Selector */}
          <div className="mb-6">
            <VoiceSelector
              voices={voices}
              selectedVoice={selectedVoice}
              onVoiceChange={handleVoiceChange}
              language={language}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-purple-500/20">
            <PlaybackControls
              isSpeaking={isSpeaking}
              isPaused={isPaused}
              onPlay={handlePlay}
              onPause={pause}
              onResume={resume}
              onStop={stop}
              disabled={!markdown || !isSupported || isLoading}
            />

            {fileName && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="truncate max-w-[200px]">{fileName}</span>
              </div>
            )}
          </div>
        </section>

        {/* Markdown Preview */}
        <section 
          className="animate-slide-up"
          style={{ animationDelay: '0.3s' }}
        >
          <h2 className="text-lg font-semibold text-cyan-400 mb-3 font-['Orbitron'] flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Preview
          </h2>
          <MarkdownViewer content={markdown} isReading={isSpeaking} />
        </section>

        {/* Footer */}
        <footer className="text-center text-gray-600 text-sm py-8">
          <p>Web Speech API を使用した高速音読アプリ</p>
        </footer>
      </div>
    </main>
  )
}
