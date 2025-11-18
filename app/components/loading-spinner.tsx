import { Cpu, Gamepad2, Zap } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"

interface LoadingSpinnerProps {
  message?: string
}

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen flex items-center justify-center bg-pure-white">
      <div className="flex flex-col items-center space-y-6">
        {/* Main loading animation */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-soft-gray-200 border-t-academy-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-6 h-6 text-academy-blue-600" />
          </div>
        </div>

        {/* Loading text */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Gamepad2 className="w-5 h-5 text-academy-blue-600" />
            <h2 className="text-xl font-bold text-academy-blue-600">Mini Game Plus +++</h2>
            <Zap className="w-5 h-5 text-academy-blue-600" />
          </div>
          <p className="text-soft-gray-600">{message || t('common.loading')}</p>
        </div>
      </div>
    </div>
  )
}
