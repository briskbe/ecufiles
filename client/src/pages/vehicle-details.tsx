import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { getCarLogoUrl } from "@/lib/car-logos";
import { 
  Zap, 
  Cpu, 
  Gauge, 
  Check,
  ArrowRight,
  Phone,
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";

export default function VehicleDetailsPage() {
  const { t, language, setLanguage } = useI18n();
  const [, setLocation] = useLocation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  
  const searchParams = new URLSearchParams(window.location.search);
  const make = searchParams.get("make") || "";
  const model = searchParams.get("model") || "";
  const generation = searchParams.get("generation") || "";
  const engine = searchParams.get("engine") || "";

  const isComplete = make && model && generation && engine;

  const { data: vehicleDetails, isLoading, error } = useQuery({
    queryKey: ["/api/vehicles/details", make, model, generation, engine],
    queryFn: async () => {
      const params = new URLSearchParams({ make, model, generation, engine });
      const res = await fetch(`/api/vehicles/details?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch vehicle details");
      return res.json();
    },
    enabled: !!isComplete,
  });

  useEffect(() => {
    if (!isComplete) {
      setLocation("/");
    }
  }, [isComplete, setLocation]);

  if (!isComplete || isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{t("errorLoadingVehicle")}</p>
          <Link href="/">
            <Button variant="outline">{t("backToHome")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: t("landingNavHomepage"), href: "/" },
    { label: t("landingNavPricing"), href: "/pricing" },
    { label: t("landingNavReseller"), href: "/reseller" },
    { label: t("landingNavNews"), href: "/news" },
    { label: t("landingNavApiIframe"), href: "/api-iframe" },
    { label: t("landingNavSubscriptions"), href: "/subscriptions" },
  ];

  const tuningOptions = [
    {
      name: "Stage 1",
      description: t("stage1Desc"),
      hp: vehicleDetails?.stage1Hp,
      gain: vehicleDetails?.stage1Hp && vehicleDetails?.originalHp 
        ? vehicleDetails.stage1Hp - vehicleDetails.originalHp 
        : null,
      color: "primary",
      bgClass: "bg-primary/20 border-primary/30",
      textClass: "text-primary",
    },
    {
      name: "Stage 2",
      description: t("stage2Desc"),
      hp: vehicleDetails?.stage2Hp,
      gain: vehicleDetails?.stage2Hp && vehicleDetails?.originalHp 
        ? vehicleDetails.stage2Hp - vehicleDetails.originalHp 
        : null,
      color: "orange",
      bgClass: "bg-orange-500/20 border-orange-500/30",
      textClass: "text-orange-400",
    },
    {
      name: t("originalFile"),
      description: t("originalFileDesc"),
      hp: vehicleDetails?.originalHp,
      gain: null,
      color: "gray",
      bgClass: "bg-white/5 border-white/20",
      textClass: "text-gray-300",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Utility Bar */}
      <div className="bg-[#1a1a1a] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end gap-4 sm:gap-6 h-10 text-sm">
            <span className="hidden sm:inline text-gray-400">{t("websiteForTuners")}</span>
            
            {/* Language Selector */}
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

            {/* WhatsApp Contact */}
            <a 
              href="tel:+32486699937" 
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
              data-testid="link-phone"
            >
              <div className="flex items-center justify-center h-5 w-5 rounded-full bg-green-500">
                <Phone className="h-3 w-3 text-white" />
              </div>
              <span className="hidden sm:inline">+32 486 69 99 37</span>
              <span className="flex items-center gap-1 text-green-400">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                <span className="text-xs">{t("online")}</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#1a1a1a]/95 backdrop-blur-sm sticky top-0 z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center" data-testid="link-logo">
              <img 
                src={logoUrl} 
                alt="HP Chiptuningfiles" 
                className="h-[15px] sm:h-[20px]"
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Auth Buttons */}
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
                  className="bg-primary hover:bg-primary/90 text-black font-semibold px-6"
                  data-testid="button-register-nav"
                >
                  {t("registerNow")}
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white"
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-white/10">
              <div className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="flex gap-2 mt-4 px-4">
                  <Link href="/auth">
                    <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10">
                      {t("signIn")}
                    </Button>
                  </Link>
                  <Link href="/auth?register=true">
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-black font-semibold">
                      {t("registerNow")}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section with Vehicle Info */}
      <section className="relative py-16 bg-gradient-to-b from-[#1a1a1a] to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Vehicle Info */}
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-20 w-20 bg-white/10 rounded-xl flex items-center justify-center p-3">
                  <img 
                    src={getCarLogoUrl(make)} 
                    alt={make} 
                    className="h-full w-full object-contain"
                    onError={(e) => { 
                      e.currentTarget.style.display = 'none'; 
                      e.currentTarget.parentElement!.innerHTML = '<svg class="h-10 w-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"></path></svg>';
                    }}
                  />
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold text-white">
                    {make} {model}
                  </h1>
                  <p className="text-lg text-gray-400 mt-1">
                    {generation}
                  </p>
                </div>
              </div>

              {/* Engine Badge */}
              <div className="inline-flex items-center gap-3 bg-white/10 border border-white/20 rounded-xl px-5 py-3 mb-6">
                <Gauge className="h-5 w-5 text-primary" />
                <span className="text-lg font-medium text-white">{engine}</span>
              </div>

              {/* ECU Types */}
              {vehicleDetails?.ecuTypes && vehicleDetails.ecuTypes.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                    <Cpu className="h-4 w-4" />
                    <span>{t("ecuTypes")}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vehicleDetails.ecuTypes.map((ecu: string, idx: number) => (
                      <span 
                        key={idx} 
                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-white font-medium"
                        data-testid={`ecu-type-${idx}`}
                      >
                        {ecu}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Original Power Card */}
            {vehicleDetails?.originalHp && (
              <div className="lg:w-64 bg-white/5 border border-white/20 rounded-2xl p-6 text-center">
                <p className="text-sm text-gray-400 mb-2">{t("originalPower")}</p>
                <p className="text-5xl font-bold text-white mb-1">{vehicleDetails.originalHp}</p>
                <p className="text-lg text-gray-400">HP</p>
                {vehicleDetails.isTurbo && (
                  <span className="inline-block mt-3 px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full">
                    {t("turbocharged")}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tuning Options */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <Zap className="h-6 w-6 text-primary" />
            {t("availableTuningOptions")}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tuningOptions.map((option, index) => (
              <div 
                key={index}
                className={`${option.bgClass} border rounded-2xl p-6 transition-transform hover:scale-[1.02]`}
                data-testid={`tuning-option-${index}`}
              >
                <h3 className={`text-xl font-bold ${option.textClass} mb-2`}>
                  {option.name}
                </h3>
                <p className="text-sm text-gray-400 mb-6 min-h-[40px]">
                  {option.description}
                </p>

                {option.hp && (
                  <div className="text-center py-4 border-t border-white/10">
                    <p className={`text-4xl font-bold ${option.textClass}`}>
                      {option.hp}
                    </p>
                    <p className="text-sm text-gray-400">HP</p>
                    {option.gain && (
                      <p className="text-sm text-green-400 mt-2 font-medium">
                        +{option.gain} HP
                      </p>
                    )}
                  </div>
                )}

                <Link href="/auth?register=true">
                  <Button 
                    className={`w-full mt-4 ${option.color === 'primary' ? 'bg-primary hover:bg-primary/90 text-black' : option.color === 'orange' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                    data-testid={`button-select-${option.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {t("selectOption")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">
            {t("whyChooseUs")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { key: "landingFeature1" },
              { key: "landingFeature2" },
              { key: "landingFeature3" },
              { key: "landingFeature4" },
            ].map((feature, index) => (
              <div 
                key={index}
                className="flex items-center gap-3 p-4 bg-white/5 rounded-xl"
                data-testid={`feature-${index}`}
              >
                <span className="flex items-center justify-center h-8 w-8 rounded-full bg-green-500/20 text-green-400 shrink-0">
                  <Check className="h-4 w-4" />
                </span>
                <span className="text-sm text-gray-300">{t(feature.key as any)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t("readyToTune")}
          </h2>
          <p className="text-gray-400 mb-8">
            {t("readyToTuneDesc")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth?register=true">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-black font-semibold px-8"
                data-testid="button-register-cta"
              >
                <Zap className="h-5 w-5 mr-2" />
                {t("registerNow")}
              </Button>
            </Link>
            <Link href="/">
              <Button 
                size="lg" 
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                data-testid="button-select-another"
              >
                {t("selectAnotherVehicle")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
