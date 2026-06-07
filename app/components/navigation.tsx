"use client"

import { useState, useEffect, useCallback } from "react"
import { Menu, X, Gamepad2, Home, Trophy, Vote, BarChart3, Sparkles, Globe, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/language-context"
import AuthNav from "@/components/auth/auth-nav"
import { useClientOnly } from "@/hooks/use-client-only"
import { useAuth } from "@/hooks/useNextAuth"
import { useSiteSettings } from "@/hooks/useSiteSettings"

interface NavigationProps {
  activeSection: string
  onNavigate: (section: string) => void
  showVoting?: boolean
}

export default function Navigation({ activeSection, onNavigate, showVoting = true }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { t, locale, setLocale } = useLanguage()
  const [currentYear, setCurrentYear] = useState<string>("202?")
  const isClient = useClientOnly()
  const { user } = useAuth()
  const { settings } = useSiteSettings()
  const isAdmin = user?.role === 'admin'

  // Get current year
  useEffect(() => {
    const year = new Date().getFullYear().toString();
    setCurrentYear(year);
  }, []);

  // ESC key handler for closing mobile menu
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isMobileMenuOpen])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  const toggleLanguage = () => {
    setLocale(locale === 'zh' ? 'en' : 'zh')
  }

  const navItems = [
    { id: "hero", label: t("nav.home"), icon: Home },
    { id: "contest", label: t("nav.contest"), icon: BarChart3 },
    { id: "gallery", label: t("nav.gallery"), icon: Trophy },
  ]
  
  if (showVoting) {
    navItems.splice(2, 0, { id: "voting", label: t("nav.voting"), icon: Vote })
  }
  
  // Add admin console entry for administrators
  if (isAdmin) {
    navItems.push({ id: "admin", label: t("nav.admin"), icon: Settings })
  }

  const handleNavigation = (sectionId: string) => {
    if (sectionId === "admin") {
      window.location.href = "/admin"
      return
    }
    onNavigate(sectionId)
  }

  return (
    <>
      {/* Desktop Navigation */}
      <nav aria-label={t("nav.mainNavigation")} className="fixed top-0 left-0 right-0 z-[100] bg-pure-white/95 backdrop-blur-md shadow-sm transition-all duration-300">
        <div className="container mx-auto px-2 sm:px-4 md:px-6 max-w-7xl">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-18 gap-2 sm:gap-4">
            {/* Logo */}
            <div className="flex items-center space-x-1 sm:space-x-3 group min-w-0 flex-1 max-w-[60%] sm:max-w-none sm:flex-initial">
              <div className="relative transition-transform duration-300 ease-out group-hover:scale-105 flex-shrink-0">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-academy-blue-600 to-academy-blue-800 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-academy-blue-600/40 transition-shadow duration-300">
                  <Gamepad2 className="w-5 h-5 sm:w-7 sm:h-7 text-pure-white transition-transform duration-300 group-hover:rotate-12" />
                </div>
                <div className="absolute -top-1 -right-1 w-2 h-2 sm:w-4 sm:h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Sparkles className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 text-yellow-900" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base md:text-xl lg:text-2xl font-bold bg-gradient-to-r from-academy-blue-600 to-academy-blue-800 bg-clip-text text-transparent transition-all duration-300 whitespace-nowrap overflow-hidden text-ellipsis leading-tight">
                {settings?.siteName || (
                  <>
                    {isClient && currentYear ? currentYear.slice(0, 3) : '202'}
                    <span className="text-yellow-500">{isClient && currentYear ? currentYear.slice(3) : '5'}</span>
                    {'MiniGame'}
                  </>
                )}
                </h1>
                <p className="text-[8px] sm:text-xs text-soft-gray-600 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-full leading-tight">
                  {settings?.siteDescription || t('nav.siteDescription')}
                </p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-2">
              {navItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <button
                    key={item.id}
                    aria-label={item.label}
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    onClick={() => handleNavigation(item.id)}
                    className={`flex items-center space-x-2 px-3 sm:px-4 lg:px-6 py-2 lg:py-3 rounded-xl transition-all duration-300 relative overflow-hidden group touch-target-larger ${
                      activeSection === item.id
                        ? "bg-academy-blue-600 text-pure-white shadow-lg"
                        : "text-soft-gray-700 hover:text-academy-blue-600 hover:bg-soft-gray-50"
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-academy-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <IconComponent
                      className={`w-5 h-5 relative z-10 transition-transform duration-300 ${activeSection === item.id ? "" : "group-hover:scale-110"}`}
                    />
                    <span className="font-semibold relative z-10">{item.label}</span>
                    {activeSection === item.id && (
                      <span className="absolute bottom-0 left-0 w-full h-1 bg-yellow-400"></span>
                    )}
                  </button>
                )
              })}

              {/* Language Switch Button */}
              <button
                aria-label={t("nav.switchLanguage")}
                onClick={toggleLanguage}
                className="flex items-center space-x-2 px-3 sm:px-4 lg:px-6 py-2 lg:py-3 rounded-xl transition-all duration-300 relative overflow-hidden group text-soft-gray-700 hover:text-academy-blue-600 hover:bg-soft-gray-50 touch-target-larger"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-academy-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <Globe className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110" />
                <span className="font-semibold relative z-10">{t("nav.language")}</span>
              </button>
              
              {/* Auth Navigation */}
              <div className="ml-2">
                <AuthNav />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center space-x-1 flex-shrink-0">
              {/* Auth Navigation (Mobile) */}
              <div className="flex-shrink-0">
                <AuthNav />
              </div>
              
              {/* Menu Toggle Button */}
              <Button
                variant="ghost"
                size="icon"
                className="text-soft-gray-700 hover:bg-soft-gray-50 touch-target-larger w-8 h-8 sm:w-10 sm:h-10"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-soft-gray-900/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed top-14 sm:top-16 left-0 right-0 bg-pure-white border-b border-soft-gray-200 shadow-xl max-h-[calc(100vh-3.5rem)] sm:max-h-[calc(100vh-4rem)] overflow-y-auto scroll-smooth-mobile animate-slide-in-down">
            <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {navItems.map((item) => {
                  const IconComponent = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        handleNavigation(item.id)
                        setIsMobileMenuOpen(false)
                      }}
                      className={`flex flex-col items-center justify-center space-y-1 px-3 py-4 rounded-xl transition-all duration-300 active:translate-y-0.5 touch-target-larger min-h-[60px] ${
                        activeSection === item.id
                          ? "bg-academy-blue-600 text-pure-white shadow-lg"
                          : "text-soft-gray-700 hover:text-academy-blue-600 hover:bg-soft-gray-50"
                      }`}
                    >
                      <IconComponent className="w-6 h-6" />
                      <span className="font-medium text-sm">{item.label}</span>
                    </button>
                  )
                })}
                
                {/* Language Switch (Mobile) */}
                <button
                  onClick={() => {
                    toggleLanguage()
                    setIsMobileMenuOpen(false)
                  }}
                  className="flex flex-col items-center justify-center space-y-1 px-3 py-4 rounded-xl transition-all duration-300 active:translate-y-0.5 text-soft-gray-700 hover:text-academy-blue-600 hover:bg-soft-gray-50 touch-target-larger min-h-[60px]"
                >
                  <Globe className="w-6 h-6" />
                  <span className="font-medium text-sm">{t("nav.language")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
