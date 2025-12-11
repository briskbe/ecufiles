import { useState, useMemo, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Star, 
  Globe, 
  ChevronDown, 
  ChevronRight,
  ChevronLeft,
  Check,
  Menu,
  X,
  Car,
  ChevronsUpDown
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
import heroImageUrl from "@assets/heroo_1765380346240.jpg";
import engineersImageUrl from "@assets/her_1765452884879.png";
import urusImageUrl from "@assets/car1_1765454808673.jpg";
import rs6ImageUrl from "@assets/rs6_1765455075143.jpg";
import m4ImageUrl from "@assets/lo_1765455258509.jpg";
import amgImageUrl from "@assets/car2_1765455466704.jpg";
import { useI18n, LANGUAGES, Language } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { getCarLogoUrl } from "@/lib/car-logos";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface VehicleData {
  makes: string[];
  models: Record<string, string[]>;
  generations: Record<string, Record<string, string[]>>;
  engines: Record<string, Record<string, Record<string, string[]>>>;
}

export default function LandingPage() {
  const { t, language, setLanguage } = useI18n();
  const [, setLocation] = useLocation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleGeneration, setVehicleGeneration] = useState("");
  const [engine, setEngine] = useState("");
  
  const [makeOpen, setMakeOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [generationOpen, setGenerationOpen] = useState(false);
  const [engineOpen, setEngineOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const brandsScrollRef = useRef<HTMLDivElement>(null);

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  
  const scrollBrands = (direction: 'left' | 'right') => {
    if (brandsScrollRef.current) {
      const scrollAmount = 300;
      brandsScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIndex(prev => prev === 3 ? 0 : prev + 1);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (vehicleMake && vehicleModel && vehicleGeneration && engine) {
      const params = new URLSearchParams({
        make: vehicleMake,
        model: vehicleModel,
        generation: vehicleGeneration,
        engine: engine,
      });
      setLocation(`/vehicle?${params}`);
    }
  }, [vehicleMake, vehicleModel, vehicleGeneration, engine, setLocation]);

  const { data: vehicleData } = useQuery<VehicleData>({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
  });


  const availableMakes = useMemo(() => vehicleData?.makes || [], [vehicleData]);
  const availableModels = useMemo(() => 
    vehicleMake && vehicleData?.models?.[vehicleMake] || [], 
    [vehicleMake, vehicleData]
  );
  const availableGenerations = useMemo(() => 
    vehicleMake && vehicleModel && vehicleData?.generations?.[vehicleMake]?.[vehicleModel] || [], 
    [vehicleMake, vehicleModel, vehicleData]
  );
  const availableEngines = useMemo(() => 
    vehicleMake && vehicleModel && vehicleGeneration && 
    vehicleData?.engines?.[vehicleMake]?.[vehicleModel]?.[vehicleGeneration] || [], 
    [vehicleMake, vehicleModel, vehicleGeneration, vehicleData]
  );

  const navItems = [
    { label: t("landingNavHomepage"), href: "/" },
    { label: t("landingNavPricing"), href: "/pricing" },
    { label: t("landingNavReseller"), href: "/reseller" },
    { label: t("landingNavNews"), href: "/news" },
    { label: t("landingNavApiIframe"), href: "/api-iframe" },
    { label: t("landingNavSubscriptions"), href: "/subscriptions" },
  ];

  const featureBadges = [
    { icon: <Check className="h-5 w-5" />, text: t("landingFeature1") },
    { icon: <Check className="h-5 w-5" />, text: t("landingFeature2") },
    { icon: <Check className="h-5 w-5" />, text: t("landingFeature3") },
    { icon: <Check className="h-5 w-5" />, text: t("landingFeature4") },
  ];

  // JSON-LD structured data for Google Rich Snippets
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "HP Chiptuning Files",
    "url": "https://hp-chiptuningfiles.com",
    "logo": "https://hp-chiptuningfiles.com/logo.png",
    "description": "Professional ECU chiptuning file service provider with 25+ years of experience. Custom tuning files for automotive professionals worldwide.",
    "foundingDate": "1999",
    "sameAs": [
      "https://wa.me/32486699937"
    ],
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "BE"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "bestRating": "5",
      "worstRating": "1",
      "ratingCount": "1903",
      "reviewCount": "1903"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Verified Customer"
        },
        "reviewBody": "Excellent tuning files, fast delivery and great support. Highly recommended for professional tuners."
      },
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Automotive Professional"
        },
        "reviewBody": "Best chiptuning file service I've used. Quick turnaround and reliable results every time."
      }
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Chiptuning File Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Stage 1 Tuning",
            "description": "ECU remapping for improved performance and efficiency"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Stage 2 Tuning",
            "description": "Advanced ECU tuning with hardware modifications support"
          }
        }
      ]
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Google Rich Snippets JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      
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

            {/* WhatsApp Contact - Icon Only */}
            <a 
              href="https://wa.me/32486699937" 
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center justify-center"
              data-testid="link-whatsapp"
            >
              {/* WhatsApp icon with pulse */}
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

      {/* Main Navigation */}
      <nav className="relative z-40 bg-black/50 backdrop-blur-xl border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center" data-testid="link-logo">
              <img 
                src={logoUrl} 
                alt="HP Chiptuningfiles" 
                className="h-[18px] sm:h-[20px]"
              />
            </Link>

            {/* Desktop Navigation */}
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
                  className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold px-6"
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

          {/* Mobile Menu - Premium Design */}
          {isMobileMenuOpen && (
            <div className="lg:hidden absolute top-full left-0 right-0 bg-gradient-to-b from-black/98 via-gray-900/98 to-black/98 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/50 z-50">
              {/* Decorative top border */}
              <div className="h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />
              
              <div className="p-5 space-y-4">
                {/* Navigation Links */}
                <div className="space-y-1">
                  {navItems.map((item, index) => (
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

                {/* Divider */}
                <div className="flex items-center gap-3 py-2">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <span className="text-xs text-gray-500 uppercase tracking-widest">{t("signIn")}</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>

                {/* Auth Buttons - Full Width Stacked */}
                <div className="space-y-3">
                  <Link href="/auth" className="block w-full" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button 
                      variant="outline" 
                      className="w-full h-12 border-white/20 text-white hover:bg-white/10 hover:border-white/40 font-medium text-base rounded-xl transition-all duration-200"
                    >
                      {t("signIn")}
                    </Button>
                  </Link>
                  
                  <Link href="/auth?register=true" className="block w-full" onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary via-orange-500 to-primary rounded-xl blur opacity-40 group-hover:opacity-60 transition duration-300" />
                      <Button 
                        className="relative w-full h-12 bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-black font-bold text-base rounded-xl shadow-lg shadow-primary/20"
                      >
                        {t("buyTuningFiles")}
                      </Button>
                    </div>
                  </Link>
                </div>

                {/* Promo Banner */}
                <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-primary/15 to-orange-500/10 border border-primary/30 rounded-xl px-4 py-3">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  <span className="text-xs text-gray-300">{t("extraCreditsPromo")}</span>
                </div>

                {/* WhatsApp Contact - Icon Only */}
                <a 
                  href="https://wa.me/32486699937" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-full px-4 py-3 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-xl transition-all duration-200"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-30" />
                    <div className="relative flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 shadow-lg shadow-green-500/30">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white fill-current">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </div>
                  </div>
                </a>
              </div>
              
              {/* Decorative bottom border */}
              <div className="h-0.5 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-fit lg:min-h-[calc(100vh-104px)] flex flex-col lg:flex-row lg:items-center">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${heroImageUrl})`,
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-24 pb-8 sm:pb-24">
          <div className="max-w-2xl text-left">
            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex">
                {[1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                ))}
                <Star className="h-5 w-5 fill-primary/50 text-primary" />
              </div>
              <span className="text-gray-300 text-sm">{t("landingHeroRating")}</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              {t("landingHeroTitle")}{" "}
              <span className="text-primary">{t("landingHeroClients")}</span>
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-300 mb-8 leading-relaxed">
              {t("landingHeroDesc1")}
              <br />
              {t("landingHeroDesc2")}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/auth" asChild>
                  <Button 
                    variant="outline"
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 hover:border-white/50 px-6 py-2.5 text-sm font-semibold"
                    data-testid="button-signin-hero"
                  >
                    {t("signIn")}
                  </Button>
                </Link>
                <div className="relative group w-full sm:w-auto">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary via-orange-500 to-primary rounded-lg blur opacity-60 group-hover:opacity-100 animate-pulse transition duration-300" />
                  <Link href="/auth?register=true" asChild>
                    <Button 
                      className="relative w-full sm:w-auto bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-black px-6 py-2.5 text-sm font-bold shadow-lg shadow-primary/30"
                      data-testid="button-buy-tuning-hero"
                    >
                      {t("buyTuningFiles")}
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 bg-gradient-to-r from-primary/20 to-orange-500/10 border border-primary/30 rounded-lg px-3 py-2 w-full sm:max-w-fit animate-pulse text-center sm:text-left">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">{t("limitedTimeOffer")}</span>
                </div>
                <span className="text-xs text-gray-300">{t("extraCreditsPromo")}</span>
              </div>
            </div>
          </div>

          {/* Futuristic Car Configurator */}
          <div className="w-full mt-8 relative mx-auto max-w-full overflow-hidden">
            {/* Spinning border glow effect - hidden on mobile for performance */}
            <div className="hidden sm:block absolute -inset-[2px] rounded-2xl overflow-hidden">
              <div 
                className="absolute inset-0 animate-spin"
                style={{
                  background: 'conic-gradient(from 0deg, transparent, #f59e0b, #fbbf24, #f59e0b, transparent, transparent, transparent)',
                  animationDuration: '3s',
                }}
              />
            </div>
            
            {/* Animated background glow - hidden on mobile */}
            <div className="hidden sm:block absolute -inset-1 bg-gradient-to-r from-primary/20 via-orange-500/10 to-primary/20 rounded-2xl blur-xl opacity-40" />
            
            {/* Main container with glassmorphism */}
            <div className="relative bg-gradient-to-br from-black/90 via-gray-900/90 to-black/90 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-7 overflow-hidden">
              {/* Animated racing stripes */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-40" />
              
              {/* Corner accents - HUD style - smaller on mobile */}
              <div className="absolute top-0 left-0 w-8 sm:w-16 h-8 sm:h-16 border-l-2 border-t-2 border-primary/50 rounded-tl-xl sm:rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-8 sm:w-16 h-8 sm:h-16 border-r-2 border-t-2 border-primary/50 rounded-tr-xl sm:rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-6 sm:w-12 h-6 sm:h-12 border-l-2 border-b-2 border-orange-500/40 rounded-bl-xl sm:rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-6 sm:w-12 h-6 sm:h-12 border-r-2 border-b-2 border-orange-500/40 rounded-br-xl sm:rounded-br-2xl" />
              
              {/* Animated grid pattern overlay - hidden on mobile */}
              <div className="hidden sm:block absolute inset-0 opacity-5" style={{
                backgroundImage: 'linear-gradient(rgba(255,193,7,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,193,7,0.3) 1px, transparent 1px)',
                backgroundSize: '40px 40px'
              }} />
              
              {/* Header with animated icon */}
              <div className="relative flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                <div className="relative">
                  <div className="absolute -inset-2 bg-primary/30 rounded-full blur-md animate-pulse" />
                  <div className="relative p-2 sm:p-2.5 bg-gradient-to-br from-primary/30 to-orange-500/20 rounded-lg sm:rounded-xl border border-primary/40">
                    <Car className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-bold text-white tracking-wide uppercase">{t("selectVehicle")}</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-gray-400">{availableMakes.length}+ {t("brands")}</span>
                  </div>
                </div>
                
                {/* Progress indicator - smaller on mobile */}
                <div className="flex items-center gap-1 sm:gap-2">
                  {[vehicleMake, vehicleModel, vehicleGeneration, engine].map((val, idx) => (
                    <div 
                      key={idx} 
                      className={`h-1.5 sm:h-2 w-4 sm:w-8 rounded-full transition-all duration-500 ${val ? 'bg-gradient-to-r from-primary to-orange-500 shadow-lg shadow-primary/30' : 'bg-white/10'}`}
                    />
                  ))}
                </div>
              </div>
              
              {/* Selector Grid */}
              <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Make Combobox */}
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/40 to-orange-500/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
                  <Popover open={makeOpen} onOpenChange={setMakeOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={makeOpen}
                        className="relative w-full justify-between bg-gradient-to-br from-white/10 to-white/5 border-white/20 text-white hover:bg-white/15 hover:border-primary/50 hover:text-white transition-all duration-300 h-12 rounded-xl"
                        data-testid="select-make"
                      >
                        {vehicleMake ? (
                          <span className="flex items-center gap-2">
                            <div className="p-1 bg-white/10 rounded-lg">
                              <img 
                                src={getCarLogoUrl(vehicleMake)} 
                                alt={vehicleMake} 
                                className="h-5 w-5 object-contain"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            </div>
                            <span className="truncate font-medium">{vehicleMake}</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">1</span>
                            {t("selectMake")}
                          </span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 bg-gray-900/95 backdrop-blur-xl border-white/20" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchMake")} className="border-white/10" />
                        <CommandList className="max-h-[300px]">
                          <CommandEmpty>{t("noResults")}</CommandEmpty>
                          <CommandGroup>
                            {availableMakes.map((make) => (
                              <CommandItem
                                key={make}
                                value={make}
                                onSelect={() => {
                                  setVehicleMake(make);
                                  setVehicleModel("");
                                  setVehicleGeneration("");
                                  setEngine("");
                                  setMakeOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <img 
                                  src={getCarLogoUrl(make)} 
                                  alt={make} 
                                  className="h-5 w-5 object-contain mr-2"
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                                <span>{make}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleMake === make ? "opacity-100" : "opacity-0")} />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Model Combobox */}
                <div className="group relative">
                  <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary/40 to-orange-500/40 rounded-xl transition-opacity duration-300 blur-sm ${vehicleMake ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`} />
                  <Popover open={modelOpen} onOpenChange={setModelOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={modelOpen}
                        disabled={!vehicleMake}
                        className="relative w-full justify-between bg-gradient-to-br from-white/10 to-white/5 border-white/20 text-white hover:bg-white/15 hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 h-12 rounded-xl"
                        data-testid="select-model"
                      >
                        {vehicleModel ? (
                          <span className="truncate font-medium">{vehicleModel}</span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">2</span>
                            {t("selectModel")}
                          </span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 bg-gray-900/95 backdrop-blur-xl border-white/20" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchModel")} className="border-white/10" />
                        <CommandList className="max-h-[300px]">
                          <CommandEmpty>{t("noResults")}</CommandEmpty>
                          <CommandGroup>
                            {availableModels.map((model) => (
                              <CommandItem
                                key={model}
                                value={model}
                                onSelect={() => {
                                  setVehicleModel(model);
                                  setVehicleGeneration("");
                                  setEngine("");
                                  setModelOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{model}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleModel === model ? "opacity-100" : "opacity-0")} />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Generation Combobox */}
                <div className="group relative">
                  <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary/40 to-orange-500/40 rounded-xl transition-opacity duration-300 blur-sm ${vehicleModel ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`} />
                  <Popover open={generationOpen} onOpenChange={setGenerationOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={generationOpen}
                        disabled={!vehicleModel}
                        className="relative w-full justify-between bg-gradient-to-br from-white/10 to-white/5 border-white/20 text-white hover:bg-white/15 hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 h-12 rounded-xl"
                        data-testid="select-generation"
                      >
                        {vehicleGeneration ? (
                          <span className="truncate font-medium">{vehicleGeneration}</span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">3</span>
                            {t("selectGeneration")}
                          </span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 bg-gray-900/95 backdrop-blur-xl border-white/20" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchGeneration")} className="border-white/10" />
                        <CommandList className="max-h-[300px]">
                          <CommandEmpty>{t("noResults")}</CommandEmpty>
                          <CommandGroup>
                            {availableGenerations.map((gen) => (
                              <CommandItem
                                key={gen}
                                value={gen}
                                onSelect={() => {
                                  setVehicleGeneration(gen);
                                  setEngine("");
                                  setGenerationOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{gen}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleGeneration === gen ? "opacity-100" : "opacity-0")} />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Engine Combobox */}
                <div className="group relative">
                  <div className={`absolute -inset-0.5 bg-gradient-to-r from-orange-500/50 to-red-500/50 rounded-xl transition-opacity duration-300 blur-sm ${vehicleGeneration ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`} />
                  <Popover open={engineOpen} onOpenChange={setEngineOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={engineOpen}
                        disabled={!vehicleGeneration}
                        className={`relative w-full justify-between border-white/20 text-white hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 h-12 rounded-xl ${engine ? 'bg-gradient-to-r from-primary/30 to-orange-500/30 border-primary/50 shadow-lg shadow-primary/20' : 'bg-gradient-to-br from-white/10 to-white/5 hover:bg-white/15 hover:border-orange-500/50'}`}
                        data-testid="select-engine"
                      >
                        {engine ? (
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                            <span className="truncate font-medium">{engine}</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">4</span>
                            {t("selectEngine")}
                          </span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 bg-gray-900/95 backdrop-blur-xl border-white/20" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchEngine")} className="border-white/10" />
                        <CommandList className="max-h-[300px]">
                          <CommandEmpty>{t("noResults")}</CommandEmpty>
                          <CommandGroup>
                            {availableEngines.map((eng) => (
                              <CommandItem
                                key={eng}
                                value={eng}
                                onSelect={() => {
                                  setEngine(eng);
                                  setEngineOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{eng}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", engine === eng ? "opacity-100" : "opacity-0")} />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Badges - Enhanced USP Section */}
        <div className="w-full lg:absolute lg:bottom-0 lg:left-0 lg:right-0 bg-gradient-to-r from-black/80 via-black/70 to-black/80 backdrop-blur-md border-t border-primary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center lg:justify-between gap-4 sm:gap-6 py-6 sm:py-5">
              {featureBadges.map((badge, index) => (
                <div 
                  key={index} 
                  className="group flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-white/5 to-white/[0.02] border border-white/10 hover:border-primary/40 hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/10"
                  style={{
                    animation: `fadeSlideUp 0.6s ease-out ${index * 0.1}s both`,
                  }}
                  data-testid={`badge-feature-${index}`}
                >
                  <span className="relative flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-br from-green-500/30 to-green-600/20 text-green-400 group-hover:from-green-500/50 group-hover:to-green-600/30 transition-all duration-300 shadow-lg shadow-green-500/20">
                    <span className="absolute inset-0 rounded-full bg-green-500/20 animate-ping opacity-0 group-hover:opacity-50" style={{ animationDuration: '2s' }} />
                    {badge.icon}
                  </span>
                  <span className="text-base sm:text-lg font-medium text-gray-200 group-hover:text-white transition-colors duration-300">{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Add keyframe animation */}
          <style>{`
            @keyframes fadeSlideUp {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>
        </div>
      </section>

      {/* Nr1 Tuning Fileservice Section */}
      <section className="relative py-16 sm:py-24" style={{ backgroundColor: '#010202' }}>
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-stretch">
            {/* Image Side */}
            <div className="relative order-2 lg:order-1 flex">
              {/* Yellow L-shaped accent behind image */}
              <div className="absolute -right-3 -bottom-3 w-[calc(100%-40px)] h-[calc(100%-40px)] rounded-xl bg-gradient-to-br from-primary via-yellow-500 to-primary" />
              
              <div className="relative rounded-2xl overflow-hidden flex-1 flex flex-col">
                {/* Glow effect */}
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-2xl blur-xl opacity-50" />
                
                {/* Image container */}
                <div className="relative flex-1 min-h-[300px] rounded-xl overflow-hidden border border-white/10">
                  <img 
                    src={heroImageUrl}
                    alt="Professional ECU tuning"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  
                  {/* Grid pattern overlay */}
                  <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
                      backgroundSize: '30px 30px'
                    }}
                  />
                  
                  {/* Animated scan line */}
                  <div className="absolute inset-0 overflow-hidden">
                    <div 
                      className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-60"
                      style={{
                        animation: 'scanline 3s ease-in-out infinite',
                      }}
                    />
                  </div>
                  
                  {/* Floating particles */}
                  <div className="absolute inset-0 overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute rounded-full bg-primary/60"
                        style={{
                          width: `${3 + (i % 3) * 2}px`,
                          height: `${3 + (i % 3) * 2}px`,
                          left: `${10 + i * 12}%`,
                          top: `${20 + (i % 4) * 20}%`,
                          animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                          animationDelay: `${i * 0.3}s`,
                        }}
                      />
                    ))}
                  </div>
                  
                  {/* Corner tech accents */}
                  <div className="absolute top-3 left-3 w-8 h-8 border-l-2 border-t-2 border-primary/50 rounded-tl-lg" />
                  <div className="absolute top-3 right-3 w-8 h-8 border-r-2 border-t-2 border-primary/50 rounded-tr-lg" />
                  <div className="absolute bottom-3 left-3 w-8 h-8 border-l-2 border-b-2 border-orange-500/40 rounded-bl-lg" />
                  <div className="absolute bottom-3 right-3 w-8 h-8 border-r-2 border-b-2 border-orange-500/40 rounded-br-lg" />
                  
                  {/* Data points */}
                  <div className="absolute top-4 right-4 flex flex-col gap-1 items-end">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-primary/70 font-mono">ECU.READY</span>
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    </div>
                  </div>
                  
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                  
                  {/* Logo overlay */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <img src={logoUrl} alt="HP Chiptuningfiles" className="h-6 opacity-80" />
                  </div>
                </div>
                
                {/* CSS Keyframes */}
                <style>{`
                  @keyframes scanline {
                    0%, 100% { top: 0%; opacity: 0; }
                    10% { opacity: 0.6; }
                    50% { top: 100%; opacity: 0.6; }
                    60% { opacity: 0; }
                  }
                  @keyframes float {
                    0%, 100% { transform: translateY(0) translateX(0); opacity: 0.6; }
                    25% { transform: translateY(-10px) translateX(5px); opacity: 1; }
                    50% { transform: translateY(-5px) translateX(-5px); opacity: 0.8; }
                    75% { transform: translateY(-15px) translateX(3px); opacity: 1; }
                  }
                `}</style>
                
                {/* Accent line */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full" />
              </div>
            </div>

            {/* Content Side */}
            <div className="order-1 lg:order-2 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-sm font-medium text-gray-300">{t("justEasySteps")}</span>
              </div>

              {/* Title */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                <span className="text-white">{t("nr1TuningTitle").split("FROM")[0]}</span>
                <span className="text-primary">FROM EUROPE</span>
              </h2>

              {/* Description */}
              <p className="text-gray-400 text-lg leading-relaxed">
                {t("nr1TuningDesc")}
              </p>

              {/* Features List */}
              <div className="space-y-3 pt-4">
                {[
                  t("automaticInvoicing"),
                  t("yourOwnPortal"),
                  t("receiveIn30Mins"),
                  t("whatsappSupport"),
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex items-center justify-center h-6 w-6 rounded-full bg-green-500/20">
                      <Check className="h-4 w-4 text-green-400" />
                    </div>
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <div className="relative group w-full sm:w-auto">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary via-orange-500 to-primary rounded-lg blur opacity-60 group-hover:opacity-100 animate-pulse transition duration-300" />
                  <Link href="/credits" asChild>
                    <Button 
                      className="relative w-full sm:w-auto bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-black px-6 py-2.5 text-sm font-bold shadow-lg shadow-primary/30"
                      data-testid="button-buy-credits-cta"
                    >
                      {t("buyTuningCredits")}
                    </Button>
                  </Link>
                </div>
                <Link href="/auth?register=true" asChild>
                  <Button 
                    variant="outline"
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 hover:border-white/50 px-6 py-2.5 text-sm font-semibold"
                    data-testid="button-register-cta"
                  >
                    {t("register")}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Second Feature Section - Image Right, Text Left */}
      <section className="relative py-16 sm:py-24" style={{ backgroundColor: '#010202' }}>
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-stretch">
            {/* Content Side - Left */}
            <div className="order-1 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-sm font-medium text-gray-300">{t("professionalService")}</span>
              </div>

              {/* Title */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                <span className="text-white">{t("qualityTuningTitle").split("ENGINEERS")[0]}</span>
                <span className="text-primary">ENGINEERS </span>
                <span className="text-white">{t("qualityTuningTitle").split("ENGINEERS")[1]}</span>
              </h2>

              {/* Description */}
              <p className="text-gray-400 text-lg leading-relaxed">
                {t("qualityTuningDesc")}
              </p>

              {/* Features List */}
              <div className="space-y-3 pt-4">
                {[
                  t("expertEngineers"),
                  t("customSolutions"),
                  t("testedFiles"),
                  t("moneyBackGuarantee"),
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex items-center justify-center h-6 w-6 rounded-full bg-green-500/20">
                      <Check className="h-4 w-4 text-green-400" />
                    </div>
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <div className="relative group w-full sm:w-auto">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary via-orange-500 to-primary rounded-lg blur opacity-60 group-hover:opacity-100 animate-pulse transition duration-300" />
                  <Link href="/credits" asChild>
                    <Button 
                      className="relative w-full sm:w-auto bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-black px-6 py-2.5 text-sm font-bold shadow-lg shadow-primary/30"
                      data-testid="button-buy-credits-cta-2"
                    >
                      {t("buyTuningCredits")}
                    </Button>
                  </Link>
                </div>
                <Link href="/auth?register=true" asChild>
                  <Button 
                    variant="outline"
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 hover:border-white/50 px-6 py-2.5 text-sm font-semibold"
                    data-testid="button-register-cta-2"
                  >
                    {t("register")}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Image Side - Right */}
            <div className="relative order-2 flex">
              {/* Orange/amber L-shaped accent behind image - different from first section */}
              <div className="absolute -left-3 -top-3 w-[calc(100%-40px)] h-[calc(100%-40px)] rounded-xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-400" />
              
              <div className="relative rounded-2xl overflow-hidden flex-1 flex flex-col">
                {/* Glow effect */}
                <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/20 to-primary/20 rounded-2xl blur-xl opacity-50" />
                
                {/* Image container */}
                <div className="relative flex-1 min-h-[300px] rounded-xl overflow-hidden border border-white/10">
                  <img 
                    src={engineersImageUrl}
                    alt="In-house engineers working on tuning files"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  
                  {/* Grid pattern overlay */}
                  <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
                      backgroundSize: '30px 30px'
                    }}
                  />
                  
                  {/* Animated scan line */}
                  <div className="absolute inset-0 overflow-hidden">
                    <div 
                      className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-60"
                      style={{
                        animation: 'scanline 4s ease-in-out infinite',
                        animationDelay: '1.5s',
                      }}
                    />
                  </div>
                  
                  {/* Floating particles */}
                  <div className="absolute inset-0 overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute rounded-full bg-primary/60"
                        style={{
                          width: `${3 + (i % 3) * 2}px`,
                          height: `${3 + (i % 3) * 2}px`,
                          right: `${10 + i * 12}%`,
                          top: `${20 + (i % 4) * 20}%`,
                          animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                          animationDelay: `${i * 0.4}s`,
                        }}
                      />
                    ))}
                  </div>
                  
                  {/* Corner tech accents */}
                  <div className="absolute top-3 left-3 w-8 h-8 border-l-2 border-t-2 border-primary/50 rounded-tl-lg" />
                  <div className="absolute top-3 right-3 w-8 h-8 border-r-2 border-t-2 border-primary/50 rounded-tr-lg" />
                  <div className="absolute bottom-3 left-3 w-8 h-8 border-l-2 border-b-2 border-orange-500/40 rounded-bl-lg" />
                  <div className="absolute bottom-3 right-3 w-8 h-8 border-r-2 border-b-2 border-orange-500/40 rounded-br-lg" />
                  
                  {/* Data points */}
                  <div className="absolute top-4 left-4 flex flex-col gap-1 items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-[10px] text-primary/70 font-mono">TUNING.ACTIVE</span>
                    </div>
                  </div>
                  
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                  
                  {/* Logo overlay */}
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    <img src={logoUrl} alt="HP Chiptuningfiles" className="h-6 opacity-80" />
                  </div>
                </div>
                
                {/* Accent line */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tuned Cars Showcase - Carousel Section */}
      <section className="relative py-20 sm:py-28 overflow-hidden" style={{ backgroundColor: '#010202' }}>
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-6">
              <span className="text-sm font-medium text-gray-300">{t("showcaseTrustedBy")}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">
              <span className="text-white">{t("showcaseTitle").split("RESULTS")[0]}</span>
              <span className="text-primary">RESULTS</span>
              <span className="text-white">{t("showcaseTitle").split("RESULTS")[1]}</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">{t("showcaseSubtitle")}</p>
          </div>

          {/* Carousel */}
          <div className="relative">
            {/* Carousel Container */}
            <div className="overflow-hidden rounded-2xl">
              <div 
                className="flex transition-transform duration-700 ease-out"
                style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
              >
                {/* Slide 1 - Lamborghini Urus */}
                <div className="w-full flex-shrink-0">
                  <div className="group relative rounded-2xl overflow-hidden border border-white/10 mx-2">
                    <div className="absolute inset-0">
                      <img 
                        src={urusImageUrl}
                        alt="Lamborghini Urus Tuning"
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
                    </div>
                    
                    {/* Animated scan line */}
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-60"
                        style={{ animation: 'scanline 4s ease-in-out infinite' }}
                      />
                    </div>
                    
                    {/* Corner accents */}
                    <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-primary/60 rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-primary/60 rounded-tr-lg" />
                    <div className="absolute bottom-4 left-4 w-12 h-12 border-l-2 border-b-2 border-orange-500/40 rounded-bl-lg" />
                    <div className="absolute bottom-4 right-4 w-12 h-12 border-r-2 border-b-2 border-orange-500/40 rounded-br-lg" />
                    
                    {/* Grid overlay */}
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                      }}
                    />
                    
                    {/* Content */}
                    <div className="relative min-h-[500px] sm:min-h-[600px] flex flex-col justify-end p-8 sm:p-12">
                      <div className="space-y-4 max-w-xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 backdrop-blur-md rounded-full border border-primary/40">
                          <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
                          <span className="text-sm font-bold text-primary uppercase tracking-wider">Featured Tuning</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Lamborghini Urus</h3>
                        <p className="text-xl text-gray-300">Stage 2 Performance Package</p>
                        
                        {/* Stats */}
                        <div className="flex flex-row gap-3 sm:gap-4 pt-4">
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-primary/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-primary">+94</span>
                            <span className="text-xs sm:text-sm text-gray-400">HP</span>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-orange-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-orange-400">+177</span>
                            <span className="text-xs sm:text-sm text-gray-400">Nm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slide 2 - Audi RS6 */}
                <div className="w-full flex-shrink-0">
                  <div className="group relative rounded-2xl overflow-hidden border border-white/10 mx-2">
                    <div className="absolute inset-0">
                      <img 
                        src={rs6ImageUrl}
                        alt="Audi RS6 Avant Tuning"
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
                    </div>
                    
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60"
                        style={{ animation: 'scanline 4s ease-in-out infinite' }}
                      />
                    </div>
                    
                    <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-blue-500/60 rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-blue-500/60 rounded-tr-lg" />
                    
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                      }}
                    />
                    
                    <div className="relative min-h-[500px] sm:min-h-[600px] flex flex-col justify-end p-8 sm:p-12">
                      <div className="space-y-4 max-w-xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 backdrop-blur-md rounded-full border border-blue-500/40">
                          <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
                          <span className="text-sm font-bold text-blue-400 uppercase tracking-wider">Featured Tuning</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Audi RS6 Avant</h3>
                        <p className="text-xl text-gray-300">Stage 1 ECU Remap</p>
                        
                        <div className="flex flex-row gap-3 sm:gap-4 pt-4">
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-blue-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-blue-400">+98</span>
                            <span className="text-xs sm:text-sm text-gray-400">HP</span>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-cyan-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-cyan-400">+171</span>
                            <span className="text-xs sm:text-sm text-gray-400">Nm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slide 3 - BMW M4 */}
                <div className="w-full flex-shrink-0">
                  <div className="group relative rounded-2xl overflow-hidden border border-white/10 mx-2">
                    <div className="absolute inset-0">
                      <img 
                        src={m4ImageUrl}
                        alt="BMW M4 Competition Tuning"
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
                    </div>
                    
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-60"
                        style={{ animation: 'scanline 4s ease-in-out infinite' }}
                      />
                    </div>
                    
                    <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-red-500/60 rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-red-500/60 rounded-tr-lg" />
                    
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: 'linear-gradient(rgba(239,68,68,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.3) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                      }}
                    />
                    
                    <div className="relative min-h-[500px] sm:min-h-[600px] flex flex-col justify-end p-8 sm:p-12">
                      <div className="space-y-4 max-w-xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 backdrop-blur-md rounded-full border border-red-500/40">
                          <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                          <span className="text-sm font-bold text-red-400 uppercase tracking-wider">Featured Tuning</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">BMW M4 Competition CSL</h3>
                        <p className="text-xl text-gray-300">Stage 2 + Downpipe</p>
                        
                        <div className="flex flex-row gap-3 sm:gap-4 pt-4">
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-red-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-red-400">+155</span>
                            <span className="text-xs sm:text-sm text-gray-400">HP</span>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-orange-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-orange-400">+261</span>
                            <span className="text-xs sm:text-sm text-gray-400">Nm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slide 4 - Mercedes AMG */}
                <div className="w-full flex-shrink-0">
                  <div className="group relative rounded-2xl overflow-hidden border border-white/10 mx-2">
                    <div className="absolute inset-0">
                      <img 
                        src={amgImageUrl}
                        alt="Mercedes AMG C63 Tuning"
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
                    </div>
                    
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-60"
                        style={{ animation: 'scanline 4s ease-in-out infinite' }}
                      />
                    </div>
                    
                    <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-emerald-500/60 rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-emerald-500/60 rounded-tr-lg" />
                    
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: 'linear-gradient(rgba(16,185,129,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.3) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                      }}
                    />
                    
                    <div className="relative min-h-[500px] sm:min-h-[600px] flex flex-col justify-end p-8 sm:p-12">
                      <div className="space-y-4 max-w-xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 backdrop-blur-md rounded-full border border-emerald-500/40">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Featured Tuning</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Mercedes AMG C63</h3>
                        <p className="text-xl text-gray-300">Stage 1 Performance Tune</p>
                        
                        <div className="flex flex-row gap-3 sm:gap-4 pt-4">
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-emerald-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-emerald-400">+98</span>
                            <span className="text-xs sm:text-sm text-gray-400">HP</span>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 hover:border-teal-500/50 transition-colors">
                            <span className="text-2xl sm:text-4xl font-bold text-teal-400">+133</span>
                            <span className="text-xs sm:text-sm text-gray-400">Nm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Arrows */}
            <button 
              onClick={() => setCarouselIndex(prev => prev === 0 ? 3 : prev - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 hover:border-primary/50 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-black/80 group"
              data-testid="carousel-prev"
            >
              <svg className="w-6 h-6 text-white group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={() => setCarouselIndex(prev => prev === 3 ? 0 : prev + 1)}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 hover:border-primary/50 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-black/80 group"
              data-testid="carousel-next"
            >
              <svg className="w-6 h-6 text-white group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Dots Indicator */}
            <div className="flex justify-center gap-3 mt-8">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  onClick={() => setCarouselIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    carouselIndex === idx 
                      ? 'w-8 bg-gradient-to-r from-primary to-orange-500' 
                      : 'w-2 bg-white/30 hover:bg-white/50'
                  }`}
                  data-testid={`carousel-dot-${idx}`}
                />
              ))}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {/* Stat 1 - Files Per Day */}
            <div className="group relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-primary/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/20">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <div className="w-14 h-14 mb-4 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-7 h-7 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white mb-2">58+</div>
                <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Files Daily</div>
                <p className="text-sm text-gray-400">Premium tuning files delivered to clients worldwide every single day</p>
              </div>
            </div>

            {/* Stat 2 - Engineers */}
            <div className="group relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-blue-500/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <div className="w-14 h-14 mb-4 rounded-xl bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-7 h-7 text-blue-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white mb-2">4</div>
                <div className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-2">Expert Engineers</div>
                <p className="text-sm text-gray-400">Certified WinOLS specialists with deep ECU expertise</p>
              </div>
            </div>

            {/* Stat 3 - Years Experience */}
            <div className="group relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-emerald-500/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <div className="w-14 h-14 mb-4 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-7 h-7 text-emerald-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white mb-2">23+</div>
                <div className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-2">Years Legacy</div>
                <p className="text-sm text-gray-400">Two decades of pioneering automotive performance excellence</p>
              </div>
            </div>

            {/* Stat 4 - Custom Projects */}
            <div className="group relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-orange-500/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-orange-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <div className="w-14 h-14 mb-4 rounded-xl bg-orange-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-7 h-7 text-orange-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white mb-2">Custom</div>
                <div className="text-sm font-semibold text-orange-400 uppercase tracking-wider mb-2">Bespoke Projects</div>
                <p className="text-sm text-gray-400">Tailored standalone tuning solutions for unique builds</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Easy Steps Section */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black">
        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Floating particles */}
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-primary/30 animate-pulse"
              style={{
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${Math.random() * 3 + 2}s`,
              }}
            />
          ))}
          {/* Glowing orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        {/* Animated grid lines */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(212, 175, 55, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(212, 175, 55, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }} />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
              <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
              <span className="text-sm font-medium text-primary uppercase tracking-wider">Simple Process</span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Get Your Tuning File in{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-primary via-yellow-400 to-primary bg-clip-text text-transparent animate-pulse">
                  4 Easy Steps
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-primary/20 to-yellow-400/20 blur-xl" />
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              From registration to delivery in under an hour. Experience the fastest tuning service in the industry.
            </p>
          </div>

          {/* Progress Line - Desktop */}
          <div className="hidden lg:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-1 mt-16">
            <div className="relative w-full h-full">
              {/* Base line */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-full" />
              {/* Animated glow line */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-yellow-400 to-primary rounded-full opacity-50 animate-pulse" />
              {/* Moving particle on line */}
              <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full shadow-lg shadow-primary/50 animate-[moveParticle_4s_ease-in-out_infinite]" style={{
                animation: 'moveParticle 4s ease-in-out infinite',
              }} />
            </div>
          </div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Step 1 - Create Account */}
            <div className="group relative">
              <div className="relative p-8 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 hover:border-primary/50 transition-all duration-700 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20 overflow-hidden h-full">
                {/* Corner accents */}
                <div className="absolute top-0 left-0 w-16 h-16">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary to-transparent" />
                  <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-primary to-transparent" />
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16">
                  <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 right-0 h-full w-[2px] bg-gradient-to-t from-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Scan line effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent h-20 opacity-0 group-hover:opacity-100 group-hover:animate-[scanLine_2s_ease-in-out_infinite]" />
                
                {/* Step number */}
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center shadow-2xl shadow-primary/50 group-hover:scale-110 transition-transform duration-500 z-10">
                  <span className="text-3xl font-bold text-black">1</span>
                </div>
                
                {/* Icon */}
                <div className="relative w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <svg className="w-10 h-10 text-primary relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  {/* Rotating ring */}
                  <div className="absolute inset-0 border-2 border-dashed border-primary/30 rounded-2xl animate-spin" style={{ animationDuration: '20s' }} />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Create Account</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">Sign up in seconds with your email. Completely free, no credit card required.</p>
                
                {/* Floating particles inside card */}
                <div className="absolute bottom-4 right-4 flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
              
              {/* Arrow connector - mobile */}
              <div className="lg:hidden flex justify-center my-4">
                <svg className="w-8 h-8 text-primary animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>

            {/* Step 2 - Buy Credits */}
            <div className="group relative">
              <div className="relative p-8 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 hover:border-blue-500/50 transition-all duration-700 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 overflow-hidden h-full">
                {/* Corner accents */}
                <div className="absolute top-0 left-0 w-16 h-16">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 to-transparent" />
                  <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-blue-500 to-transparent" />
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16">
                  <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 right-0 h-full w-[2px] bg-gradient-to-t from-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Scan line effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent h-20 opacity-0 group-hover:opacity-100 group-hover:animate-[scanLine_2s_ease-in-out_infinite]" />
                
                {/* Step number */}
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/50 group-hover:scale-110 transition-transform duration-500 z-10">
                  <span className="text-3xl font-bold text-white">2</span>
                </div>
                
                {/* Icon */}
                <div className="relative w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <svg className="w-10 h-10 text-blue-400 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  {/* Rotating ring */}
                  <div className="absolute inset-0 border-2 border-dashed border-blue-500/30 rounded-2xl animate-spin" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors duration-300">Buy Credits</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">Securely purchase credits via Mollie. Multiple payment methods accepted.</p>
                
                {/* Credit card animation */}
                <div className="absolute bottom-4 right-4 flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-500/50 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
              
              {/* Arrow connector - mobile */}
              <div className="lg:hidden flex justify-center my-4">
                <svg className="w-8 h-8 text-blue-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>

            {/* Step 3 - Upload File */}
            <div className="group relative">
              <div className="relative p-8 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 hover:border-emerald-500/50 transition-all duration-700 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/20 overflow-hidden h-full">
                {/* Corner accents */}
                <div className="absolute top-0 left-0 w-16 h-16">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 to-transparent" />
                  <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-emerald-500 to-transparent" />
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16">
                  <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-emerald-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 right-0 h-full w-[2px] bg-gradient-to-t from-emerald-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Scan line effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/5 to-transparent h-20 opacity-0 group-hover:opacity-100 group-hover:animate-[scanLine_2s_ease-in-out_infinite]" />
                
                {/* Step number */}
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/50 group-hover:scale-110 transition-transform duration-500 z-10">
                  <span className="text-3xl font-bold text-white">3</span>
                </div>
                
                {/* Icon */}
                <div className="relative w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <svg className="w-10 h-10 text-emerald-400 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  {/* Upload animation */}
                  <div className="absolute inset-0 border-2 border-dashed border-emerald-500/30 rounded-2xl animate-spin" style={{ animationDuration: '20s' }} />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors duration-300">Upload Your File</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">Submit your original ECU file with your tuning preferences and options.</p>
                
                {/* Upload particles */}
                <div className="absolute bottom-4 right-4 flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
              
              {/* Arrow connector - mobile */}
              <div className="lg:hidden flex justify-center my-4">
                <svg className="w-8 h-8 text-emerald-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>

            {/* Step 4 - Download */}
            <div className="group relative">
              <div className="relative p-8 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 hover:border-orange-500/50 transition-all duration-700 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/20 overflow-hidden h-full">
                {/* Corner accents */}
                <div className="absolute top-0 left-0 w-16 h-16">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-orange-500 to-transparent" />
                  <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-orange-500 to-transparent" />
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16">
                  <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-orange-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 right-0 h-full w-[2px] bg-gradient-to-t from-orange-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Scan line effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent h-20 opacity-0 group-hover:opacity-100 group-hover:animate-[scanLine_2s_ease-in-out_infinite]" />
                
                {/* Step number with special effect */}
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/50 group-hover:scale-110 transition-transform duration-500 z-10">
                  <span className="text-3xl font-bold text-white">4</span>
                  {/* Pulse ring */}
                  <div className="absolute inset-0 rounded-full border-2 border-orange-400 animate-ping opacity-50" />
                </div>
                
                {/* Icon */}
                <div className="relative w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <svg className="w-10 h-10 text-orange-400 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {/* Rotating ring */}
                  <div className="absolute inset-0 border-2 border-dashed border-orange-500/30 rounded-2xl animate-spin" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors duration-300">Download & Flash</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">Receive your optimized file in under an hour. Ready to flash!</p>
                
                {/* Success indicator */}
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <div className="px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30">
                    <span className="text-xs font-medium text-orange-400">{"< 1 HOUR"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/credits"
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-semibold text-base overflow-hidden transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/40"
            >
              <span className="relative z-10">Buy Tuning Credits</span>
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-500 -z-10" />
            </a>
            <a
              href="/auth"
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black/60 backdrop-blur-xl border-2 border-white/30 text-white font-semibold text-base overflow-hidden transition-all duration-500 hover:scale-105 hover:border-white/60 hover:shadow-xl hover:shadow-white/10"
            >
              <span className="relative z-10">Register</span>
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </a>
          </div>
        </div>

        {/* Custom keyframes style */}
        <style>{`
          @keyframes scanLine {
            0%, 100% { transform: translateY(-100%); }
            50% { transform: translateY(400%); }
          }
          @keyframes moveParticle {
            0%, 100% { left: 5%; }
            50% { left: 95%; }
          }
        `}</style>
      </section>

      {/* Browse Tuning Specs - Brands Section */}
      <section className="relative py-16 bg-gradient-to-b from-gray-900 to-black overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(212, 175, 55, 0.3) 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }} />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Browse our{' '}
              <span className="bg-gradient-to-r from-primary to-yellow-400 bg-clip-text text-transparent">
                Tuning Specs
              </span>
            </h2>
            <p className="text-gray-400">Select a brand to explore available tuning options</p>
          </div>

          {/* Brands Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-3 sm:gap-4">
            {vehicleData?.makes?.map((make) => (
              <Link
                key={make}
                href={`/tuning-specs/${encodeURIComponent(make)}`}
                className="group"
              >
                <div className="relative aspect-square rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-sm border border-gray-200 hover:border-primary/50 flex items-center justify-center p-2 sm:p-3 transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-primary/20 overflow-hidden">
                  {/* Hover glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl sm:rounded-2xl" />
                  
                  {/* Corner accent on hover */}
                  <div className="absolute top-0 left-0 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary to-transparent" />
                    <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-primary to-transparent" />
                  </div>
                  
                  {/* Logo */}
                  <img
                    src={getCarLogoUrl(make)}
                    alt={make}
                    className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain relative z-10 group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        const fallback = document.createElement('span');
                        fallback.className = 'text-xs sm:text-sm font-bold text-gray-700 relative z-10';
                        fallback.textContent = make.substring(0, 3).toUpperCase();
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                </div>
                
                {/* Brand name tooltip */}
                <div className="text-center mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="text-[10px] sm:text-xs font-medium text-primary truncate block">{make}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
