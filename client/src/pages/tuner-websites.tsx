import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  ChevronRight,
  Globe,
  Database,
  Settings,
  Search,
  Smartphone,
  Zap,
  HeadphonesIcon,
  CheckCircle2,
  ArrowRight,
  Star,
  Quote,
  Sparkles,
  Palette,
  Code2,
  LayoutDashboard
} from "lucide-react";
import { LandingButton } from "@/components/ui/landing-button";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PageSEO, SEOHead, ServiceSchema, AggregateRatingSchema } from "@/components/SEOHead";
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

export default function TunerWebsitesPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  
  usePageMeta({ titleKey: "tunerWebsitesTitle" });
  
  const currentPath = location || "/tuner-websites";

  const features = [
    {
      icon: Database,
      title: t("tunerWebsitesFeature1Title") || "Car Database API",
      description: t("tunerWebsitesFeature1Desc") || "Integrated vehicle configurator with comprehensive database of makes, models, and engine specifications."
    },
    {
      icon: LayoutDashboard,
      title: t("tunerWebsitesFeature2Title") || "Custom Portal",
      description: t("tunerWebsitesFeature2Desc") || "Easy-to-use admin portal to manage your content, services, and customer inquiries."
    },
    {
      icon: Search,
      title: t("tunerWebsitesFeature3Title") || "SEO Optimized",
      description: t("tunerWebsitesFeature3Desc") || "Built with best SEO practices to rank higher in search engines and attract more customers."
    },
    {
      icon: Smartphone,
      title: t("tunerWebsitesFeature4Title") || "Responsive Design",
      description: t("tunerWebsitesFeature4Desc") || "Looks stunning on all devices - desktop, tablet, and mobile with fluid layouts."
    },
    {
      icon: Zap,
      title: t("tunerWebsitesFeature5Title") || "Fast Performance",
      description: t("tunerWebsitesFeature5Desc") || "Lightning-fast loading speeds with optimized code and modern hosting infrastructure."
    },
    {
      icon: HeadphonesIcon,
      title: t("tunerWebsitesFeature6Title") || "24/7 Support",
      description: t("tunerWebsitesFeature6Desc") || "Dedicated technical support team available around the clock to assist you."
    }
  ];

  const steps = [
    {
      step: "1",
      title: t("tunerWebsitesStep1Title") || "Consultation",
      description: t("tunerWebsitesStep1Desc") || "We discuss your needs, brand identity, and goals for your tuning business."
    },
    {
      step: "2",
      title: t("tunerWebsitesStep2Title") || "Design",
      description: t("tunerWebsitesStep2Desc") || "Our designers create a custom look that matches your brand and appeals to your target audience."
    },
    {
      step: "3",
      title: t("tunerWebsitesStep3Title") || "Development",
      description: t("tunerWebsitesStep3Desc") || "We build your website with all features, integrations, and optimizations."
    },
    {
      step: "4",
      title: t("tunerWebsitesStep4Title") || "Launch",
      description: t("tunerWebsitesStep4Desc") || "Your website goes live with full training and ongoing support included."
    }
  ];

  const packages = [
    {
      name: t("tunerWebsitesPackage1Name") || "Starter",
      price: t("tunerWebsitesPackage1Price") || "€999",
      description: t("tunerWebsitesPackage1Desc") || "Perfect for new tuning businesses",
      features: [
        t("tunerWebsitesPackage1Feature1") || "5 Page Website",
        t("tunerWebsitesPackage1Feature2") || "Mobile Responsive",
        t("tunerWebsitesPackage1Feature3") || "Contact Form",
        t("tunerWebsitesPackage1Feature4") || "Basic SEO Setup",
        t("tunerWebsitesPackage1Feature5") || "1 Year Hosting"
      ],
      popular: false
    },
    {
      name: t("tunerWebsitesPackage2Name") || "Professional",
      price: t("tunerWebsitesPackage2Price") || "€1,999",
      description: t("tunerWebsitesPackage2Desc") || "Most popular for growing businesses",
      features: [
        t("tunerWebsitesPackage2Feature1") || "10 Page Website",
        t("tunerWebsitesPackage2Feature2") || "Car Database Integration",
        t("tunerWebsitesPackage2Feature3") || "Admin Portal",
        t("tunerWebsitesPackage2Feature4") || "Advanced SEO",
        t("tunerWebsitesPackage2Feature5") || "2 Years Hosting",
        t("tunerWebsitesPackage2Feature6") || "Priority Support"
      ],
      popular: true
    },
    {
      name: t("tunerWebsitesPackage3Name") || "Enterprise",
      price: t("tunerWebsitesPackage3Price") || "€3,999",
      description: t("tunerWebsitesPackage3Desc") || "Full-featured solution for established shops",
      features: [
        t("tunerWebsitesPackage3Feature1") || "Unlimited Pages",
        t("tunerWebsitesPackage3Feature2") || "Full API Integration",
        t("tunerWebsitesPackage3Feature3") || "Custom Portal Features",
        t("tunerWebsitesPackage3Feature4") || "Premium SEO Package",
        t("tunerWebsitesPackage3Feature5") || "3 Years Hosting",
        t("tunerWebsitesPackage3Feature6") || "24/7 Dedicated Support",
        t("tunerWebsitesPackage3Feature7") || "Custom Integrations"
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "Michael R.",
      company: "SpeedTech Tuning",
      text: t("tunerWebsitesTestimonial1") || "The car database integration has been a game-changer for our business. Customers can easily find their vehicle and see what we offer.",
      rating: 5
    },
    {
      name: "Thomas K.",
      company: "PowerMax Performance",
      text: t("tunerWebsitesTestimonial2") || "Professional website that truly represents our brand. The admin portal makes updates incredibly easy.",
      rating: 5
    },
    {
      name: "Sarah M.",
      company: "Elite Auto Tuning",
      text: t("tunerWebsitesTestimonial3") || "Our online inquiries increased by 300% after launching our new website. Best investment we made.",
      rating: 5
    }
  ];

  const showcaseItems = [
    {
      title: t("tunerWebsitesShowcase1Title") || "Vehicle Configurator",
      description: t("tunerWebsitesShowcase1Desc") || "Interactive car database with detailed specs and tuning options",
      image: "/reseller/audi-rs6.webp"
    },
    {
      title: t("tunerWebsitesShowcase2Title") || "Service Showcase",
      description: t("tunerWebsitesShowcase2Desc") || "Beautiful galleries to display your work and services",
      image: "/reseller/porsche-yellow.webp"
    },
    {
      title: t("tunerWebsitesShowcase3Title") || "Customer Portal",
      description: t("tunerWebsitesShowcase3Desc") || "Secure area for customers to track orders and appointments",
      image: "/reseller/bentley-grey.webp"
    }
  ];

  return (
    <LandingLayout>
      <PageSEO
        title="Custom Tuner Websites | HP Chiptuningfiles"
        description="Professional website development for chiptuning businesses. Car database integration, SEO optimization, responsive design, and admin portal included. Starting at €999."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <ServiceSchema
        serviceName="Custom Tuner Website Development"
        serviceDescription="Professional website development services for chiptuning and automotive tuning businesses. Includes car database integration, SEO optimization, responsive design, admin portal, and 24/7 support."
        serviceType="Web Development Service"
      />
      <AggregateRatingSchema ratingValue={4.9} reviewCount={156} />
      {/* Hero Section with Car Background */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/porsche-blue.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/70" />
        
        <motion.div 
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="max-w-3xl"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-8"
            >
              <Globe className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesBadge") || "Professional Web Solutions"}
              </span>
            </motion.div>

            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6"
            >
              <span className="bg-gradient-to-r from-white via-gray-100 to-white bg-clip-text text-transparent">
                {t("tunerWebsitesHeroTitle1") || "Custom Websites"}
              </span>
              <br />
              <span className="bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
                {t("tunerWebsitesHeroTitle2") || "For Tuning Professionals"}
              </span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-10"
            >
              {t("tunerWebsitesHeroSubtitle") || "Stand out from the competition with a stunning, high-performance website designed specifically for chiptuning businesses. Complete with car database integration and custom management portal."}
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link href="/contact" asChild>
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-tuner-websites-cta"
                >
                  {t("tunerWebsitesCTA") || "Get Your Website"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <a href="#pricing">
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-tuner-websites-features"
                >
                  {t("tunerWebsitesExplore") || "Explore Features"}
                </LandingButton>
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <motion.div 
            className="w-6 h-10 rounded-full border-2 border-yellow-500/50 flex items-start justify-center p-1"
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <div className="w-1.5 h-3 bg-yellow-500 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 md:py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
              <Sparkles className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesFeaturesBadge") || "Powerful Features"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("tunerWebsitesFeaturesTitle") || "Everything You Need"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("tunerWebsitesFeaturesSubtitle") || "Built with the latest technology to give your tuning business the online presence it deserves"}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group relative"
                data-testid={`tuner-feature-card-${index}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative h-full p-6 md:p-8 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 flex items-center justify-center mb-6 border border-yellow-500/30 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-6 w-6 md:h-7 md:w-7 text-yellow-500" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-400 text-sm md:text-base leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Showcase Section with Car Background */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/audi-rs6.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-black/90 to-black/95" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
              <Palette className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesShowcaseBadge") || "Our Work"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("tunerWebsitesShowcaseTitle") || "See What We Build"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("tunerWebsitesShowcaseSubtitle") || "Explore the features and components we create for tuning businesses"}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {showcaseItems.map((item, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ scale: 1.02 }}
                className="group relative rounded-2xl overflow-hidden"
                data-testid={`tuner-showcase-${index}`}
              >
                <div className="aspect-[4/3] relative">
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-gray-300 text-sm">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 md:py-24 bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-yellow-500/5 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
              <Code2 className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesHowItWorksBadge") || "Our Process"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("tunerWebsitesHowItWorksTitle") || "How It Works"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("tunerWebsitesHowItWorksSubtitle") || "From concept to launch in four simple steps"}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                data-testid={`tuner-step-${index}`}
              >
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-yellow-500/50 to-transparent" />
                )}
                
                <div className="flex flex-col items-center text-center p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-yellow-500/30 transition-all duration-300">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center mb-6 shadow-lg shadow-yellow-500/30">
                    <span className="text-2xl font-bold text-black">{step.step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 md:py-24 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
              <Settings className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesPricingBadge") || "Flexible Pricing"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("tunerWebsitesPricingTitle") || "Choose Your Package"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("tunerWebsitesPricingSubtitle") || "Tailored solutions for every stage of your business"}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {packages.map((pkg, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                className={`relative rounded-2xl overflow-hidden ${pkg.popular ? 'ring-2 ring-yellow-500' : ''}`}
                data-testid={`tuner-package-${index}`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-yellow-500 to-amber-500 text-black text-center py-2 text-sm font-bold">
                    {t("tunerWebsitesMostPopular") || "MOST POPULAR"}
                  </div>
                )}
                <div className={`h-full p-6 md:p-8 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 ${pkg.popular ? 'pt-12' : ''}`}>
                  <h3 className="text-2xl font-bold text-white mb-2">{pkg.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{pkg.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-yellow-500">{pkg.price}</span>
                    <span className="text-gray-400 ml-2">{t("tunerWebsitesOneTime") || "one-time"}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/contact" asChild>
                    <LandingButton 
                      variant={pkg.popular ? "primary" : "secondary"}
                      className="w-full"
                      glow={pkg.popular}
                      data-testid={`button-package-${index}`}
                    >
                      {t("tunerWebsitesGetStarted") || "Get Started"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </LandingButton>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.p 
            className="text-center text-gray-500 mt-8 text-sm"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            {t("tunerWebsitesCustomNote") || "Need a custom solution? Contact us for a personalized quote."}
          </motion.p>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 md:py-24 bg-black relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute bottom-0 right-0 w-1/2 h-full bg-gradient-to-l from-yellow-500/5 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
              <Quote className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesTestimonialsBadge") || "Client Success"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("tunerWebsitesTestimonialsTitle") || "What Our Clients Say"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("tunerWebsitesTestimonialsSubtitle") || "Trusted by tuning professionals worldwide"}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                className="relative p-6 md:p-8 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10"
                data-testid={`tuner-testimonial-${index}`}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 leading-relaxed">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center">
                    <span className="text-black font-bold text-lg">{testimonial.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">{testimonial.name}</h4>
                    <p className="text-gray-400 text-sm">{testimonial.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section with Car Background */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/porsche-yellow.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/95" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-8"
            >
              <Globe className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("tunerWebsitesCollabBadge") || "Start Today"}
              </span>
            </motion.div>

            <motion.h2 
              variants={fadeInUp}
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            >
              <span className="text-white">{t("tunerWebsitesCollabTitle") || "Ready to Transform Your Business?"}</span>
            </motion.h2>
            
            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
            >
              {t("tunerWebsitesCollabDesc") || "Get a professional website that sets you apart from the competition. Contact us today for a free consultation and let's build something amazing together."}
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row justify-center gap-4"
            >
              <Link href="/contact" asChild>
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-tuner-cta-final"
                >
                  {t("tunerWebsitesCollabCTA") || "Get Free Consultation"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <Link href="/pricing" asChild>
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-tuner-pricing"
                >
                  {t("viewPricing") || "View Our Services"}
                </LandingButton>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </LandingLayout>
  );
}
