"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowLeft, Gamepad2 } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { t } = useLanguage()
  const handleBackToHome = () => {
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-blue-800 to-purple-900 relative overflow-hidden">
      {/* 背景图案 */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        
        {/* 装饰性游戏元素 */}
        <div className="absolute top-10 right-10 text-blue-300/20 rotate-12">
          <Image 
            src="/images/game-elements/controller-pattern.svg"
            width={120}
            height={120}
            alt=""
            className="opacity-20"
          />
        </div>
        <div className="absolute bottom-10 left-10 text-purple-300/20 -rotate-12">
          <Image 
            src="/images/game-elements/controller-pattern.svg"
            width={100}
            height={100}
            alt=""
            className="opacity-15"
          />
        </div>
        <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2">
          <Image 
            src="/images/game-elements/pixel-stars.svg"
            width={150}
            height={150}
            alt=""
            className="text-blue-200"
          />
        </div>
        <div className="absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2">
          <Image 
            src="/images/game-elements/pixel-stars.svg"
            width={120}
            height={120}
            alt=""
            className="text-purple-200"
          />
        </div>
      </div>
      
      {/* 返回按钮 */}
      <button 
        onClick={handleBackToHome}
        className="absolute top-4 left-4 text-white/80 hover:text-white transition-colors z-10 group bg-transparent border-none cursor-pointer"
      >
        <div className="flex items-center gap-2 hover:gap-3 transition-all duration-200">
          <div className="bg-white/10 backdrop-blur-md p-2 rounded-full group-hover:bg-white/20 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium">{t('common.handleBackToHome')}</span>
        </div>
      </button>
      
      {/* 主要内容 */}
      <div className="relative pt-16 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="backdrop-blur-md bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-6 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  )
} 