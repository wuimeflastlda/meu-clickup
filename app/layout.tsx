import type { Metadata } from 'next'
import { Inter } from 'next/font/google' // Fonte premium
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Meu Workspace',
  description: 'Gerenciamento de tarefas sofisticado',
}

// app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className} suppressHydrationWarning> {/* <-- ADICIONE AQUI */}
        {children}
      </body>
    </html>
  )
}