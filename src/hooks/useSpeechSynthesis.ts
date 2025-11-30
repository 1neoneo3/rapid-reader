'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export type Language = 'ja-JP' | 'en-US'

interface UseSpeechSynthesisProps {
  rate: number
  pitch: number
  language: Language
  selectedVoice?: SpeechSynthesisVoice | null
  onEnd?: () => void
  onBoundary?: (charIndex: number) => void
}

interface UseSpeechSynthesisReturn {
  speak: (text: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  isSpeaking: boolean
  isPaused: boolean
  isSupported: boolean
  isLoading: boolean
  voices: SpeechSynthesisVoice[]
  currentCharIndex: number
  getVoicesForLanguage: (lang: Language) => SpeechSynthesisVoice[]
}

export function useSpeechSynthesis({
  rate,
  pitch,
  language,
  selectedVoice,
  onEnd,
  onBoundary,
}: UseSpeechSynthesisProps): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [currentCharIndex, setCurrentCharIndex] = useState(0)

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const chunkQueueRef = useRef<string[]>([])
  const chunkIndexRef = useRef(0)
  const chunkCharOffsetRef = useRef(0)
  const chunkPauseRef = useRef(60)
  const isChunkModeRef = useRef(false)
  const fullTextRef = useRef('')
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    const checkSupport = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setIsSupported(true)
        synthRef.current = window.speechSynthesis
        
        const loadVoices = () => {
          const availableVoices = window.speechSynthesis.getVoices()
          if (availableVoices.length > 0) {
            setVoices(availableVoices)
          }
        }

