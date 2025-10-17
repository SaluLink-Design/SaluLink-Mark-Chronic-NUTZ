import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SaluLink Chronic App',
  description: 'PMB-compliant chronic condition documentation and treatment management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
