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

export default function TuningSpecsModel() {
  const params = useParams<{ make: string; model: string }>();
  const [location, setLocation] = useLocation();
  const { t, language, setLanguage } = useI18n();
  
  const makeSlug = params.make || "";
  const modelSlug = params.model || "";
  
  // Decode URL-encoded parameters
  const decodedMake = decodeURIComponent(makeSlug);
  const decodedModel = decodeURIComponent(modelSlug);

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

  // Find the selected make by urlname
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

  // Find the selected model by urlname
  const selectedModel = models.find(
    (m) => m.urlname.toLowerCase() === decodedModel.toLowerCase()
  );

  // Fetch generations for the selected model
  const { data: generations = [], isLoading: generationsLoading } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", selectedModel?.id, "generations"],
    queryFn: async () => {
      if (!selectedModel?.id) return [];
      const res = await fetch(`/api/dyno/models/${selectedModel.id}/generations`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedModel?.id,
  });

  // Build URLs with language prefix
  const buildUrl = (genUrlname: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}/${modelUrl}/${genUrlname}`;
    return language === "en" ? baseUrl : `/${language}${baseUrl}`;
  };

  const buildBrandUrl = (lang?: string) => {
    const langCode = lang || language;
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}`;
    return langCode === "en" ? baseUrl : `/${langCode}${baseUrl}`;
  };

  const buildModelUrl = (lang: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[lang] || CHIPTUNING_PATH_TRANSLATIONS.en;
    const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
    const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
    const baseUrl = `/${pathSegment}/${makeUrl}/${modelUrl}`;
    return lang === "en" ? baseUrl : `/${lang}${baseUrl}`;
  };

  const handleLanguageChange = useCallback((langCode: string) => {
    setLocation(buildModelUrl(langCode));
  }, [selectedMake, selectedModel, decodedMake, decodedModel]);

  // Format generation name with years
  const formatGenerationName = (gen: DynoGeneration) => {
    const yearStart = gen.year_begin || '';
    const yearEnd = gen.year_end ? gen.year_end : '->';
    if (yearStart) {
      return `${gen.name} - ${yearStart} - ${yearEnd}`;
    }
    return gen.name;
  };

  // Update page title for SEO
  useEffect(() => {
    const makeName = selectedMake?.name || decodedMake;
    const modelName = selectedModel?.name || decodedModel;
    document.title = `${makeName} ${modelName} Chiptuning | HP Chiptuningfiles`;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `Professional chiptuning files for ${makeName} ${modelName}. Stage 1 & Stage 2 ECU remapping for ${generations.length} generations. Fast delivery, expert support.`);
    }
  }, [selectedMake, selectedModel, decodedMake, decodedModel, generations.length]);

  const makeName = selectedMake?.name || decodedMake;
  const modelName = selectedModel?.name || decodedModel;

  const BASE_URL = "https://hp-chiptuningfiles.com";
  const makeUrl = selectedMake?.urlname || decodedMake.toLowerCase();
  const modelUrl = selectedModel?.urlname || decodedModel.toLowerCase();
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const langPrefix = language === "en" ? "" : `/${language}`;
  const modelBreadcrumbs = [
    { name: "Home", url: BASE_URL },
    { name: `${makeName} Chiptuning`, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeUrl}` },
    { name: modelName, url: `${BASE_URL}${langPrefix}/${pathSegment}/${makeUrl}/${modelUrl}` },
  ];

  const brandLogoUrl = selectedMake?.logo?.big || selectedMake?.logo?.preview || "/og-image.png";
  
  return (
    <LandingLayout showTopBar={true} onLanguageChange={handleLanguageChange}>
      {/* SEO: PageSEO with brand logo */}
      <PageSEO
        title={`${makeName} ${modelName} Chiptuning | Stage 1 & Stage 2 ECU Tuning | HP Chiptuningfiles`}
        description={`Professional ${makeName} ${modelName} chiptuning files. Stage 1 & Stage 2 ECU remapping for ${generations.length} generations. Fast delivery, expert support.`}
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeUrl}/${modelUrl}`}
        currentLang={language}
        ogImage={brandLogoUrl}
        ogType="product"
      />
      {/* SEO: Hreflang and Canonical tags */}
      <SEOHead 
        currentPath={`/${CHIPTUNING_PATH_TRANSLATIONS[language]}/${makeUrl}/${modelUrl}`}
        currentLang={language}
        makeSlug={makeUrl}
        modelSlug={modelUrl}
      />
      
      {/* SEO: Breadcrumb Schema */}
      <BreadcrumbSchema items={modelBreadcrumbs} />
      
      {/* SEO Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": `${makeName} ${modelName} Chiptuning`,
          "description": `Professional ECU remapping and chiptuning services for ${makeName} ${modelName}. Stage 1 and Stage 2 tuning available.`,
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
        itemReviewed={{ type: "Product", name: `${makeName} ${modelName} Chiptuning` }} 
      />

      {/* Main Content */}
      <section className="relative pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <TuningBreadcrumb items={[
            { label: `${makeName} Chiptuning`, href: buildBrandUrl() },
            { label: modelName }
          ]} />

          {/* Generations Section */}
          <div className="mb-12">
            <h1 className="text-2xl font-bold mb-6 text-white">
              {makeName} {t("generations")}
            </h1>
            
            {generationsLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : generations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {generations.map((gen, index) => (
                  <motion.div
                    key={gen.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={buildUrl(gen.urlname)} className="group block">
                      <div className="relative p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-primary/10 border border-primary/30 hover:border-primary transition-all duration-300 hover:shadow-lg hover:shadow-primary/20">
                        <div className="text-center text-white font-medium group-hover:text-primary transition-colors">
                          {formatGenerationName(gen)}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                {t("noGenerationsFound")}
              </div>
            )}
          </div>

          {/* Model Info Section */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Left: Description */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold mb-6 text-white">
                {makeName} {modelName}
              </h2>
              <div className="prose prose-invert prose-lg max-w-none text-gray-300 space-y-4">
                <p>
                  {t("modelPageLeading")} {makeName} {modelName} {t("modelPageTuningFiles")}. 
                  {t("modelPageDevelopment")} {makeName} {modelName} {t("modelPageResult")}
                </p>
                <p>
                  {t("modelPageMany")} {makeName} {modelName} {t("modelPageBestResult")} {makeName} {modelName} {t("modelPageDeliver")}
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