        loadVoices()
        window.speechSynthesis.onvoiceschanged = loadVoices
        setTimeout(loadVoices, 100)
        setTimeout(loadVoices, 500)
      } else {
        setIsSupported(false)
      }
      setIsLoading(false)
    }

    checkSupport()
  }, [])

  const getVoicesForLanguage = useCallback((lang: Language): SpeechSynthesisVoice[] => {
    return voices.filter(voice => voice.lang.startsWith(lang.split('-')[0]))
  }, [voices])

  const getBestVoiceForLanguage = useCallback((lang: Language): SpeechSynthesisVoice | null => {
    const allVoices = typeof window !== 'undefined' && window.speechSynthesis 
      ? window.speechSynthesis.getVoices() 
      : []
    const filteredVoices = allVoices.filter(voice => voice.lang.startsWith(lang.split('-')[0]))
    
    if (lang === 'ja-JP') {
      // まずローカル音声を優先（Kyoko、Otoyaなど）- オンライン音声より安定
      const localJapaneseVoice = filteredVoices.find(voice => 
        voice.localService && voice.lang.startsWith('ja')
      )
      if (localJapaneseVoice) return localJapaneseVoice
      
      // macOSのKyoko/Otoya
      const premiumVoice = filteredVoices.find(voice => 
        voice.name.toLowerCase().includes('kyoko') ||
        voice.name.toLowerCase().includes('otoya')
      )
      if (premiumVoice) return premiumVoice
    }
    
    if (lang === 'en-US') {
      // ローカル音声を優先
      const localEnglishVoice = filteredVoices.find(voice => 
        voice.localService && voice.lang.startsWith('en')
      )
      if (localEnglishVoice) return localEnglishVoice
    }
    
    const nativeVoice = filteredVoices.find(voice => voice.localService)
    if (nativeVoice) return nativeVoice
    
    return filteredVoices[0] || null
  }, [])

  const getChunkSizeForRate = useCallback((requestedRate: number) => {
    if (requestedRate >= 2.5) return 90
    if (requestedRate >= 2.0) return 130
    if (requestedRate > 1.5) return 180
    return 260
  }, [])

  const getChunkPauseForRate = useCallback((requestedRate: number) => {
    if (requestedRate >= 2.5) return 40
    if (requestedRate >= 2.0) return 55
    if (requestedRate > 1.5) return 65
    return 80
  }, [])

  const splitTextForGoogleVoice = useCallback((text: string, requestedRate: number): string[] => {
    const maxChunkSize = getChunkSizeForRate(requestedRate)
    const sentences = text
      .replace(/\s+/g, ' ')
      .split(/(?<=[。．\.！？!?\n])/)
      .map((sentence) => sentence.trim())
      .filter(Boolean)

    const chunks: string[] = []
    let currentChunk = ''

    sentences.forEach((sentence) => {
      if ((currentChunk + sentence).length > maxChunkSize) {
        if (currentChunk) {
          chunks.push(currentChunk)
          currentChunk = ''
        }
      }
      if (sentence.length > maxChunkSize) {
        // 極端に長い場合は強制的に分割
        const sliceSize = Math.max(80, maxChunkSize - 30)
        for (let i = 0; i < sentence.length; i += sliceSize) {
          chunks.push(sentence.slice(i, i + sliceSize))
        }
      } else {
        currentChunk += sentence
      }
    })

    if (currentChunk) {
      chunks.push(currentChunk)
    }

    return chunks.length ? chunks : [text]
  }, [getChunkSizeForRate])

  const isGoogleJapaneseOnline = useCallback((voice?: SpeechSynthesisVoice | null) => {
    if (!voice) return false
    const lowerName = voice.name.toLowerCase()
    return (
      !voice.localService &&
      (lowerName.includes('google') && lowerName.includes('日本語')) // mac chrome
    )
  }, [])

  const updateCharIndex = useCallback(
    (charIndex: number) => {
      const absoluteIndex = isChunkModeRef.current
        ? chunkCharOffsetRef.current + charIndex
        : charIndex
      setCurrentCharIndex(absoluteIndex)
      onBoundary?.(absoluteIndex)
    },
    [onBoundary],
  )

  const handleUtteranceStart = useCallback(() => {
    setIsSpeaking(true)
    setIsPaused(false)
  }, [])

  const resetSpeechState = useCallback(() => {
    isChunkModeRef.current = false
    chunkQueueRef.current = []
    chunkIndexRef.current = 0
    chunkCharOffsetRef.current = 0
    setIsSpeaking(false)
    setIsPaused(false)
    setCurrentCharIndex(0)
  }, [])

  const playChunkAtIndex = useCallback(
    (voice: SpeechSynthesisVoice | null) => {
      if (!synthRef.current) return

      const chunk = chunkQueueRef.current[chunkIndexRef.current]
      if (!chunk) {
        resetSpeechState()
        onEnd?.()
        return
      }

      const utterance = new SpeechSynthesisUtterance(chunk)
      utterance.rate = rate
      utterance.pitch = pitch
      utterance.lang = language
      if (voice) utterance.voice = voice

      utterance.onstart = handleUtteranceStart
      utterance.onboundary = (event) => {
        updateCharIndex(event.charIndex)
      }
      utterance.onerror = (event) => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          console.error('Speech error:', event.error)
        }
        resetSpeechState()
      }
      utterance.onend = () => {
        chunkCharOffsetRef.current += chunk.length
        chunkIndexRef.current += 1
        if (chunkQueueRef.current[chunkIndexRef.current]) {
          setTimeout(() => playChunkAtIndex(voice), chunkPauseRef.current)
        } else {
          resetSpeechState()
          onEnd?.()
        }
      }

      utteranceRef.current = utterance
      synthRef.current.cancel()
      synthRef.current.speak(utterance)
    },
    [handleUtteranceStart, language, onEnd, pitch, rate, resetSpeechState, updateCharIndex],
  )

  const speak = useCallback(
    (text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.error('Speech synthesis not supported')
      return
    }
    
    if (!text.trim()) {
      console.error('No text to speak')
      return
    }

      if (!synthRef.current) {
        synthRef.current = window.speechSynthesis
      }

      synthRef.current.cancel()
      fullTextRef.current = text
      chunkCharOffsetRef.current = 0
      const voice = selectedVoice || getBestVoiceForLanguage(language)

      if (isGoogleJapaneseOnline(voice) && text.length > 400) {
        isChunkModeRef.current = true
        chunkQueueRef.current = splitTextForGoogleVoice(text, rate)
        chunkIndexRef.current = 0
        chunkPauseRef.current = getChunkPauseForRate(rate)
        playChunkAtIndex(voice || null)
        return
      }

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = rate
      utterance.pitch = pitch
      utterance.lang = language
      if (voice) utterance.voice = voice

      utterance.onstart = handleUtteranceStart
      utterance.onend = () => {
        resetSpeechState()
        onEnd?.()
      }
      utterance.onerror = (event) => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          console.error('Speech error:', event.error)
        }
        resetSpeechState()
      }
      utterance.onpause = () => setIsPaused(true)
      utterance.onresume = () => setIsPaused(false)
      utterance.onboundary = (event) => {
        updateCharIndex(event.charIndex)
      }

      utteranceRef.current = utterance
      setTimeout(() => {
        synthRef.current?.speak(utterance)
      }, 50)
    },
    [
      getBestVoiceForLanguage,
      getChunkPauseForRate,
      handleUtteranceStart,
      isGoogleJapaneseOnline,
      language,
      onEnd,
      pitch,
      playChunkAtIndex,
      rate,
      resetSpeechState,
      selectedVoice,
      splitTextForGoogleVoice,
      updateCharIndex,
    ],
  )

  const pause = useCallback(() => {
    if (synthRef.current && isSpeaking) {
      synthRef.current.pause()
      setIsPaused(true)
    }
  }, [isSpeaking])

  const resume = useCallback(() => {
    if (synthRef.current && isPaused) {
      synthRef.current.resume()
      setIsPaused(false)
    }
  }, [isPaused])

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
    }
    resetSpeechState()
  }, [resetSpeechState])

  return {
    speak,
    pause,
    resume,
    stop,
    isSpeaking,
    isPaused,
    isSupported,
    isLoading,
    voices,
    currentCharIndex,
    getVoicesForLanguage,
  }
}
