"use client"

import { useState, useEffect, Suspense } from "react"
import { ArrowDown } from "lucide-react"
import HeroCarousel from "./hero-carousel"
import CompactInfoSection from "./compact-info-section"
import OrganizersSection from "./organizers-section"
import AboutSection from "./about-section"
import PastWorksGallery from "./past-works-gallery"
import VotingSection from "./voting-section"
import Navigation from "./navigation"
import Footer from "./footer"
import FloatingActionButton from "./floating-action-button"
import ScrollToTop from "./scroll-to-top"
import { useLanguage } from "@/lib/i18n/language-context"
import { useVotingSettings } from "@/hooks/useVotingSettings"
import { useSystemConfig } from "@/hooks/useSystemConfig"
import { useDeviceInfo } from "@/hooks/use-mobile"
import { useProgressiveLoading, HOMEPAGE_LOADING_CONFIG } from "@/hooks/useProgressiveLoading"
import { LazyModule } from "@/components/ui/lazy-module"
import { LoadingProgress } from "@/components/ui/loading-progress"

export default function MainHomepage() {
  const [activeSection, setActiveSection] = useState("hero")
  const [isMounted, setIsMounted] = useState(false)
  const [showVoting, setShowVoting] = useState(false)
  const { t } = useLanguage()
  const [hasVotingWorks, setHasVotingWorks] = useState(false)
  const [hasPastWorks, setHasPastWorks] = useState(false)
  
  const { settings: votingSettings, isVotingTime } = useVotingSettings()
  const { isFeatureEnabled } = useSystemConfig(false) // 禁用自动刷新
  const deviceInfo = useDeviceInfo()
  
  // 渐进式加载
  const { loadingStates, shouldLoad, registerModule, isLoaded, allLoaded } = useProgressiveLoading(HOMEPAGE_LOADING_CONFIG)

  useEffect(() => {
    setIsMounted(true)
    
        const checkVotingStatus = async () => {
            const votingTimeValid = isVotingTime()
      const votingEnabled = await isFeatureEnabled('voting')
      
      console.log('Voting time check:', votingTimeValid, 'Voting feature enabled:', votingEnabled)
      setShowVoting(votingTimeValid && votingEnabled)
      
            if (votingTimeValid && votingEnabled) {
        try {
          const votingResponse = await fetch('/api/works?isActive=1&status=approved&limit=1')
          if (votingResponse.ok) {
            const data = await votingResponse.json()
            console.log('Voting works data:', data.works && data.works.length > 0 ? 'Has works' : 'No works')
            setHasVotingWorks(data.works && data.works.length > 0)
          }
        } catch (error) {
          console.error('Failed to fetch voting works data:', error)
        }
      }
    }
    
        const checkPastWorksData = async () => {
      try {
        const pastWorksResponse = await fetch('/api/works?isActive=0&status=approved&limit=1')
        if (pastWorksResponse.ok) {
          const data = await pastWorksResponse.json()
          setHasPastWorks(data.works && data.works.length > 0)
        }
      } catch (error) {
        console.error('Failed to fetch past works data:', error)
      }
    }
    
    checkVotingStatus()
    checkPastWorksData()
    
    const handleScroll = () => {
      const sections = ["hero", "contest", "organizers"]
      if (showVoting && hasVotingWorks) sections.push("voting")
      if (hasPastWorks) sections.push("gallery")
      sections.push("about")
      
      // 根据设备类型调整偏移值
      let offsetValue = 100
      if (deviceInfo.isMobile) {
        offsetValue = deviceInfo.orientation === 'landscape' ? 50 : 60
      } else if (deviceInfo.isTablet) {
        offsetValue = 80
      }
      
      const scrollPosition = window.scrollY + offsetValue

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [showVoting, hasVotingWorks, hasPastWorks])

  const scrollToSection = (sectionId: string) => {
    if (!isMounted) return
    
    const element = document.getElementById(sectionId)
    if (element) {
      // 根据设备类型调整导航栏高度
      let navHeight = 80
      if (deviceInfo.isMobile) {
        navHeight = deviceInfo.orientation === 'landscape' ? 60 : 70
      } else if (deviceInfo.isTablet) {
        navHeight = 75
      }
      
      const elementPosition = element.getBoundingClientRect().top + window.scrollY
      const offsetPosition = elementPosition - navHeight
      
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      })
    }
  }

  return (
    <div className="relative bg-pure-white min-h-screen-safe scroll-smooth-mobile">
      {/* 加载进度条 */}
      <LoadingProgress 
        modules={HOMEPAGE_LOADING_CONFIG.modules}
        loadingStates={loadingStates}
        autoHide={true}
        hideDelay={800}
      />
      
      {/* Navigation */}
      <Navigation activeSection={activeSection} onNavigate={scrollToSection} showVoting={showVoting && hasVotingWorks} />

      {/* Main Content */}
      <main className="space-y-0" role="main">
        {/* Hero Section - 立即加载 */}
        <LazyModule 
          moduleId="hero" 
          isLoaded={isLoaded('hero')} 
          onRegister={registerModule}
          className="relative pt-16 md:pt-20"
        >
          <HeroCarousel />
        </LazyModule>
        
        {/* Voting Section - 条件渲染 + 延迟加载 */}
        {showVoting && hasVotingWorks && (
          <LazyModule 
            moduleId="voting" 
            isLoaded={isLoaded('voting')} 
            onRegister={registerModule}
            className="py-8 sm:py-12 md:py-16 lg:py-20 bg-academy-blue-600"
          >
            <div className="container mx-auto mobile-padding max-w-7xl">
              <VotingSection />
            </div>
          </LazyModule>
        )}

        {/* Past Works Gallery - 条件渲染 + 延迟加载 */}
        {hasPastWorks && (
          <LazyModule 
            moduleId="gallery" 
            isLoaded={isLoaded('gallery')} 
            onRegister={registerModule}
            className="py-8 sm:py-12 md:py-16 lg:py-20 bg-soft-gray-50"
          >
            <div className="container mx-auto mobile-padding max-w-7xl">
              <PastWorksGallery />
            </div>
          </LazyModule>
        )}
        
        {/* Contest Information (Compact) - 延迟加载 */}
        <LazyModule 
          moduleId="contest" 
          isLoaded={isLoaded('contest')} 
          onRegister={registerModule}
          className="mobile-padding"
        >
          <CompactInfoSection />
        </LazyModule>        
        {/* About Section - 延迟加载 */}
        <LazyModule 
          moduleId="about" 
          isLoaded={isLoaded('about')} 
          onRegister={registerModule}
          className="mobile-padding"
        >
          <AboutSection />
        </LazyModule>
        
        {/* Organizers Section - 延迟加载 */}
        <LazyModule 
          moduleId="organizers" 
          isLoaded={isLoaded('organizers')} 
          onRegister={registerModule}
          className="mobile-padding"
        >
          <OrganizersSection />
        </LazyModule>
      </main>

      {/* Floating Action Buttons - 响应式显示 */}
      <div className="fixed z-40">
        <div className="block sm:hidden">
          <FloatingActionButton className="bottom-20 right-4 touch-target-larger" />
        </div>
        <div className="hidden sm:block">
          <FloatingActionButton className="touch-target-larger" />
        </div>
      </div>

      {/* Scroll to Top Button */}
      <ScrollToTop className="bottom-20 sm:bottom-8 touch-target-larger" />

      {/* Footer */}
      <Footer />
    </div>
  )
}
