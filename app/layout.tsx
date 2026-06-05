import type React from "react"
import type { Metadata, Viewport } from "next"
import "./globals.css"
import { LanguageProvider } from "@/lib/i18n/language-context"
import { Toaster } from "@/components/ui/toaster"
import { Providers } from './components/providers'
import { generateMetadata as generateDynamicMetadata } from '@/lib/metadata'

// 使用系统字体栈代替 Google Fonts，避免 Docker 构建时网络问题
const inter = {
  className: 'font-sans'
}

export const viewport: Viewport = {
  themeColor: '#1E3A8A'
}

// 使用动态元数据生成函数
export async function generateMetadata(): Promise<Metadata> {
  return await generateDynamicMetadata();
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh">
      <body>
        <Providers>
          <LanguageProvider>
            {children}
            <Toaster />
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  )
}
