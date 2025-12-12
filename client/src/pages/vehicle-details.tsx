import { useEffect, useState, useMemo } from "react";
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

  const dynographUrl = useMemo(() => {
    if (!selectedEngine?.dynograph) return null;
    if (typeof selectedEngine.dynograph === 'string') return selectedEngine.dynograph;
    return selectedEngine.dynograph.big || selectedEngine.dynograph.preview || null;
  }, [selectedEngine]);

  const readMethods = useMemo(() => 
    selectedEngine?.read_methods?.map(m => m.name) || [],
    [selectedEngine]
  );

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
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": `${make} ${model} ${engineName} Chiptuning File`,
      "description": `Professional ECU tuning file for ${make} ${model} ${generation}. Original: ${originalHp}HP / ${originalNm}Nm. Stage 1: ${stage1Hp}HP / ${stage1Nm}Nm.`,
      "brand": {
        "@type": "Brand",
        "name": "HP Chiptuningfiles"
      },
      "category": "Automotive ECU Tuning",
      "offers": {
        "@type": "Offer",
        "priceCurrency": "EUR",
        "availability": "https://schema.org/InStock"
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

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* JSON-LD Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}

      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
        <FloatingParticles />
      </div>

      {/* Top Utility Bar */}
      <header className="relative z-50 bg-black/50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end gap-4 sm:gap-6 h-10 text-sm">
            <span className="hidden sm:inline text-gray-400">{t("websiteForTuners")}</span>
            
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
              <AnimatePresence>
                {isLangOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-full mt-2 bg-black/90 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl z-50 min-w-[150px] overflow-hidden"
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLangOpen(false);
                          // Navigate to the language-prefixed URL
                          if (isComplete) {
                            setLocation(buildLangUrl(lang.code));
                          }
                        }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-white/10 transition-colors text-left"
                        data-testid={`button-lang-${lang.code}`}
                      >
                        <img src={`https://flagcdn.com/24x18/${lang.flag}.png`} alt={lang.name} className="h-4 w-5 object-cover rounded-sm" />
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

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
                <motion.span 
                  className="h-2 w-2 rounded-full bg-green-400"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-xs">{t("online")}</span>
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Navigation */}
      <nav className="relative z-40 bg-black/50 backdrop-blur-xl border-b border-white/10" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center" data-testid="link-logo">
              <img src={logoUrl} alt="HP Chiptuningfiles" className="h-[15px] sm:h-[20px]" />
            </Link>

            <div className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-medium relative group"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                </Link>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <Link href="/auth">
                <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                  {t("signIn")}
                </Button>
              </Link>
              <Link href="/auth?register=true">
                <Button className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold px-6">
                  {t("registerNow")}
                </Button>
              </Link>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      <main>
        {/* Breadcrumb Navigation - SEO */}
        <nav className="relative z-10 py-4" aria-label="Breadcrumb">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ol className="flex items-center gap-2 text-sm text-gray-400 flex-wrap" itemScope itemType="https://schema.org/BreadcrumbList">
              <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                <Link href="/" className="flex items-center gap-1 hover:text-primary transition-colors">
                  <Home className="h-4 w-4" />
                  <span itemProp="name">{t("home")}</span>
                </Link>
                <meta itemProp="position" content="1" />
              </li>
              <ChevronRight className="h-4 w-4" />
              <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                <Link href={buildLangUrl(language).split('/').slice(0, -3).join('/') || `/${CHIPTUNING_PATH_TRANSLATIONS[language] || 'chiptuning-files'}/${makeSlug}`} className="hover:text-primary transition-colors">
                  <span itemProp="name">{make}</span>
                </Link>
                <meta itemProp="position" content="2" />
              </li>
              <ChevronRight className="h-4 w-4" />
              <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                <span itemProp="name" className="text-white">{model}</span>
                <meta itemProp="position" content="3" />
              </li>
            </ol>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-4 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              {/* Left: Vehicle Info */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Brand Logo */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-primary/40 to-orange-500/40 rounded-xl blur-lg" />
                    <div className="relative h-20 w-20 bg-white rounded-xl flex items-center justify-center p-3">
                      <img 
                        src={selectedMake?.logo?.thumb || getCarLogoUrl(make)} 
                        alt={`${make} logo`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-primary font-semibold">{t("chiptuning")}</span>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white">
                      {make} <span className="text-primary">{model}</span>
                    </h1>
                  </div>
                </div>

                {/* Generation & Engine Badge */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm">
                    <Gauge className="h-4 w-4 text-primary" />
                    {generation}
                  </span>
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm">
                    <Zap className="h-4 w-4 text-primary" />
                    {engineName}
                  </span>
                  {isTurbo && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-orange-500/20 border border-primary/40 rounded-full text-sm text-primary font-medium">
                      <Activity className="h-4 w-4" />
                      {t("turbocharged")}
                    </span>
                  )}
                </div>

                {/* Original Power Display */}
                {originalHp && (
                  <div className="relative mb-8">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-2xl blur-xl" />
                    <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
                      <p className="text-sm text-gray-400 mb-2">{t("originalPower")}</p>
                      <div className="flex items-baseline gap-4">
                        <div>
                          <span className="text-5xl font-black text-white">
                            <AnimatedNumber value={originalHp} />
                          </span>
                          <span className="text-xl text-gray-400 ml-2">HP</span>
                        </div>
                        {originalNm && (
                          <div className="text-gray-500">
                            <span className="text-3xl font-bold"><AnimatedNumber value={originalNm} /></span>
                            <span className="text-lg ml-1">Nm</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* CTA Button */}
                <Link href="/auth?register=true">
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

                      <Link href="/auth?register=true">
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
                <Link href="/auth?register=true">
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
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-black/80 backdrop-blur-xl border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} HP Chiptuningfiles. {t("allRightsReserved")}</p>
        </div>
      </footer>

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
    </div>
  );
}
