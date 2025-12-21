import { useState, useEffect, ReactNode } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, Menu, X, Phone, Mail, Zap } from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { useCookieConsent } from "@/components/CookieConsent";

interface OpeningHoursData {
  id?: number;
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

interface LandingLayoutProps {
  children: ReactNode;
  showTopBar?: boolean;
  className?: string;
  onLanguageChange?: (langCode: string) => void;
}

export default function LandingLayout({ children, showTopBar = true, className = "", onLanguageChange }: LandingLayoutProps) {
  const { t, language, setLanguage } = useI18n();
  const { openCookieSettings } = useCookieConsent();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isFooterLangOpen, setIsFooterLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hoursData, setHoursData] = useState<OpeningHoursData[]>([]);

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  // Fetch opening hours
  useEffect(() => {
    const fetchHours = async () => {
      try {
        const res = await fetch("/api/opening-hours", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setHoursData(data);
        }
      } catch (error) {
        console.error("Failed to fetch opening hours:", error);
      }
    };
    fetchHours();
  }, []);

  // Check if currently open based on opening hours
  const checkIfOpen = () => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTimeStr = now.toTimeString().slice(0, 5);
    
    const todayData = hoursData.find(h => h.dayOfWeek === currentDay);
    if (!todayData || todayData.isClosed) {
      return false;
    }
    
    const openTime = todayData.openTime || "09:00";
    const closeTime = todayData.closeTime || "18:00";
    
