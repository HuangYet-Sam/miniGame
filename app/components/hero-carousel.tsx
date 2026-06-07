"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogClose } from "@/components/ui/dialog"
import { useClientOnly } from "../../hooks/use-client-only"
import { useLanguage } from "@/lib/i18n/language-context"
import { useContestConfig } from "@/hooks/useContestConfig"

// Define responsive breakpoints
const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280
};

// Hero slide data interface
interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
  backgroundPosition?: string;
  backgroundSize?: string;
  cta: string;
  secondaryCta?: string;
}

// API response interface
interface ContestConfigResponse {
  success: boolean;
  data: {
    heroSlides: HeroSlide[];
  };
}

// Default hero slides data (as fallback)
const defaultHeroSlides: HeroSlide[] = []

export default function HeroCarousel() {
  const { t } = useLanguage()
  const { heroSlides, loading } = useContestConfig()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoplay, setIsAutoplay] = useState(true)
  const [registrationOpen, setRegistrationOpen] = useState(false)
  const [windowWidth, setWindowWidth] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const isClient = useClientOnly()
  const touchStartRef = useRef({ x: 0, y: 0 })

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Reset slide when heroSlides data changes
  useEffect(() => {
    if (heroSlides.length > 0) {
      setCurrentSlide(0);
      setIsAutoplay(true);
    }
  }, [heroSlides]);

  // Responsive breakpoint detection
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Determine current device type based on screen width
  const isMobile = windowWidth < breakpoints.md;

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY
    }
    const deltaX = touchEnd.x - touchStartRef.current.x
    const deltaY = touchEnd.y - touchStartRef.current.y

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        prevSlide()
      } else {
        nextSlide()
      }
    }
  }

  useEffect(() => {
    if (!isAutoplay || heroSlides.length === 0) return

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6000)

    return () => clearInterval(timer)
  }, [isAutoplay, heroSlides.length])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    setIsAutoplay(false)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
    setIsAutoplay(false)
  }

  const currentSlideData = heroSlides[currentSlide]

  const handleCTAClick = () => {
    if (currentSlide === 0) {
      const votingSection = document.getElementById('voting');
      if (votingSection) {
        votingSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (currentSlide === 1) {
      const gallerySection = document.getElementById('gallery');
      if (gallerySection) {
        gallerySection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden bg-gray-800">
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-lg">{t('page.loadingActivity')}</p>
          </div>
        </div>
      </div>
    );
  }

  // If no hero slides data
  if (!loading && heroSlides.length === 0) {
    return (
      <div className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden bg-gray-800">
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center text-white">
            <h2 className="text-2xl font-bold mb-4">{t('page.noActivity')}</h2>
            <p className="text-lg text-white/80">{t('page.tryLater')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-size Background Image */}
      <div className="absolute inset-0">
        <img
          src={currentSlideData?.backgroundImage || '/images/default-hero-bg.jpg'}
          alt=""
          className="w-full h-full object-cover"
          style={{
            position: 'absolute',
            inset: 0,
            objectPosition: currentSlideData?.backgroundPosition || 'center',
            objectFit: (currentSlideData?.backgroundSize || 'cover') as 'cover' | 'contain' | 'fill' | 'none' | 'scale-down',
          }}
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/50"></div>
        {/* Gradient overlay for better text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30"></div>
      </div>

      {/* Slide Content - Centered layout */}
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center space-y-6 sm:space-y-8 md:space-y-12 animate-fade-in">
            {/* Status Label */}
            <div className="flex items-center justify-center space-x-2 sm:space-x-3">
              <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span className="text-white/80 text-xs sm:text-sm font-semibold tracking-wider uppercase">
                {currentSlide === 0
                  ? t('page.latest')
                  : currentSlide === 1
                    ? t('page.classic')
                    : t('page.more')}
              </span>
            </div>

            {isClient ? (
              <>
                {/* Title */}
                <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-tight">
                  {currentSlideData?.title?.split(" ").map((word, index) => (
                    <span key={index} className="inline-block overflow-hidden">
                      <span className="inline-block animate-slide-up">
                        {word}{" "}
                      </span>
                    </span>
                  ))}
                </h1>

                {/* Subtitle */}
                <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl text-yellow-400 font-semibold animate-slide-up">
                  {currentSlideData?.subtitle}
                </h2>

                {/* Description */}
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed animate-slide-up">
                  {currentSlideData?.description}
                </p>
              </>
            ) : (
              // SSR fallback
              <>
                <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-tight">
                  {currentSlideData?.title}
                </h1>
                <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl text-yellow-400 font-semibold">
                  {currentSlideData?.subtitle}
                </h2>
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
                  {currentSlideData?.description}
                </p>
              </>
            )}

            {/* CTA Button */}
            <div className="flex justify-center animate-slide-up">
              <Button
                size="lg"
                className="bg-yellow-400 hover:bg-yellow-500 text-black px-6 sm:px-10 py-3 sm:py-5 text-base sm:text-xl font-bold shadow-2xl border-0 transition-all duration-300 transform hover:scale-105 hover:shadow-yellow-400/30 group"
                onClick={handleCTAClick}
              >
                <Play className="w-4 h-4 sm:w-6 sm:h-6 mr-2 group-hover:animate-pulse" />
                {currentSlideData?.cta}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <Button
        variant="outline"
        size="icon"
        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 border-white/30 text-white hover:bg-white/30 backdrop-blur-sm z-20"
        onClick={prevSlide}
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 border-white/30 text-white hover:bg-white/30 backdrop-blur-sm z-20"
        onClick={nextSlide}
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </Button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 sm:space-x-3">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-yellow-400 scale-125" : "bg-white/50 hover:bg-white/70"
            }`}
            onClick={() => {
              setCurrentSlide(index)
              setIsAutoplay(false)
            }}
          />
        ))}
      </div>

      {/* Slide Progress */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="h-1 bg-white/20">
          <div
            className="h-full bg-yellow-400 transition-all duration-300"
            style={{ width: `${((currentSlide + 1) / heroSlides.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Registration QR code popup (unused but kept for future) */}
      <Dialog open={registrationOpen} onOpenChange={setRegistrationOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-lg sm:text-xl font-bold">{t('page.registrationTitle')}</DialogTitle>
            <DialogClose className="absolute right-3 sm:right-4 top-3 sm:top-4 opacity-70 ring-offset-background transition-opacity hover:opacity-100">
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="sr-only">{t('page.close')}</span>
            </DialogClose>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-4 sm:p-6">
            <div className="bg-white p-3 sm:p-4 rounded-xl shadow-md">
              <img
                src="/images/registration-qrcode.svg.jpg"
                alt={t('page.qrCodeAlt')}
                className="w-36 h-36 sm:w-48 sm:h-48 object-contain"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23f0f0f0'/%3E%3Ctext x='100' y='100' font-family='Arial' font-size='14' text-anchor='middle' alignment-baseline='middle'%3E${encodeURIComponent(t('hero.qrCodePlaceholder'))}%3C/text%3E%3C/svg%3E`;
                }}
              />
            </div>
            <p className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-gray-700">
              {t('page.registrationHint')}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
