import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { getCarLogoUrl } from "@/lib/car-logos";
import { motion, AnimatePresence } from "framer-motion";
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
  CircleDot,
  Cog,
  Sparkles,
  ChevronRight
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";

type VehicleDetailsData = {
  make: string;
  model: string;
  generation: string;
  engine: string;
  ecuTypes: string[];
  originalHp: number | null;
  stage1Hp: number | null;
  stage2Hp: number | null;
  originalNm: number | null;
  stage1Nm: number | null;
  stage2Nm: number | null;
  isTurbo: boolean;
  available: boolean;
  fuelType: string | null;
  cylinderContent: string | null;
  engineEcu: string | null;
  gearboxEcu: string | null;
  compressionRatio: string | null;
  boreStroke: string | null;
  turboType: string | null;
  engineNumber: string | null;
  readMethods: string | null;
  additionalOptions: string | null;
};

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

function CircularGauge({ value, max, label, color, size = 120 }: { value: number; max: number; label: string; color: string; size?: number }) {
  const [progress, setProgress] = useState(0);
  const percentage = (value / max) * 100;
  const circumference = 2 * Math.PI * 45;
  
  useEffect(() => {
    const timer = setTimeout(() => setProgress(percentage), 100);
    return () => clearTimeout(timer);
  }, [percentage]);
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size} viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="8"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={`url(#gradient-${label})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (progress / 100) * circumference }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id={`gradient-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={color} stopOpacity="0.5" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
    </div>
  );
}

