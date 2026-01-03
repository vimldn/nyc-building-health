import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NYC Building Health Check',
  description: 'Check the health score of any NYC rental building before you sign a lease',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  )
}
