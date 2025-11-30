'use client'

import { memo, useCallback, useRef, useState } from 'react'

interface FileUploaderProps {
  onFileLoad: (content: string, filename: string) => void
}

export const FileUploader = memo(function FileUploader({
  onFileLoad,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.md')) {
      alert('Markdownファイル (.md) のみ対応しています')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setFileName(file.name)
      onFileLoad(content, file.name)
    }
    reader.readAsText(file)
  }, [onFileLoad])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        relative p-8 rounded-xl border-2 border-dashed cursor-pointer
        transition-all duration-300 group
        ${isDragging
          ? 'border-cyan-400 bg-cyan-400/10 scale-[1.02]'
          : 'border-purple-500/50 hover:border-pink-400 bg-white/5'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".md"
        onChange={handleInputChange}
        className="hidden"
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={`
          w-16 h-16 rounded-full flex items-center justify-center
          transition-all duration-300
          ${isDragging ? 'bg-cyan-500/20' : 'bg-purple-500/20 group-hover:bg-pink-500/20'}
        `}>
          <svg
            className={`w-8 h-8 transition-colors duration-300 ${
              isDragging ? 'text-cyan-400' : 'text-purple-400 group-hover:text-pink-400'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </div>
        
        {fileName ? (
          <div className="text-center">
            <p className="text-cyan-400 font-medium">{fileName}</p>
            <p className="text-sm text-gray-400 mt-1">クリックで別のファイルを選択</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-lg font-medium text-white/90">
              MDファイルをドラッグ＆ドロップ
            </p>
            <p className="text-sm text-gray-400 mt-1">
              またはクリックして選択
            </p>
          </div>
        )}
      </div>

      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400/50 rounded-tl" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-400/50 rounded-tr" />
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-pink-400/50 rounded-bl" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-pink-400/50 rounded-br" />
    </div>
  )
})


