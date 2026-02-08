import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  Award, 
  Users, 
  Globe, 
  Zap, 
  Shield, 
  Clock,
  ChevronRight,
  Car,
  Gauge,
  Wrench,
  Heart,
  Cpu,
  Settings,
  Activity
} from "lucide-react";
import { LandingButton } from "@/components/ui/landing-button";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PageSEO, SEOHead, OrganizationSchema, WebPageSchema, AggregateRatingSchema, ReviewSchema, DEFAULT_REVIEWS } from "@/components/SEOHead";
import { useLocation } from "wouter";

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.5 }
};

const slideInLeft = {
  initial: { opacity: 0, x: -100 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: "easeOut" }
};

const slideInRight = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: "easeOut" }
};

export default function AboutPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  
  usePageMeta({ titleKey: "aboutUs" });
  
  const currentPath = location || "/about";

  const stats = [
    { value: "25+", label: t("yearsExperience") || "Years Experience", icon: Clock },
    { value: "25,000+", label: t("satisfiedCustomers") || "Satisfied Customers", icon: Users },
    { value: "100,000+", label: t("tuningFilesDelivered") || "Tuning Files Delivered", icon: Car },
    { value: "24/7", label: t("supportAvailable") || "Support Available", icon: Zap }
  ];

  const values = [
    {
      icon: Shield,
      title: t("qualityFirst") || "Quality First",
      description: t("qualityFirstDesc") || "Every tuning file is crafted with precision and tested thoroughly before delivery. We never compromise on quality."
    },
    {
      icon: Clock,
      title: t("fastDelivery") || "Fast Delivery",
      description: t("fastDeliveryDesc") || "Time is money. We deliver most tuning files within 30 minutes during business hours."
    },
    {
      icon: Heart,
      title: t("customerFocused") || "Customer Focused",
      description: t("customerFocusedDesc") || "Your success is our success. We provide dedicated support to help you grow your business."
    },
    {
      icon: Globe,
      title: t("globalReach") || "Global Reach",
      description: t("globalReachDesc") || "Serving tuning professionals in over 50 countries with localized support and expertise."
    }
  ];

  const timeline = [
    {
      year: "1999",
      title: t("foundingYear") || "The Beginning",
      description: t("foundingDesc") || "HP Chiptuningfiles was founded with a vision to provide premium tuning solutions for automotive professionals."
    },
    {
      year: "2005",
      title: t("expansionYear") || "European Expansion",
      description: t("expansionDesc") || "Expanded operations across Europe, serving tuning shops in multiple countries."
    },
    {
      year: "2012",
      title: t("innovationYear") || "Digital Innovation",
      description: t("innovationDesc") || "Launched our advanced online portal, revolutionizing how tuning files are ordered and delivered."
    },
    {
      year: "2018",
      title: t("globalYear") || "Going Global",
      description: t("globalDesc") || "Reached 20,000 customers worldwide and expanded our support team for 24/7 service."
    },
    {
      year: "2024",
      title: t("futureYear") || "New Platform",
      description: t("futureDesc") || "Launched our next-generation platform with AI-powered tools and enhanced customer experience."
    }
  ];

  const services = [
    {
      icon: Gauge,
      title: t("stage1Tuning") || "Stage 1 Tuning",
      description: t("stage1Desc") || "Optimized ECU remapping for improved power and torque while maintaining reliability."
    },
    {
      icon: Zap,
      title: t("stage2Tuning") || "Stage 2 Tuning",
      description: t("stage2Desc") || "Advanced performance tuning for vehicles with hardware modifications."
    },
    {
      icon: Wrench,
      title: t("customSolutions") || "Custom Solutions",
      description: t("customDesc") || "Tailored tuning files for specific customer requirements and unique setups."
    }
  ];

  return (
    <LandingLayout>
      <PageSEO
        title="About HP Chiptuningfiles - 25+ Years of ECU Tuning Excellence"
        description="Learn about HP Chiptuningfiles, a leading chiptuning file service provider with 25+ years experience. Trusted by 25,000+ automotive professionals worldwide for quality ECU remapping."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <OrganizationSchema />
      <WebPageSchema
        name="About HP Chiptuningfiles"
        description="Learn about HP Chiptuningfiles and our 25+ years of ECU tuning experience."
        url={`https://hp-chiptuningfiles.com${currentPath}`}
        pageType="AboutPage"
      />
      <AggregateRatingSchema ratingValue={4.9} reviewCount={2847} />
      <ReviewSchema reviews={DEFAULT_REVIEWS} />
      
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black" />
        
        {/* Animated background elements */}
        <motion.div 
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-8"
            >
              <Award className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">
                {t("trustedPartner") || "Your Trusted Partner Since 1999"}
              </span>
            </motion.div>

            <motion.h1 
              variants={fadeInUp}
              className="text-5xl md:text-7xl font-bold mb-6"
            >
              <span className="bg-gradient-to-r from-white via-gray-100 to-white bg-clip-text text-transparent">
                {t("aboutHeroTitle1") || "Powering Performance"}
              </span>
              <br />
              <span className="bg-gradient-to-r from-primary via-amber-400 to-primary bg-clip-text text-transparent">
                {t("aboutHeroTitle2") || "Worldwide"}
              </span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-10"
            >
              {t("aboutHeroSubtitle") || "For over 25 years, we've been the trusted partner for automotive professionals seeking premium chiptuning solutions. Our expertise, innovation, and commitment to quality have made us a leader in the industry."}
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link href="/pricing" asChild>
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-get-started"
                >
                  {t("getStarted") || "Get Started"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <Link href="/contact" asChild>
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-contact-us"
                >
                  {t("contactUs") || "Contact Us"}
                </LandingButton>
              </Link>
            </motion.div>
          </motion.div>
        </div>

              </section>

      {/* Stats Section - ECU Chiptuning Themed */}
      <section className="py-24 bg-gradient-to-b from-black via-gray-900/50 to-gray-900 relative overflow-hidden">
        {/* Circuit board pattern background */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="circuit" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M10 10h80v2h-80z M50 10v80 M10 50h30 M60 50h30 M30 30h10v10h-10z M60 60h10v10h-10z" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-yellow-500"/>
                <circle cx="50" cy="10" r="3" fill="currentColor" className="text-yellow-500"/>
                <circle cx="50" cy="90" r="3" fill="currentColor" className="text-yellow-500"/>
                <circle cx="10" cy="50" r="3" fill="currentColor" className="text-yellow-500"/>
                <circle cx="90" cy="50" r="3" fill="currentColor" className="text-yellow-500"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#circuit)"/>
          </svg>
        </div>

        {/* Animated glow orbs */}
        <motion.div 
          className="absolute top-10 left-10 w-64 h-64 bg-yellow-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-10 right-10 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl"
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.15, 0.3, 0.15]
          }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-4">
              <Cpu className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">Performance Metrics</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Driving Excellence in <span className="bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent">Every Tune</span>
            </h2>
          </motion.div>

          {/* Stats Grid */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {/* Stat 1 - Years Experience with Speedometer */}
            <motion.div
              variants={scaleIn}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black rounded-3xl border border-zinc-800 group-hover:border-yellow-500/50 transition-all duration-500 p-6">
                {/* ECU Chip decoration */}
                <div className="absolute -top-4 -right-4 w-20 h-20 opacity-20 group-hover:opacity-40 transition-opacity">
                  <div className="w-full h-full border-2 border-yellow-500 rounded-lg relative">
                    <div className="absolute -left-1 top-2 w-2 h-1 bg-yellow-500" />
                    <div className="absolute -left-1 top-5 w-2 h-1 bg-yellow-500" />
                    <div className="absolute -left-1 top-8 w-2 h-1 bg-yellow-500" />
                    <div className="absolute -right-1 top-2 w-2 h-1 bg-yellow-500" />
                    <div className="absolute -right-1 top-5 w-2 h-1 bg-yellow-500" />
                    <div className="absolute -right-1 top-8 w-2 h-1 bg-yellow-500" />
                  </div>
                </div>
                
                {/* Speedometer-style gauge */}
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    {/* Gauge background arc */}
                    <path
                      d="M20 80 A 40 40 0 1 1 80 80"
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    {/* Gauge filled arc */}
                    <motion.path
                      d="M20 80 A 40 40 0 1 1 80 80"
                      fill="none"
                      stroke="url(#gaugeGradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 0.95 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                    <defs>
                      <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#eab308" />
                        <stop offset="100%" stopColor="#f59e0b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Clock className="h-8 w-8 text-yellow-500" />
                  </div>
                </div>
                
                <motion.p 
                  className="text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  25+
                </motion.p>
                <p className="text-gray-400 text-center mt-2 text-sm">{t("yearsExperience") || "Years Experience"}</p>
                
                {/* Pulse effect */}
                <motion.div 
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-green-500"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
            </motion.div>

            {/* Stat 2 - Satisfied Customers with Engine Icon */}
            <motion.div
              variants={scaleIn}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black rounded-3xl border border-zinc-800 group-hover:border-yellow-500/50 transition-all duration-500 p-6">
                {/* Gear decoration */}
                <motion.div 
                  className="absolute -top-6 -right-6 opacity-20 group-hover:opacity-40 transition-opacity"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Settings className="h-16 w-16 text-yellow-500" />
                </motion.div>
                
                {/* Icon container with turbo-style ring */}
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <motion.div 
                    className="absolute inset-0 rounded-full border-4 border-dashed border-yellow-500/30"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div 
                    className="absolute inset-2 rounded-full border-2 border-yellow-500/50"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-yellow-500/20 to-amber-500/20 rounded-full">
                    <Users className="h-10 w-10 text-yellow-500" />
                  </div>
                </div>
                
                <motion.p 
                  className="text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  25K+
                </motion.p>
                <p className="text-gray-400 text-center mt-2 text-sm">{t("satisfiedCustomers") || "Satisfied Customers"}</p>
                
                {/* Activity bars */}
                <div className="flex gap-1 justify-center mt-3">
                  {[0.6, 0.8, 1, 0.7, 0.9].map((h, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-gradient-to-t from-yellow-500 to-amber-400 rounded-full"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h * 16}px` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1, duration: 0.3 }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Stat 3 - Tuning Files with ECU Chip Design */}
            <motion.div
              variants={scaleIn}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black rounded-3xl border border-zinc-800 group-hover:border-yellow-500/50 transition-all duration-500 p-6">
                {/* Circuit lines decoration */}
                <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-4 left-4 w-8 h-px bg-yellow-500" />
                  <div className="absolute top-4 left-4 w-px h-8 bg-yellow-500" />
                  <div className="absolute bottom-4 right-4 w-8 h-px bg-yellow-500" />
                  <div className="absolute bottom-4 right-4 w-px h-8 bg-yellow-500" />
                </div>
                
                {/* ECU Chip styled icon */}
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <div className="absolute inset-2 bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-lg border border-yellow-500/30 flex items-center justify-center">
                    {/* Chip pins */}
                    <div className="absolute -left-2 top-1/4 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <div className="absolute -left-2 top-1/2 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <div className="absolute -left-2 top-3/4 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <div className="absolute -right-2 top-1/4 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <div className="absolute -right-2 top-1/2 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <div className="absolute -right-2 top-3/4 w-3 h-1 bg-yellow-500/50 rounded-sm" />
                    <Cpu className="h-10 w-10 text-yellow-500" />
                  </div>
                  {/* Glowing effect */}
                  <motion.div 
                    className="absolute inset-0 rounded-lg bg-yellow-500/10"
                    animate={{ opacity: [0.1, 0.3, 0.1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                
                <motion.p 
                  className="text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  100K+
                </motion.p>
                <p className="text-gray-400 text-center mt-2 text-sm">{t("tuningFilesDelivered") || "Tuning Files"}</p>
                
                {/* Data stream effect */}
                <div className="flex gap-0.5 justify-center mt-3 overflow-hidden h-3">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 h-3 bg-yellow-500/50 rounded-sm"
                      animate={{ 
                        opacity: [0.2, 1, 0.2],
                        scaleY: [0.3, 1, 0.3]
                      }}
                      transition={{ 
                        duration: 0.8, 
                        repeat: Infinity,
                        delay: i * 0.1
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Stat 4 - 24/7 Support with Gauge Display */}
            <motion.div
              variants={scaleIn}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black rounded-3xl border border-zinc-800 group-hover:border-yellow-500/50 transition-all duration-500 p-6">
                {/* Lightning bolts decoration */}
                <motion.div 
                  className="absolute -top-2 -right-2 opacity-30 group-hover:opacity-60 transition-opacity"
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Zap className="h-12 w-12 text-yellow-500 fill-yellow-500/30" />
                </motion.div>
                
                {/* Digital gauge display */}
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <div className="absolute inset-0 rounded-xl bg-black border-2 border-yellow-500/30 overflow-hidden">
                    {/* Scan line effect */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-b from-transparent via-yellow-500/10 to-transparent"
                      animate={{ y: ["-100%", "200%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Activity className="h-10 w-10 text-yellow-500" />
                    </div>
                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-3 h-3 border-l-2 border-t-2 border-yellow-500" />
                    <div className="absolute top-0 right-0 w-3 h-3 border-r-2 border-t-2 border-yellow-500" />
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-l-2 border-b-2 border-yellow-500" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-r-2 border-b-2 border-yellow-500" />
                  </div>
                </div>
                
                <motion.p 
                  className="text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  24/7
                </motion.p>
                <p className="text-gray-400 text-center mt-2 text-sm">{t("supportAvailable") || "Expert Assistance"}</p>
                
                {/* Status indicator */}
                <div className="flex items-center justify-center gap-2 mt-3">
                  <motion.div 
                    className="w-2 h-2 rounded-full bg-green-500"
                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <span className="text-xs text-green-500 font-medium">ONLINE</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Bottom decorative line */}
          <motion.div 
            className="mt-16 flex items-center justify-center gap-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8 }}
          >
            <div className="h-px w-20 bg-gradient-to-r from-transparent to-yellow-500/50" />
            <Gauge className="h-5 w-5 text-yellow-500/50" />
            <div className="h-px w-20 bg-gradient-to-l from-transparent to-yellow-500/50" />
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: "-100px" }}
              variants={slideInLeft}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="text-white">{t("ourMission") || "Our Mission"}</span>
              </h2>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                {t("missionStatement") || "To empower automotive professionals worldwide with cutting-edge chiptuning solutions that deliver exceptional performance, reliability, and value. We believe in building lasting partnerships with our customers based on trust, expertise, and mutual success."}
              </p>
              <div className="space-y-4">
                {[
                  t("missionPoint1") || "Deliver premium quality tuning files",
                  t("missionPoint2") || "Provide industry-leading support",
                  t("missionPoint3") || "Innovate continuously for better solutions"
                ].map((point, index) => (
                  <motion.div 
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.2 }}
                  >
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-gray-300">{point}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: "-100px" }}
              variants={slideInRight}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-amber-500/30 rounded-3xl blur-2xl" />
              <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-8 border border-white/10">
                <div className="grid grid-cols-2 gap-4">
                  {services.map((service, index) => (
                    <motion.div
                      key={index}
                      className={`p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300 ${index === 2 ? 'col-span-2' : ''}`}
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <service.icon className="h-10 w-10 text-primary mb-4" />
                      <h3 className="text-lg font-semibold text-white mb-2">{service.title}</h3>
                      <p className="text-sm text-gray-400">{service.description}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {t("ourValues") || "Our Core Values"}
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t("valuesSubtitle") || "The principles that guide everything we do"}
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {values.map((value, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative h-full p-8 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center mb-6 border border-primary/30 group-hover:scale-110 transition-transform duration-300">
                    <value.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{value.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 bg-black relative overflow-hidden">
        {/* Center line - hidden on mobile */}
        <div className="absolute inset-0 hidden md:block">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-12 md:mb-20"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-primary via-amber-400 to-primary bg-clip-text text-transparent">
                {t("ourJourney") || "Our Journey"}
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t("journeySubtitle") || "25 years of innovation, growth, and excellence"}
            </p>
          </motion.div>

          {/* Mobile Timeline - vertical stack with left line */}
          <div className="md:hidden relative pl-8">
            {/* Left vertical line for mobile */}
            <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
            
            <div className="space-y-8">
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  className="relative"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  {/* Dot on the left line */}
                  <motion.div 
                    className="absolute -left-5 top-6 w-4 h-4 rounded-full bg-primary border-2 border-black"
                    whileInView={{ scale: [0, 1.2, 1] }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  />
                  
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300">
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary to-amber-400 bg-clip-text text-transparent">
                      {item.year}
                    </span>
                    <h3 className="text-lg font-semibold text-white mt-2 mb-2">{item.title}</h3>
                    <p className="text-gray-400 text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Desktop Timeline - alternating left/right */}
          <div className="hidden md:block space-y-12">
            {timeline.map((item, index) => (
              <motion.div
                key={index}
                className={`flex items-center gap-8 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                initial={{ opacity: 0, x: index % 2 === 0 ? -100 : 100 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className={`flex-1 ${index % 2 === 0 ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300 max-w-md ${index % 2 === 0 ? 'ml-auto' : 'mr-auto'}`}>
                    <span className="text-3xl font-bold bg-gradient-to-r from-primary to-amber-400 bg-clip-text text-transparent">
                      {item.year}
                    </span>
                    <h3 className="text-xl font-semibold text-white mt-2 mb-2">{item.title}</h3>
                    <p className="text-gray-400">{item.description}</p>
                  </div>
                </div>

                <div className="relative flex-shrink-0">
                  <motion.div 
                    className="w-6 h-6 rounded-full bg-primary border-4 border-black"
                    whileInView={{ scale: [0, 1.2, 1] }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  />
                </div>

                <div className="flex-1" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute top-0 right-1/4 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h2 
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              <span className="text-white">{t("readyToStart") || "Ready to Get Started?"}</span>
            </motion.h2>
            
            <motion.p 
              variants={fadeInUp}
              className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
            >
              {t("ctaDescription") || "Join over 25,000 tuning professionals worldwide who trust HP Chiptuningfiles for their performance tuning needs."}
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link href="/auth?register=true" asChild>
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-register-cta"
                >
                  {t("createAccount") || "Create Free Account"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <Link href="/pricing" asChild>
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-view-pricing"
                >
                  {t("viewPricing") || "View Pricing"}
                </LandingButton>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </LandingLayout>
  );
}
