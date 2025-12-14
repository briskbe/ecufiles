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
  Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";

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
  const { t } = useI18n();
  
  usePageMeta({ titleKey: "aboutUs" });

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
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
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
              <Link href="/auth?register=true">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold px-8 py-6 text-lg"
                  data-testid="button-get-started"
                >
                  {t("getStarted") || "Get Started"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 px-8 py-6 text-lg"
                  data-testid="button-contact-us"
                >
                  {t("contactUs") || "Contact Us"}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 rounded-full bg-primary" />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative text-center p-8 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300">
                  <stat.icon className="h-8 w-8 text-primary mx-auto mb-4" />
                  <motion.p 
                    className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-amber-400 bg-clip-text text-transparent"
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                  >
                    {stat.value}
                  </motion.p>
                  <p className="text-gray-400 mt-2">{stat.label}</p>
                </div>
              </motion.div>
            ))}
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
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-20"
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

          <div className="space-y-12">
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

                <div className="flex-1 hidden md:block" />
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
              <Link href="/auth?register=true">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold px-10 py-6 text-lg shadow-lg shadow-primary/30"
                  data-testid="button-register-cta"
                >
                  {t("createAccount") || "Create Free Account"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 px-10 py-6 text-lg"
                  data-testid="button-view-pricing"
                >
                  {t("viewPricing") || "View Pricing"}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </LandingLayout>
  );
}
