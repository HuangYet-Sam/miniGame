"use client"

import { useState, useEffect } from "react"
import { Clock, Calendar, Users } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n/language-context"

interface CountdownTimerProps {
  title?: string
  subtitle?: string
  targetDate: string // Now required
}

export default function CountdownTimer({
  title,
  subtitle,
  targetDate,
}: CountdownTimerProps) {
  
  const { t } = useLanguage()
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    
    const calculateTimeLeft = () => {
            const difference = +new Date(targetDate) - +new Date()

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        })
      } else {
        // If time is up, display all zeros
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        })
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [targetDate]) // Depends on targetDate, recalculate when it changes

  // If component is not mounted yet, return a static placeholder UI
  if (!isMounted) {
    return (
      <Card className="bg-gradient-to-br from-academy-blue-50 to-pure-white border border-academy-blue-200 shadow-lg overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-academy-blue-600 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-academy-blue-800 text-lg">{title || t("countdown.title")}</h3>
              <p className="text-academy-blue-600 text-sm">{subtitle || t("countdown.subtitle")}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { value: "--", label: t("countdown.days") },
              { value: "--", label: t("countdown.hours") },
              { value: "--", label: t("countdown.minutes") },
              { value: "--", label: t("countdown.seconds") },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="bg-academy-blue-600 text-white text-2xl font-bold rounded-lg py-3 px-2 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-academy-blue-500 to-transparent opacity-50"></div>
                  <div className="relative z-10">{item.value}</div>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-academy-blue-400/30"></div>
                </div>
                <div className="text-academy-blue-600 text-xs mt-1">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-academy-blue-600">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              <span>{t("countdown.deadline")} {new Date(targetDate).toLocaleString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-academy-blue-50 to-pure-white border border-academy-blue-200 shadow-lg overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-academy-blue-600 rounded-full flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-academy-blue-800 text-lg">{title || t("countdown.title")}</h3>
            <p className="text-academy-blue-600 text-sm">{subtitle || t("countdown.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { value: timeLeft.days, label: t("countdown.days") },
            { value: timeLeft.hours, label: t("countdown.hours") },
            { value: timeLeft.minutes, label: t("countdown.minutes") },
            { value: timeLeft.seconds, label: t("countdown.seconds") },
          ].map((item, index) => (
            <div key={index} className="text-center">
              <div className="bg-academy-blue-600 text-white text-2xl font-bold rounded-lg py-3 px-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-academy-blue-500 to-transparent opacity-50"></div>
                <div className="relative z-10">{String(item.value).padStart(2, "0")}</div>
                <div className="absolute inset-x-0 top-1/2 h-px bg-academy-blue-400/30"></div>
              </div>
              <div className="text-academy-blue-600 text-xs mt-1">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-academy-blue-600">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            <span>{t("countdown.deadline")} {new Date(targetDate).toLocaleString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
