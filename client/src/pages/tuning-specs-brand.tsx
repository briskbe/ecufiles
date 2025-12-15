import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  ChevronRight, 
  ChevronDown,
  Globe,
  Menu,
  X,
  Car,
  Zap,
  Gauge,
  Settings,
  ArrowRight,
  Star,
  Shield,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, LANGUAGES, Language } from "@/lib/i18n";
import { getCarLogoUrl } from "@/lib/car-logos";
import logoUrl from "@assets/Group_16_1765310783985.png";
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
import { CHIPTUNING_PATH_TRANSLATIONS } from "@/lib/url-helpers";
import LandingLayout from "@/components/layout/LandingLayout";
import { TuningBreadcrumb } from "@/components/TuningBreadcrumb";
import { PageSEO, SEOHead, BreadcrumbSchema, ReviewSchema, DEFAULT_REVIEWS } from "@/components/SEOHead";

// ModelCard component that fetches generations count for each model
function ModelCard({ model, makeUrlname, language }: { model: DynoModel; makeUrlname: string; language: string }) {
  const { data: generations = [] } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", model.id, "generations"],
    queryFn: async () => {
      const res = await fetch(`/api/dyno/models/${model.id}/generations`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Build URL with language prefix and translated path
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const baseUrl = `/${pathSegment}/${makeUrlname}/${model.urlname}`;
  const url = language === "en" ? baseUrl : `/${language}${baseUrl}`;

  return (
    <Link href={url} className="group block">
      <div className="relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-sm border border-white/10 hover:border-primary/50 transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute top-0 left-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary to-transparent" />
          <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-primary to-transparent" />
        </div>
        <div className="relative z-10">
          <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors mb-2 truncate">
            {model.name}
          </h3>
          <div className="flex flex-wrap gap-2 text-xs text-gray-400">
            <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
              {generations.length} gen
            </span>
          </div>
        </div>
        <ArrowRight className="absolute bottom-4 right-4 w-5 h-5 text-gray-600 group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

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
  make_id: number;
}

interface DynoGeneration {
  id: number;
  name: string;
  urlname: string;
  model_id: number;
}

interface DynoEngine {
  id: number;
  name: string;
  urlname: string;
  generation_id: number;
  ecu?: string;
  hp_original?: number;
  nm_original?: number;
  hp_stage1?: number;
  nm_stage1?: number;
  hp_stage2?: number;
  nm_stage2?: number;
}

const VALID_LANG_CODES = ["en", "de", "nl", "fr", "tr", "bs", "sr"];

export default function TuningSpecsBrand() {
  const { make } = useParams<{ make: string }>();
  const decodedMake = decodeURIComponent(make || "");
  const { t, language, setLanguage } = useI18n();
  const [, setLocation] = useLocation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  
  // Try to detect language from URL path
  const [location] = useLocation();
  useEffect(() => {
    const pathParts = location.split('/').filter(Boolean);
    if (pathParts.length > 0 && VALID_LANG_CODES.includes(pathParts[0]) && pathParts[0] !== language) {
      setLanguage(pathParts[0] as any);
    }
  }, [location, language, setLanguage]);
  
  // Helper to build brand URL with language prefix
  const buildBrandUrl = (langCode: string, makeUrlname: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const basePath = `/${pathSegment}/${makeUrlname}`;
    return langCode === "en" ? basePath : `/${langCode}${basePath}`;
  };

  // Fetch all makes from Dyno API
  const { data: dynoMakes = [] } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch makes");
      return res.json();
    },
  });

  // Find the make by name or urlname
  const selectedMake = dynoMakes.find(
    m => m.name.toLowerCase() === decodedMake.toLowerCase() || m.urlname === decodedMake.toLowerCase()
  );

  // Fetch models for this make
  const { data: dynoModels = [], isLoading: modelsLoading } = useQuery<DynoModel[]>({
    queryKey: ["/api/dyno/makes", selectedMake?.id, "models"],
    queryFn: async () => {
      if (!selectedMake?.id) return [];
      const res = await fetch(`/api/dyno/makes/${selectedMake.id}/models`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch models");
      return res.json();
    },
    enabled: !!selectedMake?.id,
  });

  // Fetch stats (generations and engines count) for this make
  const { data: makeStats } = useQuery<{ totalGenerations: number; totalEngines: number }>({
    queryKey: ["/api/dyno/makes", selectedMake?.id, "stats"],
    queryFn: async () => {
      if (!selectedMake?.id || dynoModels.length === 0) return { totalGenerations: 0, totalEngines: 0 };
      
      let totalGenerations = 0;
      let totalEngines = 0;
      
      // Fetch generations for all models in parallel
      const generationsPromises = dynoModels.map(async (model) => {
        const res = await fetch(`/api/dyno/models/${model.id}/generations`, { credentials: "include" });
        if (!res.ok) return [];
        return res.json() as Promise<DynoGeneration[]>;
      });
      
      const allGenerations = await Promise.all(generationsPromises);
      const flatGenerations = allGenerations.flat();
      totalGenerations = flatGenerations.length;
      
      // Fetch engines for all generations in parallel (batch in chunks to avoid too many requests)
      const enginePromises = flatGenerations.map(async (gen) => {
        const res = await fetch(`/api/dyno/generations/${gen.id}/engines`, { credentials: "include" });
        if (!res.ok) return [];
        return res.json() as Promise<DynoEngine[]>;
      });
      
      const allEngines = await Promise.all(enginePromises);
      totalEngines = allEngines.flat().length;
      
      return { totalGenerations, totalEngines };
    },
    enabled: !!selectedMake?.id && dynoModels.length > 0,
  });

  const isLoading = !selectedMake && dynoMakes.length === 0;
  const totalModels = dynoModels.length;
  const totalGenerations = makeStats?.totalGenerations || 0;
  const totalEngines = makeStats?.totalEngines || 0;

  // Handle language change - navigate to translated URL
  const handleLanguageChange = useCallback((langCode: string) => {
    if (selectedMake) {
      setLocation(buildBrandUrl(langCode, selectedMake.urlname));
    }
  }, [selectedMake, setLocation]);

  useEffect(() => {
    document.title = `${decodedMake} Chiptuning | Stage 1 & Stage 2 ECU Remapping | HP Chiptuningfiles`;
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 
        `Professional ${decodedMake} chiptuning services. Stage 1 & Stage 2 ECU remapping for ${totalModels}+ ${decodedMake} models. Increase horsepower, torque & fuel efficiency. Fast delivery, expert tuning engineers.`
      );
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = `Professional ${decodedMake} chiptuning services. Stage 1 & Stage 2 ECU remapping for ${totalModels}+ ${decodedMake} models. Increase horsepower, torque & fuel efficiency. Fast delivery, expert tuning engineers.`;
      document.head.appendChild(meta);
    }

    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', 
        `${decodedMake} chiptuning, ${decodedMake} ECU tuning, ${decodedMake} stage 1, ${decodedMake} stage 2, ${decodedMake} remap, ${decodedMake} performance tuning, ${decodedMake} power upgrade, ${decodedMake} tuning file, ${decodedMake} engine tuning`
      );
    } else {
      const meta = document.createElement('meta');
      meta.name = 'keywords';
      meta.content = `${decodedMake} chiptuning, ${decodedMake} ECU tuning, ${decodedMake} stage 1, ${decodedMake} stage 2, ${decodedMake} remap, ${decodedMake} performance tuning, ${decodedMake} power upgrade, ${decodedMake} tuning file, ${decodedMake} engine tuning`;
      document.head.appendChild(meta);
    }

    const canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    const canonicalPath = buildBrandUrl("en", selectedMake?.urlname || decodedMake.toLowerCase());
    if (canonicalLink) {
      canonicalLink.href = `${window.location.origin}${canonicalPath}`;
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = `${window.location.origin}${canonicalPath}`;
      document.head.appendChild(link);
    }

    return () => {
      document.title = 'HP Chiptuningfiles - Professional Chiptuning File Service';
    };
  }, [decodedMake, totalModels]);

  if (isLoading) {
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

  const BASE_URL = "https://hp-chiptuningfiles.com";
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const langPrefix = language === "en" ? "" : `/${language}`;
  const brandBreadcrumbs = [
    { name: "Home", url: BASE_URL },
    { name: `${decodedMake} Chiptuning`, url: `${BASE_URL}${langPrefix}/${pathSegment}/${selectedMake?.urlname || decodedMake.toLowerCase()}` },
  ];

  const brandLogoUrl = selectedMake?.logo?.big || selectedMake?.logo?.preview || "/og-image.png";
  
  return (
    <LandingLayout showTopBar={true} onLanguageChange={handleLanguageChange}>
      {/* SEO: PageSEO with brand logo */}
      <PageSEO
        title={`${decodedMake} Chiptuning | Stage 1 & Stage 2 ECU Tuning | HP Chiptuningfiles`}
        description={`Professional ${decodedMake} chiptuning files. Stage 1 & Stage 2 ECU remapping for ${totalModels} models. Fast delivery, expert support, 30-day guarantee.`}
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${selectedMake?.urlname || decodedMake.toLowerCase()}`}
        currentLang={language}
        ogImage={brandLogoUrl}
        ogType="product"
      />
      {/* SEO: Hreflang and Canonical tags */}
      <SEOHead 
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${selectedMake?.urlname || decodedMake.toLowerCase()}`}
        currentLang={language}
        makeSlug={selectedMake?.urlname || decodedMake.toLowerCase()}
      />
      
      {/* SEO: Breadcrumb Schema */}
      <BreadcrumbSchema items={brandBreadcrumbs} />
      
      {/* SEO Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": `${decodedMake} Chiptuning Services`,
          "description": `Professional ECU remapping and chiptuning services for ${decodedMake} vehicles. Stage 1 and Stage 2 tuning available for ${totalModels} models.`,
          "brand": {
            "@type": "Brand",
            "name": "HP Chiptuningfiles"
          },
          "category": "Automotive Tuning Services",
          "offers": {
            "@type": "AggregateOffer",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "1250"
          }
        })
      }} />
      
      {/* SEO: Review Schema */}
      <ReviewSchema 
        reviews={DEFAULT_REVIEWS} 
        itemReviewed={{ type: "Product", name: `${decodedMake} Chiptuning Services` }} 
      />

      {/* Hero Section */}
      <section className="relative pt-8 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(212, 175, 55, 0.3) 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <TuningBreadcrumb items={[
            { label: `${decodedMake} Chiptuning` }
          ]} />
          
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
            {/* Brand Logo */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              <div className="w-40 h-40 lg:w-56 lg:h-56 rounded-3xl bg-white/95 backdrop-blur-sm border border-gray-200 flex items-center justify-center p-6 shadow-2xl shadow-primary/20">
                <img
                  src={getCarLogoUrl(decodedMake)}
                  alt={`${decodedMake} logo`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-gradient-to-br from-primary to-yellow-600 rounded-2xl flex items-center justify-center shadow-xl">
                <Zap className="w-8 h-8 text-black" />
              </div>
            </motion.div>
            
            {/* Hero Content */}
            <div className="flex-1 text-center lg:text-left">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4"
              >
                <span className="bg-gradient-to-r from-primary via-yellow-400 to-primary bg-clip-text text-transparent">
                  {decodedMake}
                </span>
                {' '}Chiptuning
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl text-gray-400 mb-8 max-w-2xl"
              >
                {t("brandPageHeroDesc")} {decodedMake} {t("brandPageHeroDesc2")}
              </motion.p>
              
              {/* Stats */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 gap-4 mb-8"
              >
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-3xl font-bold text-primary">{totalModels}+</div>
                  <div className="text-sm text-gray-400">{t("brandPageModels")}</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-3xl font-bold text-blue-400">{totalGenerations}+</div>
                  <div className="text-sm text-gray-400">{t("brandPageGenerations")}</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-3xl font-bold text-emerald-400">{totalEngines}+</div>
                  <div className="text-sm text-gray-400">{t("brandPageEngines")}</div>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap gap-4 justify-center lg:justify-start"
              >
                <Link href="/auth?register=true">
                  <Button className="bg-gradient-to-r from-primary to-yellow-600 text-black font-semibold px-8 py-6 text-lg hover:scale-105 transition-transform">
                    {t("brandPageGetStarted")}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* SEO Content Section */}
      <section className="py-16 bg-gradient-to-b from-transparent via-gray-900/50 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-center">
              {t("brandPageWhyChoose")} {decodedMake} {t("brandPageChiptuning")}?
            </h2>
            <div className="prose prose-invert prose-lg max-w-none text-gray-300">
              <p>
                {t("brandPageTrustedPartner")} <strong>{decodedMake} {t("brandPageEcuRemapping")}</strong> {t("brandPageAndChiptuning")}
              </p>
              <p>
                {t("brandPageStage1Tuning")} {decodedMake} {t("brandPageStage1Desc")} <strong>{decodedMake} {t("brandPageStage2Tuning")}</strong> {t("brandPageStage2Desc")}
              </p>
            </div>
            
            {/* Benefits Grid */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 hover:border-primary/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t("brandPageIncreasedPower")}</h3>
                <p className="text-gray-400">{t("brandPageIncreasedPowerDesc")} {decodedMake} {t("brandPageTuningFiles")}</p>
              </div>
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 hover:border-blue-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4">
                  <Gauge className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t("brandPageBetterFuel")}</h3>
                <p className="text-gray-400">{t("brandPageBetterFuelDesc")} {decodedMake}{t("brandPageFuelEfficiency")}</p>
              </div>
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 hover:border-emerald-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t("brandPageFastDelivery")}</h3>
                <p className="text-gray-400">{t("brandPageFastDeliveryDesc")} {decodedMake} {t("brandPageTuningFileIn")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Models Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-2 text-center">
            {t("brandPageAvailableModels")} {decodedMake} {t("brandPageModelsTitle")}
          </h2>
          <p className="text-gray-400 text-center mb-12">
            {t("brandPageSelectModel")} {decodedMake} {t("brandPageSelectModelDesc")}
          </p>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {modelsLoading ? (
              <div className="col-span-full flex justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : dynoModels.map((model, index) => {
              return (
                <motion.div
                  key={model.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <ModelCard 
                    model={model} 
                    makeUrlname={selectedMake?.urlname || decodedMake.toLowerCase()} 
                    language={language}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-gradient-to-b from-transparent to-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">23+</div>
              <div className="text-gray-400">Years Experience</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400 mb-2">50k+</div>
              <div className="text-gray-400">Tuning Files Delivered</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-emerald-400 mb-2">4.9/5</div>
              <div className="text-gray-400">Customer Rating</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-400 mb-2">24/7</div>
              <div className="text-gray-400">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section for SEO */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Frequently Asked Questions About {decodedMake} Chiptuning
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
              <h3 className="text-xl font-bold mb-3">What is {decodedMake} chiptuning?</h3>
              <p className="text-gray-400">
                {decodedMake} chiptuning is the process of modifying the ECU (Engine Control Unit) software to optimize 
                engine performance. This includes adjusting fuel injection timing, boost pressure, and ignition timing 
                to unlock more power and torque from your {decodedMake} vehicle.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
              <h3 className="text-xl font-bold mb-3">Is chiptuning safe for my {decodedMake}?</h3>
              <p className="text-gray-400">
                Yes, when performed by professionals like HP Chiptuningfiles. Our tuning files are developed within safe 
                parameters for your specific {decodedMake} model and engine. We stay well within the mechanical 
                limits of your vehicle's components.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
              <h3 className="text-xl font-bold mb-3">How much power can I gain from {decodedMake} Stage 1 tuning?</h3>
              <p className="text-gray-400">
                Typical power gains for {decodedMake} Stage 1 tuning range from 15-30% depending on the engine type. 
                Turbocharged and diesel engines typically see the highest gains, while naturally aspirated engines 
                see more modest improvements of 5-15%.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
              <h3 className="text-xl font-bold mb-3">How fast will I receive my {decodedMake} tuning file?</h3>
              <p className="text-gray-400">
                Most {decodedMake} tuning files are delivered within 15-45 minutes during business hours. 
                Complex requests may take longer. Our team of expert engineers works around the clock to 
                ensure fast turnaround times.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-b from-gray-900/50 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Unlock Your {decodedMake}'s Full Potential?
          </h2>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied {decodedMake} owners who have transformed their driving experience with HP Chiptuningfiles.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth?register=true">
              <Button className="bg-gradient-to-r from-primary to-yellow-600 text-black font-semibold px-8 py-6 text-lg hover:scale-105 transition-transform">
                Create Free Account
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg">
                Browse All Brands
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </LandingLayout>
  );
}
