"use client"

import { useState, useEffect } from "react"
import { Calendar, MapPin, Users, Trophy, Award, Clock, Star, Zap, ChevronDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import CountdownTimer from "./countdown-timer"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { useLanguage } from "@/lib/i18n/language-context"
import { useContestConfig } from "@/hooks/useContestConfig"

// Types are now imported from the shared hook

export default function CompactInfoSection() {
  const { settings: siteSettings } = useSiteSettings()
  const { t, locale } = useLanguage()
  const { judges, eventInfo, loading } = useContestConfig()
  const [expandedJudges, setExpandedJudges] = useState<Set<number>>(new Set())
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false)
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [showAllJudges, setShowAllJudges] = useState(false)

  const toggleJudgeExpansion = (judgeId: number) => {
    setExpandedJudges(prev => {
      const newSet = new Set(prev)
      if (newSet.has(judgeId)) {
        newSet.delete(judgeId)
      } else {
        newSet.add(judgeId)
      }
      return newSet
    })
  }

   
  return (
    <div className="py-12 bg-pure-white">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Event Information Section */}
        <div className="mb-12">
          <div className="text-center mb-10">
            {}
            <div className="relative">
              {}
              <div className="absolute -top-6 left-1/4 w-3 h-3 bg-yellow-300 rounded-full animate-ping opacity-70 duration-1000"></div>
              <div className="absolute -top-4 right-1/3 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-60"></div>
              <div className="absolute top-8 right-1/4 text-purple-400 text-lg animate-bounce">⭐</div>
              <div className="absolute -top-2 left-1/3 text-blue-400 text-sm animate-pulse">🎮</div>
              
              {}
              <div className="inline-flex items-center justify-center p-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl mb-4 shadow-lg transform hover:scale-110 transition-all duration-300 group relative overflow-hidden">
                {}
                <div className="absolute inset-0 border-2 border-dashed border-white/30 rounded-lg animate-pulse"></div>
                {}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 animate-pulse rounded-lg"></div>
                <Calendar className="w-8 h-8 text-white group-hover:animate-spin transition-all duration-1000" />
                <span className="absolute -bottom-1 -right-1 text-xl">🏆</span>
              </div>
            </div>
            
            {}
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent relative z-10 transform hover:scale-105 transition-all duration-300">
              <span className="inline-block animate-bounce-slow">🎮</span> {t('compactInfo.title')} <span className="inline-block animate-bounce-slow">🎮</span>
            </h2>
            
            {}
            <div className="relative">
              <div className="w-32 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 mx-auto mb-6 rounded-full shadow-lg relative overflow-hidden">
                {}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-yellow-400/30 via-green-400/30 to-blue-400/30 animate-pulse"></div>
                <div className="absolute top-0 left-0 w-2 h-full bg-white/50 animate-[ping_3s_ease-in-out_infinite]"></div>
              </div>
              {}
              <div className="absolute -bottom-1 left-1/3 w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
              <div className="absolute -bottom-1 right-1/3 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            
            {}
            <div className="max-w-6xl mx-auto mb-8 relative">
              {}
              <div className="absolute -top-4 -left-4 text-2xl animate-float-slow">🎯</div>
              <div className="absolute -bottom-4 -right-4 text-2xl animate-float-slow delay-300">🎲</div>
              
              <Card className="bg-gradient-to-br from-indigo-100/80 via-purple-100/80 to-pink-100/80 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 backdrop-blur-sm transform hover:scale-[1.02] relative overflow-hidden">
                {}
                <div className="absolute inset-0 border-2 border-dashed border-indigo-300/50 rounded-lg"></div>
                {}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 animate-pulse"></div>
                {}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500/50 rounded-tl-lg"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-pink-500/50 rounded-tr-lg"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-purple-500/50 rounded-bl-lg"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500/50 rounded-br-lg"></div>
                
                <CardContent className="p-6 relative z-10">
                  <div className="flex items-start space-x-4">
                    {}
                    <div className="flex-1 text-left">
                      {}
                      <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center">
                        <span className="mr-2">🎮</span> {t('compactInfo.eventDescription')} <span className="ml-2 animate-pulse">✨</span>
                      </h3>
                      
                      {}
                      <div className="relative bg-gradient-to-br from-white/80 via-indigo-50/80 to-white/80 p-4 rounded-xl border border-indigo-200/50 shadow-inner">
                        {}
                        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-indigo-300 rounded-tl"></div>
                        <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-pink-300 rounded-tr"></div>
                        <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-purple-300 rounded-bl"></div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-indigo-300 rounded-br"></div>
                        
                        <div className="relative">
                          <p className={`text-soft-gray-700 text-base leading-relaxed font-medium relative z-10 transition-all duration-300 ${
                            !isDescriptionExpanded ? 'line-clamp-3 md:line-clamp-none' : ''
                          }`}>
                            {eventInfo?.description || siteSettings?.siteDescription}
                          </p>
                          
                          {/* 移动端展开/收起按钮 */}
                          <div className="md:hidden mt-3 flex justify-center">
                            <button
                              onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                              className="flex items-center space-x-1 text-sm text-indigo-600 hover:text-indigo-800 transition-colors duration-200 bg-white/80 px-3 py-1 rounded-full border border-indigo-200 hover:border-indigo-300 shadow-sm hover:shadow-md"
                            >
                              <span>{isDescriptionExpanded ? t('compactInfo.collapse') : t('compactInfo.expand')}</span>
                              <span className="text-xs">{isDescriptionExpanded ? '🔼' : '🔽'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {}
          {eventInfo?.countdownTarget && new Date(eventInfo.countdownTarget) > new Date() && (
            <div className="mb-8">
              <div className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-800 rounded-xl p-6 shadow-xl">
                <CountdownTimer targetDate={eventInfo?.countdownTarget || ''}/>
              </div>
            </div>
          )}

          {/* Event Details Grid */}
          <div className="space-y-6">
            {}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {}
              <Card className="bg-gradient-to-br from-academy-blue-50 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
                <CardContent className="p-5">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-academy-blue-600 to-academy-blue-700 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
                      <Calendar className="w-6 h-6 text-pure-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-soft-gray-900 text-base mb-1">{t('compactInfo.competitionTime')}</h3>
                      <p className="text-academy-blue-600 font-bold text-lg">{eventInfo?.date || ''}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {}
              <Card className="bg-gradient-to-br from-green-50 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
                <CardContent className="p-5">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
                      <MapPin className="w-6 h-6 text-pure-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-soft-gray-900 text-base mb-1">{t('compactInfo.competitionLocation')}</h3>
                      <p className="text-green-600 font-bold text-lg">{eventInfo?.location || ''}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {}
            <Card className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 border border-blue-500/30 shadow-2xl hover:shadow-blue-500/20 transition-all duration-500 transform hover:-translate-y-2 overflow-hidden relative backdrop-blur-sm">
              {/* Gaming atmosphere background */}
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,119,198,0.3),transparent_50%)] animate-pulse"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,119,198,0.2),transparent_50%)] animate-pulse delay-1000"></div>
              
              {/* Floating gaming elements */}
              <div className="absolute top-4 right-4 text-cyan-400 text-xl animate-bounce delay-300">🎮</div>
              <div className="absolute top-8 left-4 text-purple-400 text-lg animate-pulse delay-700">⚡</div>
              <div className="absolute bottom-4 right-8 text-yellow-400 text-sm animate-bounce delay-1000">🏆</div>
              <div className="absolute bottom-8 left-8 text-green-400 text-xs animate-pulse delay-500">💎</div>
              
              <CardContent className="p-3 sm:p-4 lg:p-6 relative z-10">
                <div className="space-y-3 sm:space-y-4">
                  <div className="text-center mb-3 sm:mb-4">
                    <div className="inline-flex items-center justify-center space-x-2 p-2 sm:p-3 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-2xl mb-2 sm:mb-3 shadow-xl transform hover:scale-105 transition-all duration-300 border border-white/20">
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      <span className="text-white text-xs sm:text-sm font-bold">🏆</span>
                      <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                    </div>
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-1 sm:mb-2">
                      🎮 {t('compactInfo.timeline')}
                    </h3>
                    <p className="text-gray-300 text-xs sm:text-sm font-medium">{t('compactInfo.timelineSubtitle')}</p>
                    
                    {/* Toggle button */}
                    <Button
                      onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
                      className="mt-3 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-sm sm:text-base lg:text-lg px-4 py-2.5 sm:px-6 sm:py-3"
                    >
                      <span className="mr-2 text-base sm:text-lg lg:text-xl">{isTimelineExpanded ? '🔼' : '🔽'}</span>
                      {isTimelineExpanded ? t('compactInfo.collapse') : t('compactInfo.expand')}
                    </Button>
                  </div>
                  
                  {/* Compact timeline container */}
                  {isTimelineExpanded && (
                    <div className="relative max-w-4xl mx-auto">
                      {/* Central timeline line */}
                      <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 sm:w-1 h-full bg-gradient-to-b from-cyan-400 via-purple-500 to-pink-500 rounded-full shadow-lg hidden sm:block"></div>
                      <div className="absolute left-1/2 transform -translate-x-1/2 w-px h-full bg-gradient-to-b from-yellow-300 via-orange-400 to-red-400 opacity-80 animate-pulse hidden sm:block"></div>
                    
                    <div className="space-y-6 sm:space-y-8 lg:space-y-10">
                      {eventInfo?.timeline?.map((phase, index) => (
                        <div key={index} className={`relative flex items-stretch ${index % 2 === 0 ? 'justify-center sm:flex-row' : 'justify-center sm:flex-row-reverse'} min-h-[80px] sm:min-h-[100px]`}>
                          {/* Timeline node */}
                           <div className="absolute left-1/2 transform -translate-x-1/2 z-20 top-1/2 -translate-y-1/2 hidden sm:block">
                             <div className="relative">
                               <div
                                 className={`w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full shadow-2xl border-2 sm:border-3 border-white/80 transform hover:scale-125 transition-all duration-300 ${
                                  phase.status === "current"
                                    ? "bg-gradient-to-r from-green-400 to-emerald-500 animate-pulse shadow-green-400/50"
                                    : phase.status === "upcoming"
                                      ? "bg-gradient-to-r from-cyan-500 to-purple-600 shadow-purple-400/50"
                                      : phase.status === "completed"
                                        ? "bg-gradient-to-r from-yellow-400 to-orange-500 shadow-orange-400/50"
                                        : "bg-gradient-to-r from-blue-400 to-indigo-500 shadow-blue-400/50"
                                }`}
                              >
                                <div className="w-full h-full rounded-full flex items-center justify-center">
                                  <span className="text-white text-[8px] sm:text-xs lg:text-sm font-bold">
                                    {phase.status === "current" ? "🔥" :
                                     phase.status === "upcoming" ? "⏰" :
                                     phase.status === "completed" ? "✅" : "🎯"}
                                  </span>
                                </div>
                              </div>
                              {/* Enhanced status effects */}
                               {phase.status === "current" && (
                                 <>
                                   <div className="absolute inset-0 w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full bg-green-400 animate-ping opacity-40"></div>
                                   <div className="absolute -inset-1 sm:-inset-2 w-8 h-8 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-gradient-to-r from-yellow-300 to-orange-300 animate-pulse opacity-20"></div>
                                 </>
                               )}
                               {phase.status === "completed" && (
                                 <div className="absolute inset-0.5 sm:inset-1 w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 rounded-full bg-gradient-to-r from-yellow-300 to-orange-300 animate-pulse opacity-50"></div>
                               )}
                            </div>
                          </div>
                          
                          {/* Phase card */}
                           <div className={`w-full max-w-sm sm:w-2/5 lg:w-5/12 ${index % 2 === 0 ? 'sm:mr-auto sm:pr-1 sm:pr-2 lg:pr-4' : 'sm:ml-auto sm:pl-1 sm:pl-2 lg:pl-4'} flex items-center`}>
                             <Card className="w-full bg-slate-800/90 backdrop-blur-md border border-purple-500/30 shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 transform hover:scale-105 group relative overflow-hidden">
                               {/* Gaming card decorations */}
                               <div className="absolute top-0 right-0 w-4 h-4 sm:w-6 sm:h-6 bg-gradient-to-br from-cyan-400/40 to-purple-400/40 rounded-full -translate-y-2 translate-x-2 sm:-translate-y-3 sm:translate-x-3"></div>
                               <div className="absolute bottom-0 left-0 w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-pink-400/40 to-orange-400/40 rounded-full translate-y-1.5 -translate-x-1.5 sm:translate-y-2 sm:-translate-x-2"></div>
                               <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-purple-500/5 to-pink-500/5 group-hover:from-cyan-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
                               
                               <CardContent className="p-2 sm:p-3 lg:p-4 relative z-10">
                                 <div className="space-y-1.5 sm:space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                     <div className="flex items-center space-x-1 sm:space-x-2 flex-1 min-w-0">
                                       <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full animate-pulse flex-shrink-0"></div>
                                       <h4 className={`font-bold text-xs sm:text-sm lg:text-base bg-gradient-to-r bg-clip-text text-transparent break-words ${
                                        phase.status === "current" ? "from-green-400 to-emerald-400" : 
                                        phase.status === "completed" ? "from-yellow-400 to-orange-400" :
                                        "from-cyan-400 to-purple-400"
                                      }`}>
                                        {phase.phase}
                                      </h4>
                                     </div>
                                    <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full shadow-lg flex-shrink-0 ${
                                      phase.status === "current" ? "bg-gradient-to-r from-green-400 to-emerald-400 animate-pulse" :
                                      phase.status === "upcoming" ? "bg-gradient-to-r from-cyan-400 to-purple-400" :
                                      phase.status === "completed" ? "bg-gradient-to-r from-yellow-400 to-orange-400" : "bg-gradient-to-r from-blue-400 to-indigo-400"
                                    }`}></div>
                                  </div>
                                  
                                  <div className="flex items-center space-x-1 flex-wrap gap-1">
                                     <div className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-lg flex items-center space-x-1 flex-shrink-0">
                                       <span>📅</span>
                                       <span className="whitespace-nowrap">{phase.date}</span>
                                     </div>
                                     {phase.status === "current" && (
                                       <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold animate-pulse shadow-lg flex-shrink-0">
                                         🔥 <span className="hidden md:inline whitespace-nowrap">{t('compactInfo.phases.current')}</span>
                                       </div>
                                     )}
                                     {phase.status === "upcoming" && (
                                       <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-lg flex-shrink-0">
                                         ⏰ <span className="hidden md:inline whitespace-nowrap">{t('compactInfo.phases.upcoming')}</span>
                                       </div>
                                     )}
                                     {phase.status === "completed" && (
                                       <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-lg flex-shrink-0">
                                         ✅ <span className="hidden md:inline whitespace-nowrap">{t('compactInfo.phases.completed')}</span>
                                       </div>
                                     )}
                                   </div>
                                  
                                  {/* Description with gaming theme */}
                                   <div className="bg-gradient-to-r from-slate-700/50 to-slate-600/50 p-1.5 sm:p-2 rounded-lg border-l-2 border-gradient-to-b from-cyan-400 to-purple-400 backdrop-blur-sm">
                                     <p className="text-gray-200 text-[10px] sm:text-xs leading-relaxed font-medium flex items-start space-x-1">
                                       <span className="text-cyan-400 text-xs sm:text-sm flex-shrink-0 mt-0.5">
                                         {phase.icon || (
                                           phase.phase === "registration" ? "🚀" :
                                           phase.phase === "submission" ? "💎" :
                                           phase.phase === "review" ? "🔍" :
                                           phase.phase === "final" ? "⚔️" :
                                           phase.phase === "award" ? "👑" :
                                           "🎮"
                                         )}
                                       </span>
                                       <span className="flex-1 break-words hyphens-auto">
                                         {phase.description || (
                                           phase.phase === "registration" ? t('compactInfo.phases.registration') :
                                           phase.phase === "submission" ? t('compactInfo.phases.submission') :
                                           phase.phase === "review" ? t('compactInfo.phases.review') :
                                           phase.phase === "final" ? t('compactInfo.phases.final') :
                                           phase.phase === "award" ? t('compactInfo.phases.award') :
                                           t('compactInfo.phases.default')
                                         )}
                                       </span>
                                     </p>
                                   </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        </div>
                      ))}
                    </div>
                    </div>
                  )}
                  
                  {eventInfo?.importantNotice && (
                    <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-gradient-to-r from-slate-800/80 via-purple-900/80 to-pink-900/80 rounded-xl border border-purple-500/50 shadow-2xl backdrop-blur-sm">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform duration-300">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                        </div>
                        <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
                          <span className="text-white text-xs font-bold">⚡</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-purple-300 flex items-center space-x-1 text-sm sm:text-base">
                            <span>🎯</span>
                            <span>{t('compactInfo.importantNotice')}</span>
                          </p>
                          <p className="text-purple-200 text-xs sm:text-sm mt-0.5 leading-relaxed">{eventInfo?.importantNotice}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Judges Section */}
        <div className="space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-2 bg-gradient-to-r from-academy-blue-50 to-purple-50 rounded-xl mb-4">
              <Users className="w-6 h-6 text-academy-blue-600" />
            </div>
            <h2 className="text-3xl font-bold text-soft-gray-900 mb-4 bg-gradient-to-r from-academy-blue-600 via-purple-600 to-academy-blue-800 bg-clip-text text-transparent">
              {t('compactInfo.judges')}
            </h2>
            <div className="w-20 h-0.5 bg-gradient-to-r from-academy-blue-600 via-purple-600 to-academy-blue-800 mx-auto mb-6 rounded-full"></div>
            <p className="text-soft-gray-600 text-base leading-relaxed max-w-3xl mx-auto font-medium">
              {t('compactInfo.judgesDescription')}
            </p>
          </div>

          {/* 桌面端滚动容器 */}
          <div className="hidden md:block">
            <div className="max-h-[800px] overflow-y-auto scrollbar-thin scrollbar-thumb-academy-blue-300 scrollbar-track-gray-100 hover:scrollbar-thumb-academy-blue-400 transition-colors duration-300 pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                  <div className="col-span-full flex items-center justify-center py-12">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-10 w-10 border-4 border-academy-blue-200 border-t-academy-blue-600 shadow-lg"></div>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-academy-blue-500 to-purple-500 opacity-20 animate-pulse"></div>
                    </div>
                    <span className="ml-3 text-soft-gray-600 text-base font-medium">{t('compactInfo.loadingJudges')}</span>
                  </div>
                ) : judges.length === 0 ? (
                  <Card className="col-span-full bg-gradient-to-br from-gray-50 to-gray-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-8 text-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-gray-400 to-gray-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-soft-gray-900 text-lg mb-2">{t('compactInfo.judgesComingSoon')}</h3>
                      <p className="text-soft-gray-600 text-base font-medium mb-1">{t('compactInfo.judgesComingSoonDesc')}</p>
                      <p className="text-soft-gray-500 text-sm">{t('compactInfo.judgesComingSoonSubDesc')}</p>
                    </CardContent>
                  </Card>
                ) : (
                  judges.map((judge) => {
                                if (!judge.isRevealed) {
                  return (
                    <Card
                      key={judge.id}
                      className="bg-gradient-to-br from-slate-100 via-slate-50 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden group"
                    >
                      <CardContent className="p-5 text-center">
                        <div className="absolute inset-0 bg-gradient-to-br from-academy-blue-600/5 via-purple-600/5 to-academy-blue-800/5"></div>
                        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-academy-blue-200/30 to-purple-200/30 rounded-full -translate-y-10 translate-x-10"></div>
                        <div className="relative z-10">
                          <div className="w-16 h-16 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
                            <Users className="w-8 h-8 text-slate-600" />
                          </div>
                          <h3 className="font-bold text-slate-700 text-lg mb-2">{t('compactInfo.mysteryJudge')}</h3>
                          <p className="text-slate-600 text-sm mb-3 font-medium">{judge.title || t('compactInfo.topGameExpert')}</p>
                          <div className="bg-gradient-to-r from-academy-blue-500 to-purple-500 text-white px-4 py-2 rounded-full text-sm font-bold inline-block shadow-lg">
                            {t('compactInfo.comingSoon')}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                }

                                return (
                  <Card
                    key={judge.id}
                    className="bg-gradient-to-br from-pure-white via-academy-blue-50/30 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden group"
                  >
                    {}
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-green-500 to-green-600 text-white px-4 py-2 text-sm font-bold shadow-lg rounded-bl-xl">
                      {t('compactInfo.revealed')}
                    </div>
                    <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-academy-blue-100/40 to-purple-100/40 rounded-full -translate-y-12 -translate-x-12"></div>
                    
                    <CardContent className="p-5 relative z-10">
                      <div className="flex items-start space-x-4 mb-4">
                        <div className="relative">
                          <img
                            src={judge.avatar}
                            alt={judge.name}
                            className="w-16 h-16 rounded-full border-2 border-academy-blue-600 shadow-lg flex-shrink-0 group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-md">
                            <Star className="w-3 h-3 text-white fill-current" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-soft-gray-900 text-lg mb-1">{judge.name}</h3>
                          <p className="text-academy-blue-600 font-bold text-base mb-1">{judge.title}</p>
                          {judge.isRevealed && (
                            <p className="text-soft-gray-600 text-sm mb-2 font-medium">{judge.company}</p>
                          )}
                          <div className="flex items-center space-x-1 bg-gradient-to-r from-yellow-50 to-orange-50 px-2 py-1 rounded-full">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-academy-blue-600 font-bold text-sm">{judge.rating}</span>
                            <span className="text-soft-gray-500 text-xs ml-1 font-medium">{t('compactInfo.authorityRating')}</span>
                          </div>
                        </div>
                      </div>
                      {/* 专业领域 - 酷炫展开动画 */}
                      {judge.expertise && judge.expertise.length > 0 && (
                        <div className="mb-4 animate-in slide-in-from-top-2 fade-in duration-500">
                          <h4 className="font-bold text-soft-gray-900 mb-3 flex items-center text-base group">
                            <div className="w-6 h-6 bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 rounded-xl flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <Trophy className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                              {t('compactInfo.expertise')}
                            </span>
                            <div className="ml-2 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {judge.expertise.map((skill, index) => (
                              <span
                                key={index}
                                style={{ animationDelay: `${index * 100}ms` }}
                                className="animate-in slide-in-from-left-2 fade-in duration-300 bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20 backdrop-blur-sm"
                              >
                                ✨ {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {}
                      {judge.bio && (
                        <div className="mb-4">
                          <h4 className="font-bold text-soft-gray-900 mb-2 flex items-center text-base">
                            <div className="w-5 h-5 bg-gradient-to-br from-academy-blue-500 to-academy-blue-600 rounded-lg flex items-center justify-center mr-2">
                              <Award className="w-3 h-3 text-white" />
                            </div>
{t('compactInfo.expertBio')}
                          </h4>
                          <div className="bg-gradient-to-r from-academy-blue-50 to-purple-50 p-3 rounded-lg border-l-2 border-academy-blue-500">
                            <p className="text-soft-gray-700 text-sm leading-relaxed font-medium">{judge.bio}</p>
                          </div>
                        </div>
                      )}
                      {/* 酷炫展开/收起按钮 */}
                      {((judge.achievements && judge.achievements.length > 0)) && (
                        <div className="mb-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleJudgeExpansion(judge.id)}
                            className="w-full group relative overflow-hidden bg-gradient-to-r from-academy-blue-50 via-purple-50 to-cyan-50 hover:from-academy-blue-100 hover:via-purple-100 hover:to-cyan-100 border border-academy-blue-200 hover:border-academy-blue-300 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
                          >
                            {/* 背景光效 */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out"></div>
                            
                            {/* 按钮内容 */}
                            <div className="relative flex items-center justify-center space-x-2 py-2 px-4">
                              <span className="text-sm font-bold bg-gradient-to-r from-academy-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent group-hover:from-academy-blue-700 group-hover:via-purple-700 group-hover:to-cyan-700 transition-all duration-300">
                                {expandedJudges.has(judge.id) ? t('compactInfo.hideSecrets') : t('compactInfo.unlockSecrets')}
                              </span>
                              <div className="relative">
                                <ChevronDown 
                                  className={`w-4 h-4 text-academy-blue-600 group-hover:text-academy-blue-700 transition-all duration-300 transform ${
                                    expandedJudges.has(judge.id) ? 'rotate-180 scale-110' : 'group-hover:scale-110'
                                  }`} 
                                />
                                {/* 图标光环效果 */}
                                <div className={`absolute inset-0 rounded-full bg-academy-blue-400/30 blur-sm transition-all duration-300 ${
                                  expandedJudges.has(judge.id) ? 'scale-150 opacity-100' : 'scale-0 opacity-0 group-hover:scale-125 group-hover:opacity-50'
                                }`}></div>
                              </div>
                            </div>
                            
                            {/* 边框光效 */}
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-academy-blue-400/0 via-academy-blue-400/50 to-academy-blue-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                          </Button>
                        </div>
                      )}

                      {/* 主要成就 - 酷炫展开动画 */}
                      {expandedJudges.has(judge.id) && judge.achievements && judge.achievements.length > 0 && (
                        <div className="animate-in slide-in-from-top-2 fade-in duration-700">
                          <h4 className="font-bold text-soft-gray-900 mb-3 flex items-center text-base group">
                            <div className="w-6 h-6 bg-gradient-to-br from-yellow-500 via-orange-500 to-red-500 rounded-xl flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                              <Star className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                              {t('compactInfo.achievements')}
                            </span>
                            <div className="ml-2 flex space-x-1">
                              <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce"></div>
                              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-1.5 h-1.5 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </h4>
                          <ul className="space-y-3">
                            {judge.achievements.map((achievement, index) => (
                              <li 
                                key={index} 
                                style={{ animationDelay: `${index * 150}ms` }}
                                className="animate-in slide-in-from-right-2 fade-in duration-400 text-soft-gray-700 text-sm flex items-start p-3 bg-gradient-to-r from-yellow-50 via-orange-50 to-red-50 rounded-xl hover:from-yellow-100 hover:via-orange-100 hover:to-red-100 transition-all duration-300 border border-yellow-200/50 hover:border-yellow-300 hover:shadow-md group"
                              >
                                <div className="w-2 h-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm group-hover:scale-125 group-hover:shadow-lg transition-all duration-300"></div>
                                <span className="font-medium leading-relaxed group-hover:text-soft-gray-800 transition-colors duration-300">🏆 {achievement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
              </div>
            </div>
          </div>

          {/* 移动端网格容器 */}
          <div className="md:hidden">
            <div className="grid grid-cols-1 gap-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-academy-blue-200 border-t-academy-blue-600 shadow-lg"></div>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-academy-blue-500 to-purple-500 opacity-20 animate-pulse"></div>
                  </div>
                  <span className="ml-3 text-soft-gray-600 text-base font-medium">{t('compactInfo.loadingJudges')}</span>
                </div>
              ) : judges.length === 0 ? (
                <Card className="bg-gradient-to-br from-gray-50 to-gray-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-gray-400 to-gray-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-bold text-soft-gray-900 text-lg mb-2">{t('compactInfo.judgesComingSoon')}</h3>
                    <p className="text-soft-gray-600 text-base font-medium mb-1">{t('compactInfo.judgesComingSoonDesc')}</p>
                    <p className="text-soft-gray-500 text-sm">{t('compactInfo.judgesComingSoonSubDesc')}</p>
                  </CardContent>
                </Card>
              ) : (
                judges.slice(0, showAllJudges ? judges.length : 4).map((judge) => {
                  if (!judge.isRevealed) {
                    return (
                      <Card
                        key={judge.id}
                        className="bg-gradient-to-br from-slate-100 via-slate-50 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden group"
                      >
                        <CardContent className="p-5 text-center">
                          <div className="absolute inset-0 bg-gradient-to-br from-academy-blue-600/5 via-purple-600/5 to-academy-blue-800/5"></div>
                          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-academy-blue-200/30 to-purple-200/30 rounded-full -translate-y-10 translate-x-10"></div>
                          <div className="relative z-10">
                            <div className="w-16 h-16 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
                              <Users className="w-8 h-8 text-slate-600" />
                            </div>
                            <h3 className="font-bold text-slate-700 text-lg mb-2">{t('compactInfo.mysteryJudge')}</h3>
                            <p className="text-slate-600 text-sm mb-3 font-medium">{judge.title || t('compactInfo.topGameExpert')}</p>
                            <div className="bg-gradient-to-r from-academy-blue-500 to-purple-500 text-white px-4 py-2 rounded-full text-sm font-bold inline-block shadow-lg">
                              {t('compactInfo.comingSoon')}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  }

                  return (
                    <Card
                      key={judge.id}
                      className="bg-gradient-to-br from-pure-white via-academy-blue-50/30 to-pure-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 bg-gradient-to-l from-green-500 to-green-600 text-white px-4 py-2 text-sm font-bold shadow-lg rounded-bl-xl">
                        {t('compactInfo.revealed')}
                      </div>
                      <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-academy-blue-100/40 to-purple-100/40 rounded-full -translate-y-12 -translate-x-12"></div>
                      
                      <CardContent className="p-5 relative z-10">
                        <div className="flex items-start space-x-4 mb-4">
                          <div className="relative">
                            <img
                              src={judge.avatar}
                              alt={judge.name}
                              className="w-16 h-16 rounded-full border-2 border-academy-blue-600 shadow-lg flex-shrink-0 group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-md">
                              <Star className="w-3 h-3 text-white fill-current" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-soft-gray-900 text-lg mb-1">{judge.name}</h3>
                            <p className="text-academy-blue-600 font-bold text-base mb-1">{judge.title}</p>
                            {judge.isRevealed && (
                              <p className="text-soft-gray-600 text-sm mb-2 font-medium">{judge.company}</p>
                            )}
                            <div className="flex items-center space-x-1 bg-gradient-to-r from-yellow-50 to-orange-50 px-2 py-1 rounded-full">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span className="text-academy-blue-600 font-bold text-sm">{judge.rating}</span>
                              <span className="text-soft-gray-500 text-xs ml-1 font-medium">{t('compactInfo.authorityRating')}</span>
                            </div>
                          </div>
                        </div>
                        {judge.expertise && judge.expertise.length > 0 && (
                          <div className="mb-4 animate-in slide-in-from-top-2 fade-in duration-500">
                            <h4 className="font-bold text-soft-gray-900 mb-3 flex items-center text-base group">
                              <div className="w-6 h-6 bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 rounded-xl flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 transition-transform duration-300">
                                <Trophy className="w-3.5 h-3.5 text-white" />
                              </div>
                              <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                                {t('compactInfo.expertise')}
                              </span>
                              <div className="ml-2 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {judge.expertise.map((skill, index) => (
                                <span
                                  key={index}
                                  style={{ animationDelay: `${index * 100}ms` }}
                                  className="animate-in slide-in-from-left-2 fade-in duration-300 bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20 backdrop-blur-sm"
                                >
                                  ✨ {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {judge.bio && (
                          <div className="mb-4">
                            <h4 className="font-bold text-soft-gray-900 mb-2 flex items-center text-base">
                              <div className="w-5 h-5 bg-gradient-to-br from-academy-blue-500 to-academy-blue-600 rounded-lg flex items-center justify-center mr-2">
                                <Award className="w-3 h-3 text-white" />
                              </div>
                              <span className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-800 bg-clip-text text-transparent">
                                {t('compactInfo.bio')}
                              </span>
                            </h4>
                            <div className="relative">
                              <p className={`text-soft-gray-700 text-sm leading-relaxed transition-all duration-300 ${expandedJudges.has(judge.id) ? '' : 'line-clamp-3'}`}>
                                {judge.bio}
                              </p>
                              {judge.bio.length > 150 && (
                                <button
                                  onClick={() => toggleJudgeExpansion(judge.id)}
                                  className="mt-2 text-academy-blue-600 hover:text-academy-blue-700 text-sm font-bold transition-colors duration-200 flex items-center space-x-1 group"
                                >
                                  <span>{expandedJudges.has(judge.id) ? t('compactInfo.showLess') : t('compactInfo.readMore')}</span>
                                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${expandedJudges.has(judge.id) ? 'rotate-180' : ''}`} />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                        {judge.achievements && judge.achievements.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-bold text-soft-gray-900 mb-3 flex items-center text-base">
                              <div className="w-6 h-6 bg-gradient-to-br from-yellow-500 via-yellow-600 to-orange-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                                <Star className="w-3.5 h-3.5 text-white" />
                              </div>
                              <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                                {t('compactInfo.achievements')}
                              </span>
                              <div className="ml-2 flex space-x-1">
                                <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-1.5 h-1.5 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                              </div>
                            </h4>
                            <ul className="space-y-3">
                              {judge.achievements.map((achievement, index) => (
                                <li 
                                  key={index} 
                                  style={{ animationDelay: `${index * 150}ms` }}
                                  className="animate-in slide-in-from-right-2 fade-in duration-400 text-soft-gray-700 text-sm flex items-start p-3 bg-gradient-to-r from-yellow-50 via-orange-50 to-red-50 rounded-xl hover:from-yellow-100 hover:via-orange-100 hover:to-red-100 transition-all duration-300 border border-yellow-200/50 hover:border-yellow-300 hover:shadow-md group"
                                >
                                  <div className="w-2 h-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm group-hover:scale-125 group-hover:shadow-lg transition-all duration-300"></div>
                                  <span className="font-medium leading-relaxed group-hover:text-soft-gray-800 transition-colors duration-300">🏆 {achievement}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
            
            {/* 移动端查看更多按钮 */}
            {judges.length > 4 && (
              <div className="flex justify-center mt-6">
                <Button
                  onClick={() => setShowAllJudges(!showAllJudges)}
                  className="bg-gradient-to-r from-academy-blue-500 via-purple-500 to-academy-blue-600 hover:from-academy-blue-600 hover:via-purple-600 hover:to-academy-blue-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 px-6 py-3 rounded-xl font-bold"
                >
                  <span className="mr-2">{showAllJudges ? '🔼' : '🔽'}</span>
                  {showAllJudges ? t('compactInfo.showLess') : t('compactInfo.showMore')}
                  <span className="ml-2 text-sm opacity-80">({showAllJudges ? judges.length : judges.length - 4})</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
