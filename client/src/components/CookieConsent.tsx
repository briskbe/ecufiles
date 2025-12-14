import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Check, Settings, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const COOKIE_CONSENT_KEY = "hp-cookie-consent";
const COOKIE_PREFERENCES_KEY = "hp-cookie-preferences";

interface CookieContextType {
  preferences: CookiePreferences;
  openCookieSettings: () => void;
  hasConsent: boolean;
}

const CookieContext = createContext<CookieContextType | null>(null);

export function useCookieConsent() {
  const context = useContext(CookieContext);
  if (!context) {
    return {
      preferences: { necessary: true, analytics: false, marketing: false },
      openCookieSettings: () => {},
      hasConsent: false,
    };
  }
  return context;
}

interface CookieConsentProviderProps {
  children: ReactNode;
}

export function CookieConsentProvider({ children }: CookieConsentProviderProps) {
  const { t } = useI18n();
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setHasConsent(true);
      const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);
      if (savedPreferences) {
        setPreferences(JSON.parse(savedPreferences));
      }
    }
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(prefs));
    setPreferences(prefs);
    setHasConsent(true);
    setIsVisible(false);
    setShowSettings(false);
  };

  const acceptAll = () => {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
    });
  };

  const acceptSelected = () => {
    saveConsent(preferences);
  };

  const declineOptional = () => {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  };

  const openCookieSettings = () => {
    const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
    setShowSettings(true);
    setIsVisible(true);
  };

  return (
    <CookieContext.Provider value={{ preferences, openCookieSettings, hasConsent }}>
      {children}
      
      <AnimatePresence>
        {isVisible && !isMobile && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6"
            data-testid="cookie-consent-popup"
          >
            <div className="max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] rounded-2xl border border-white/10 shadow-2xl shadow-black/50 overflow-hidden relative">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500" />
                
                <div className="p-6 md:p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 flex items-center justify-center">
                        <Cookie className="w-7 h-7 text-yellow-500" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                        {t("cookieTitle") || "We Value Your Privacy"}
                      </h3>
                      <p className="text-gray-400 text-sm md:text-base leading-relaxed">
                        {t("cookieDescription") || "We use cookies to enhance your browsing experience, provide personalized content, and analyze our traffic. By clicking \"Accept All\", you consent to our use of cookies."}
                      </p>
                    </div>
                  </div>

                  <AnimatePresence>
                    {showSettings && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mb-6 overflow-hidden"
                      >
                        <div className="space-y-4 pt-4 border-t border-white/10">
                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-green-500" />
                              </div>
                              <div>
                                <h4 className="font-medium text-white">
                                  {t("cookieNecessary") || "Necessary Cookies"}
                                </h4>
                                <p className="text-sm text-gray-400">
                                  {t("cookieNecessaryDesc") || "Required for the website to function. Cannot be disabled."}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={preferences.necessary}
                              disabled
                              className="data-[state=checked]:bg-green-500"
                              data-testid="switch-necessary-cookies"
                            />
                          </div>

                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="font-medium text-white">
                                  {t("cookieAnalytics") || "Analytics Cookies"}
                                </h4>
                                <p className="text-sm text-gray-400">
                                  {t("cookieAnalyticsDesc") || "Help us understand how visitors interact with our website."}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={preferences.analytics}
                              onCheckedChange={(checked) =>
                                setPreferences({ ...preferences, analytics: checked })
                              }
                              className="data-[state=checked]:bg-blue-500"
                              data-testid="switch-analytics-cookies"
                            />
                          </div>

                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="font-medium text-white">
                                  {t("cookieMarketing") || "Marketing Cookies"}
                                </h4>
                                <p className="text-sm text-gray-400">
                                  {t("cookieMarketingDesc") || "Used to deliver personalized advertisements."}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={preferences.marketing}
                              onCheckedChange={(checked) =>
                                setPreferences({ ...preferences, marketing: checked })
                              }
                              className="data-[state=checked]:bg-purple-500"
                              data-testid="switch-marketing-cookies"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <Button
                      onClick={() => setShowSettings(!showSettings)}
                      variant="ghost"
                      className="w-full sm:w-auto text-gray-400 hover:text-white hover:bg-white/10 gap-2"
                      data-testid="button-cookie-settings"
                    >
                      <Settings className="w-4 h-4" />
                      {t("cookieSettings") || "Cookie Settings"}
                      {showSettings ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </Button>
                    
                    <div className="flex-1 hidden sm:block" />
                    
                    <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2">
                      <Button
                        onClick={declineOptional}
                        variant="outline"
                        className="w-full sm:w-auto border-white/20 text-gray-300 hover:bg-white/10 hover:text-white"
                        data-testid="button-decline-cookies"
                      >
                        {t("cookieDecline") || "Decline Optional"}
                      </Button>
                      
                      {showSettings ? (
                        <Button
                          onClick={acceptSelected}
                          className="w-full sm:w-auto bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black font-semibold"
                          data-testid="button-save-preferences"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          {t("cookieSavePreferences") || "Save Preferences"}
                        </Button>
                      ) : (
                        <Button
                          onClick={acceptAll}
                          className="w-full sm:w-auto bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black font-semibold"
                          data-testid="button-accept-all-cookies"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          {t("cookieAcceptAll") || "Accept All"}
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-center gap-4 text-xs text-gray-500">
                    <Link 
                      href="/privacy" 
                      className="hover:text-yellow-500 transition-colors"
                      data-testid="link-privacy-cookie"
                    >
                      {t("privacyPolicy") || "Privacy Policy"}
                    </Link>
                    <span>•</span>
                    <Link 
                      href="/terms" 
                      className="hover:text-yellow-500 transition-colors"
                      data-testid="link-terms-cookie"
                    >
                      {t("termsOfService") || "Terms of Service"}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {hasConsent && !isVisible && !isMobile && (
        <button
          onClick={openCookieSettings}
          className="fixed bottom-4 left-4 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] border border-white/10 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 flex items-center justify-center group"
          data-testid="button-cookie-floating"
          aria-label="Cookie Settings"
        >
          <Cookie className="w-5 h-5 text-yellow-500 group-hover:rotate-12 transition-transform" />
        </button>
      )}
    </CookieContext.Provider>
  );
}

export function resetCookieConsent() {
  localStorage.removeItem(COOKIE_CONSENT_KEY);
  localStorage.removeItem(COOKIE_PREFERENCES_KEY);
  window.location.reload();
}
