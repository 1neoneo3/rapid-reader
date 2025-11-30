import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Rapid Reader - 高速音読アプリ',
  description: 'Markdownファイルを高速で音読するアプリ',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen cyber-grid">{children}</body>
    </html>
  )
}


