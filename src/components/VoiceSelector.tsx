'use client'

interface VoiceSelectorProps {
  voices: SpeechSynthesisVoice[]
  selectedVoice: SpeechSynthesisVoice | null
  onVoiceChange: (voice: SpeechSynthesisVoice | null) => void
  language: 'ja-JP' | 'en-US'
}

export function VoiceSelector({ 
  voices, 
  selectedVoice, 
  onVoiceChange,
  language 
}: VoiceSelectorProps) {
  // 現在の言語に対応する音声のみフィルタリング
  const filteredVoices = voices.filter(voice => 
    voice.lang.startsWith(language.split('-')[0])
  )

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const voiceName = e.target.value
    if (voiceName === 'auto') {
      onVoiceChange(null)
    } else {
      const voice = voices.find(v => v.name === voiceName)
      onVoiceChange(voice || null)
    }
  }

  return (
    <div className="voice-selector">
      <label className="block text-sm font-medium text-cyan-400 mb-2">
        🎤 音声選択
      </label>
      <select
        value={selectedVoice?.name || 'auto'}
        onChange={handleChange}
        className="w-full px-4 py-3 bg-slate-900/80 border border-cyan-500/30 rounded-lg
                   text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50
                   focus:border-cyan-400 transition-all duration-300
                   hover:border-cyan-400/50"
      >
        <option value="auto">🔄 自動選択（推奨）</option>
        {filteredVoices.map((voice) => (
          <option key={voice.name} value={voice.name}>
            {voice.name} {voice.localService ? '(ローカル)' : '(オンライン)'}
          </option>
        ))}
      </select>
      {filteredVoices.length === 0 && (
        <p className="mt-2 text-xs text-yellow-400">
          ⚠️ この言語の音声が見つかりません。ブラウザの設定を確認してください。
        </p>
      )}
      <p className="mt-2 text-xs text-slate-400">
        💡 漢字の読み方が気になる場合は、異なる音声エンジンを試してみてください。
      </p>
    </div>
  )
}

