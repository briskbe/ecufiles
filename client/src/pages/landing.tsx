import { useState, useMemo, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { LandingButton } from "@/components/ui/landing-button";
import { 
  Star, 
  Globe, 
  ChevronDown, 
  ChevronRight,
  ChevronLeft,
  Check,
  Car,
  Truck,
  Tractor,
  Search,
  ChevronsUpDown,
  Quote,
  ExternalLink,
  Sparkles,
  Flame
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";
import LandingLayout from "@/components/layout/LandingLayout";
import heroImageUrl from "@assets/heroslide1_1766177994279.jpg";
import evHeroImageUrl from "@assets/ev-tuning-hero.png";
import worldLeaderHeroUrl from "@assets/loo_1766178461792.jpg";
import engineersImageUrl from "@assets/her_1765452884879.webp";
import urusImageUrl from "@assets/Lamborghini_Urus_1766180144029.jpeg";
import rs6ImageUrl from "@assets/Audi_RS6_1766180053029.jpeg";
import m4ImageUrl from "@assets/M4_CSL_1766180053030.jpeg";
import amgImageUrl from "@assets/Mercedes_C63_1766180053030.jpeg";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { SEOHead, FAQSchema, PageSEO, WebsiteSchema } from "@/components/SEOHead";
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
}

interface GoogleReview {
  authorName: string;
  authorPhoto: string | null;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string | null;
}

interface GoogleReviewsData {
  businessName: string;
  rating: number;
  totalReviews: number;
  reviews: GoogleReview[];
}

function CountdownTimer({ targetDate, t }: { targetDate: Date; t: any }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="flex gap-1 sm:gap-2">
      {[
        { value: timeLeft.days, label: t("days") },
        { value: timeLeft.hours, label: t("hours") },
        { value: timeLeft.minutes, label: t("minutes") },
        { value: timeLeft.seconds, label: t("seconds") }
      ].map((item, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="bg-gradient-to-b from-emerald-600 to-cyan-700 text-white font-bold text-sm sm:text-xl px-2 sm:px-3 py-1 sm:py-2 rounded-lg shadow-lg min-w-[32px] sm:min-w-[48px] text-center">
            {String(item.value).padStart(2, '0')} 
          </div>
          <span className="text-[8px] sm:text-[10px] text-gray-400 mt-0.5">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();

  usePageMeta({ titleKey: "pageTitleHome" });
  
  // Hero image slider
  const heroImages = [heroImageUrl, evHeroImageUrl, worldLeaderHeroUrl];
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroImages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [heroImages.length]);
  
  const [vehicleType, setVehicleType] = useState("car");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleMakeId, setVehicleMakeId] = useState<number | null>(null);
  const [vehicleMakeUrlname, setVehicleMakeUrlname] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleModelId, setVehicleModelId] = useState<number | null>(null);
  const [vehicleModelUrlname, setVehicleModelUrlname] = useState("");
  const [vehicleGeneration, setVehicleGeneration] = useState("");
  const [vehicleGenerationId, setVehicleGenerationId] = useState<number | null>(null);
  const [vehicleGenerationUrlname, setVehicleGenerationUrlname] = useState("");
  const [engine, setEngine] = useState("");
  const [engineId, setEngineId] = useState<number | null>(null);
  const [engineUrlname, setEngineUrlname] = useState("");
  
  const [makeOpen, setMakeOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [generationOpen, setGenerationOpen] = useState(false);
  const [engineOpen, setEngineOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const brandsScrollRef = useRef<HTMLDivElement>(null);
  
  // Browse Tuning Specs section states
  const [browseVehicleType, setBrowseVehicleType] = useState("car");
  const [browseSearchQuery, setBrowseSearchQuery] = useState("");
  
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
    if (vehicleMakeUrlname && vehicleModelUrlname && vehicleGenerationUrlname && engineUrlname) {
      // Build clean SEO-friendly URL using API's urlname fields with translated path
      const pathTranslations: Record<string, string> = {
        en: "chiptuning-files",
        de: "chiptuning-dateien",
        nl: "chiptuning-bestanden",
        fr: "fichiers-de-reglage",
        tr: "cip-tuning-dosyalari",
        bs: "chiptuning-datoteke",
        sr: "chiptuning-datoteke",
      };
      const pathSegment = pathTranslations[language] || pathTranslations.en;
      const basePath = `/${pathSegment}/${vehicleMakeUrlname}/${vehicleModelUrlname}/${vehicleGenerationUrlname}/${engineUrlname}`;
      const url = language === "en" ? basePath : `/${language}${basePath}`;
      setLocation(url);
    }
  }, [vehicleMakeUrlname, vehicleModelUrlname, vehicleGenerationUrlname, engineUrlname, language, setLocation]);

  // Dyno API queries
  const { data: dynoMakes = [], isLoading: makesLoading } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load makes");
      return res.json();
    },
  });

  const { data: dynoModels = [], isLoading: modelsLoading } = useQuery<DynoModel[]>({
    queryKey: ["/api/dyno/makes", vehicleMakeId, "models"],
    queryFn: async () => {
      if (!vehicleMakeId) return [];
      const res = await fetch(`/api/dyno/makes/${vehicleMakeId}/models`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load models");
      return res.json();
    },
    enabled: !!vehicleMakeId,
  });

  const { data: dynoGenerations = [], isLoading: generationsLoading } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", vehicleModelId, "generations"],
    queryFn: async () => {
      if (!vehicleModelId) return [];
      const res = await fetch(`/api/dyno/models/${vehicleModelId}/generations`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load generations");
      return res.json();
    },
    enabled: !!vehicleModelId,
  });

  const { data: dynoEngines = [], isLoading: enginesLoading } = useQuery<DynoEngine[]>({
    queryKey: ["/api/dyno/generations", vehicleGenerationId, "engines"],
    queryFn: async () => {
      if (!vehicleGenerationId) return [];
      const res = await fetch(`/api/dyno/generations/${vehicleGenerationId}/engines`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load engines");
      return res.json();
    },
    enabled: !!vehicleGenerationId,
  });

  // Google Reviews query
  const { data: googleReviews } = useQuery<GoogleReviewsData>({
    queryKey: ["/api/google-reviews"],
    queryFn: async () => {
      const res = await fetch("/api/google-reviews");
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json();
    },
    staleTime: 24 * 60 * 60 * 1000, // Cache for 24 hours
  });

  // Filter makes by vehicle type (for hero selector)
  const filteredDynoMakes = useMemo(() => 
    dynoMakes.filter(m => m.vehicle_type === vehicleType), 
    [dynoMakes, vehicleType]
  );

  // Get all vehicle types for browse section
  const browseVehicleTypes = useMemo(() => 
    Array.from(new Set(dynoMakes.map(m => m.vehicle_type))),
    [dynoMakes]
  );

  // Filter makes for browse section (by type and search)
  const browseMakes = useMemo(() => 
    dynoMakes.filter(m => {
      const matchesType = m.vehicle_type === browseVehicleType;
      const matchesSearch = browseSearchQuery === "" || 
        m.name.toLowerCase().includes(browseSearchQuery.toLowerCase());
      return matchesType && matchesSearch;
    }), 
    [dynoMakes, browseVehicleType, browseSearchQuery]
  );

  // Helper functions for browse section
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

  // Set default browse vehicle type when data loads
  useEffect(() => {
    if (browseVehicleTypes.length > 0 && !browseVehicleTypes.includes(browseVehicleType)) {
      setBrowseVehicleType(browseVehicleTypes[0]);
    }
  }, [browseVehicleTypes, browseVehicleType]);

  // Reset cascading selections when vehicle type changes
  useEffect(() => {
    setVehicleMake("");
    setVehicleMakeId(null);
    setVehicleMakeUrlname("");
    setVehicleModel("");
    setVehicleModelId(null);
    setVehicleModelUrlname("");
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setVehicleGenerationUrlname("");
    setEngine("");
    setEngineId(null);
    setEngineUrlname("");
  }, [vehicleType]);

  // Reset model/generation/engine when make changes
  useEffect(() => {
    setVehicleModel("");
    setVehicleModelId(null);
    setVehicleModelUrlname("");
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setVehicleGenerationUrlname("");
    setEngine("");
    setEngineId(null);
    setEngineUrlname("");
  }, [vehicleMake]);

  // Reset generation/engine when model changes
  useEffect(() => {
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setVehicleGenerationUrlname("");
    setEngine("");
    setEngineId(null);
    setEngineUrlname("");
  }, [vehicleModel]);

  // Reset engine when generation changes
  useEffect(() => {
    setEngine("");
    setEngineId(null);
    setEngineUrlname("");
  }, [vehicleGeneration]);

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
    <LandingLayout>
      {/* SEO: Dynamic meta tags */}
      <PageSEO
        title="HP Chiptuningfiles - Professional ECU Tuning File Service | Stage 1 & Stage 2"
        description="Premium chiptuning file service for automotive professionals. ECU remapping, Stage 1 & Stage 2 tuning, DPF/EGR/AdBlue solutions. 25+ years experience, 50,000+ vehicle configurations. Fast delivery worldwide."
        currentPath="/"
        currentLang={language}
      />
      
      {/* SEO: Hreflang and Canonical tags */}
      <SEOHead currentPath="/" currentLang={language} />
      
      {/* SEO: Website Schema for search action */}
      <WebsiteSchema />
      
      {/* SEO: FAQ Schema for rich snippets */}
      <FAQSchema />
      
      {/* Google Rich Snippets JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Hidden SEO Content - Visible to search engines but not to users */}
      <div className="sr-only" aria-hidden="true">
        <h1>Professional Chiptuning File Service – Custom Dyno-Tested ECU Files</h1>
        <p>Europe's leading tuning file service delivering premium chiptuning files in 30 minutes. Trusted by 4,000+ workshops worldwide for Stage 1, Stage 2, and custom ECU tuning files.</p>
        
        <h2>Premium ECU Tuning Files for Professional Workshops</h2>
        <p>At HP Chiptuning Files, we specialize in providing professional chiptuning file service for automotive workshops, dealers, and tuning specialists across Europe and beyond. Our custom ECU tuning files are developed by engineers with over 20 years of experience in the chiptuning industry.</p>
        <p>Whether you need Stage 1 tuning files for performance enhancement, ECO tuning for fuel efficiency, or dyno chiptuning solutions, we deliver reliable, tested files that meet the highest quality standards.</p>
        <p>What Makes Our Tuning File Service Different: Dyno-Tested Quality - Every chiptuning file is tested on our 4x4 dynamometer. Fast Delivery - Receive your custom tuning files within 30 minutes. Multi-Engine Support - Diesel, petrol, hybrid, and electric vehicle solutions. Professional Support - 24/7 WhatsApp and email assistance. Flexible Pricing - Credit-based system with bulk discounts.</p>
        <p>Our chiptuning files include comprehensive modifications for power optimization, torque enhancement, fuel economy improvements, and emission control system adjustments.</p>
        
        <h2>How Our Chiptuning File Service Works – 4 Simple Steps</h2>
        <p>Step 1: Register and Get Credits - Create your free account and purchase tuning file credits. New customers receive 1 bonus credit with their first purchase.</p>
        <p>Step 2: Upload Your Original File - Upload your vehicle's stock ECU file through our secure platform. Support for all major ECU types including Bosch, Siemens, Delphi, and more.</p>
        <p>Step 3: Receive Dyno-Tested Chiptuning Files - Our engineers analyze your original file and create a custom ECU tuning file optimized for your specific vehicle. Each file undergoes rigorous dyno testing.</p>
        <p>Step 4: Download and Flash - Download your modified tuning file within 30 minutes and flash it to the vehicle. Lifetime support included for any adjustments needed.</p>
        <p>Why Professional Workshops Choose Our Tuning File Service: Unlike automated chiptuning solutions, every file from our chiptuning file service is manually checked and optimized. We don't use generic maps – each ECU tuning file is customized based on the vehicle's original calibration, ensuring safe power gains and optimal drivability.</p>
        
        <h2>Complete Range of ECU Tuning Files and Chiptuning Services</h2>
        <p>Stage 1 Tuning Files: Our most popular chiptuning files for power enhancement without hardware modifications. Stage 1 tuning typically delivers 15-30% power gains and improved torque characteristics while maintaining factory reliability. Performance Benefits: Increased horsepower and torque, Better throttle response, Improved fuel efficiency under normal driving, Optimized power delivery across RPM range.</p>
        <p>Dyno Chiptuning and Testing: Every tuning file from our service undergoes professional dyno testing on our 4x4 rolling road. This ensures safe air-fuel ratios, proper ignition timing, and optimal boost pressure across the entire power band. Quality Assurance: Pre and post-dyno runs documented, AFR monitoring and correction, Boost pressure verification, Transmission behavior testing for automatic gearboxes.</p>
        <p>ECO Tuning Files: Specialized ECU tuning files focused on fuel economy rather than maximum performance. Perfect for fleet vehicles and commercial applications.</p>
        <p>Stage 2 and Stage 3 Tuning: Advanced chiptuning files for vehicles with performance hardware upgrades. Stage 2 requires exhaust modifications. Stage 3 requires turbo or supercharger upgrades.</p>
        <p>Emission Control Solutions: Professional solutions for workshops dealing with emission system failures including DPF removal files, EGR delete files, AdBlue SCR system modifications, and O2 sensor eliminations.</p>
        <p>Gearbox and TCU Tuning: Transmission control unit modifications to complement ECU tuning including shift point optimization, torque limiter removal, and launch control programming.</p>
        
        <h2>Why HP Chiptuning Files is Europe's Leading Tuning File Service</h2>
        <p>Experience and Expertise: With over 20 years in the automotive tuning industry, our chiptuning file service has developed files for more than 100,000 vehicles. Our engineering team includes former OEM calibration specialists who understand ECU architecture at the deepest level.</p>
        <p>Dyno-Tested Reliability: Unlike many tuning file services that rely on theoretical calculations, we physically test our chiptuning files on our in-house dynamometer. This verification process catches potential issues before files reach customers.</p>
        <p>Fast Professional Service: We understand workshops need quick turnaround times. Our average delivery time is under 30 minutes for standard ECU tuning files, with complex custom requests completed within 2-4 hours.</p>
        <p>Global Reach, Local Support: Serving 4,000+ professional workshops across 100+ countries, our tuning file service provides multilingual support in English, German, French, Dutch, and Turkish. 24/7 WhatsApp support ensures you're never stuck.</p>
        <p>Transparent Pricing: No hidden fees or subscriptions. Our credit-based system means you only pay for the chiptuning files you need. Bulk discounts available for high-volume workshops.</p>
        <p>Continuous Updates: ECU software constantly evolves. We regularly update our tuning file database to support the latest vehicle models and ECU versions, including new vehicle releases, ECU software updates, and emerging technologies like 48V mild hybrids and plug-in hybrids.</p>
        <p>Quality Guarantee: If a tuning file from our service doesn't meet your expectations, we revise it free of charge until you're completely satisfied.</p>
        
        <h2>Comprehensive Chiptuning Files for All Major Brands</h2>
        <p>Our tuning file service covers virtually every automotive manufacturer and model. Premium European Brands: Audi, BMW, Mercedes-Benz, Volkswagen, Porsche, Land Rover, Volvo. Popular Mainstream Brands: Ford, Opel, Peugeot, Renault, Citroën, Fiat, Seat, Skoda. Asian Manufacturers: Toyota, Honda, Nissan, Mazda, Hyundai, Kia, Mitsubishi. American Vehicles: Ford, Chevrolet, Dodge, RAM, Jeep, Cadillac. Commercial and Agricultural: Mercedes Sprinter, Ford Transit, Iveco, MAN, DAF, Scania, John Deere, Case IH.</p>
        
        <h2>Professional ECU Tuning Files for All Major Control Units</h2>
        <p>Our chiptuning file service supports all major ECU manufacturers and protocols. Supported ECU Types: Bosch EDC15, EDC16, EDC17, MED17, MEDC17, ME7, ME9, MG1. Siemens Continental SID201, SID803, SID807, EMS3110, EMS3120. Delphi DCM3.5, DCM6.2, MT05.2, MT80, MT92. Magneti Marelli MJD6, MJD8, IAW5, IAW6. Denso various diesel and petrol variants. Keihin, Hitachi, Mitsubishi and other Asian ECUs.</p>
        <p>Reading Methods Supported: Our ECU tuning files are compatible with files read via OBD programming, Bench reading with BDM JTAG, Boot mode reading, and Clone tool extractions.</p>
        <p>File Formats Accepted: Binary .bin, Intel Hex .hex, Motorola S-Record .s19, and Compressed archives .zip .rar.</p>
        <p>ECU Remapping Software Compatibility: We work with all major tuning platforms including WinOLS projects, ECM Titanium, Alientech software, CMD Flash, and BitBox.</p>
        
        <h2>Transparent Pricing for Professional Tuning File Service</h2>
        <p>Single File Pricing: Standard chiptuning files 55 euros per credit. Complex ECU tuning files 2-3 credits. Gearbox TCU tuning 2 credits.</p>
        <p>Bulk Credit Packages: 5 credits 265 euros save 10 euros. 10 credits 510 euros save 40 euros. 25 credits 1200 euros save 175 euros. 50 credits 2250 euros save 500 euros.</p>
        <p>Special Promotion: New customers receive 1 bonus credit with their first purchase – try our chiptuning file service risk-free!</p>
        <p>What's Included: Custom dyno-tested tuning file, Unlimited revisions if needed, Original file backup service, 24/7 technical support, Lifetime file storage in your account.</p>
        <p>No Hidden Fees: No monthly subscriptions, No setup charges, No expiry on credits, No minimum order requirements.</p>
        <p>Payment Methods: PayPal, Credit Card Visa Mastercard, Bank Transfer.</p>
        
        <h2>Trusted by Professional Workshops Worldwide</h2>
        <p>Real Reviews from Our Tuning File Service Clients: We've been using HP Chiptuning Files for 3 years. The quality of their ECU tuning files is consistently excellent, and the 30-minute turnaround means we can serve customers same-day. Marcus Schmidt, Auto Performance GmbH Germany.</p>
        <p>Switched from another tuning file service last year and haven't looked back. The dyno testing makes a real difference – customers notice the smooth power delivery. Jean-Pierre Dubois, Performance Solutions France.</p>
        <p>Best chiptuning file service we've worked with. Support is incredibly responsive, and they've solved ECU issues other providers couldn't handle. Ahmed Yilmaz, Turbo Garage Netherlands.</p>
        <p>By the Numbers: 4.9 out of 5 average rating. 4,000+ active workshop clients. 100+ countries served. 30-minute average delivery time. 100,000+ vehicles tuned with our files.</p>
        <p>Industry Recognition: Certified EVC Engine Validation Center partner. Official WinOLS training provider. Member of European Tuning Association.</p>
        
        <h2>Frequently Asked Questions About Our Chiptuning File Service</h2>
        <h3>What is a chiptuning file service?</h3>
        <p>A chiptuning file service provides modified ECU software files to automotive workshops and tuning specialists. Instead of developing tuning files in-house, workshops can upload their customer's original ECU file and receive a professionally optimized tuning file created by experienced calibration engineers.</p>
        <h3>How fast can I receive ECU tuning files?</h3>
        <p>Our standard chiptuning files are delivered within 30 minutes during business hours. Complex custom requests or rare ECU types may take 2-4 hours. We offer 24/7 service, so files ordered outside business hours are typically processed within 1-2 hours.</p>
        <h3>Are your tuning files really dyno tested?</h3>
        <p>Yes, absolutely. Unlike automated tuning services, every ECU tuning file we create undergoes verification on our 4x4 dynamometer. We document before and after power runs, monitor air-fuel ratios, and verify safe operating parameters.</p>
        <h3>What file formats do you accept?</h3>
        <p>Our tuning file service accepts all standard ECU file formats including .bin, .hex, .s19, and compressed archives. Files can be read via OBD, bench, or boot mode.</p>
        <h3>Can I get revisions if needed?</h3>
        <p>Absolutely. If the initial tuning file doesn't meet expectations, we provide unlimited free revisions. Simply describe the issue like rough idle or boost problems and we'll adjust the calibration.</p>
        <h3>Do you offer custom tuning beyond Stage 1?</h3>
        <p>Yes, our chiptuning file service includes Stage 2, Stage 3, and fully custom calibrations for modified engines. We also provide gearbox tuning, launch control, and race-spec files.</p>
        <h3>What vehicles do your chiptuning files support?</h3>
        <p>We cover virtually all European, Asian, and American vehicles from 1996 onwards. Our database includes passenger cars, commercial vehicles, motorcycles, agricultural machinery, and marine engines.</p>
        <h3>Is chiptuning legal in my country?</h3>
        <p>ECU tuning legality varies by region. Our tuning file service is intended for professional workshops who are responsible for ensuring compliance with local regulations. We recommend customers check their local laws regarding emissions and vehicle modifications.</p>
        <h3>How do I get started?</h3>
        <p>Simply register for a free account, purchase your first credit package which includes 1 bonus credit, and upload your first file. Our team is available 24/7 via WhatsApp for any questions.</p>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-fit lg:min-h-[calc(100vh-104px)] flex flex-col">
        {/* Background Image Slider with cinematic transitions */}
        {heroImages.map((img, index) => (
          <div 
            key={index}
            className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-[1500ms] ease-out ${
              index === currentHeroSlide 
                ? 'opacity-100 scale-100 blur-0' 
                : 'opacity-0 scale-110 blur-sm'
            }`}
            style={{
              backgroundImage: `url(${img})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Ken Burns subtle zoom effect on active slide */}
            <div 
              className={`absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-linear ${
                index === currentHeroSlide ? 'scale-105' : 'scale-100'
              }`}
              style={{
                backgroundImage: `url(${img})`,
              }}
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
          </div>
        ))}

        {/* Hero Navigation Arrows */}
        <button
          onClick={() => setCurrentHeroSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
          className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 group"
          aria-label="Previous slide"
          data-testid="button-hero-prev"
        >
          <div className="relative">
            <div className="absolute -inset-2 bg-white/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-black/60 group-hover:border-white/40 group-hover:scale-110 transition-all duration-300">
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-white/70 group-hover:text-white transition-colors" />
            </div>
          </div>
        </button>
        <button
          onClick={() => setCurrentHeroSlide((prev) => (prev + 1) % heroImages.length)}
          className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 group"
          aria-label="Next slide"
          data-testid="button-hero-next"
        >
          <div className="relative">
            <div className="absolute -inset-2 bg-white/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-black/60 group-hover:border-white/40 group-hover:scale-110 transition-all duration-300">
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-white/70 group-hover:text-white transition-colors" />
            </div>
          </div>
        </button>

        {/* Content with animated transitions */}
        <div className="relative flex-1 flex flex-col justify-center w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 lg:py-12">
          <div className="max-w-2xl text-left">
            {currentHeroSlide === 0 ? (
              <div key="slide-0" className="animate-in fade-in slide-in-from-left-8 duration-1000">
                {/* DOUBLE CREDITS Campaign Banner */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 p-[2px]"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 animate-pulse opacity-40" />
                  <div className="relative bg-black/95 rounded-2xl p-4 sm:p-5 backdrop-blur-xl overflow-hidden">
                    {/* Animated diagonal stripes pattern */}
                    <div className="absolute inset-0 opacity-[0.07]">
                      <motion.div
                        className="absolute inset-0"
                        style={{
                          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, white 10px, white 12px)',
                          backgroundSize: '200% 200%'
                        }}
                        animate={{ 
                          backgroundPosition: ['0% 0%', '100% 100%']
                        }}
                        transition={{ 
                          duration: 20, 
                          repeat: Infinity, 
                          ease: 'linear' 
                        }}
                      />
                    </div>
                    
                    {/* Moving gradient orbs */}
                    <motion.div 
                      className="absolute -top-20 -left-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl"
                      animate={{ 
                        x: [0, 30, 0], 
                        y: [0, 20, 0],
                        opacity: [0.2, 0.4, 0.2]
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <motion.div 
                      className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"
                      animate={{ 
                        x: [0, -20, 0], 
                        y: [0, -15, 0],
                        opacity: [0.2, 0.5, 0.2]
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    />
                    <motion.div 
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl"
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.1, 0.2, 0.1]
                      }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    
                    <div className="relative flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                      <motion.div 
                        className="flex-shrink-0"
                        animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-emerald-500 rounded-xl blur-lg opacity-60" />
                          <div className="relative bg-gradient-to-br from-cyan-400 via-emerald-500 to-blue-500 rounded-xl p-3">
                            <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                          </div>
                        </div>
                      </motion.div>
                      
                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                          <motion.span 
                            className="text-[10px] sm:text-xs font-bold text-cyan-400 uppercase tracking-wider"
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            ⚡ {t("limitedTimeOffer")}
                          </motion.span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-cyan-300 via-emerald-300 to-blue-300 bg-clip-text text-transparent">
                          {t("doubleCreditsTitle")}
                        </h3>
                        <p className="text-base sm:text-lg font-bold text-white">
                          {t("doubleCreditsSubtitle")}
                        </p>
                      </div>
                      
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[9px] text-gray-400 uppercase tracking-wider">{t("endsIn")}</span>
                        <CountdownTimer targetDate={new Date('2025-12-31T23:59:59')} t={t} />
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Rating - staggered animation */}
                <div className="flex items-center gap-2 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                  <div className="flex">
                    {[1, 2, 3, 4].map((i) => (
                      <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                    <Star className="h-5 w-5 fill-primary/50 text-primary" />
                  </div>
                  <span className="text-gray-300 text-sm">{t("landingHeroRating")}</span>
                </div>

                {/* Headline - staggered animation */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
                  {t("landingHeroTitle")}{" "}
                  <span className="text-primary">{t("landingHeroClients")}</span>
                </h1>

                {/* Description - staggered animation */}
                <p className="text-sm sm:text-base text-gray-300 mb-6 leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                  {t("landingHeroDesc1")}
                  <br />
                  {t("landingHeroDesc2")}
                </p>

                {/* CTA Buttons - staggered animation */}
                <div className="flex flex-col sm:flex-row gap-3 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
                  <Link href="/auth" asChild>
                    <LandingButton 
                      variant="secondary"
                      data-testid="button-signin-hero"
                    >
                      {t("signIn")}
                    </LandingButton>
                  </Link>
                  <Link href="/pricing" asChild>
                    <LandingButton 
                      variant="primary"
                      glow
                      data-testid="button-buy-tuning-hero"
                    >
                      {t("buyTuningFiles")}
                    </LandingButton>
                  </Link>
                </div>
              </div>
            ) : currentHeroSlide === 1 ? (
              <div key="slide-1" className="animate-in fade-in zoom-in-95 duration-1000">
                {/* EV Tuning Slide - Special Effects with staggered animations */}
                <div className="relative">
                  {/* Electric glow effect behind content */}
                  <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-purple-500/20 blur-3xl rounded-3xl animate-pulse" />
                  
                  {/* NEW Badge - animated entrance */}
                  <div className="relative inline-flex items-center gap-2 mb-4 px-4 py-2 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border border-cyan-400/50 rounded-full backdrop-blur-sm animate-in fade-in slide-in-from-right-8 duration-700 delay-100">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                    </span>
                    <span className="text-sm font-bold text-cyan-300 uppercase tracking-wider">NEW - EV Tuning</span>
                  </div>

                  {/* Headline with electric effect - animated entrance */}
                  <h1 className="relative text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                    <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
                      {t("evHeroTitle")}
                    </span>
                  </h1>

                  {/* Description - animated entrance */}
                  <p className="relative text-lg text-gray-300 mb-8 leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-400">
                    {t("evHeroSubtext")}
                  </p>

                  {/* CTA Buttons with electric styling - animated entrance */}
                  <div className="relative flex flex-col sm:flex-row gap-3 mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-600">
                    <Link href="/chiptuning-files" asChild>
                      <LandingButton 
                        variant="secondary"
                        data-testid="button-calculate-ev"
                        className="border-cyan-500/50 hover:border-cyan-400"
                      >
                        {t("evHeroButtonCalculate")}
                      </LandingButton>
                    </Link>
                    <Link href="/pricing" asChild>
                      <LandingButton 
                        variant="primary"
                        glow
                        data-testid="button-buy-ev-tuning"
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/30"
                      >
                        {t("evHeroButtonBuy")}
                      </LandingButton>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div key="slide-2" className="animate-in fade-in slide-in-from-right-12 duration-1000">
                {/* World Leader Slide - Premium Effects */}
                <div className="relative">
                  {/* Epic glow effect behind content */}
                  <div className="absolute -inset-8 bg-gradient-to-r from-emerald-500/30 via-green-400/20 to-lime-500/30 blur-3xl rounded-3xl opacity-60" />
                  <div className="absolute -inset-4 bg-gradient-to-br from-green-500/10 to-transparent blur-2xl rounded-3xl animate-pulse" />
                  
                  {/* World Leader Badge - animated entrance */}
                  <div className="relative inline-flex items-center gap-2 mb-4 px-4 py-2 bg-gradient-to-r from-emerald-500/30 via-green-500/20 to-lime-500/30 border border-emerald-400/50 rounded-full backdrop-blur-sm animate-in fade-in slide-in-from-top-8 duration-700 delay-100">
                    <Globe className="h-4 w-4 text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
                    <span className="text-sm font-bold text-emerald-300 uppercase tracking-wider">{t("worldLeaderBadge")}</span>
                  </div>

                  {/* Headline with premium gradient effect */}
                  <h1 className="relative text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                    <span className="bg-gradient-to-r from-white via-emerald-100 to-white bg-clip-text text-transparent drop-shadow-lg">
                      {t("worldLeaderTitle")}
                    </span>
                  </h1>

                  {/* Description with subtle animation */}
                  <p className="relative text-lg text-gray-300 mb-6 leading-relaxed max-w-xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                    {t("worldLeaderSubtext")}
                  </p>

                  {/* USPs with animated checkmarks */}
                  <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400">
                    {[
                      { key: "worldLeaderUsp1", delay: 0 },
                      { key: "worldLeaderUsp2", delay: 100 },
                      { key: "worldLeaderUsp3", delay: 200 },
                      { key: "worldLeaderUsp4", delay: 300 },
                    ].map((usp, index) => (
                      <div 
                        key={usp.key}
                        className="group flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm hover:border-emerald-500/50 hover:from-emerald-500/10 hover:to-emerald-500/5 transition-all duration-500 animate-in fade-in slide-in-from-left-4"
                        style={{ animationDelay: `${500 + usp.delay}ms` }}
                      >
                        {/* Animated check icon container */}
                        <div className="relative flex-shrink-0">
                          {/* Pulse ring effect */}
                          <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping opacity-0 group-hover:opacity-75" style={{ animationDuration: '1.5s' }} />
                          {/* Glow effect */}
                          <div className="absolute -inset-1 rounded-full bg-emerald-500/40 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          {/* Check circle with gradient */}
                          <div className="relative w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 via-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform duration-300">
                            <Check className="h-4 w-4 text-white drop-shadow-md" strokeWidth={3} />
                          </div>
                        </div>
                        <span className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors duration-300">
                          {t(usp.key as any)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Buttons with premium styling */}
                  <div className="relative flex flex-col sm:flex-row gap-3 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-700">
                    <Link href="/chiptuning-files" asChild>
                      <LandingButton 
                        variant="secondary"
                        data-testid="button-calculate-world"
                        className="border-emerald-500/50 hover:border-emerald-400 hover:bg-emerald-500/10"
                      >
                        {t("worldLeaderButtonCalculate")}
                      </LandingButton>
                    </Link>
                    <Link href="/pricing" asChild>
                      <LandingButton 
                        variant="primary"
                        glow
                        data-testid="button-buy-world"
                        className="bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:via-green-400 hover:to-emerald-500 shadow-lg shadow-emerald-500/40"
                      >
                        {t("worldLeaderButtonBuy")}
                      </LandingButton>
                    </Link>
                  </div>
                </div>
              </div>
            )}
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
                    {(() => {
                      const VehicleIcon = getVehicleIcon(vehicleType);
                      return <VehicleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />;
                    })()}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-bold text-white tracking-wide uppercase">{t("selectVehicle")}</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-gray-400">{filteredDynoMakes.length}+ {t("brands")}</span>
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

              {/* Vehicle Type Tabs */}
              <div className="relative flex flex-wrap gap-2 mb-4">
                {browseVehicleTypes.map((type) => {
                  const Icon = getVehicleIcon(type);
                  const count = dynoMakes.filter(m => m.vehicle_type === type).length;
                  return (
                    <button
                      key={type}
                      onClick={() => setVehicleType(type)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                        vehicleType === type
                          ? "bg-gradient-to-r from-primary to-yellow-500 text-black shadow-lg shadow-primary/30"
                          : "bg-white/10 text-gray-400 hover:text-white hover:bg-white/15 border border-white/10"
                      }`}
                      data-testid={`hero-vehicle-type-${type}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{getVehicleLabel(type)}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        vehicleType === type ? "bg-black/20" : "bg-white/10"
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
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
                            <div className="p-1 bg-white rounded-lg">
                              <img 
                                src={filteredDynoMakes.find(m => m.name === vehicleMake)?.logo?.thumb || getCarLogoUrl(vehicleMake)} 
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
                            {makesLoading ? t("loading") : t("selectMake")}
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
                            {filteredDynoMakes.map((make) => (
                              <CommandItem
                                key={make.id}
                                value={make.name}
                                onSelect={() => {
                                  setVehicleMake(make.name);
                                  setVehicleMakeId(make.id);
                                  setVehicleMakeUrlname(make.urlname);
                                  setMakeOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <div className="h-6 w-6 bg-white rounded flex items-center justify-center p-0.5 mr-2">
                                  <img 
                                    src={make.logo?.thumb || getCarLogoUrl(make.name)} 
                                    alt={make.name} 
                                    className="h-full w-full object-contain"
                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                  />
                                </div>
                                <span>{make.name}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleMake === make.name ? "opacity-100" : "opacity-0")} />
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
                        disabled={!vehicleMakeId}
                        className="relative w-full justify-between bg-gradient-to-br from-white/10 to-white/5 border-white/20 text-white hover:bg-white/15 hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 h-12 rounded-xl"
                        data-testid="select-model"
                      >
                        {vehicleModel ? (
                          <span className="truncate font-medium">{vehicleModel}</span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">2</span>
                            {modelsLoading ? t("loading") : t("selectModel")}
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
                            {dynoModels.map((model) => (
                              <CommandItem
                                key={model.id}
                                value={model.name}
                                onSelect={() => {
                                  setVehicleModel(model.name);
                                  setVehicleModelId(model.id);
                                  setVehicleModelUrlname(model.urlname);
                                  setModelOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{model.name}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleModel === model.name ? "opacity-100" : "opacity-0")} />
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
                        disabled={!vehicleModelId}
                        className="relative w-full justify-between bg-gradient-to-br from-white/10 to-white/5 border-white/20 text-white hover:bg-white/15 hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 h-12 rounded-xl"
                        data-testid="select-generation"
                      >
                        {vehicleGeneration ? (
                          <span className="truncate font-medium">{vehicleGeneration}</span>
                        ) : (
                          <span className="flex items-center gap-2 text-gray-400">
                            <span className="h-5 w-5 rounded border border-dashed border-gray-500 flex items-center justify-center text-xs">3</span>
                            {generationsLoading ? t("loading") : t("selectGeneration")}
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
                            {dynoGenerations.map((gen) => (
                              <CommandItem
                                key={gen.id}
                                value={gen.name}
                                onSelect={() => {
                                  setVehicleGeneration(gen.name);
                                  setVehicleGenerationId(gen.id);
                                  setVehicleGenerationUrlname(gen.urlname);
                                  setGenerationOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{gen.name}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", vehicleGeneration === gen.name ? "opacity-100" : "opacity-0")} />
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
                        disabled={!vehicleGenerationId}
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
                            {enginesLoading ? t("loading") : t("selectEngine")}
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
                            {dynoEngines.map((eng) => (
                              <CommandItem
                                key={eng.id}
                                value={eng.name}
                                onSelect={() => {
                                  setEngine(eng.name);
                                  setEngineId(eng.id);
                                  setEngineUrlname(eng.urlname);
                                  setEngineOpen(false);
                                }}
                                className="hover:bg-primary/20"
                              >
                                <span>{eng.name}</span>
                                <Check className={cn("ml-auto h-4 w-4 text-primary", engine === eng.name ? "opacity-100" : "opacity-0")} />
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

        {/* Slide Indicators - Below Vehicle Selector */}
        <div className="relative w-full flex justify-center py-4 z-20">
          <div className="flex gap-2">
            {heroImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentHeroSlide(index)}
                className={`group relative h-2.5 rounded-full transition-all duration-500 ${
                  index === currentHeroSlide ? 'w-10 bg-primary shadow-lg shadow-primary/50' : 'w-2.5 bg-white/30 hover:bg-white/50'
                }`}
                aria-label={`Go to slide ${index + 1}`}
                data-testid={`button-hero-dot-${index}`}
              >
                {index === currentHeroSlide && (
                  <div className="absolute inset-0 rounded-full bg-primary animate-pulse" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Badges - Enhanced USP Section */}
        <div className="relative w-full mt-auto bg-gradient-to-r from-black/80 via-black/70 to-black/80 backdrop-blur-md border-t border-primary/20">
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
                <span className="text-white">{t("nr1TuningTitleMain")} </span>
                <span className="text-primary">{t("nr1TuningTitleHighlight")}</span>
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
                <Link href="/pricing" asChild>
                  <LandingButton 
                    variant="primary"
                    glow
                    data-testid="button-buy-credits-cta"
                  >
                    {t("buyTuningCredits")}
                  </LandingButton>
                </Link>
                <Link href="/auth?register=true" asChild>
                  <LandingButton 
                    variant="secondary"
                    data-testid="button-register-cta"
                  >
                    {t("register")}
                  </LandingButton>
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
                <span className="text-white">{t("qualityTuningTitlePart1")} </span>
                <span className="text-primary">{t("qualityTuningTitleHighlight")} </span>
                <span className="text-white">{t("qualityTuningTitlePart2")}</span>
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
                <Link href="/pricing" asChild>
                  <LandingButton 
                    variant="primary"
                    glow
                    data-testid="button-buy-credits-cta-2"
                  >
                    {t("buyTuningCredits")}
                  </LandingButton>
                </Link>
                <Link href="/auth?register=true" asChild>
                  <LandingButton 
                    variant="secondary"
                    data-testid="button-register-cta-2"
                  >
                    {t("register")}
                  </LandingButton>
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
              <span className="text-white">{t("showcaseTitlePart1")} </span>
              <span className="text-primary">{t("showcaseTitleHighlight")} </span>
              <span className="text-white">{t("showcaseTitlePart2")}</span>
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
                          <span className="text-sm font-bold text-primary uppercase tracking-wider">{t("featuredTuning")}</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Lamborghini Urus</h3>
                        <p className="text-xl text-gray-300">{t("stage2PerformancePackage")}</p>
                        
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
                          <span className="text-sm font-bold text-blue-400 uppercase tracking-wider">{t("featuredTuning")}</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Audi RS6 Avant</h3>
                        <p className="text-xl text-gray-300">{t("stage1EcuRemap")}</p>
                        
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
                          <span className="text-sm font-bold text-red-400 uppercase tracking-wider">{t("featuredTuning")}</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">BMW M4 Competition CSL</h3>
                        <p className="text-xl text-gray-300">{t("stage2Downpipe")}</p>
                        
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
                          <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider">{t("featuredTuning")}</span>
                        </div>
                        <h3 className="text-4xl sm:text-5xl font-bold text-white">Mercedes AMG C63</h3>
                        <p className="text-xl text-gray-300">{t("stage1PerformanceTune")}</p>
                        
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
                <div className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-2">{t("yearsLegacy")}</div>
                <p className="text-sm text-gray-400">{t("yearsLegacyDesc")}</p>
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
                <div className="text-3xl sm:text-4xl font-bold text-white mb-2">{t("customLabel")}</div>
                <div className="text-sm font-semibold text-orange-400 uppercase tracking-wider mb-2">{t("bespokeProjects")}</div>
                <p className="text-sm text-gray-400">{t("bespokeProjectsDesc")}</p>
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
              <span className="text-sm font-medium text-primary uppercase tracking-wider">{t("simpleProcess")}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
              {t("getTuningFileIn")}{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-primary via-yellow-400 to-primary bg-clip-text text-transparent animate-pulse">
                  {t("easySteps")}
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-primary/20 to-yellow-400/20 blur-xl" />
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t("stepsSubtitle")}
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
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">{t("step1Title")}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{t("step1Desc")}</p>
                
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
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors duration-300">{t("step2Title")}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{t("step2Desc")}</p>
                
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
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors duration-300">{t("step3Title")}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{t("step3Desc")}</p>
                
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
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors duration-300">{t("step4Title")}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{t("step4Desc")}</p>
                
                {/* Success indicator */}
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <div className="px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30">
                    <span className="text-xs font-medium text-orange-400">{t("lessThanOneHour")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto px-4 sm:px-0">
            <a
              href="/pricing"
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-semibold text-base overflow-hidden transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/40 w-full sm:w-auto"
            >
              <span className="relative z-10">{t("buyTuningCredits")}</span>
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-500 -z-10" />
            </a>
            <a
              href="/auth?register=true"
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black/60 backdrop-blur-xl border-2 border-white/30 text-white font-semibold text-base overflow-hidden transition-all duration-500 hover:scale-105 hover:border-white/60 hover:shadow-xl hover:shadow-white/10 w-full sm:w-auto"
            >
              <span className="relative z-10">{t("register")}</span>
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

      {/* Google Reviews Section */}
      {googleReviews && googleReviews.reviews.length > 0 && (
        <section className="relative py-20 bg-gradient-to-b from-black via-gray-900 to-black overflow-hidden">
          {/* Background effects */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
            <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-yellow-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>
          
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Section Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
                <Star className="w-4 h-4 text-primary fill-primary" />
                <span className="text-sm font-medium text-primary uppercase tracking-wider">{t("googleReviews") || "Google Reviews"}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
                {t("whatOurClientsSay") || "What Our Clients Say"}
              </h2>
              
              {/* Overall Rating */}
              <div className="flex items-center justify-center gap-4 mt-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-6 h-6 ${i < Math.round(googleReviews.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                    />
                  ))}
                </div>
                <span className="text-2xl font-bold text-white">{googleReviews.rating.toFixed(1)}</span>
                <span className="text-gray-400">({googleReviews.totalReviews} {t("reviews") || "reviews"})</span>
              </div>
            </div>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {googleReviews.reviews.slice(0, 5).map((review, index) => (
                <div
                  key={index}
                  className="group relative p-6 rounded-2xl bg-black/40 backdrop-blur-sm border border-white/10 hover:border-primary/30 transition-all duration-500 hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/10"
                >
                  {/* Quote icon */}
                  <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/20" />
                  
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    {/* Author Info */}
                    <div className="flex items-center gap-3 mb-4">
                      {review.authorPhoto ? (
                        <img
                          src={review.authorPhoto}
                          alt={review.authorName}
                          className="w-12 h-12 rounded-full border-2 border-primary/30"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-yellow-500 flex items-center justify-center text-black font-bold text-lg">
                          {review.authorName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-white">{review.authorName}</h4>
                        <p className="text-xs text-gray-500">{review.relativeTime}</p>
                      </div>
                    </div>
                    
                    {/* Rating Stars */}
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                        />
                      ))}
                    </div>
                    
                    {/* Review Text */}
                    <p className="text-gray-300 text-sm leading-relaxed line-clamp-4">
                      {review.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* View on Google Button */}
            <div className="text-center mt-10">
              <a
                href="https://www.google.com/maps/place/?q=place_id:ChIJHz0i64PZwEcRxuzUQ3Ejp-o"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 hover:border-white/30 transition-all duration-300"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                {t("viewOnGoogle") || "View All Reviews on Google"}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
          
          {/* Bottom accent line */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </section>
      )}

      {/* Browse Tuning Specs - Brands Section */}
      <section className="relative py-20 bg-gradient-to-b from-gray-900 via-black to-gray-900 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(212, 175, 55, 0.4) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }} />
        </div>
        
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <div className="text-center mb-10">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-sm font-medium mb-4">
              {dynoMakes.length}+ {t("brands") || "Brands"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-3">
              {t("browseOur")}{' '}
              <span className="bg-gradient-to-r from-primary to-yellow-400 bg-clip-text text-transparent">
                {t("tuningSpecs")}
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              {t("browseTuningSpecsDescription") || "Explore our complete database of professional chiptuning files for all vehicle types"}
            </p>
          </div>

          {/* Vehicle Type Tabs */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex bg-black/60 backdrop-blur-sm rounded-2xl p-1.5 border border-white/10 shadow-xl">
              {browseVehicleTypes.map((type) => {
                const Icon = getVehicleIcon(type);
                const count = dynoMakes.filter(m => m.vehicle_type === type).length;
                return (
                  <button
                    key={type}
                    onClick={() => setBrowseVehicleType(type)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      browseVehicleType === type
                        ? "bg-gradient-to-r from-primary to-yellow-500 text-black shadow-lg shadow-primary/30"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                    data-testid={`browse-tab-${type}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{getVehicleLabel(type)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      browseVehicleType === type ? "bg-black/20" : "bg-white/10"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Field */}
          <div className="max-w-md mx-auto mb-10">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder={t("searchBrands") || "Search brands..."}
                value={browseSearchQuery}
                onChange={(e) => setBrowseSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-black/60 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                data-testid="input-browse-search"
              />
            </div>
          </div>

          {/* Brands Grid - Redesigned */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {browseMakes.map((make) => {
              const pathSegment = {
                en: "chiptuning-files",
                de: "chiptuning-dateien",
                nl: "chiptuning-bestanden",
                fr: "fichiers-de-reglage",
                tr: "cip-tuning-dosyalari",
                bs: "chiptuning-datoteke",
                sr: "chiptuning-datoteke",
                zh: "chiptuning-files",
              }[language] || "chiptuning-files";
              const brandUrl = language === "en" 
                ? `/${pathSegment}/${make.urlname}` 
                : `/${language}/${pathSegment}/${make.urlname}`;
              return (
                <Link
                  key={make.id}
                  href={brandUrl}
                  className="group"
                  data-testid={`browse-brand-${make.urlname}`}
                >
                  <div className="relative p-4 rounded-2xl bg-black/40 backdrop-blur-sm border border-white/10 hover:border-primary/50 transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-primary/20 overflow-hidden">
                    {/* Hover glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                    
                    {/* Corner accent */}
                    <div className="absolute top-0 left-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary to-transparent" />
                      <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-primary to-transparent" />
                    </div>
                    
                    <div className="relative z-10 flex flex-col items-center text-center">
                      {/* Logo container */}
                      <div className="w-16 h-16 rounded-xl bg-white/10 p-2 flex items-center justify-center mb-3 group-hover:bg-white/20 transition-colors">
                        <img
                          src={make.logo?.thumb || getCarLogoUrl(make.name)}
                          alt={make.name}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              const fallback = document.createElement('span');
                              fallback.className = 'text-lg font-bold text-gray-400';
                              fallback.textContent = make.name.substring(0, 3).toUpperCase();
                              parent.appendChild(fallback);
                            }
                          }}
                        />
                      </div>
                      
                      {/* Brand name */}
                      <h3 className="text-sm font-semibold text-white group-hover:text-primary transition-colors truncate w-full">
                        {make.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* No results */}
          {browseMakes.length === 0 && (
            <div className="text-center py-16">
              <Car className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 text-lg">{t("noBrandsFound") || "No brands found"}</p>
              <p className="text-gray-500 text-sm mt-2">{t("tryDifferentSearch") || "Try a different search term"}</p>
            </div>
          )}

          {/* View All Link */}
          <div className="text-center mt-10">
            <Link 
              href={(() => {
                const slugs: Record<string, string> = {
                  en: "/chiptuning-files",
                  de: "/de/chiptuning-dateien",
                  nl: "/nl/chiptuning-bestanden",
                  fr: "/fr/fichiers-chiptuning",
                  tr: "/tr/chiptuning-dosyalari",
                  bs: "/bs/chiptuning-datoteke",
                  sr: "/sr/chiptuning-datoteke"
                };
                return slugs[language] || "/chiptuning-files";
              })()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/10 border border-primary/30 text-primary font-semibold hover:bg-primary/20 hover:border-primary/50 transition-all duration-300"
            >
              {t("viewAllBrands") || "View All Brands"}
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
        
        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </section>
    </LandingLayout>
  );
}
