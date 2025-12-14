import { useState, ReactNode } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Menu, X, Phone, Mail } from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { useCookieConsent } from "@/components/CookieConsent";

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

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const navItems = [
    { label: t("landingNavHomepage"), href: "/" },
    { label: t("landingNavPricing"), href: "/pricing" },
    { label: t("landingNavReseller"), href: "/reseller" },
    { label: t("landingNavNews"), href: "/news" },
    { label: t("landingNavSubscriptions"), href: "/subscriptions" },
  ];

  return (
    <div className={`min-h-screen bg-black text-white ${className}`}>
      {showTopBar && (
        <div className="bg-[#1a1a1a] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-end gap-4 sm:gap-6 h-10 text-sm">
              <Link href="/tuner-websites" className="hidden sm:inline text-gray-400 hover:text-primary transition-colors" data-testid="link-tuner-websites-header">{t("websiteForTuners")}</Link>
              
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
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
                <li><Link href="/pricing" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerBuyFiles") || "Buy chiptuning files"}</Link></li>
                <li><Link href="/contact" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerContact") || "Contact us"}</Link></li>
                <li><Link href="/about" className="text-gray-400 hover:text-primary transition-colors text-sm">{t("footerAbout") || "About us"}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-5">{t("footerFollowUs") || "Follow us"}</h4>
              <ul className="space-y-3">
                <li>
                  <a href="https://facebook.com/hpchiptuningfiles" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followFacebook") || "Follow us on Facebook"}
                  </a>
                </li>
                <li>
                  <a href="https://instagram.com/hpchiptuningfiles" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followInstagram") || "Follow us on Instagram"}
                  </a>
                </li>
                <li>
                  <a href="https://tiktok.com/@hpchiptuningfiles" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors text-sm">
                    {t("followTikTok") || "Follow us on TikTok"}
                  </a>
                </li>
              </ul>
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
