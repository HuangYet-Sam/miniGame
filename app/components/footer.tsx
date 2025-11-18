import {
  Gamepad2,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Video,
  ExternalLink,
  Award,
  Users,
  BookOpen,
  Shield,
  Heart,
  Globe,
  Building2,
  GraduationCap,
} from "lucide-react"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { useLanguage } from "@/lib/i18n/language-context"

const getSocialPlatforms = (t: any) => ({
  weixin: {
    icon: MessageCircle,
    label: t('footer.socialPlatforms.weixin'),
    color: "hover:text-green-400",
    urlPrefix: "https://mp.weixin.qq.com/s/"
  },
  weibo: {
    icon: MessageCircle,
    label: t('footer.socialPlatforms.weibo'),
    color: "hover:text-red-400",
    urlPrefix: "https://weibo.com/"
  },
  bilibili: {
    icon: Video,
    label: t('footer.socialPlatforms.bilibili'),
    color: "hover:text-pink-400",
    urlPrefix: "https://space.bilibili.com/"
  }
})

interface SocialLink {
  platform: string
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}

const getOrganizers = (settings: any, t: any) => {
  if (settings?.organizerName) {
    return [
      {
        name: settings.organizerName,
        logo: "/placeholder.svg?height=40&width=160",
        website: settings.organizerWebsite || "",
        icon: GraduationCap,
      },
    ];
  }
  
    return [
    {
      name: t('footer.defaultOrganizer'),
      logo: "/placeholder.svg?height=40&width=160",
      website: "www.gdhsc.edu.cn",
      icon: GraduationCap,
    },
  ];
}

export default function Footer() {
  const { settings } = useSiteSettings()
  const { t } = useLanguage()
  
    const organizers = getOrganizers(settings, t)
  
    const getSocialLinks = (): SocialLink[] => {
    if (!settings?.socialLinks) return []
    
    const socialPlatforms = getSocialPlatforms(t)
    const links: SocialLink[] = []
    
        Object.entries(settings.socialLinks).forEach(([platform, value]) => {
      if (typeof value === 'string' && value.trim() && socialPlatforms[platform as keyof typeof socialPlatforms]) {
        const platformConfig = socialPlatforms[platform as keyof typeof socialPlatforms]
        
                let href = value
        if (!value.startsWith('http')) {
          href = platformConfig.urlPrefix + value
        }
        
        links.push({
          platform,
          href,
          label: platformConfig.label,
          icon: platformConfig.icon,
          color: platformConfig.color
        })
      }
    })
    
    return links
  }
  
  const socialLinks = getSocialLinks()
  
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-950 to-black text-gray-300 relative overflow-hidden">
      {}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 via-purple-900/10 to-pink-900/10"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
      
      {/* Main Footer Content */}
      <div className="container mx-auto px-6 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
          
          {/* Brand Section */}
          <div className="space-y-6 lg:col-span-1">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {settings?.siteName || t('footer.defaultSiteName')}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {settings?.siteDescription || t('footer.defaultSiteDescription')}
                </p>
              </div>
            </div>

            <p className="text-gray-400 text-base leading-relaxed">
              {settings?.footerDescription || t('footer.defaultFooterDescription')}
            </p>

            {}
            {socialLinks.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-white flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-red-400" />
                  {t('footer.followUs')}
                </h4>
                <div className="flex space-x-4">
                  {socialLinks.map((social) => {
                    const IconComponent = social.icon
                    return (
                      <a
                        key={social.platform}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group w-10 h-10 bg-gray-800/50 backdrop-blur-sm rounded-xl flex items-center justify-center text-gray-400 transition-all duration-300 hover:bg-gray-700/50 hover:scale-110 hover:shadow-lg ${social.color}`}
                        aria-label={social.label}
                        title={social.label}
                      >
                        <IconComponent className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <h4 className="text-xl font-semibold text-white flex items-center">
              <Mail className="w-5 h-5 mr-2 text-blue-400" />
              {t('footer.contactUs')}
            </h4>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200">
                <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Mail className="w-4 h-4 text-blue-400" />
                </div>
                <span className="text-sm">{settings?.contactEmail || t('footer.defaultContactEmail')}</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200">
                <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Phone className="w-4 h-4 text-green-400" />
                </div>
                <span className="text-sm">{settings?.contactPhone || t('footer.defaultContactPhone')}</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200">
                <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-purple-400" />
                </div>
                <span className="text-sm">{settings?.contactAddress || t('footer.defaultContactAddress')}</span>
              </div>
            </div>
          </div>

          {/* Organizers */}
          <div className="space-y-6">
            <h4 className="text-xl font-semibold text-white flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-yellow-400" />
              {t('footer.organizer')}
            </h4>
            <div className="space-y-4">
              {organizers.map((org, index) => (
                <div key={index} className="group">
                  <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-all duration-300">
                    <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-yellow-400 transition-colors">
                        {org.name}
                      </p>
                      <p className="text-xs text-gray-400">{org.website}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800/50 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              {settings?.footerText || t('footer.defaultFooterText')}
            </div>
            <div className="flex items-center space-x-6 text-xs text-gray-500">
              <span className="flex items-center">
                <Shield className="w-3 h-3 mr-1" />
                {settings?.footerCopyright || t('footer.defaultFooterCopyright')}
              </span>
              <span>{settings?.icp || t('footer.defaultIcp')}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
