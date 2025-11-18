import { CheckCircle, Cpu, Zap, Brain } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface ProgressHeaderProps {
  progress: number
  currentStep: string
  isComplete: boolean
}

export default function ProgressHeader({ progress, currentStep, isComplete }: ProgressHeaderProps) {
  return (
    <Card className="w-full shadow-2xl border-2 border-tech-blue-500 bg-gradient-to-r from-tech-blue-900/90 to-tech-blue-800/90 backdrop-blur-sm animate-pulse-glow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Brain className="w-8 h-8 text-cyber-cyan-400 animate-float" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-purple-400 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyber-cyan-400 to-tech-blue-400 bg-clip-text text-transparent">
                AI Gaming Arena
              </h1>
              <p className="text-tech-blue-300 text-sm font-mono">Neural Competition System</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              {isComplete ? (
                <CheckCircle className="w-6 h-6 text-green-400 animate-pulse" />
              ) : (
                <div className="relative">
                  <Cpu className="w-6 h-6 text-cyber-cyan-400 animate-spin" />
                  <Zap className="absolute inset-0 w-6 h-6 text-neon-purple-400 animate-ping" />
                </div>
              )}
              <div className="text-right">
                <span className="block text-sm font-bold text-white">
                  {isComplete ? "System Online" : "Processing"}
                </span>
                <span className="block text-xs text-tech-blue-300 font-mono">{currentStep}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced progress bar */}
        <div className="relative">
          <div className="w-full bg-tech-blue-900 rounded-full h-4 mb-2 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-scan"></div>
            <div
              className="bg-gradient-to-r from-cyber-cyan-500 via-tech-blue-400 to-neon-purple-500 h-4 rounded-full transition-all duration-500 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-scan"></div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-tech-blue-300 font-mono">Neural Progress</span>
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-1 rounded-full ${
                      i < Math.floor(progress / 20) ? "bg-cyber-cyan-400" : "bg-tech-blue-700"
                    } animate-pulse`}
                    style={{ animationDelay: `${i * 100}ms` }}
                  ></div>
                ))}
              </div>
            </div>
            <span className="text-lg font-bold text-cyber-cyan-400 font-mono">{Math.round(progress)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