function GlowingCard({ children, className = "", delay = 0, glowColor = "rgba(255,193,7,0.3)" }: { children: React.ReactNode; className?: string; delay?: number; glowColor?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ scale: 1.02, y: -5 }}
      className={`relative group ${className}`}
    >
      <div 
        className="absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"
        style={{ background: glowColor }}
      />
      <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden">
        {children}
      </div>
    </motion.div>
  );
}

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/30 rounded-full"
          initial={{ 
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), 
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
  const [activeTab, setActiveTab] = useState<'power' | 'technical' | 'tools'>('power');
  
  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  
  const searchParams = new URLSearchParams(window.location.search);
  const make = searchParams.get("make") || "";
  const model = searchParams.get("model") || "";
  const generation = searchParams.get("generation") || "";
  const engine = searchParams.get("engine") || "";

  const isComplete = make && model && generation && engine;

  const { data: vehicleDetails, isLoading, error } = useQuery<VehicleDetailsData>({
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

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p className="text-red-400 mb-4">{t("errorLoadingVehicle")}</p>
          <Link href="/">
            <Button variant="outline">{t("backToHome")}</Button>
          </Link>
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
      hp: vehicleDetails?.stage1Hp,
      nm: vehicleDetails?.stage1Nm,
      hpGain: vehicleDetails?.stage1Hp && vehicleDetails?.originalHp 
        ? vehicleDetails.stage1Hp - vehicleDetails.originalHp 
        : null,
      nmGain: vehicleDetails?.stage1Nm && vehicleDetails?.originalNm
        ? vehicleDetails.stage1Nm - vehicleDetails.originalNm
        : null,
      color: "#ffc107",
      gradient: "from-yellow-500 to-amber-600",
      glowColor: "rgba(255,193,7,0.4)",
    },
    {
      name: "Stage 2",
      description: t("stage2Desc"),
      hp: vehicleDetails?.stage2Hp,
      nm: vehicleDetails?.stage2Nm,
      hpGain: vehicleDetails?.stage2Hp && vehicleDetails?.originalHp 
        ? vehicleDetails.stage2Hp - vehicleDetails.originalHp 
        : null,
      nmGain: vehicleDetails?.stage2Nm && vehicleDetails?.originalNm
        ? vehicleDetails.stage2Nm - vehicleDetails.originalNm
        : null,
      color: "#f97316",
      gradient: "from-orange-500 to-red-600",
      glowColor: "rgba(249,115,22,0.4)",
    },
    {
      name: t("originalFile"),
      description: t("originalFileDesc"),
      hp: vehicleDetails?.originalHp,
      nm: vehicleDetails?.originalNm,
      hpGain: null,
      nmGain: null,
      color: "#6b7280",
      gradient: "from-gray-500 to-gray-700",
      glowColor: "rgba(107,114,128,0.3)",
    },
  ];

  const technicalSpecs = [
    { icon: Cpu, label: (t as any)("engineEcu") || "Engine ECU", value: vehicleDetails?.engineEcu },
    { icon: Settings, label: (t as any)("gearboxEcu") || "Gearbox ECU", value: vehicleDetails?.gearboxEcu },
    { icon: Fuel, label: t("fuelType"), value: vehicleDetails?.fuelType },
    { icon: Activity, label: (t as any)("turboType") || "Turbo Type", value: vehicleDetails?.turboType },
    { icon: CircleDot, label: (t as any)("cylinderContent") || "Displacement", value: vehicleDetails?.cylinderContent },
    { icon: Gauge, label: (t as any)("compressionRatio") || "Compression", value: vehicleDetails?.compressionRatio },
    { icon: Cog, label: (t as any)("boreStroke") || "Bore x Stroke", value: vehicleDetails?.boreStroke },
    { icon: Cpu, label: (t as any)("engineNumber") || "Engine Code", value: vehicleDetails?.engineNumber },
  ].filter(spec => spec.value);

  const readMethods = vehicleDetails?.readMethods?.split(';').filter(m => m.trim()) || [];
  const additionalOptions = vehicleDetails?.additionalOptions?.split(';').filter(o => o.trim()) || [];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-primary/5 to-orange-500/5 rounded-full blur-[200px]" />
        <FloatingParticles />
      </div>

      {/* Top Utility Bar */}
      <div className="relative z-50 bg-black/50 backdrop-blur-xl border-b border-white/10">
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
      </div>

      {/* Main Navigation */}
      <nav className="relative z-40 bg-black/50 backdrop-blur-xl border-b border-white/10">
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
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Vehicle Header */}
          <motion.div 
            className="flex flex-col lg:flex-row items-start lg:items-center gap-8 mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Logo and Info */}
            <div className="flex items-center gap-6 flex-1">
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/50 to-orange-500/50 rounded-2xl blur-lg opacity-50" />
                <div className="relative h-24 w-24 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl rounded-2xl border border-white/30 flex items-center justify-center p-4">
                  <img 
                    src={getCarLogoUrl(make)} 
                    alt={make} 
                    className="h-full w-full object-contain filter drop-shadow-lg"
                    onError={(e) => { 
                      e.currentTarget.style.display = 'none'; 
                      e.currentTarget.parentElement!.innerHTML = '<svg class="h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"></path></svg>';
                    }}
                  />
                </div>
              </motion.div>
              
              <div>
                <motion.h1 
                  className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {make} {model}
                </motion.h1>
                <motion.p 
                  className="text-xl text-gray-400 mt-2 flex items-center gap-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {generation}
                  <ChevronRight className="h-5 w-5 text-primary" />
                </motion.p>
              </div>
            </div>

            {/* Original Power Display */}
            {vehicleDetails?.originalHp && (
              <motion.div 
                className="relative"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/30 to-orange-500/30 rounded-3xl blur-2xl" />
                <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/30 rounded-3xl p-8 text-center min-w-[200px]">
                  <p className="text-sm text-gray-400 mb-1">{t("originalPower")}</p>
                  <div className="text-6xl font-black bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
                    <AnimatedNumber value={vehicleDetails.originalHp} />
                  </div>
                  <p className="text-xl text-gray-400 font-medium">HP</p>
                  {vehicleDetails.originalNm && (
                    <div className="mt-2 text-lg text-gray-500">
                      <AnimatedNumber value={vehicleDetails.originalNm} suffix=" Nm" />
                    </div>
                  )}
                  {vehicleDetails.isTurbo && (
                    <motion.span 
                      className="inline-flex items-center gap-1.5 mt-4 px-4 py-1.5 bg-gradient-to-r from-primary/30 to-orange-500/30 border border-primary/40 text-primary text-sm font-semibold rounded-full"
                      animate={{ boxShadow: ["0 0 0 0 rgba(255,193,7,0.4)", "0 0 0 10px rgba(255,193,7,0)", "0 0 0 0 rgba(255,193,7,0)"] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Zap className="h-4 w-4" />
                      {t("turbocharged")}
                    </motion.span>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Engine Badge */}
          <motion.div 
            className="flex flex-wrap items-center gap-4 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl px-6 py-3">
              <motion.div
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Gauge className="h-6 w-6 text-primary" />
              </motion.div>
              <span className="text-lg font-semibold text-white">{engine}</span>
            </div>

            {vehicleDetails?.ecuTypes && vehicleDetails.ecuTypes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {vehicleDetails.ecuTypes.map((ecu: string, idx: number) => (
                  <motion.span 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + idx * 0.1 }}
                    className="px-4 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl text-sm text-gray-300 font-medium flex items-center gap-2"
                    data-testid={`ecu-type-${idx}`}
                  >
                    <Cpu className="h-4 w-4 text-primary" />
                    {ecu}
                  </motion.span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-8">
            {[
              { id: 'power' as const, label: (t as any)("power") || "Power", icon: Zap },
              { id: 'technical' as const, label: t("technicalDetails"), icon: Settings },
              { id: 'tools' as const, label: t("readMethods") || "Tools", icon: Wrench },
            ].map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-gradient-to-r from-primary to-amber-500 text-black' 
                    : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </motion.button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'power' && (
              <motion.div
                key="power"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Tuning Stages Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                  {tuningStages.map((stage, index) => (
                    <GlowingCard key={index} delay={0.1 * index} glowColor={stage.glowColor}>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-2xl font-bold" style={{ color: stage.color }}>
                            {stage.name}
                          </h3>
                          {stage.hpGain && (
                            <motion.span 
                              className="flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold"
                              animate={{ scale: [1, 1.05, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              <TrendingUp className="h-3 w-3" />
                              +{stage.hpGain} HP
                            </motion.span>
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-6 min-h-[40px]">
                          {stage.description}
                        </p>

                        <div className="flex justify-center gap-6 py-6 border-t border-white/10">
                          {stage.hp && (
                            <div className="text-center">
                              <div className="text-4xl font-black" style={{ color: stage.color }}>
                                <AnimatedNumber value={stage.hp} />
                              </div>
                              <p className="text-sm text-gray-400 mt-1">HP</p>
                            </div>
                          )}
                          {stage.nm && (
                            <div className="text-center">
                              <div className="text-4xl font-black text-gray-300">
                                <AnimatedNumber value={stage.nm} />
                              </div>
                              <p className="text-sm text-gray-400 mt-1">Nm</p>
                              {stage.nmGain && (
                                <p className="text-xs text-green-400 mt-1">+{stage.nmGain} Nm</p>
                              )}
                            </div>
                          )}
                        </div>

                        <Link href="/auth?register=true">
                          <Button 
                            className={`w-full mt-4 bg-gradient-to-r ${stage.gradient} hover:opacity-90 text-white font-semibold`}
                            data-testid={`button-select-${stage.name.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            {t("selectOption")}
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        </Link>
                      </div>
                    </GlowingCard>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'technical' && (
              <motion.div
                key="technical"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {technicalSpecs.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {technicalSpecs.map((spec, index) => (
                      <GlowingCard key={index} delay={0.05 * index}>
                        <div className="p-5">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/20 rounded-lg">
                              <spec.icon className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">{spec.label}</p>
                              <p className="text-sm font-semibold text-white">{spec.value}</p>
                            </div>
                          </div>
                        </div>
                      </GlowingCard>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("noDataAvailable")}</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'tools' && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {readMethods.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Wrench className="h-5 w-5 text-primary" />
                      {t("readMethods") || "Compatible Read Methods"}
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {readMethods.map((method, idx) => (
                        <motion.span 
                          key={idx}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="px-5 py-2.5 bg-gradient-to-r from-primary/20 to-amber-500/20 border border-primary/40 text-primary rounded-xl text-sm font-semibold flex items-center gap-2"
                        >
                          <Sparkles className="h-4 w-4" />
                          {method.trim()}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                )}

                {additionalOptions.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Settings className="h-5 w-5 text-orange-400" />
                      {t("availableOptions") || "Available Options"}
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {additionalOptions.map((option, idx) => (
                        <motion.span 
                          key={idx}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="px-5 py-2.5 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/40 text-orange-400 rounded-xl text-sm font-semibold"
                        >
                          {option.trim()}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                )}

                {readMethods.length === 0 && additionalOptions.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Wrench className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("noDataAvailable")}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2 
            className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {t("whyChooseUs")}
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { key: "landingFeature1" },
              { key: "landingFeature2" },
              { key: "landingFeature3" },
              { key: "landingFeature4" },
            ].map((feature, index) => (
              <GlowingCard key={index} delay={0.1 * index}>
                <div className="p-5 flex items-center gap-4">
                  <motion.span 
                    className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/30 to-green-600/20 text-green-400 shrink-0"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Check className="h-5 w-5" />
                  </motion.span>
                  <span className="text-sm text-gray-300 font-medium">{t(feature.key as any)}</span>
                </div>
              </GlowingCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-96 h-96 bg-primary/20 rounded-full blur-[150px]" />
            </div>
            <h2 className="relative text-4xl font-bold text-white mb-4">
              {t("readyToTune")}
            </h2>
            <p className="relative text-gray-400 mb-10 text-lg max-w-2xl mx-auto">
              {t("readyToTuneDesc")}
            </p>
            <div className="relative flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth?register=true">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-primary via-amber-500 to-orange-500 hover:opacity-90 text-black font-bold px-10 h-14 text-lg"
                    data-testid="button-register-cta"
                  >
                    <Zap className="h-5 w-5 mr-2" />
                    {t("registerNow")}
                  </Button>
                </motion.div>
              </Link>
              <Link href="/">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10 h-14 text-lg px-8"
                    data-testid="button-select-another"
                  >
                    {t("selectAnotherVehicle")}
                  </Button>
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
