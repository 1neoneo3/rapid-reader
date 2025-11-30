'use client'

import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownViewerProps {
  content: string
  isReading: boolean
}

export const MarkdownViewer = memo(function MarkdownViewer({
  content,
  isReading,
}: MarkdownViewerProps) {
  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-lg">MDファイルをアップロードしてください</p>
      </div>
    )
  }

  return (
    <div className={`
      markdown-content p-6 rounded-xl 
      bg-gradient-to-br from-gray-900/50 to-purple-900/20
      border border-purple-500/20
      max-h-[500px] overflow-y-auto
      transition-all duration-300
      ${isReading ? 'ring-2 ring-cyan-400/30 shadow-lg shadow-cyan-500/10' : ''}
    `}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  )
})


