import { Playfair_Display, Space_Mono } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-playfair',
  display: 'swap',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
})

export const metadata = {
  title: 'Polaroid — Instant Memories',
  description: 'Simulasi kamera instan vintage di browser.',
  themeColor: '#0d0d0d',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${playfair.variable} ${spaceMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-film-bg text-film-cream min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
