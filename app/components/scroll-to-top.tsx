"use client"

import { useState, useEffect } from "react"
import { ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ScrollToTopProps {
  className?: string;
}

export default function ScrollToTop({ className = "" }: ScrollToTopProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 500) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener("scroll", toggleVisibility)
    return () => window.removeEventListener("scroll", toggleVisibility)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  // Merge passed className with default styles
  const buttonClassName = `fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full bg-academy-blue-600 hover:bg-academy-blue-700 shadow-lg transition-all duration-300 ${
    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
  } ${className}`;

  return (
    <Button
      onClick={scrollToTop}
      className={buttonClassName}
    >
      <ChevronUp className="w-6 h-6 text-white" />
    </Button>
  )
}
