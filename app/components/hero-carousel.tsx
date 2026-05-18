"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Play, Award, Users, Zap, Sparkles, X, Gamepad, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogClose } from "@/components/ui/dialog"
import { useClientOnly } from "../../hooks/use-client-only"
import { useLanguage } from "@/lib/i18n/language-context"
import { useContestConfig } from "@/hooks/useContestConfig"

// Import custom styles
import styles from "@/styles/hero-carousel.module.css"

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
  image: string;
  cta: string;
  secondaryCta?: string;
  stats?: Record<string, string>;
  theme: string;
  features: string[];
  highlights: string[];
  sponsors?: string[];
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
  const isClient = useClientOnly() // Detect if on client side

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

    // Initialize
    handleResize();
    
    // Add window resize listener
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Determine current device type based on screen width
  const isMobile = windowWidth < breakpoints.md;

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
      // First carousel CTA is registration button
      //setRegistrationOpen(true);
      // First carousel CTA is voting button, scroll to voting section
      const votingSection = document.getElementById('voting');
      if (votingSection) {
        votingSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (currentSlide === 1) {
      // Second carousel CTA is works review, scroll to Gallery section
      const gallerySection = document.getElementById('gallery');
      if (gallerySection) {
        gallerySection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Show loading state when loading
  if (loading) {
    return (
      <div className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-600 via-gray-700 to-gray-900">
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30"></div>
        </div>
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-lg">{t('page.loadingActivity')}</p>
          </div>
        </div>
      </div>
    );
  }

  // If no hero slides data, show default message
  if (!loading && heroSlides.length === 0) {
    return (
      <div className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-600 via-gray-700 to-gray-900">
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30"></div>
        </div>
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
    <div className="relative h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden">
      {/* Background with animated gradient - subtract navigation bar height */}
      <div className={`absolute inset-0 bg-gradient-to-br ${currentSlideData?.theme || 'from-gray-600 via-gray-700 to-gray-900'} transition-all duration-1000`}>
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30"></div>
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10"></div>
        {isClient && (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => {
              // Predefined fixed values to replace random values
              const presetValues = [
                { width: 12.74, height: 9.04, top: 65.9, left: 67.93, delay: 0 },
                { width: 10.82, height: 14.34, top: 14.86, left: 99.69, delay: 1 },
                { width: 7.14, height: 10.5, top: 80.83, left: 35.55, delay: 2 },
                { width: 6.87, height: 14.25, top: 91.23, left: 90.13, delay: 3 },
                { width: 8.82, height: 10.63, top: 34.91, left: 43.24, delay: 4 },
                { width: 14.73, height: 9.4, top: 75.93, left: 62.0, delay: 0 },
                { width: 12.91, height: 12.76, top: 56.97, left: 20.63, delay: 1 },
                { width: 10.61, height: 11.76, top: 5.06, left: 73.65, delay: 2 },
                { width: 5.04, height: 5.8, top: 50.08, left: 13.84, delay: 3 },
                { width: 13.86, height: 14.54, top: 58.03, left: 30.39, delay: 4 },
                { width: 5.18, height: 10.44, top: 38.6, left: 64.08, delay: 0 },
                { width: 7.32, height: 7.55, top: 86.05, left: 2.12, delay: 1 },
                { width: 13.42, height: 13.58, top: 66.19, left: 33.72, delay: 2 },
                { width: 6.7, height: 7.02, top: 28.49, left: 36.34, delay: 3 },
                { width: 12.44, height: 9.17, top: 10.26, left: 18.56, delay: 4 },
                { width: 9.23, height: 13.15, top: 92.28, left: 54.75, delay: 0 },
                { width: 8.81, height: 12.22, top: 48.8, left: 40.0, delay: 1 },
                { width: 9.13, height: 9.68, top: 77.52, left: 0.09, delay: 2 },
                { width: 14.63, height: 12.38, top: 66.8, left: 63.11, delay: 3 },
                { width: 14.12, height: 9.1, top: 65.46, left: 52.88, delay: 4 },
              ];
              
              // Get preset values for current index, use first value if index exceeds range
              const values = presetValues[i % presetValues.length];
              
              return (
                <div
                  key={i}
                  className={`absolute rounded-full bg-white/10 ${styles.bgFloat} ${styles[`delay-${values.delay}`]}`}
                  style={{
                    width: `${values.width}px`,
                    height: `${values.height}px`,
                    top: `${values.top}%`,
                    left: `${values.left}%`,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Slide Content */}
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-4 md:gap-6 lg:gap-0 items-center h-full pt-8 md:pt-10 lg:pt-12 pb-16 sm:pb-20">
            {/* Text Content */}
            <div key={currentSlide} className="lg:col-span-7 space-y-3 sm:space-y-6 md:space-y-8 animate-fade-in">
              <div className="space-y-3 sm:space-y-6">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className={`w-1.5 sm:w-2 h-1.5 sm:h-2 bg-yellow-400 rounded-full animate-pulse`}></div>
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
                    <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white leading-tight">
                      {currentSlideData?.title?.split(" ").map((word, index) => (
                        <span key={index} className="inline-block overflow-hidden">
                          <span
                            className={`inline-block ${styles.slideUpWord} ${styles[`word-${index % 5}`]}`}
                          >
                            {word}{" "}
                          </span>
                        </span>
                      ))}
                    </h1>

                    <h2 className="text-base sm:text-xl md:text-2xl lg:text-3xl text-yellow-400 font-semibold animate-slide-up">
                      {currentSlideData?.subtitle}
                    </h2>

                    <p className="text-xs sm:text-base md:text-lg lg:text-xl text-white/90 max-w-2xl leading-relaxed animate-slide-up">
                      {currentSlideData?.description}
                    </p>

                    {/* Features - Simplified display on mobile */}
                    {currentSlideData?.features && currentSlideData.features.length > 0 && (
                      <div className="grid grid-cols-2 gap-1 sm:gap-3 animate-slide-up">
                        {(currentSlideData?.features || []).slice(0, isMobile ? 2 : 4).map((feature, index) => (
                        <div
                          key={index}
                          className={`flex items-center space-x-1 sm:space-x-2 bg-white/10 backdrop-blur-sm rounded-lg px-1.5 sm:px-3 py-0.5 sm:py-2 border border-white/20 ${styles.featureItem}`}
                        >
                          <div className="w-1 sm:w-2 h-1 sm:h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                          <span className="text-white/90 text-[10px] sm:text-sm font-medium truncate">{feature}</span>
                        </div>
                      ))}
                       </div>
                     )}

                    {/* Stats - Hidden or partially displayed on mobile */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 sm:gap-4 animate-slide-up">
                      {(() => {
                        // Convert object to fixed order array
                        const statsEntries = Object.entries(currentSlideData?.stats || {});
                        // Calculate number of items to display
                        const displayCount = isMobile ? 2 : 4;
                        // Ensure only required number is displayed
                        const displayStats = statsEntries.slice(0, displayCount);
                        
                        return displayStats.map(([key, value]) => {
                          // Use translation function to get label
                          const getStatLabel = (statKey: string) => {
                            const translationKey = `hero.stats.${statKey}`;
                            const translated = t(translationKey);
                            // If translation doesn't exist, return original key
                            return translated !== translationKey ? translated : statKey;
                          };
                          
                          return (
                            <div
                              key={key}
                              className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-1.5 sm:p-3 border border-white/20"
                            >
                              <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-yellow-400">{value}</div>
                              <div className="text-white/70 text-[9px] sm:text-xs uppercase tracking-wide truncate">
                                {getStatLabel(key)}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>

                    {/* Highlights - Use scroll container to avoid mobile overflow */}
                    <div className="flex overflow-x-auto pb-1 sm:pb-2 snap-x hide-scrollbar animate-slide-up">
                      <div className="flex flex-nowrap gap-1 sm:gap-2">
                      {(currentSlideData?.highlights || []).map((highlight, index) => (
                        <span
                          key={index}
                          className="bg-yellow-400/20 text-yellow-400 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-sm font-semibold border border-yellow-400/30 backdrop-blur-sm whitespace-nowrap snap-start"
                        >
                          ✨ {highlight}
                        </span>
                      ))}
                      </div>
                    </div>
                  </>
                ) : (
                  // Placeholder content for SSR to avoid hydration errors
                  <>
                    <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white leading-tight">
                      {currentSlideData?.title}
                    </h1>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl text-yellow-400 font-semibold">
                      {currentSlideData?.subtitle}
                    </h2>
                    <p className="text-base sm:text-lg lg:text-xl text-white/90 max-w-2xl leading-relaxed">
                      {currentSlideData?.description}
                    </p>
                  </>
                )}
              </div>

              {/* CTA Buttons - Vertical layout on mobile */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 animate-slide-up">
                <Button
                  size="lg"
                  className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 sm:px-8 py-2 sm:py-4 text-sm sm:text-lg font-bold shadow-2xl border-0 transition-all duration-300 transform hover:scale-105 hover:shadow-yellow-400/30 group"
                  onClick={handleCTAClick}
                >
                  <Play className="w-3 h-3 sm:w-5 sm:h-5 mr-1.5 sm:mr-2 group-hover:animate-pulse" />
                  {currentSlideData?.cta}
                </Button>
              </div>

              {/* Sponsors */}
              {isClient && currentSlideData?.sponsors && currentSlideData.sponsors.length > 0 && (
                <div className="animate-slide-up mt-1 sm:mt-4">
                  <p className="text-white/60 text-[9px] sm:text-sm mb-1 sm:mb-3">{t('page.partners')}</p>
                  <div className="flex flex-wrap gap-1 sm:gap-4">
                    {(currentSlideData?.sponsors || []).map((sponsor, index) => (
                      <div
                        key={index}
                        className="bg-white/10 backdrop-blur-sm px-2 py-1 sm:px-4 sm:py-2 rounded-lg border border-white/20 text-white/80 text-[9px] sm:text-sm font-medium hover:bg-white/20 transition-colors duration-300"
                      >
                        {sponsor}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Visual Content - Optimized poster display */}
            <div className="lg:col-span-5 relative animate-fade-in mt-2 sm:mt-4 lg:mt-0 lg:flex lg:justify-end">
              <div className={`relative w-full lg:w-[95%] xl:w-[90%] h-auto ${styles.posterContainer}`}>
                {/* Desktop background decoration */}
                <div className="hidden lg:block absolute -top-8 -right-8 w-40 h-40 bg-gradient-to-br from-yellow-400/20 to-orange-500/10 rounded-full blur-xl"></div>
                <div className="hidden lg:block absolute -bottom-12 -left-12 w-48 h-48 bg-gradient-to-br from-purple-500/20 to-blue-500/10 rounded-full blur-xl"></div>
                
                <div className="aspect-[1/1.414] relative lg:scale-110 xl:scale-125 lg:origin-right lg:shadow-[0_10px_40px_rgba(0,0,0,0.3)]">
                  <img
                    src={currentSlideData?.image}
                    alt={currentSlideData?.title}
                    className={`w-full h-full object-cover sm:rounded-xl sm:object-contain md:object-cover shadow-lg sm:shadow-2xl ${styles.posterImage}`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:rounded-xl"></div>

                  {/* Desktop poster border effect */}
                  <div className="hidden lg:block absolute inset-0 rounded-xl border border-white/10 pointer-events-none"></div>

                  {isClient && (
                    <>
                      {/* Game theme floating elements */}
                      <div className="absolute -top-4 sm:-top-6 -right-3 sm:-right-6 w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(255,200,0,0.5)] animate-glow">
                        <div className="absolute w-full h-full rounded-full bg-gradient-to-br from-yellow-400/30 to-orange-500/30 blur-sm animate-spin-slow"></div>
                        <Gamepad className="w-6 h-6 sm:w-10 sm:h-10 text-white relative z-10" />
                      </div>

                      <div className="absolute top-1/4 -left-2 sm:-left-3 w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)] animate-float-slow">
                        <div className="absolute w-full h-full rounded-full bg-purple-500/30 blur-sm animate-ping-slow"></div>
                        <Sparkles className="w-4 h-4 sm:w-6 sm:h-6 text-white relative z-10" />
                      </div>

                      <div className="absolute bottom-1/4 -right-2 sm:-right-3 w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 via-cyan-400 to-blue-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.4)] animate-float">
                        <div className="absolute w-full h-full rounded-full bg-blue-500/30 blur-sm animate-pulse"></div>
                        <Trophy className="w-5 h-5 sm:w-7 sm:h-7 text-white relative z-10" />
                      </div>

                      {/* Decorative pixel dots */}
                      <div className="absolute top-1/3 right-1/4 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-400 rounded-full animate-ping-slow opacity-75"></div>
                      <div className="absolute top-2/3 left-1/4 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full animate-ping-slow opacity-75"></div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls - Moved to sides */}
      <Button
        variant="outline"
        size="icon"
        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 border-white/30 text-white hover:bg-white/30 backdrop-blur-sm z-20"
        onClick={prevSlide}
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 border-white/30 text-white hover:bg-white/30 backdrop-blur-sm z-20"
        onClick={nextSlide}
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </Button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 sm:space-x-3">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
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
        <div className="h-0.5 sm:h-1 bg-white/20">
          <div
            className="h-full bg-yellow-400 transition-all duration-300"
            style={{ width: `${((currentSlide + 1) / heroSlides.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Registration QR code popup */}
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
              {/* Place actual QR code image here */}
              <img 
                src="/images/registration-qrcode.svg.jpg" 
                alt={t('page.qrCodeAlt')}   
                className="w-36 h-36 sm:w-48 sm:h-48 object-contain"
                loading="lazy"
                onError={(e) => {
                  // If image loading fails, show placeholder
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
