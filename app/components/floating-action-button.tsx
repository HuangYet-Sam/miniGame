"use client"

import { useState } from "react"
import { ChevronUp, Vote, Trophy, Gamepad2, Info, X, Flame } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/language-context"

interface FloatingActionButtonProps {
  className?: string;
}

export default function FloatingActionButton({ className = "" }: FloatingActionButtonProps) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)

  const toggleOpen = () => setIsOpen(!isOpen)

  const actions = [
    { icon: Info, label: t('nav.about'), href: "#about", color: "bg-purple-500 hover:bg-purple-600 text-white" },
    { icon: Trophy, label: t('nav.gallery'), href: "#gallery", color: "bg-green-500 hover:bg-green-600 text-white" },
    { icon: Vote, label: t('nav.voting'), href: "#voting", color: "bg-yellow-400 hover:bg-yellow-500 text-black" },
    { icon: Gamepad2, label: t('nav.contest'), href: "#contest", color: "bg-academy-blue-600 hover:bg-academy-blue-700 text-white" },
  ]

  return (
    <div className={`fixed bottom-6 right-6 z-40 flex flex-col items-end space-y-2 ${className}`}>
      {/* Action buttons */}
      {isOpen && (
        <div className="flex flex-col-reverse space-y-reverse space-y-2 items-center">
          {actions.map((action, index) => {
            const IconComponent = action.icon
            return (
              <div key={index} className="group relative">
                <a
                  href={action.href}
                  className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center shadow-lg transform transition-all duration-300 hover:scale-110 animate-scale-in`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={(e) => {
                    if (action.href.startsWith("#")) {
                      e.preventDefault()
                      const element = document.getElementById(action.href.substring(1))
                      if (element) {
                        element.scrollIntoView({ behavior: "smooth" })
                        setIsOpen(false)
                      }
                    }
                  }}
                >
                  <IconComponent className="w-5 h-5" />
                </a>
                <span className="absolute right-14 top-1/2 -translate-y-1/2 bg-gray-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
                  {action.label}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Main button */}
      <Button
        onClick={toggleOpen}
        className={`w-14 h-14 rounded-full shadow-xl transition-all duration-300 ${
          isOpen
            ? "bg-red-500 hover:bg-red-600 rotate-45"
            : "bg-academy-blue-600 hover:bg-academy-blue-700 animate-glow"
        }`}
      >
        {isOpen
          ? <X className="w-6 h-6 text-white" />
          : <Flame className="w-7 h-7 text-white animate-spin-slow" />}
      </Button>
    </div>
  )
}
