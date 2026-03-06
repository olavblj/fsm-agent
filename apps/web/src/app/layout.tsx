import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FSM Agent',
  description: 'Create, test, and validate agentic state machines',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
