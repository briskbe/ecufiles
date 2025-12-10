import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Star, 
  Phone, 
  Globe, 
  ChevronDown, 
  Check,
  Menu,
  X,
  Car,
  ChevronsUpDown,
  Search,
  Zap,
  Cpu,
  ArrowRight,
  Gauge
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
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

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const { data: vehicleData } = useQuery<VehicleData>({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
  });

  const isVehicleComplete = vehicleMake && vehicleModel && vehicleGeneration && engine;

  const { data: vehicleDetails } = useQuery({
    queryKey: ["/api/vehicles/details", vehicleMake, vehicleModel, vehicleGeneration, engine],
    queryFn: async () => {
      const params = new URLSearchParams({
        make: vehicleMake,
        model: vehicleModel,
        generation: vehicleGeneration,
        engine: engine,
      });
      const res = await fetch(`/api/vehicles/details?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch vehicle details");
      return res.json();
    },
    enabled: !!isVehicleComplete,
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
    { icon: <Check className="h-4 w-4" />, text: t("landingFeature1") },
    { icon: <Check className="h-4 w-4" />, text: t("landingFeature2") },
    { icon: <Check className="h-4 w-4" />, text: t("landingFeature3") },
    { icon: <Check className="h-4 w-4" />, text: t("landingFeature4") },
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
              <Link href="/auth" asChild>
                <Button 
                  variant="ghost" 
                  className="text-gray-300 hover:text-white hover:bg-white/10"
                  data-testid="button-signin-nav"
                >
                  {t("signIn")}
                </Button>
              </Link>
              <Link href="/auth?register=true" asChild>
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
                  <Link href="/auth" asChild>
                    <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10">
                      {t("signIn")}
                    </Button>
                  </Link>
                  <Link href="/auth?register=true" asChild>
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

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-104px)] flex items-center">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1544636331-e26879cd4d9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')`,
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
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
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Link href="/auth" asChild>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="bg-white text-black hover:bg-gray-100 border-white px-8 py-6 text-base font-semibold"
                  data-testid="button-signin-hero"
                >
                  {t("signIn")}
                </Button>
              </Link>
              <Link href="/auth?register=true" asChild>
                <Button 
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-black px-8 py-6 text-base font-semibold"
                  data-testid="button-register-hero"
                >
                  {t("registerNow")}
                </Button>
              </Link>
            </div>
          </div>

          {/* Car Configurator - Full Width */}
          <div className="w-full mt-8">
            <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Car className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-white">{t("selectVehicle")}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Make Combobox */}
                <Popover open={makeOpen} onOpenChange={setMakeOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={makeOpen}
                      className="w-full justify-between bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white"
                      data-testid="select-make"
                    >
                      {vehicleMake ? (
                        <span className="flex items-center gap-2">
                          <img 
                            src={getCarLogoUrl(vehicleMake)} 
                            alt={vehicleMake} 
                            className="h-5 w-5 object-contain"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                          <span className="truncate">{vehicleMake}</span>
                        </span>
                      ) : (
                        <span className="text-gray-400">{t("selectMake")}</span>
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder={t("searchMake")} />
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
                            >
                              <img 
                                src={getCarLogoUrl(make)} 
                                alt={make} 
                                className="h-5 w-5 object-contain mr-2"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                              <span>{make}</span>
                              <Check className={cn("ml-auto h-4 w-4", vehicleMake === make ? "opacity-100" : "opacity-0")} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {/* Model Combobox */}
                <Popover open={modelOpen} onOpenChange={setModelOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={modelOpen}
                      disabled={!vehicleMake}
                      className="w-full justify-between bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white disabled:opacity-50"
                      data-testid="select-model"
                    >
                      {vehicleModel ? (
                        <span className="truncate">{vehicleModel}</span>
                      ) : (
                        <span className="text-gray-400">{t("selectModel")}</span>
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder={t("searchModel")} />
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
                            >
                              <span>{model}</span>
                              <Check className={cn("ml-auto h-4 w-4", vehicleModel === model ? "opacity-100" : "opacity-0")} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {/* Generation Combobox */}
                <Popover open={generationOpen} onOpenChange={setGenerationOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={generationOpen}
                      disabled={!vehicleModel}
                      className="w-full justify-between bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white disabled:opacity-50"
                      data-testid="select-generation"
                    >
                      {vehicleGeneration ? (
                        <span className="truncate">{vehicleGeneration}</span>
                      ) : (
                        <span className="text-gray-400">{t("selectGeneration")}</span>
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder={t("searchGeneration")} />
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
                            >
                              <span>{gen}</span>
                              <Check className={cn("ml-auto h-4 w-4", vehicleGeneration === gen ? "opacity-100" : "opacity-0")} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {/* Engine Combobox */}
                <Popover open={engineOpen} onOpenChange={setEngineOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={engineOpen}
                      disabled={!vehicleGeneration}
                      className="w-full justify-between bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white disabled:opacity-50"
                      data-testid="select-engine"
                    >
                      {engine ? (
                        <span className="truncate">{engine}</span>
                      ) : (
                        <span className="text-gray-400">{t("selectEngine")}</span>
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder={t("searchEngine")} />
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
                            >
                              <span>{eng}</span>
                              <Check className={cn("ml-auto h-4 w-4", engine === eng ? "opacity-100" : "opacity-0")} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Vehicle Details Panel */}
              {isVehicleComplete && vehicleDetails && (
                <div className="mt-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/30 rounded-xl p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Vehicle Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <img 
                          src={getCarLogoUrl(vehicleMake)} 
                          alt={vehicleMake} 
                          className="h-10 w-10 object-contain"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                        <div>
                          <h3 className="text-xl font-bold text-white">{vehicleMake} {vehicleModel}</h3>
                          <p className="text-sm text-gray-400">{vehicleGeneration} • {engine}</p>
                        </div>
                      </div>
                      
                      {/* ECU Types */}
                      {vehicleDetails.ecuTypes && vehicleDetails.ecuTypes.length > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                            <Cpu className="h-4 w-4" />
                            <span>{t("ecuTypes")}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {vehicleDetails.ecuTypes.map((ecu: string, idx: number) => (
                              <span 
                                key={idx} 
                                className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-sm text-white"
                              >
                                {ecu}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Power Gains */}
                    {vehicleDetails.originalHp && (
                      <div className="flex-1 lg:border-l lg:border-white/10 lg:pl-6">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                          <Gauge className="h-4 w-4" />
                          <span>{t("powerGains")}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          {/* Original */}
                          <div className="text-center p-3 bg-white/5 rounded-lg">
                            <p className="text-xs text-gray-500 mb-1">{t("original")}</p>
                            <p className="text-2xl font-bold text-white">{vehicleDetails.originalHp}</p>
                            <p className="text-xs text-gray-400">HP</p>
                          </div>
                          {/* Stage 1 */}
                          <div className="text-center p-3 bg-primary/20 border border-primary/30 rounded-lg">
                            <p className="text-xs text-primary mb-1">Stage 1</p>
                            <p className="text-2xl font-bold text-primary">{vehicleDetails.stage1Hp}</p>
                            <p className="text-xs text-gray-400">HP</p>
                            <p className="text-xs text-green-400">+{vehicleDetails.stage1Hp - vehicleDetails.originalHp} HP</p>
                          </div>
                          {/* Stage 2 */}
                          <div className="text-center p-3 bg-orange-500/20 border border-orange-500/30 rounded-lg">
                            <p className="text-xs text-orange-400 mb-1">Stage 2</p>
                            <p className="text-2xl font-bold text-orange-400">{vehicleDetails.stage2Hp}</p>
                            <p className="text-xs text-gray-400">HP</p>
                            <p className="text-xs text-green-400">+{vehicleDetails.stage2Hp - vehicleDetails.originalHp} HP</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CTA Button */}
                  <div className="mt-6 flex justify-center">
                    <Link href="/auth?register=true">
                      <Button 
                        size="lg" 
                        className="bg-primary hover:bg-primary/90 text-black font-semibold px-8"
                        data-testid="button-order-tuning"
                      >
                        <Zap className="h-5 w-5 mr-2" />
                        {t("orderTuningFile")}
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center lg:justify-between gap-4 py-4">
              {featureBadges.map((badge, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-2 text-sm text-gray-300"
                  data-testid={`badge-feature-${index}`}
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-green-500/20 text-green-400">
                    {badge.icon}
                  </span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
