import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import WebSocketProvider from '@/components/WebSocketProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'OmniSwarm OS',
  description: '3D Spatial WebXR Operating System for Codebases',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.jpg" />
      </head>
      <body className={`${inter.className} text-white overflow-hidden bg-[#050510]`}>
        <WebSocketProvider>
          {children}
        </WebSocketProvider>
      </body>
    </html>
  )
}
