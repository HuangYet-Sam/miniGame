"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Monitor, Tablet, Smartphone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/i18n/language-context';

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

interface EventInfo {
  date: string;
  location: string;
  description: string;
  countdownTarget: string;
  importantNotice?: string;
  timeline: {
    phase: string;
    date: string;
    status: 'current' | 'upcoming' | 'completed';
    description?: string;
    icon?: string;
  }[];
}

interface Judge {
  id: number;
  name: string;
  title: string;
  avatar: string;
  company: string;
  rating: string;
  isRevealed?: boolean;
}

interface ContestPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heroSlides: HeroSlide[];
  eventInfo: EventInfo;
  judges: Judge[];
}

export default function ContestPreview({
  open,
  onOpenChange,
  heroSlides,
  eventInfo,
  judges
}: ContestPreviewProps) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [currentSlide, setCurrentSlide] = useState(0);
  const { t } = useLanguage();

  const deviceStyles = {
    desktop: 'w-full h-full',
    tablet: 'w-[768px] h-[1024px] mx-auto',
    mobile: 'w-[375px] h-[667px] mx-auto'
  };

  const currentSlideData = heroSlides[currentSlide] || heroSlides[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle>{t('preview.title')}</DialogTitle>
            <div className="flex items-center space-x-2">
              {/* Device switch buttons */}
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant={device === 'desktop' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDevice('desktop')}
                  className="h-8 px-3"
                >
                  <Monitor className="h-4 w-4" />
                </Button>
                <Button
                  variant={device === 'tablet' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDevice('tablet')}
                  className="h-8 px-3"
                >
                  <Tablet className="h-4 w-4" />
                </Button>
                <Button
                  variant={device === 'mobile' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDevice('mobile')}
                  className="h-8 px-3"
                >
                  <Smartphone className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden bg-gray-50 p-6">
          <div className={cn(
            "bg-white rounded-lg shadow-lg overflow-hidden",
            deviceStyles[device],
            device !== 'desktop' && "border"
          )}>
            <Tabs defaultValue="hero" className="h-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="hero">{t('preview.heroPreview')}</TabsTrigger>
                <TabsTrigger value="info">{t('preview.infoPreview')}</TabsTrigger>
              </TabsList>

              <TabsContent value="hero" className="h-full overflow-auto">
                {/* Hero Carousel Preview */}
                <div className="relative h-96 overflow-hidden">
                  <div className={cn(
                    "absolute inset-0 bg-gradient-to-br transition-all duration-1000",
                    currentSlideData?.theme || "from-blue-600 to-blue-900"
                  )}>
                    <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30"></div>
                  </div>

                  <div className="relative h-full flex items-center">
                    <div className="container mx-auto px-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                        {/* Text content */}
                        <div className="space-y-6 text-white">
                          <div className="space-y-4">
                            <h1 className="text-2xl md:text-4xl font-bold leading-tight">
                              {currentSlideData?.title || t('preview.defaultTitle')}
                            </h1>
                            <h2 className="text-lg md:text-2xl text-yellow-400 font-semibold">
                              {currentSlideData?.subtitle || t('preview.defaultSubtitle')}
                            </h2>
                            <p className="text-sm md:text-base text-white/90 leading-relaxed">
                              {currentSlideData?.description || t('preview.defaultDescription')}
                            </p>
                          </div>

                          {/* Feature tags */}
                          {currentSlideData?.features && currentSlideData.features.length > 0 && (
                            <div className="grid grid-cols-2 gap-2">
                              {currentSlideData.features.slice(0, 4).map((feature, index) => (
                                <div
                                  key={index}
                                  className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/20"
                                >
                                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                                  <span className="text-white/90 text-sm font-medium truncate">{feature}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Statistics */}
                          {currentSlideData?.stats && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              {Object.entries(currentSlideData.stats).map(([key, value]) => (
                                <div key={key} className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                                  <div className="text-lg md:text-2xl font-bold text-yellow-400">{value}</div>
                                  <div className="text-white/70 text-xs uppercase tracking-wide">{key}</div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* CTA buttons */}
                          <div className="flex space-x-4">
                            <Button className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold">
                              {currentSlideData?.cta || t('preview.defaultCta')}
                            </Button>
                          </div>
                        </div>

                        {/* Image content */}
                        <div className="relative">
                          <div className="aspect-[1/1.414] relative">
                            <img
                              src={currentSlideData?.image || "/placeholder.svg"}
                              alt={currentSlideData?.title || t('preview.defaultImageAlt')}
                              className="w-full h-full object-cover rounded-xl shadow-2xl"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Carousel indicators */}
                  <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3">
                    {heroSlides.map((_, index) => (
                      <button
                        key={index}
                        className={cn(
                          "w-3 h-3 rounded-full transition-all duration-300",
                          index === currentSlide ? "bg-yellow-400 scale-125" : "bg-white/50 hover:bg-white/70"
                        )}
                        onClick={() => setCurrentSlide(index)}
                      />
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="info" className="h-full overflow-auto p-6">
                {/* Event information preview */}
                <div className="space-y-8">
                  {/* Basic event information */}
                  <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">{t('preview.eventInfo')}</h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm">📅</span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{t('preview.eventTime')}</p>
                          <p className="text-blue-600">{eventInfo?.date || t('preview.tbd')}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm">📍</span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{t('preview.eventLocation')}</p>
                          <p className="text-blue-600">{eventInfo?.location || t('preview.tbd')}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  {eventInfo?.timeline && eventInfo.timeline.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">{t('preview.schedule')}</h3>
                      <div className="space-y-3">
                        {eventInfo.timeline.map((phase, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <div className={cn(
                              "w-3 h-3 rounded-full",
                              phase.status === "current" ? "bg-green-500 animate-pulse" :
                              phase.status === "upcoming" ? "bg-blue-600" : "bg-gray-300"
                            )}></div>
                            <div className="flex-1">
                              <span className={cn(
                                "font-semibold",
                                phase.status === "current" ? "text-green-600" : "text-gray-900"
                              )}>
                                {phase.phase}
                              </span>
                              <span className="text-gray-600 ml-2">{phase.date}</span>
                            </div>
                            {phase.status === "current" && (
                              <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs font-semibold">
                                {t('preview.inProgress')}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Judges preview */}
                  {judges && judges.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">{t('preview.judges')}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {judges.slice(0, 4).map((judge) => (
                          <div key={judge.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <img
                              src={judge.avatar}
                              alt={judge.name}
                              className="w-12 h-12 rounded-full border-2 border-blue-600"
                            />
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{judge.name}</h4>
                              <p className="text-blue-600 text-sm">{judge.title}</p>
                              {judge.isRevealed !== false && (
                                <p className="text-gray-600 text-xs">{judge.company}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}