import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { getCarLogoUrl } from "@/lib/car-logos";
import { motion, AnimatePresence } from "framer-motion";
import { buildVehicleUrl, CHIPTUNING_PATH_TRANSLATIONS, VALID_LANG_CODES } from "@/lib/url-helpers";
import { 
  Zap, 
  Cpu, 
  Gauge, 
  Check,
  ArrowRight,
  Phone,
  ChevronDown,
  Menu,
  X,
  Fuel,
  Settings,
  Activity,
  TrendingUp,
  Wrench,
  ChevronRight,
  ChevronLeft,
  Home,
  Star,
  Clock,
  Shield,
  Award,
  Image as ImageIcon,
  ZoomIn
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
import LandingLayout from "@/components/layout/LandingLayout";
import { TuningBreadcrumb } from "@/components/TuningBreadcrumb";
import { PageSEO, SEOHead, BreadcrumbSchema, ReviewSchema, DEFAULT_REVIEWS } from "@/components/SEOHead";

interface DynoMake {
  id: number;
  name: string;
  urlname: string;
  vehicle_type: string;
  logo?: { thumb?: string; preview?: string; big?: string };
}

interface DynoModel {
  id: number;
  name: string;
  urlname: string;
}

interface DynoGeneration {
  id: number;
  name: string;
  urlname: string;
  logo?: { thumb?: string; preview?: string; big?: string };
}

interface DynoEngine {
  id: number;
  name: string;
  urlname: string;
  power?: { standard?: number; stage_1?: number; stage_2?: number };
  torque?: { standard?: number; stage_1?: number; stage_2?: number };
  fuel_type?: string;
  fuel_name?: string;
  cylinder_capacity?: string;
  turbo_type?: string;
  compression_ratio?: string;
  engine_code?: string;
  read_methods?: { name: string }[];
  dynograph?: { thumb?: string; preview?: string; big?: string } | string;
}

interface DynoEcu {
  id: number;
  name: string;
  manufacturer?: string;
  ecu_type?: string;
}

function AnimatedNumber({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return <span className={className}>{displayValue}{suffix}</span>;
}

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/30 rounded-full"
          initial={{ 
            x: Math.random() * 1000, 
            y: Math.random() * 800,
            opacity: 0 
          }}
          animate={{ 
            y: [null, -100],
            opacity: [0, 1, 0],
          }}
          transition={{ 
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
}

export default function VehicleDetailsPage() {
  const { t, language, setLanguage } = useI18n();
  const [, setLocation] = useLocation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showDynograph, setShowDynograph] = useState(false);
  
  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  
  // Try all translated routes
  const [, paramsEn] = useRoute("/chiptuning-files/:make/:model/:generation/:engine");
  const [, paramsDe] = useRoute("/de/chiptuning-dateien/:make/:model/:generation/:engine");
  const [, paramsNl] = useRoute("/nl/chiptuning-bestanden/:make/:model/:generation/:engine");
  const [, paramsFr] = useRoute("/fr/fichiers-de-reglage/:make/:model/:generation/:engine");
  const [, paramsTr] = useRoute("/tr/cip-tuning-dosyalari/:make/:model/:generation/:engine");
  const [, paramsBs] = useRoute("/bs/chiptuning-datoteke/:make/:model/:generation/:engine");
  const [, paramsSr] = useRoute("/sr/chiptuning-datoteke/:make/:model/:generation/:engine");
  
  // Determine which route matched and extract params
  const routeMatch = paramsDe ? { lang: "de", params: paramsDe }
    : paramsNl ? { lang: "nl", params: paramsNl }
    : paramsFr ? { lang: "fr", params: paramsFr }
    : paramsTr ? { lang: "tr", params: paramsTr }
    : paramsBs ? { lang: "bs", params: paramsBs }
    : paramsSr ? { lang: "sr", params: paramsSr }
    : { lang: "en", params: paramsEn };
  
  const urlLang = routeMatch.lang;
  const params = routeMatch.params;
  
  const makeSlug = params?.make ? decodeURIComponent(params.make) : "";
  const modelSlug = params?.model ? decodeURIComponent(params.model) : "";
  const generationSlug = params?.generation ? decodeURIComponent(params.generation) : "";
  const engineSlug = params?.engine ? decodeURIComponent(params.engine) : "";

  // Set language from URL on mount
  useEffect(() => {
    if (urlLang && urlLang !== language) {
      setLanguage(urlLang as any);
    }
  }, [urlLang, language, setLanguage]);

  const isComplete = makeSlug && modelSlug && generationSlug && engineSlug;
  
  // Helper to build URL with translated path and language prefix
  const buildLangUrl = (langCode: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const basePath = `/${pathSegment}/${makeSlug}/${modelSlug}/${generationSlug}/${engineSlug}`;
    return langCode === "en" ? basePath : `/${langCode}${basePath}`;
  };

  // Handle language change - navigate to translated URL
  const handleLanguageChange = useCallback((langCode: string) => {
    setLocation(buildLangUrl(langCode));
  }, [makeSlug, modelSlug, generationSlug, engineSlug]);

  // Fetch makes to get the make ID and logo
  const { data: dynoMakes = [] } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load makes");
      return res.json();
    },
  });

  const selectedMake = useMemo(() => 
    dynoMakes.find(m => m.urlname === makeSlug || m.name.toLowerCase() === makeSlug.toLowerCase()),
    [dynoMakes, makeSlug]
  );
  
  // Get display names from the selected entities
  const make = selectedMake?.name || makeSlug;
  
  // Normalize vehicle type for pricing page pre-selection (car, truck, agriculture)
  // Dyno API may return variants like "cars", "trucks", "Cars", etc.
  const pricingUrl = useMemo(() => {
    if (!selectedMake?.vehicle_type) return "/pricing";
    const rawType = selectedMake.vehicle_type.toLowerCase().trim();
    let normalizedType = "car";
    if (rawType === "car" || rawType === "cars") {
      normalizedType = "car";
    } else if (rawType === "truck" || rawType === "trucks") {
      normalizedType = "truck";
    } else if (rawType === "agriculture" || rawType === "agricultural" || rawType === "tractor" || rawType === "tractors") {
      normalizedType = "agriculture";
    }
    return `/pricing?vehicleType=${normalizedType}`;
  }, [selectedMake?.vehicle_type]);

  // Fetch models
  const { data: dynoModels = [] } = useQuery<DynoModel[]>({
    queryKey: ["/api/dyno/makes", selectedMake?.id, "models"],
    queryFn: async () => {
      if (!selectedMake?.id) return [];
      const res = await fetch(`/api/dyno/makes/${selectedMake.id}/models`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load models");
      return res.json();
    },
    enabled: !!selectedMake?.id,
  });

  const selectedModel = useMemo(() =>
    dynoModels.find(m => m.urlname === modelSlug || m.name.toLowerCase() === modelSlug.toLowerCase()),
    [dynoModels, modelSlug]
  );
  
  const model = selectedModel?.name || modelSlug;

  // Fetch generations
  const { data: dynoGenerations = [] } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", selectedModel?.id, "generations"],
    queryFn: async () => {
      if (!selectedModel?.id) return [];
      const res = await fetch(`/api/dyno/models/${selectedModel.id}/generations`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load generations");
      return res.json();
    },
    enabled: !!selectedModel?.id,
  });

  const selectedGeneration = useMemo(() =>
    dynoGenerations.find(g => g.urlname === generationSlug || g.name === generationSlug),
    [dynoGenerations, generationSlug]
  );
  
  const generation = selectedGeneration?.name || generationSlug;

  // Fetch engines
  const { data: dynoEngines = [], isLoading: enginesLoading } = useQuery<DynoEngine[]>({
    queryKey: ["/api/dyno/generations", selectedGeneration?.id, "engines"],
    queryFn: async () => {
      if (!selectedGeneration?.id) return [];
      const res = await fetch(`/api/dyno/generations/${selectedGeneration.id}/engines`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load engines");
      return res.json();
    },
    enabled: !!selectedGeneration?.id,
  });

  const selectedEngine = useMemo(() =>
    dynoEngines.find(e => e.urlname === engineSlug || e.name === engineSlug),
    [dynoEngines, engineSlug]
  );
  
  const engineName = selectedEngine?.name || engineSlug;

  const isLoading = enginesLoading || !selectedEngine;

  // Extract data
  const originalHp = selectedEngine?.power?.standard || null;
  const stage1Hp = selectedEngine?.power?.stage_1 || null;
  const stage2Hp = selectedEngine?.power?.stage_2 || null;
  const originalNm = selectedEngine?.torque?.standard || null;
  const stage1Nm = selectedEngine?.torque?.stage_1 || null;
  const stage2Nm = selectedEngine?.torque?.stage_2 || null;
  
  const isTurbo = engineName.toLowerCase().includes('t ') || 
                  engineName.toLowerCase().includes('tdi') || 
                  engineName.toLowerCase().includes('tsi') ||
                  engineName.toLowerCase().includes('tfsi') ||
                  engineName.toLowerCase().includes('turbo') ||
                  engineName.toLowerCase().includes('d ');
  
  const stage1HpGain = stage1Hp && originalHp ? stage1Hp - originalHp : 0;

  const dynographUrl = useMemo(() => {
    if (!selectedEngine?.dynograph) return null;
    if (typeof selectedEngine.dynograph === 'string') return selectedEngine.dynograph;
    return selectedEngine.dynograph.big || selectedEngine.dynograph.preview || null;
  }, [selectedEngine]);

  const readMethods = useMemo(() => 
    selectedEngine?.read_methods?.map(m => m.name) || [],
    [selectedEngine]
  );

  // Fetch ECU details for this engine
  const { data: engineEcus = [] } = useQuery<DynoEcu[]>({
    queryKey: ["/api/dyno/engines", selectedEngine?.id, "ecus"],
    queryFn: async () => {
      if (!selectedEngine?.id) return [];
      const res = await fetch(`/api/dyno/engines/${selectedEngine.id}/ecus`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load ECUs");
      return res.json();
    },
    enabled: !!selectedEngine?.id,
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });

  // Fetch AI-generated car hero image using Gemini 2.5 Flash Image
  const { data: carImageData, isLoading: carImageLoading } = useQuery<{ imageUrl: string }>({
    queryKey: ["/api/car-image", make, model, generation],
    queryFn: async () => {
      const res = await fetch(`/api/car-image/${encodeURIComponent(make)}/${encodeURIComponent(model)}/${encodeURIComponent(generation)}`, { 
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to generate car image");
      return res.json();
    },
    enabled: !!make && !!model && !!generation && !isLoading,
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours
    retry: 1,
  });

  // SEO: Update page title and meta
  useEffect(() => {
    if (selectedEngine) {
      document.title = `${make} ${model} ${engineName} Chiptuning | HP Chiptuningfiles`;
      
      // Update meta description
      const metaDesc = document.querySelector('meta[name="description"]');
      const description = `Professional ECU chiptuning for ${make} ${model} ${generation} ${engineName}. Gain up to ${stage1Hp ? stage1Hp - (originalHp || 0) : 70}+ HP with Stage 1 tuning. Fast delivery, 30-day money-back guarantee.`;
      if (metaDesc) {
        metaDesc.setAttribute('content', description);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = description;
        document.head.appendChild(meta);
      }
    }
  }, [selectedEngine, make, model, generation, engineName, originalHp, stage1Hp]);

  // JSON-LD Structured Data for SEO
  const structuredData = useMemo(() => {
    if (!selectedEngine) return null;
    const priceValidUntil = new Date();
    priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": `${make} ${model} ${engineName} Chiptuning File`,
      "description": `Professional ECU tuning file for ${make} ${model} ${generation}. Original: ${originalHp}HP / ${originalNm}Nm. Stage 1: ${stage1Hp}HP / ${stage1Nm}Nm.`,
      "image": "https://hp-chiptuningfiles.com/og-image.png",
      "brand": {
        "@type": "Brand",
        "name": "HP Chiptuningfiles"
      },
      "category": "Automotive ECU Tuning",
      "offers": {
        "@type": "Offer",
        "price": "149.00",
        "priceCurrency": "EUR",
        "availability": "https://schema.org/InStock",
        "priceValidUntil": priceValidUntil.toISOString().split('T')[0],
        "url": window.location.href,
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": "0",
            "currency": "EUR"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "NL"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 0,
              "unitCode": "h"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 1,
              "unitCode": "h"
            }
          }
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "NL",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "2847"
      }
    };
  }, [selectedEngine, make, model, generation, engineName, originalHp, originalNm, stage1Hp, stage1Nm]);

  useEffect(() => {
    if (!isComplete) {
      setLocation("/");
    }
  }, [isComplete, setLocation]);

  if (!isComplete || isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div 
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative">
            <motion.div 
              className="w-20 h-20 rounded-full border-4 border-primary/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
              className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-primary"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </div>
          <span className="text-gray-400 animate-pulse">{t("loading")}...</span>
        </motion.div>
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

  const tuningStages = [
    {
      name: "Stage 1",
      description: t("stage1Desc"),
      hp: stage1Hp,
      nm: stage1Nm,
      hpGain: stage1Hp && originalHp ? stage1Hp - originalHp : null,
      nmGain: stage1Nm && originalNm ? stage1Nm - originalNm : null,
      color: "#ffc107",
      gradient: "from-yellow-500 to-amber-600",
      available: !!stage1Hp,
    },
    {
      name: "Stage 2",
      description: t("stage2Desc"),
      hp: stage2Hp,
      nm: stage2Nm,
      hpGain: stage2Hp && originalHp ? stage2Hp - originalHp : null,
      nmGain: stage2Nm && originalNm ? stage2Nm - originalNm : null,
      color: "#f97316",
      gradient: "from-orange-500 to-red-600",
      available: !!stage2Hp,
    },
    {
      name: t("originalFile"),
      description: t("originalFileDesc"),
      hp: originalHp,
      nm: originalNm,
      hpGain: null,
      nmGain: null,
      color: "#6b7280",
      gradient: "from-gray-500 to-gray-700",
      available: true,
    },
  ];

  const technicalSpecs = [
    { icon: Fuel, label: t("fuelType"), value: selectedEngine?.fuel_type || selectedEngine?.fuel_name },
    { icon: Gauge, label: t("cylinderContent"), value: selectedEngine?.cylinder_capacity },
    { icon: Activity, label: t("turboType"), value: selectedEngine?.turbo_type },
    { icon: Settings, label: t("compressionRatio"), value: selectedEngine?.compression_ratio },
    { icon: Cpu, label: t("engineNumber"), value: selectedEngine?.engine_code },
  ].filter(spec => spec.value);

  const features = [
    { icon: Clock, title: t("deliveryTimeRange"), desc: t("fastDelivery") },
    { icon: Shield, title: t("moneyBackGuarantee"), desc: t("noRiskPurchase") },
    { icon: Star, title: t("expertSupport"), desc: t("supportAvailable") },
    { icon: Award, title: t("qualityGuarantee"), desc: t("testedFiles") },
  ];

  const BASE_URL = "https://hp-chiptuningfiles.com";
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const langPrefix = language === "en" ? "" : `/${language}`;
  const breadcrumbItems = [
    { name: "Home", url: BASE_URL },
    { name: make, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeSlug}` },
    { name: model, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeSlug}/${modelSlug}` },
    { name: generation, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeSlug}/${modelSlug}/${generationSlug}` },
    { name: engineName, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeSlug}/${modelSlug}/${generationSlug}/${engineSlug}` },
  ];

  const brandLogoUrl = selectedMake?.logo?.big || selectedMake?.logo?.preview || "/og-image.png";
  
  return (
    <LandingLayout showTopBar={true} onLanguageChange={handleLanguageChange}>
      {/* SEO: PageSEO with brand logo */}
      <PageSEO
        title={`${make} ${model} ${generation} ${engineName} Chiptuning | HP Chiptuningfiles`}
        description={`Professional ${make} ${model} ${generation} ${engineName} chiptuning. ${stage1HpGain > 0 ? `+${stage1HpGain} HP Stage 1` : ''} ECU remapping. Fast delivery, expert support.`}
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeSlug}/${modelSlug}/${generationSlug}/${engineSlug}`}
        currentLang={language}
        ogImage={brandLogoUrl}
        ogType="product"
      />
      {/* SEO: Hreflang and Canonical tags */}
      <SEOHead 
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeSlug}/${modelSlug}/${generationSlug}/${engineSlug}`}
        currentLang={language}
        makeSlug={makeSlug}
        modelSlug={modelSlug}
        generationSlug={generationSlug}
        engineSlug={engineSlug}
      />
      
      {/* SEO: Breadcrumb Schema */}
      <BreadcrumbSchema items={breadcrumbItems} />
      
      {/* JSON-LD Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      
      {/* SEO: Review Schema */}
      <ReviewSchema 
        reviews={DEFAULT_REVIEWS} 
        itemReviewed={{ type: "Product", name: `${make} ${model} ${generation} ${engineName} Chiptuning` }} 
      />

      <main className="relative z-10">
        {/* Compact Branded Hero with Dynamic Car Background */}
        <section className="relative overflow-hidden">
          {/* Dynamic Background with AI-Generated Car Image */}
          <div className="absolute inset-0">
            {/* Background gradient */}
            <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-black" />
            {/* AI-generated car image or fallback to brand logo */}
            {carImageData?.imageUrl ? (
              <div className="absolute inset-0">
                <img 
                  src={carImageData.imageUrl} 
                  alt={`${make} ${model} ${generation}`}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            ) : selectedMake?.logo?.big && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-80 h-80 lg:w-[500px] lg:h-[500px] opacity-[0.08]">
                <img 
                  src={selectedMake.logo.big} 
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            {/* Loading indicator for image generation */}
            {carImageLoading && (
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-2 text-primary/60">
                <motion.div 
                  className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <span className="text-xs">Generating image...</span>
              </div>
            )}
            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/50" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
          </div>
          
          {/* Branding Elements */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-40" />
          
          {/* Corner Accents */}
          <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-primary/50 rounded-tl-xl" />
          <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-primary/50 rounded-tr-xl" />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Breadcrumb Navigation */}
            <div className="mb-6">
              <TuningBreadcrumb items={[
                { label: make, href: `/${language !== 'en' ? language + '/' : ''}${CHIPTUNING_PATH_TRANSLATIONS[language] || 'chiptuning-files'}/${makeSlug}` },
                { label: model }
              ]} />
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* Left: Vehicle Info */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Brand Logo & Title */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/40 to-orange-500/40 rounded-xl blur-md" />
                    <div className="relative h-16 w-16 bg-white rounded-xl flex items-center justify-center p-2">
                      <img 
                        src={selectedMake?.logo?.thumb || getCarLogoUrl(make)} 
                        alt={`${make} logo`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-primary font-semibold">{t("chiptuning")}</span>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                      {make} <span className="text-primary">{model}</span>
                    </h1>
                  </div>
                </div>

                {/* Generation & Engine Badge */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm">
                    <Gauge className="h-3.5 w-3.5 text-primary" />
                    {generation}
                  </span>
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm">
                    <Zap className="h-3.5 w-3.5 text-primary" />
                    {engineName}
                  </span>
                  {isTurbo && (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary/20 to-orange-500/20 border border-primary/40 rounded-full text-sm text-primary font-medium">
                      <Activity className="h-3.5 w-3.5" />
                      {t("turbocharged")}
                    </span>
                  )}
                </div>

                {/* Performance Comparison - Original, Stage 1, Stage 2 */}
                {originalHp && (
                  <div className="relative mb-8 space-y-3">
                    {/* Original Power */}
                    <div className="relative">
                      <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{t("originalPower")}</p>
                            <div className="flex items-baseline gap-3">
                              <span className="text-3xl font-black text-gray-400">
                                <AnimatedNumber value={originalHp} />
                              </span>
                              <span className="text-sm text-gray-500">HP</span>
                              {originalNm && (
                                <>
                                  <span className="text-xl font-bold text-gray-500">
                                    <AnimatedNumber value={originalNm} />
                                  </span>
                                  <span className="text-sm text-gray-600">Nm</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stage 1 Power */}
                    {stage1Hp && (
                      <div className="relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-amber-500/30 rounded-xl blur-sm" />
                        <div className="relative bg-gradient-to-br from-primary/10 to-amber-500/5 backdrop-blur-xl border border-primary/40 rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-primary uppercase tracking-wide">Stage 1</span>
                                <span className="px-2 py-0.5 text-[10px] font-semibold bg-primary/20 text-primary rounded-full">{t("popular") || "POPULAR"}</span>
                              </div>
                              <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-black text-white">
                                  <AnimatedNumber value={stage1Hp} />
                                </span>
                                <span className="text-sm text-gray-400">HP</span>
                                {stage1Nm && (
                                  <>
                                    <span className="text-xl font-bold text-primary">
                                      <AnimatedNumber value={stage1Nm} />
                                    </span>
                                    <span className="text-sm text-gray-400">Nm</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex flex-col items-end gap-1">
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 text-sm font-bold rounded-lg">
                                  <TrendingUp className="h-3 w-3" />
                                  +{stage1Hp - originalHp} HP
                                </span>
                                {stage1Nm && originalNm && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400/80 text-xs font-medium rounded-lg">
                                    +{stage1Nm - originalNm} Nm
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Stage 2 Power */}
                    {stage2Hp && (
                      <div className="relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/30 to-red-500/30 rounded-xl blur-sm" />
                        <div className="relative bg-gradient-to-br from-orange-500/10 to-red-500/5 backdrop-blur-xl border border-orange-500/40 rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-orange-400 uppercase tracking-wide">Stage 2</span>
                                <span className="px-2 py-0.5 text-[10px] font-semibold bg-orange-500/20 text-orange-400 rounded-full">{t("maxPower") || "MAX POWER"}</span>
                              </div>
                              <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-black text-white">
                                  <AnimatedNumber value={stage2Hp} />
                                </span>
                                <span className="text-sm text-gray-400">HP</span>
                                {stage2Nm && (
                                  <>
                                    <span className="text-xl font-bold text-orange-400">
                                      <AnimatedNumber value={stage2Nm} />
                                    </span>
                                    <span className="text-sm text-gray-400">Nm</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex flex-col items-end gap-1">
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 text-sm font-bold rounded-lg">
                                  <TrendingUp className="h-3 w-3" />
                                  +{stage2Hp - originalHp} HP
                                </span>
                                {stage2Nm && originalNm && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400/80 text-xs font-medium rounded-lg">
                                    +{stage2Nm - originalNm} Nm
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* CTA Button */}
                <Link href={pricingUrl}>
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-bold text-lg px-8 py-6"
                  >
                    {t("orderNow")}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </motion.div>

              {/* Right: Dynograph / Visual */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                {dynographUrl ? (
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => setShowDynograph(true)}
                  >
                    <div className="absolute -inset-2 bg-gradient-to-r from-primary/30 to-orange-500/30 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                    <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden">
                      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                        <TrendingUp className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{t("dynograph")}</span>
                      </div>
                      <div className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-sm p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="h-5 w-5 text-white" />
                      </div>
                      <img 
                        src={dynographUrl} 
                        alt={`${make} ${model} ${engineName} Dyno Graph - Power and Torque Curve`}
                        className="w-full h-auto object-contain"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-2xl blur-xl" />
                    <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-12 flex flex-col items-center justify-center aspect-video">
                      <ImageIcon className="h-16 w-16 text-gray-600 mb-4" />
                      <p className="text-gray-500">{t("noDynographAvailable")}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Tuning Stages Section */}
        <section className="relative py-16" aria-labelledby="tuning-stages-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="tuning-stages-heading" className="text-3xl sm:text-4xl font-bold text-center mb-12">
              {t("availableTuningOptions")}
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {tuningStages.filter(s => s.available).map((stage, index) => (
                <motion.article
                  key={stage.name}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm rounded-2xl" 
                    style={{ background: `linear-gradient(to right, ${stage.color}40, ${stage.color}20)` }}
                  />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden h-full">
                    {/* Header */}
                    <div className="p-6 border-b border-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-2xl font-bold">{stage.name}</h3>
                        {stage.hpGain && (
                          <span className="px-3 py-1 bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-500/40 rounded-full text-green-400 text-sm font-semibold">
                            +{stage.hpGain} HP
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{stage.description}</p>
                    </div>

                    {/* Power Display */}
                    <div className="p-6">
                      <div className="flex items-end justify-center gap-6 mb-6">
                        {stage.hp && (
                          <div className="text-center">
                            <div className="text-4xl sm:text-5xl font-black" style={{ color: stage.color }}>
                              <AnimatedNumber value={stage.hp} />
                            </div>
                            <p className="text-sm text-gray-400 mt-1">HP</p>
                          </div>
                        )}
                        {stage.nm && (
                          <div className="text-center">
                            <div className="text-4xl sm:text-5xl font-black text-gray-300">
                              <AnimatedNumber value={stage.nm} />
                            </div>
                            <p className="text-sm text-gray-400 mt-1">Nm</p>
                          </div>
                        )}
                      </div>

                      {stage.nmGain && (
                        <p className="text-center text-sm text-green-400 mb-6">+{stage.nmGain} Nm</p>
                      )}

                      <Link href={pricingUrl}>
                        <Button 
                          className="w-full"
                          style={{ 
                            background: `linear-gradient(to right, ${stage.color}, ${stage.color}cc)`,
                            color: stage.name === "Stage 1" || stage.name === "Stage 2" ? "black" : "white"
                          }}
                        >
                          {t("select")}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Technical Specifications Section */}
        {technicalSpecs.length > 0 && (
          <section className="relative py-16 bg-gradient-to-b from-transparent to-gray-900/50" aria-labelledby="tech-specs-heading">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 id="tech-specs-heading" className="text-3xl sm:text-4xl font-bold text-center mb-12">
                {t("technicalDetails")}
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {technicalSpecs.map((spec, index) => (
                  <motion.div
                    key={spec.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 flex items-center gap-4"
                  >
                    <div className="h-12 w-12 bg-primary/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <spec.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{spec.label}</p>
                      <p className="text-lg font-semibold text-white">{spec.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Read Methods */}
              {readMethods.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-primary" />
                    {t("readMethods")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {readMethods.map((method, index) => (
                      <span 
                        key={index}
                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm"
                      >
                        {method}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ECU Details */}
              {engineEcus.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Cpu className="h-5 w-5 text-primary" />
                    {t("ecuDetails")}
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {engineEcus.map((ecu, index) => (
                      <motion.div
                        key={ecu.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4"
                      >
                        <p className="text-lg font-semibold text-white mb-1">{ecu.name}</p>
                        {ecu.manufacturer && (
                          <p className="text-sm text-gray-400">{t("manufacturer")}: {ecu.manufacturer}</p>
                        )}
                        {ecu.ecu_type && (
                          <p className="text-sm text-gray-400">{t("ecuType")}: {ecu.ecu_type}</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Why Choose Us Section */}
        <section className="relative py-16" aria-labelledby="why-choose-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="why-choose-heading" className="text-3xl sm:text-4xl font-bold text-center mb-12">
              {t("whyChooseUs")}
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="text-center p-6"
                >
                  <div className="h-16 w-16 mx-auto mb-4 bg-gradient-to-br from-primary/20 to-orange-500/20 rounded-2xl flex items-center justify-center">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-3xl blur-2xl" />
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-8 sm:p-12">
                <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                  {t("readyToUnlockPower")}
                </h2>
                <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                  {t("registerAndOrderDesc")}
                </p>
                <Link href={pricingUrl}>
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-bold text-lg px-10 py-6"
                  >
                    {t("createAccountAndOrder")}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SEO Content Section */}
        <section className="relative py-20 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Intro Section */}
            <div className="mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-white">
                {make} {model} {engineName} {t("seoIntroTitle")}
              </h2>
              <p className="text-gray-300 text-lg leading-relaxed mb-4">
                {t("seoIntroText1")} <strong>{make}</strong> {t("seoIntroText2")} <strong>{engineName}</strong> {t("seoIntroText3")} <strong>{make} {model} {generation}</strong> {t("seoIntroText4")} <strong>{make}</strong> {t("seoIntroText5")}
              </p>
              <p className="text-gray-300 text-lg leading-relaxed">
                {t("seoIntroText6")} <strong>{make} {model}</strong> {t("seoIntroText7")} <strong>{make} {model}</strong> {t("seoIntroText8")} <strong>{make}</strong> {t("seoIntroText9")}
              </p>
            </div>

            {/* Engine Overview */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <Cpu className="h-6 w-6 text-primary" />
                {make} {model} {engineName} - {t("seoEngineOverviewTitle")}
              </h3>
              
              <div className="grid md:grid-cols-2 gap-8">
                {/* Engine Details */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold mb-4 text-primary">{t("seoEngineDetailsTitle")}</h4>
                  <ul className="space-y-3 text-gray-300">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoEngineDetail1")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoEngineDetail2")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoEngineDetail3")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoEngineDetail4")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoEngineDetail5")}</span>
                    </li>
                  </ul>
                </div>

                {/* Key Features */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold mb-4 text-primary">{t("seoKeyFeaturesTitle")}</h4>
                  <ul className="space-y-3 text-gray-300">
                    <li className="flex items-start gap-2">
                      <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoKeyFeature1")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoKeyFeature2")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoKeyFeature3")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoKeyFeature4")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{t("seoKeyFeature5")}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <p className="text-gray-300 mt-6 leading-relaxed">
                {t("seoEngineOverviewText1")} <strong>{engineName}</strong> {t("seoEngineOverviewText2")} <strong>{make} {model} {generation}</strong> {t("seoEngineOverviewText3")} <strong>{make}</strong> {t("seoEngineOverviewText4")}
              </p>
            </div>

            {/* Performance Potential */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <TrendingUp className="h-6 w-6 text-primary" />
                {make} {model} {engineName} - {t("seoPerformancePotentialTitle")}
              </h3>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold mb-4 text-blue-400">{t("seoStage1ResultsTitle")}</h4>
                  <p className="text-gray-300 leading-relaxed">{t("seoStage1Text")}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold mb-4 text-orange-400">{t("seoStage2ResultsTitle")}</h4>
                  <p className="text-gray-300 leading-relaxed">{t("seoStage2Text")}</p>
                </div>
              </div>
            </div>

            {/* ECU Systems & Tuning Methods */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <Settings className="h-6 w-6 text-primary" />
                {t("seoEcuSystemsTitle")}
              </h3>
              
              <p className="text-gray-300 mb-6 leading-relaxed">{t("seoEcuDetailsText")}</p>
              
              <div className="grid sm:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-blue-400">{t("seoObdTuningTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoObdTuningText")}</p>
                </div>
                <div className="bg-gradient-to-br from-green-500/10 to-transparent border border-green-500/20 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-green-400">{t("seoBenchReadingTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoBenchReadingText")}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/20 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-purple-400">{t("seoBdmJtagTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoBdmJtagText")}</p>
                </div>
              </div>
            </div>

            {/* Tuning Stages */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <Gauge className="h-6 w-6 text-primary" />
                {make} {model} {t("seoTuningStagesTitle")}
              </h3>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4">
                    <span className="text-white font-bold">1</span>
                  </div>
                  <h4 className="text-lg font-semibold mb-3">{t("seoStage1OptTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoStage1OptText")}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4">
                    <span className="text-white font-bold">2</span>
                  </div>
                  <h4 className="text-lg font-semibold mb-3">{t("seoStage2EnhTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoStage2EnhText")}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4">
                    <Fuel className="h-5 w-5 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold mb-3">{t("seoEcoTuningTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoEcoTuningText")}</p>
                </div>
              </div>
            </div>

            {/* Specialized Services */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <Wrench className="h-6 w-6 text-primary" />
                {make} {model} {t("seoSpecializedServicesTitle")}
              </h3>
              
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-red-400">{t("seoDpfSolutionsTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoDpfSolutionsText")}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-cyan-400">{t("seoAdblueSolutionsTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoAdblueSolutionsText")}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
                  <h4 className="text-lg font-semibold mb-3 text-yellow-400">{t("seoEgrSolutionsTitle")}</h4>
                  <p className="text-gray-400 text-sm">{t("seoEgrSolutionsText")}</p>
                </div>
              </div>
            </div>

            {/* Quality Assurance */}
            <div className="mb-16">
              <h3 className="text-xl sm:text-2xl font-bold mb-6 text-white flex items-center gap-3">
                <Shield className="h-6 w-6 text-primary" />
                {t("seoQualityAssuranceTitle")}
              </h3>
              
              <div className="bg-gradient-to-br from-primary/10 to-orange-500/5 border border-primary/20 rounded-2xl p-6">
                <p className="text-gray-300 leading-relaxed mb-4">{t("seoQualityText1")}</p>
                <p className="text-gray-300 leading-relaxed">{t("seoQualityText2")}</p>
              </div>
            </div>

            {/* Why Choose Us */}
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold mb-4 text-white">{t("seoWhyChooseTitle")}</h3>
              <p className="text-gray-300 text-lg leading-relaxed max-w-3xl mx-auto">{t("seoWhyChooseText")}</p>
            </div>
          </div>
        </section>
      </main>

      {/* Dynograph Lightbox */}
      <AnimatePresence>
        {showDynograph && dynographUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setShowDynograph(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-5xl w-full"
            >
              <button
                onClick={() => setShowDynograph(false)}
                className="absolute -top-12 right-0 text-white hover:text-primary transition-colors"
              >
                <X className="h-8 w-8" />
              </button>
              <img 
                src={dynographUrl} 
                alt={`${make} ${model} ${engineName} Dyno Graph`}
                className="w-full h-auto rounded-xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LandingLayout>
  );
}
