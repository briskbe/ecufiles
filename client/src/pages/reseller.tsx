import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  ChevronRight,
  Zap,
  Shield,
  Users,
  Settings,
  Award,
  Percent,
  Handshake,
  Store,
  Cable,
  CheckCircle2,
  ArrowRight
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

export default function ResellerPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  
  usePageMeta({ titleKey: "resellerTitle" });
  
  const currentPath = location || "/reseller";

  const benefits = [
    {
      icon: Percent,
      title: t("resellerBenefit1Title") || "Special Discounts",
      description: t("resellerBenefit1Desc") || "Get exclusive pricing and volume discounts on all tuning files as a reseller partner."
    },
    {
      icon: Zap,
      title: t("resellerBenefit2Title") || "Priority Support",
      description: t("resellerBenefit2Desc") || "Dedicated support channel with faster response times for all reseller partners."
    },
    {
      icon: Shield,
      title: t("resellerBenefit3Title") || "Quality Guaranteed",
      description: t("resellerBenefit3Desc") || "All files are tested and verified by our expert team before delivery."
    },
    {
      icon: Users,
      title: t("resellerBenefit4Title") || "Training & Support",
      description: t("resellerBenefit4Desc") || "Comprehensive training materials and ongoing technical support."
    }
  ];

  const slaveToolSteps = [
    {
      step: "1",
      title: t("resellerStep1Title") || "Register Your Tool",
      description: t("resellerStep1Desc") || "Create an account and register your Slave tool serial number in our system."
    },
    {
      step: "2",
      title: t("resellerStep2Title") || "Get Verified",
      description: t("resellerStep2Desc") || "Our team verifies your tool and approves your reseller status."
    },
    {
      step: "3",
      title: t("resellerStep3Title") || "Start Ordering",
      description: t("resellerStep3Desc") || "Access discounted pricing and start ordering tuning files immediately."
    }
  ];

  const shopBenefits = [
    t("resellerShopBenefit1") || "Full access to our tuning database",
    t("resellerShopBenefit2") || "White-label solutions available",
    t("resellerShopBenefit3") || "Marketing materials provided",
    t("resellerShopBenefit4") || "Technical training included",
    t("resellerShopBenefit5") || "Dedicated account manager",
    t("resellerShopBenefit6") || "Flexible payment options"
  ];

  return (
    <LandingLayout>
      <PageSEO
        title="Become a Reseller Partner - HP Chiptuningfiles Dealer Program"
        description="Join HP Chiptuningfiles reseller program. Exclusive discounts, priority support, and white-label solutions for tuning professionals. Start your partnership today."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <ServiceSchema
        serviceName="HP Chiptuningfiles Reseller Program"
        serviceDescription="Professional reseller partnership program for automotive tuning businesses with exclusive discounts and support."
      />
      <AggregateRatingSchema ratingValue={4.9} reviewCount={2847} />
      
      {/* Hero Section with Car Background */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/porsche-blue.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/60" />
        
        <motion.div 
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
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
              <Handshake className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("resellerBadge") || "Partner Program"}
              </span>
            </motion.div>

            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6"
            >
              <span className="bg-gradient-to-r from-white via-gray-100 to-white bg-clip-text text-transparent">
                {t("resellerHeroTitle1") || "Become a"}
              </span>
              <br />
              <span className="bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
                {t("resellerHeroTitle2") || "Reseller Partner"}
              </span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-10"
            >
              {t("resellerHeroSubtitle") || "Connect your Slave tool to our Master and unlock exclusive discounts, priority support, and grow your chiptuning business with our partnership program."}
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
                  data-testid="button-become-reseller"
                >
                  {t("resellerCTA") || "Become a Reseller"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("resellerBenefitsTitle") || "Why Partner With Us?"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              {t("resellerBenefitsSubtitle") || "Join our network of successful resellers and grow your business"}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group relative"
                data-testid={`benefit-card-${index}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative h-full p-6 md:p-8 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 flex items-center justify-center mb-6 border border-yellow-500/30 group-hover:scale-110 transition-transform duration-300">
                    <benefit.icon className="h-6 w-6 md:h-7 md:w-7 text-yellow-500" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-white mb-3">{benefit.title}</h3>
                  <p className="text-gray-400 text-sm md:text-base leading-relaxed">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Slave Tool Connection Section with Car Background */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/audi-rs6.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-black/90 to-black/95" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
                <Cable className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-yellow-500 font-medium">
                  {t("resellerSlaveToolBadge") || "Slave Tool Integration"}
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
                <span className="text-white">{t("resellerSlaveToolTitle") || "Connect Your"}</span>
                <br />
                <span className="bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent">
                  {t("resellerSlaveToolTitle2") || "Slave Tool"}
                </span>
              </h2>
              
              <p className="text-lg text-gray-300 mb-8">
                {t("resellerSlaveToolDesc") || "Link your Slave tuning tool to our Master system and get instant access to premium tuning files at discounted reseller rates. Our seamless integration makes it easy to serve your customers faster."}
              </p>

              <div className="space-y-4">
                {slaveToolSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 hover:border-yellow-500/30 transition-all duration-300"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    data-testid={`slave-step-${index}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-black font-bold">{step.step}</span>
                    </div>
                    <div>
                      <h3 className="text-white font-semibold mb-1">{step.title}</h3>
                      <p className="text-gray-400 text-sm">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-3xl blur-2xl" />
              <div className="relative bg-gradient-to-br from-zinc-900 to-black rounded-3xl p-6 md:p-8 border border-white/10">
                <div className="flex items-center gap-3 mb-6">
                  <Settings className="h-8 w-8 text-yellow-500" />
                  <h3 className="text-xl font-bold text-white">{t("resellerSupportedTools") || "Supported Tools"}</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {["Alientech KESS3", "Autotuner", "CMD Flash", "Dimsport", "Magic Motorsport", "PCMFlash", "BitEdit", "WinOLS"].map((tool, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-2 p-3 bg-white/5 rounded-lg border border-white/10"
                      data-testid={`supported-tool-${i}`}
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{tool}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/30">
                  <p className="text-yellow-500 text-sm">
                    {t("resellerToolNote") || "Don't see your tool? Contact us for compatibility information."}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Open a Chiptuning Shop Section */}
      <section className="py-20 md:py-24 bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-yellow-500/5 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1"
            >
              <div 
                className="relative rounded-3xl overflow-hidden aspect-[4/3]"
              >
                <img 
                  src="/reseller/bentley-grey.webp" 
                  alt="Chiptuning Shop"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-2 text-yellow-500">
                    <Award className="h-5 w-5" />
                    <span className="text-sm font-medium">{t("resellerImageCaption") || "Professional tuning environment"}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-1 lg:order-2"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-6">
                <Store className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-yellow-500 font-medium">
                  {t("resellerShopBadge") || "Start Your Business"}
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
                <span className="text-white">{t("resellerShopTitle") || "Open Your Own"}</span>
                <br />
                <span className="bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent">
                  {t("resellerShopTitle2") || "Chiptuning Shop"}
                </span>
              </h2>
              
              <p className="text-lg text-gray-300 mb-8">
                {t("resellerShopDesc") || "Interested in starting a chiptuning business? We provide everything you need to launch successfully, from training to ongoing support and access to our extensive tuning file database."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                {shopBenefits.map((benefit, index) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-2"
                    data-testid={`shop-benefit-${index}`}
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{benefit}</span>
                  </div>
                ))}
              </div>

              <Link href="/contact" asChild>
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-start-shop"
                >
                  {t("resellerShopCTA") || "Get Started Today"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Collaboration CTA Section with Car Background */}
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
              <Handshake className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-500 font-medium">
                {t("resellerCollabBadge") || "Let's Work Together"}
              </span>
            </motion.div>

            <motion.h2 
              variants={fadeInUp}
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            >
              <span className="text-white">{t("resellerCollabTitle") || "Ready to Collaborate?"}</span>
            </motion.h2>
            
            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
            >
              {t("resellerCollabDesc") || "Whether you're an established tuning shop or just starting out, we're here to help you succeed. Contact us today to discuss partnership opportunities."}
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
                  data-testid="button-contact-collab"
                >
                  {t("resellerCollabCTA") || "Contact Us Now"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <Link href="/about" asChild>
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-learn-more"
                >
                  {t("learnMore") || "Learn More About Us"}
                </LandingButton>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </LandingLayout>
  );
}
