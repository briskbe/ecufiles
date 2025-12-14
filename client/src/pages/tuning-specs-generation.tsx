import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  ChevronRight,
  ArrowRight,
  Zap,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, Language } from "@/lib/i18n";
import { getCarLogoUrl } from "@/lib/car-logos";
import { CHIPTUNING_PATH_TRANSLATIONS } from "@/lib/url-helpers";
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
  make_id: number;
}

interface DynoGeneration {
  id: number;
  name: string;
  urlname: string;
  model_id: number;
  year_begin?: number;
  year_end?: number;
}

interface DynoEngine {
  id: number;
  name: string;
  urlname: string;
  generation_id: number;
  hp_original?: number;
  nm_original?: number;
  hp_stage1?: number;
  nm_stage1?: number;
  hp_stage2?: number;
  nm_stage2?: number;
  ecu?: string;
  fuel_type?: string;
}

export default function TuningSpecsGeneration() {
  const params = useParams<{ make: string; model: string; generation: string }>();
  const [location, setLocation] = useLocation();
  const { t, language, setLanguage } = useI18n();
  
  const makeSlug = params.make || "";
  const modelSlug = params.model || "";
  const generationSlug = params.generation || "";
  
  const decodedMake = decodeURIComponent(makeSlug);
  const decodedModel = decodeURIComponent(modelSlug);
  const decodedGeneration = decodeURIComponent(generationSlug);

  // Detect language from URL path
  useEffect(() => {
    const pathParts = location.split('/');
    const langCodes = ['de', 'nl', 'fr', 'tr', 'bs', 'sr'];
    if (pathParts[1] && langCodes.includes(pathParts[1])) {
      setLanguage(pathParts[1] as Language);
    } else {
      setLanguage('en');
    }
  }, [location, setLanguage]);

  // Fetch all makes to find the current one
  const { data: makes = [] } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const selectedMake = makes.find(
    (m) => m.urlname.toLowerCase() === decodedMake.toLowerCase()
  );

  // Fetch models for the selected make
  const { data: models = [] } = useQuery<DynoModel[]>({
    queryKey: ["/api/dyno/makes", selectedMake?.id, "models"],
    queryFn: async () => {
      if (!selectedMake?.id) return [];
      const res = await fetch(`/api/dyno/makes/${selectedMake.id}/models`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedMake?.id,
  });

  const selectedModel = models.find(
    (m) => m.urlname.toLowerCase() === decodedModel.toLowerCase()
  );

  // Fetch generations for the selected model
  const { data: generations = [] } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", selectedModel?.id, "generations"],
    queryFn: async () => {
      if (!selectedModel?.id) return [];
      const res = await fetch(`/api/dyno/models/${selectedModel.id}/generations`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedModel?.id,
  });

  const selectedGeneration = generations.find(
    (g) => g.urlname.toLowerCase() === decodedGeneration.toLowerCase()
  );

  // Fetch engines for the selected generation
  const { data: engines = [], isLoading: enginesLoading } = useQuery<DynoEngine[]>({
    queryKey: ["/api/dyno/generations", selectedGeneration?.id, "engines"],
    queryFn: async () => {
      if (!selectedGeneration?.id) return [];
      const res = await fetch(`/api/dyno/generations/${selectedGeneration.id}/engines`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedGeneration?.id,
  });

  // Build URLs with language prefix
  const buildEngineUrl = (engineUrlname: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
    const genUrl = selectedGeneration?.urlname || decodedGeneration.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}/${modelUrl}/${genUrl}/${engineUrlname}`;
    return language === "en" ? baseUrl : `/${language}${baseUrl}`;
  };

  const buildModelUrl = (lang?: string) => {
    const langCode = lang || language;
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}/${modelUrl}`;
    return langCode === "en" ? baseUrl : `/${langCode}${baseUrl}`;
  };

  const buildBrandUrl = (lang?: string) => {
    const langCode = lang || language;
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}`;
    return langCode === "en" ? baseUrl : `/${langCode}${baseUrl}`;
  };

  const buildGenerationUrl = (lang: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[lang] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
    const genUrl = selectedGeneration?.urlname || decodedGeneration.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}/${modelUrl}/${genUrl}`;
    return lang === "en" ? baseUrl : `/${lang}${baseUrl}`;
  };

  const handleLanguageChange = useCallback((langCode: string) => {
    setLocation(buildGenerationUrl(langCode));
  }, [selectedMake, selectedModel, selectedGeneration, decodedMake, decodedModel, decodedGeneration]);

  // Format generation name with years
  const formatGenerationName = () => {
    if (!selectedGeneration) return decodedGeneration;
    const yearStart = selectedGeneration.year_begin || '';
    const yearEnd = selectedGeneration.year_end ? selectedGeneration.year_end : '->';
    if (yearStart) {
      return `${selectedGeneration.name} - ${yearStart} - ${yearEnd}`;
    }
    return selectedGeneration.name;
  };

  // Update page title for SEO
  useEffect(() => {
    const makeName = selectedMake?.name || decodedMake;
    const modelName = selectedModel?.name || decodedModel;
    const genName = formatGenerationName();
    document.title = `${makeName} ${modelName} ${genName} Chiptuning | HP Chiptuningfiles`;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `Professional chiptuning files for ${makeName} ${modelName} ${genName}. ${engines.length} engines available. Stage 1 & Stage 2 ECU remapping.`);
    }
  }, [selectedMake, selectedModel, selectedGeneration, decodedMake, decodedModel, engines.length]);

  const makeName = selectedMake?.name || decodedMake;
  const modelName = selectedModel?.name || decodedModel;
  const generationName = formatGenerationName();

  const BASE_URL = "https://hp-chiptuningfiles.com";
  const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
  const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
  const genUrl = selectedGeneration?.urlname || decodedGeneration.toLowerCase();
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const langPrefix = language === "en" ? "" : `/${language}`;
  const generationBreadcrumbs = [
    { name: "Home", url: BASE_URL },
    { name: `${makeName} Chiptuning`, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeUrl}` },
    { name: modelName, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeUrl}/${modelUrl}` },
    { name: generationName, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeUrl}/${modelUrl}/${genUrl}` },
  ];

  const brandLogoUrl = selectedMake?.logo?.big || selectedMake?.logo?.preview || "/og-image.png";
  
  return (
    <LandingLayout showTopBar={true} onLanguageChange={handleLanguageChange}>
      {/* SEO: PageSEO with brand logo */}
      <PageSEO
        title={`${makeName} ${modelName} ${generationName} Chiptuning | HP Chiptuningfiles`}
        description={`Professional ${makeName} ${modelName} ${generationName} chiptuning files. ${engines.length} engine variants. Stage 1 & Stage 2 ECU remapping.`}
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeUrl}/${modelUrl}/${genUrl}`}
        currentLang={language}
        ogImage={brandLogoUrl}
        ogType="product"
      />
      {/* SEO: Hreflang and Canonical tags */}
      <SEOHead 
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeUrl}/${modelUrl}/${genUrl}`}
        currentLang={language}
        makeSlug={makeUrl}
        modelSlug={modelUrl}
        generationSlug={genUrl}
      />
      
      {/* SEO: Breadcrumb Schema */}
      <BreadcrumbSchema items={generationBreadcrumbs} />
      
      {/* SEO Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": `${makeName} ${modelName} ${generationName} Chiptuning`,
          "description": `Professional ECU remapping and chiptuning services for ${makeName} ${modelName} ${generationName}. ${engines.length} engine variants available.`,
          "brand": {
            "@type": "Brand",
            "name": "HP Chiptuningfiles"
          },
          "category": "Automotive Tuning Services"
        })
      }} />
      
      {/* SEO: Review Schema */}
      <ReviewSchema 
        reviews={DEFAULT_REVIEWS} 
        itemReviewed={{ type: "Product", name: `${makeName} ${modelName} ${generationName} Chiptuning` }} 
      />

      {/* Main Content */}
      <section className="relative pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <TuningBreadcrumb items={[
            { label: `${makeName} Chiptuning`, href: buildBrandUrl() },
            { label: modelName, href: buildModelUrl() },
            { label: generationName }
          ]} />

          {/* Engines Section */}
          <div className="mb-12">
            <h1 className="text-2xl font-bold mb-6 text-white">
              {makeName} {t("motors")}
            </h1>
            
            {enginesLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : engines.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {engines.map((engine, index) => (
                  <motion.div
                    key={engine.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={buildEngineUrl(engine.urlname)} className="group block" data-testid={`engine-card-${engine.id}`}>
                      <div className="relative p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-primary/10 border border-primary/30 hover:border-primary transition-all duration-300 hover:shadow-lg hover:shadow-primary/20">
                        <div className="text-center text-white font-medium group-hover:text-primary transition-colors">
                          {engine.name}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                {t("noEnginesFound")}
              </div>
            )}
          </div>

          {/* Generation Info Section */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Left: Description */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold mb-6 text-white">
                {makeName} {modelName} ({generationName})
              </h2>
              <div className="prose prose-invert prose-lg max-w-none text-gray-300 space-y-4">
                <p>
                  {t("genPageLeading")} {makeName} {modelName} ({generationName}) {t("genPageTuningFiles")}. 
                  {t("genPageDevelopment")} {makeName} {modelName} ({generationName}) {t("genPageResult")}
                </p>
                <p>
                  {t("genPageMany")} {makeName} {modelName} ({generationName}) {t("genPageBestResult")} {makeName} {modelName} ({generationName}) {t("genPageDeliver")}
                </p>
              </div>
              
              {/* Benefits List */}
              <ul className="mt-8 space-y-3">
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{t("genPageBenefit1")}</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{t("genPageBenefit2")}</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{t("genPageBenefit3")}</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{t("genPageBenefit4")}</span>
                </li>
              </ul>
            </div>

            {/* Right: Brand Logo */}
            <div className="flex justify-center lg:justify-end">
              <div className="w-48 h-48 lg:w-64 lg:h-64 rounded-2xl bg-white/95 border border-gray-200 flex items-center justify-center p-6 shadow-xl">
                <img
                  src={selectedMake?.logo?.big || selectedMake?.logo?.preview || getCarLogoUrl(makeName)}
                  alt={`${makeName} logo`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = getCarLogoUrl(makeName);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link href={buildModelUrl()}>
              <Button 
                variant="outline" 
                className="border-primary/50 text-primary hover:bg-primary/10 px-8 py-6"
              >
                {makeName} {modelName}
              </Button>
            </Link>
            <Link href={buildBrandUrl()}>
              <Button 
                variant="outline" 
                className="border-primary/50 text-primary hover:bg-primary/10 px-8 py-6"
              >
                {makeName}
              </Button>
            </Link>
            <Link href="/">
              <Button 
                variant="outline" 
                className="border-primary/50 text-primary hover:bg-primary/10 px-8 py-6"
              >
                {t("overview") || "Overview"}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
}