    return currentTimeStr >= openTime && currentTimeStr <= closeTime;
  };

  const isOpen = hoursData.length > 0 ? checkIfOpen() : true;

  const navItems = [
    { label: t("landingNavHomepage"), href: "/" },
    { label: t("landingNavPricing"), href: "/pricing" },
    { label: t("landingNavReseller"), href: "/reseller" },
    { label: t("landingNavNews"), href: "/news" },
    { label: t("landingNavSubscriptions"), href: "/subscriptions" },
  ];

  return (
    <div className={`min-h-screen bg-black text-white overflow-x-hidden ${className}`}>
      {showTopBar && (
        <div className="bg-[#1a1a1a] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 sm:gap-6 h-10 text-sm">
              {/* EV Tuning Banner - integrated into top bar */}
              <div className="flex items-center gap-2 text-green-400 font-medium text-sm">
                <Zap className="w-4 h-4 text-green-500 animate-pulse" />
                <span>{t("evTuningBanner")}</span>
              </div>
              
              <div className="flex items-center gap-4 sm:gap-6">
              <Link href="/tuner-websites" className="hidden sm:inline text-gray-400 hover:text-primary transition-colors" data-testid="link-tuner-websites-header">{t("websiteForTuners")}</Link>
              <Link href="/fileservice-platform" className="hidden sm:inline text-gray-400 hover:text-primary transition-colors" data-testid="link-fileservice-platform-header">{t("fileservicePlatformNav")}</Link>
              
              <div className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
                  data-testid="button-language-selector"
                >
                  <img src={`https://flagcdn.com/24x18/${selectedLang.flag}.png`} alt={selectedLang.name} className="h-4 w-5 object-cover rounded-sm" />
                  <span className="hidden sm:inline">{selectedLang.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {isLangOpen && (
                  <div className="absolute right-0 top-full mt-2 bg-[#2a2a2a] border border-white/10 rounded-lg shadow-xl z-50 min-w-[150px]">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLangOpen(false);
                          if (onLanguageChange) {
                            onLanguageChange(lang.code);
                          }
                        }}
                        className="flex items-center gap-3 w-full px-4 py-2 hover:bg-white/10 transition-colors text-left"
                        data-testid={`button-lang-${lang.code}`}
                      >
                        <img src={`https://flagcdn.com/24x18/${lang.flag}.png`} alt={lang.name} className="h-4 w-5 object-cover rounded-sm" />
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <a 
                href="https://wa.me/32486699937" 
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center justify-center"
                data-testid="link-whatsapp"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-30" />
                  <div className="relative flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 shadow-lg shadow-green-500/30 hover:scale-110 transition-transform duration-200">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-white fill-current">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </div>
                </div>
              </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="relative z-40 bg-black/50 backdrop-blur-xl border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center" data-testid="link-logo">
              <img 
                src={logoUrl} 
                alt="HP Chiptuningfiles" 
                className="h-[18px] sm:h-[20px]"
              />
            </Link>

            <div className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-medium relative group"
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                </Link>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <Link href="/auth">
                <Button 
                  variant="ghost" 
                  className="text-gray-300 hover:text-white hover:bg-white/10"
                  data-testid="button-signin-nav"
                >
                  {t("signIn")}
                </Button>
              </Link>
              <Link href="/auth?register=true">
                <Button 
                  className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold px-6"
                  data-testid="button-register-nav"
                >
                  {t("registerNow")}
                </Button>
              </Link>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white"
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {isMobileMenuOpen && (
            <div className="lg:hidden absolute top-full left-0 right-0 bg-gradient-to-b from-black/98 via-gray-900/98 to-black/98 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/50 z-50">
              <div className="h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />
              
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  {navItems.map((item) => (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-3 text-gray-200 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 group border border-transparent hover:border-white/10"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors" />
                      <span className="font-medium">{item.label}</span>
                      <ChevronRight className="h-4 w-4 ml-auto text-gray-500 group-hover:text-primary transition-colors" />
                    </Link>
                  ))}
                </div>

                <div className="flex items-center gap-3 py-2">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <span className="text-xs text-gray-500 uppercase tracking-widest">{t("signIn")}</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>

                <div className="space-y-3">
                  <Link href="/auth" className="block w-full" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button 
                      variant="outline" 
                      className="w-full border-white/20 text-white hover:bg-white/10 hover:text-white py-6 text-base"
                    >
                      {t("signIn")}
                    </Button>
                  </Link>
                  <Link href="/auth?register=true" className="block w-full" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold py-6 text-base shadow-lg shadow-primary/20"
                    >
                      {t("registerNow")}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <main>
        {children}
      </main>

      <footer className="bg-[#1a1a1a] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            <div className="space-y-6">
              <img src={logoUrl} alt="HP Chiptuningfiles" className="h-5" />
              <p className="text-gray-400 text-sm leading-relaxed">
                {t("footerDescription") || "We are one of the world leaders in providing tuning files and tools for over 25,000 chiptuning businesses worldwide."}
              </p>
              
              <a 
                href="https://wa.me/32486699937" 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 transition-all group"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-white fill-current">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span className="text-white font-medium text-sm">+32 486 69 99 37</span>
                <span className="flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                  <span className="text-green-200">Online</span>
                </span>
              </a>

              <div className="space-y-2.5">
                <a href="tel:+32486699937" className="flex items-center gap-2.5 text-gray-400 hover:text-white transition-colors text-sm">
                  <Phone className="h-4 w-4" />
                  +32 486 69 99 37
                </a>
                <a href="mailto:info@hp-chiptuningfiles.com" className="flex items-center gap-2.5 text-gray-400 hover:text-white transition-colors text-sm">
                  <Mail className="h-4 w-4" />
                  info@hp-chiptuningfiles.com
                </a>
              </div>

              <div className="relative inline-block">
                <button
                  onClick={() => setIsFooterLangOpen(!isFooterLangOpen)}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm"
                  data-testid="button-footer-language"
                >
                  <img src={`https://flagcdn.com/24x18/${selectedLang.flag}.png`} alt={selectedLang.name} className="h-4 w-5 object-cover rounded-sm" />
                  <span>{selectedLang.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {isFooterLangOpen && (
                  <div className="absolute left-0 bottom-full mb-2 bg-[#2a2a2a] border border-white/10 rounded-lg shadow-xl z-50 min-w-[150px]">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsFooterLangOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-4 py-2 hover:bg-white/10 transition-colors text-left text-sm"
                      >
                        <img src={`https://flagcdn.com/24x18/${lang.flag}.png`} alt={lang.name} className="h-4 w-5 object-cover rounded-sm" />
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-5">{t("footerLinks") || "Links"}</h4>
              <ul className="space-y-3">
                <li><Link href="/" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("landingNavHomepage")}</Link></li>
                <li><Link href="/pricing" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("landingNavPricing")}</Link></li>
                <li><Link href="/reseller" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("landingNavReseller")}</Link></li>
                <li><Link href="/news" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("landingNavNews")}</Link></li>
                <li><Link href="/subscriptions" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("landingNavSubscriptions")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-5">{t("footerTools") || "Tools"}</h4>
              <ul className="space-y-3">
                <li><Link href="/tuner-websites" className="text-gray-400 hover:text-primary transition-colors text-sm" data-testid="link-tuner-websites-footer">{t("websiteForTuners")}</Link></li>
                <li><Link href="/fileservice-platform" className="text-gray-400 hover:text-primary transition-colors text-sm" data-testid="link-fileservice-platform-footer">{t("fileservicePlatformNav") || "Fileservice Platform"}</Link></li>
                <li><Link href="/pricing" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerBuyFiles") || "Buy chiptuning files"}</Link></li>
                <li><Link href="/contact" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerContact") || "Contact us"}</Link></li>
                <li><Link href="/about" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerAbout") || "About us"}</Link></li>
              </ul>
              <div className="mt-6">
                <h5 className="text-gray-400 text-xs mb-3 uppercase tracking-wider">{t("supportedTools") || "Supported Tools"}</h5>
                <div className="flex flex-wrap gap-3 items-center">
                  <a href="https://www.alientech-tools.com/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/alientech.1bc73afd.png" alt="Alientech" className="h-6 w-auto brightness-0 invert" />
                  </a>
                  <a href="https://www.autotuner-tool.com/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/autotuner.83788871.png" alt="Autotuner" className="h-6 w-auto brightness-0 invert" />
                  </a>
                  <a href="https://www.bflash.eu/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/bflash.47792ed5.png" alt="bFlash" className="h-6 w-auto brightness-0 invert" />
                  </a>
                  <a href="https://www.flashtec.ch/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/cmd.71925259.png" alt="CMD" className="h-6 w-auto brightness-0 invert" />
                  </a>
                  <a href="https://www.dimsport.it/en/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/dimsport.a59142de.png" alt="Dimsport" className="h-6 w-auto brightness-0 invert" />
                  </a>
                  <a href="https://www.magicmotorsport.com/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                    <img src="https://www.speedweaver.co.uk/static/media/magic.31050656.png" alt="Magic Motorsport" className="h-6 w-auto brightness-0 invert" />
                  </a>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-5">{t("footerFollowUs") || "Follow us"}</h4>
              <ul className="space-y-3">
                <li>
                  <a href="https://www.instagram.com/hp_chiptuningfiles/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followInstagram") || "Follow us on Instagram"}
                  </a>
                </li>
                <li>
                  <a href="https://www.tiktok.com/@hpchiptuningfiles" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followTikTok") || "Follow us on TikTok"}
                  </a>
                </li>
                <li>
                  <a href="https://www.facebook.com/share/1Gog7f2jiU/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followFacebook") || "Follow us on Facebook"}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-5">{t("securePayment") || "Secure Payment"}</h4>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <svg className="h-8 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="38" height="24" rx="4" fill="#1A1F71"/>
                    <path d="M15.5 16.5L17 7.5H19.5L18 16.5H15.5Z" fill="white"/>
                    <path d="M24.5 7.7C24 7.5 23.2 7.3 22.2 7.3C19.7 7.3 18 8.6 18 10.4C18 11.7 19.2 12.4 20.1 12.9C21 13.4 21.3 13.7 21.3 14.1C21.3 14.7 20.6 15 19.9 15C18.9 15 18.4 14.9 17.6 14.5L17.3 14.4L17 16.1C17.6 16.4 18.6 16.6 19.6 16.6C22.3 16.6 24 15.3 24 13.4C24 12.4 23.4 11.6 22 11C21.2 10.6 20.7 10.3 20.7 9.8C20.7 9.4 21.2 9 22 9C22.7 9 23.3 9.1 23.7 9.3L23.9 9.4L24.2 7.8L24.5 7.7Z" fill="white"/>
                    <path d="M28.5 7.5H26.6C26 7.5 25.5 7.7 25.3 8.3L21.5 16.5H24.2L24.7 15H28L28.3 16.5H30.7L28.5 7.5ZM25.4 13C25.6 12.4 26.5 10.1 26.5 10.1C26.5 10.1 26.7 9.5 26.9 9.1L27.1 10L27.7 13H25.4Z" fill="white"/>
                    <path d="M13.5 7.5L11 13.4L10.7 12C10.2 10.5 8.8 8.9 7.2 8L9.5 16.5H12.2L16.2 7.5H13.5Z" fill="white"/>
                    <path d="M9.2 7.5H5L5 7.7C8.2 8.5 10.3 10.5 11 12L10.2 8.3C10.1 7.7 9.6 7.5 9.2 7.5Z" fill="#F9A533"/>
                  </svg>
                  <svg className="h-8 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="38" height="24" rx="4" fill="#252525"/>
                    <circle cx="15" cy="12" r="7" fill="#EB001B"/>
                    <circle cx="23" cy="12" r="7" fill="#F79E1B"/>
                    <path d="M19 7.5C20.3 8.6 21.1 10.2 21.1 12C21.1 13.8 20.3 15.4 19 16.5C17.7 15.4 16.9 13.8 16.9 12C16.9 10.2 17.7 8.6 19 7.5Z" fill="#FF5F00"/>
                  </svg>
                  <svg className="h-8 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="38" height="24" rx="4" fill="#CC2131"/>
                    <path d="M19 4L12 12L19 20L26 12L19 4Z" fill="white"/>
                    <text x="19" y="14" textAnchor="middle" fontSize="6" fill="#CC2131" fontWeight="bold">iDEAL</text>
                  </svg>
                  <svg className="h-8 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="38" height="24" rx="4" fill="#005498"/>
                    <circle cx="19" cy="12" r="8" fill="#FFD800"/>
                    <circle cx="19" cy="12" r="5" fill="#005498"/>
                  </svg>
                  <svg className="h-8 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="38" height="24" rx="4" fill="#003087"/>
                    <text x="19" y="14" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">PayPal</text>
                  </svg>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 rounded-lg border border-green-500/20 w-fit">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-green-400 text-sm font-medium">{t("securePayment") || "Secure Payment"}</span>
                </div>
                <a 
                  href="https://www.evc.de/en/check_evc_license.asp?k=tYKOvprtrQDKVTB5xzB6QQ%3d%3d" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block"
                  data-testid="link-evc-license"
                >
                  <img 
                    src="https://www.evc.de/common/check_evc_license_image.asp?k=tYKOvprtrQDKVTB5xzB6QQ%3d%3d" 
                    alt="WinOLS EVC License" 
                    className="h-12 w-auto"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Supported Tools Section */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-sm text-gray-500 mb-4">{t("supportedTools") || "We support all major tuning tools"}</p>
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              {/* Autotuner */}
              <a href="https://www.autotuner.com/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <img 
                  src="https://asset.brandfetch.io/id4u-l1aVC/idJNWrYDXM.png" 
                  alt="Autotuner" 
                  className="h-5 w-auto object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }}
                />
                <span className="hidden text-gray-300 text-sm font-medium">Autotuner</span>
              </a>
              {/* Alientech / Kess V3 */}
              <a href="https://www.alientech-tools.com/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <img 
                  src="https://asset.brandfetch.io/idQZG-kIuq/id3bZvhYQE.png" 
                  alt="Alientech" 
                  className="h-5 w-auto object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }}
                />
                <span className="hidden text-gray-300 text-sm font-medium">Alientech</span>
              </a>
              {/* Bflash */}
              <a href="https://bflash.eu/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-gray-300 text-sm font-bold tracking-wide">bFlash</span>
              </a>
              {/* Magic Motorsport */}
              <a href="https://www.magicmotorsport.com/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <img 
                  src="https://asset.brandfetch.io/idBOfH17Zl/idFXkBZy5b.svg" 
                  alt="Magic Motorsport" 
                  className="h-5 w-auto object-contain brightness-0 invert"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }}
                />
                <span className="hidden text-gray-300 text-sm font-medium">Magicmotorsport</span>
              </a>
              {/* Dimsport */}
              <a href="https://www.dimsport.it/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <img 
                  src="https://asset.brandfetch.io/id0Oq86CbG/id1CRvtXEd.svg" 
                  alt="Dimsport" 
                  className="h-5 w-auto object-contain brightness-0 invert"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }}
                />
                <span className="hidden text-gray-300 text-sm font-medium">Dimsport</span>
              </a>
              {/* CMD */}
              <a href="https://www.flashtec.ch/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-gray-300 text-sm font-bold tracking-wide">CMD Flashtec</span>
              </a>
              {/* PCMflash */}
              <a href="https://www.pcmflash.ru/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-gray-300 text-sm font-bold tracking-wide">PCMflash</span>
              </a>
              {/* MMCFlash */}
              <a href="https://www.mmcflash.ru/" target="_blank" rel="noopener noreferrer" className="flex items-center h-8 px-3 py-1 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-gray-300 text-sm font-bold tracking-wide">MMCFlash</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
              <p className="text-center md:text-left">© Copyright HP-Chiptuningfiles.com (ECU Group BV - BE1021559062). All rights reserved</p>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
                <Link href="/payment-methods" className="hover:text-white transition-colors">{t("paymentMethods") || "Payment methods"}</Link>
                <Link href="/terms" className="hover:text-white transition-colors">{t("termsAndConditions") || "Terms and conditions"}</Link>
                <Link href="/privacy" className="hover:text-white transition-colors">{t("privacyPolicy") || "Privacy Policy"}</Link>
                <button 
                  onClick={openCookieSettings} 
                  className="hover:text-white transition-colors"
                  data-testid="button-cookie-settings-footer"
                >
                  {t("cookieSettings") || "Cookie Settings"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
