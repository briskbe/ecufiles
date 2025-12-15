import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  ArrowRight,
  Car,
  Truck,
  Tractor,
  Zap,
  Gauge,
  Clock,
  Shield
} from "lucide-react";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { CHIPTUNING_PATH_TRANSLATIONS } from "@/lib/url-helpers";
import LandingLayout from "@/components/layout/LandingLayout";
import { PageSEO, SEOHead, BreadcrumbSchema } from "@/components/SEOHead";

interface DynoMake {
  id: number;
  name: string;
  urlname: string;
  vehicle_type: string;
  logo?: { thumb?: string; preview?: string; big?: string };
}

const VALID_LANG_CODES = ["en", "de", "nl", "fr", "tr", "bs", "sr"];

function BrandCard({ make, language }: { make: DynoMake; language: string }) {
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const baseUrl = `/${pathSegment}/${make.urlname}`;
  const url = language === "en" ? baseUrl : `/${language}${baseUrl}`;

  return (
    <Link href={url} className="group block" data-testid={`brand-card-${make.urlname}`}>
      <div className="relative p-4 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-sm border border-white/10 hover:border-primary/50 transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute top-0 left-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary to-transparent" />
          <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-primary to-transparent" />
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-white/10 p-2 flex items-center justify-center flex-shrink-0">
            {make.logo?.thumb ? (
              <img 
                src={make.logo.thumb} 
                alt={`${make.name} logo`}
                className="w-full h-full object-contain"
              />
            ) : (
              <Car className="w-8 h-8 text-gray-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors truncate">
              {make.name}
            </h3>
            <span className="text-xs text-gray-400 capitalize">{make.vehicle_type}</span>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
        </div>
      </div>
    </Link>
  );
}

export default function TuningSpecsOverview() {
  const { t, language, setLanguage } = useI18n();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("car");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [location] = useLocation();
  useEffect(() => {
    const pathParts = location.split('/').filter(Boolean);
    if (pathParts.length > 0 && VALID_LANG_CODES.includes(pathParts[0]) && pathParts[0] !== language) {
      setLanguage(pathParts[0] as any);
    }
  }, [location, language, setLanguage]);

  const buildOverviewUrl = (langCode: string) => {
    const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[langCode] || CHIPTUNING_PATH_TRANSLATIONS.en;
    return langCode === "en" ? `/${pathSegment}` : `/${langCode}/${pathSegment}`;
  };

  const handleLanguageChange = useCallback((langCode: string) => {
    setLocation(buildOverviewUrl(langCode));
  }, [setLocation]);

  const { data: dynoMakes = [], isLoading } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch makes");
      return res.json();
    },
  });

  const vehicleTypes = Array.from(new Set(dynoMakes.map(m => m.vehicle_type)));
  
  const filteredMakes = dynoMakes.filter(make => {
    const matchesType = make.vehicle_type === activeTab;
    const matchesSearch = searchQuery === "" || 
      make.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case "car": return Car;
      case "truck": return Truck;
      case "agriculture": return Tractor;
      default: return Car;
    }
  };

  const getVehicleLabel = (type: string) => {
    switch (type) {
      case "car": return t("cars") || "Cars";
      case "truck": return t("trucks") || "Trucks";
      case "agriculture": return t("agriculture") || "Agriculture";
      default: return type;
    }
  };

  useEffect(() => {
    document.title = `${t("allBrandsTitle") || "All Brands"} | HP Chiptuningfiles`;
  }, [t]);

  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const langPrefix = language === "en" ? "" : `/${language}`;
  const BASE_URL = "https://hp-chiptuningfiles.com";
  
  const breadcrumbItems = [
    { name: "Home", url: BASE_URL },
    { name: t("allBrandsTitle") || "All Brands", url: `${BASE_URL}${langPrefix}/${pathSegment}` },
  ];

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

  return (
    <LandingLayout showTopBar={true} onLanguageChange={handleLanguageChange}>
      <PageSEO
        title={`${t("allBrandsTitle") || "All Brands"} - Chiptuning Files | HP Chiptuningfiles`}
        description={`Browse all ${dynoMakes.length}+ car, truck and agriculture brands for professional chiptuning files. Stage 1 & Stage 2 ECU remapping. Fast delivery, expert support.`}
        currentPath={`/${pathSegment}`}
        currentLang={language}
        ogType="website"
      />
      <SEOHead 
        currentPath={`/${pathSegment}`}
        currentLang={language}
      />
      <BreadcrumbSchema items={breadcrumbItems} />

      <main className="relative z-10">
        <section className="relative overflow-hidden py-16 sm:py-20">
          <div className="absolute inset-0">
            <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-black" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
          </div>
          
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-sm font-medium mb-4">
                {dynoMakes.length}+ {t("brands") || "Brands"}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
                {t("allBrandsTitle") || "All Brands"}
              </h1>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                {t("allBrandsDescription") || "Browse our complete database of chiptuning files for cars, trucks, and agricultural vehicles."}
              </p>
            </motion.div>

            <div className="flex justify-center mb-8">
              <div className="inline-flex bg-black/40 backdrop-blur-sm rounded-xl p-1.5 border border-white/10">
                {vehicleTypes.map((type) => {
                  const Icon = getVehicleIcon(type);
                  const count = dynoMakes.filter(m => m.vehicle_type === type).length;
                  return (
                    <button
                      key={type}
                      onClick={() => setActiveTab(type)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        activeTab === type
                          ? "bg-primary text-black"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                      data-testid={`tab-${type}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{getVehicleLabel(type)}</span>
                      <span className="text-xs opacity-70">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="max-w-md mx-auto mb-8">
              <input
                type="text"
                placeholder={t("searchBrands") || "Search brands..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
                data-testid="input-search-brands"
              />
            </div>

            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {filteredMakes.map((make, index) => (
                <motion.div
                  key={make.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.02 }}
                >
                  <BrandCard make={make} language={language} />
                </motion.div>
              ))}
            </motion.div>

            {filteredMakes.length === 0 && (
              <div className="text-center py-12">
                <Car className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                <p className="text-gray-400">{t("noBrandsFound") || "No brands found"}</p>
              </div>
            )}
          </div>
        </section>

        <section className="py-16 bg-black/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t("brandPageIncreasedPower") || "More Power"}</h3>
                <p className="text-gray-400 text-sm">{t("upTo30PercentMore") || "Up to 30% more HP & torque"}</p>
              </div>
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 text-center">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  <Gauge className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t("brandPageBetterFuel") || "Better Fuel Economy"}</h3>
                <p className="text-gray-400 text-sm">{t("improvedEfficiency") || "Improved fuel efficiency"}</p>
              </div>
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 text-center">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t("brandPageFastDelivery") || "Fast Delivery"}</h3>
                <p className="text-gray-400 text-sm">{t("deliveryTimeRange") || "30 min - 24h delivery"}</p>
              </div>
              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 text-center">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t("moneyBackGuarantee") || "30-Day Guarantee"}</h3>
                <p className="text-gray-400 text-sm">{t("noRiskPurchase") || "Risk-free purchase"}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </LandingLayout>
  );
}
