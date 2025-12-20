import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  ChevronRight,
  Server,
  Users,
  Shield,
  Zap,
  Database,
  Globe,
  CreditCard,
  FileCode,
  LayoutDashboard,
  Bell,
  Mail,
  BarChart3,
  Settings,
  Ticket,
  Receipt,
  Building2,
  Clock,
  Layers,
  CheckCircle2,
  ArrowRight,
  Star,
  Sparkles,
  Rocket,
  Lock,
  Cloud,
  Smartphone,
  Headphones,
  TrendingUp,
  Package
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

export default function FileservicePlatformPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  
  usePageMeta({ titleKey: "fileservicePlatformTitle" });
  
  const currentPath = location || "/fileservice-platform";

  const platformFeatures = [
    {
      icon: Globe,
      title: t("fspFeatureWebsiteTitle") || "Professional Website",
      description: t("fspFeatureWebsiteDesc") || "A stunning, SEO-optimized website designed for chiptuning businesses with car database integration and vehicle configurator."
    },
    {
      icon: Users,
      title: t("fspFeatureUserPortalTitle") || "Customer Portal",
      description: t("fspFeatureUserPortalDesc") || "Secure portal where your customers can upload files, track orders, manage credits, and communicate with your team."
    },
    {
      icon: LayoutDashboard,
      title: t("fspFeatureAdminTitle") || "Admin Dashboard",
      description: t("fspFeatureAdminDesc") || "Powerful admin panel to manage orders, customers, pricing, invoices, and all aspects of your tuning file business."
    },
    {
      icon: FileCode,
      title: t("fspFeatureFileServiceTitle") || "File Service System",
      description: t("fspFeatureFileServiceDesc") || "Complete order management with file uploads, status tracking, notifications, and secure file delivery."
    },
    {
      icon: CreditCard,
      title: t("fspFeaturePaymentsTitle") || "Payment Integration",
      description: t("fspFeaturePaymentsDesc") || "Built-in payment processing with credit packages, subscriptions, and automatic invoice generation."
    },
    {
      icon: Bell,
      title: t("fspFeatureNotificationsTitle") || "Real-time Notifications",
      description: t("fspFeatureNotificationsDesc") || "Instant email and in-app notifications for new orders, file updates, and customer messages."
    }
  ];

  const adminFeatures = [
    {
      icon: Building2,
      title: t("fspAdminCompaniesTitle") || "Customer Management",
      description: t("fspAdminCompaniesDesc") || "View and manage all customers, their order history, credit balance, and account details in one place."
    },
    {
      icon: FileCode,
      title: t("fspAdminFileServicesTitle") || "File Service Orders",
      description: t("fspAdminFileServicesDesc") || "Process tuning file requests with complete vehicle info, upload modified files, and manage order status."
    },
    {
      icon: Receipt,
      title: t("fspAdminInvoicesTitle") || "Invoice Management",
      description: t("fspAdminInvoicesDesc") || "Automatic PDF invoice generation, payment tracking, and complete billing history."
    },
    {
      icon: Ticket,
      title: t("fspAdminSupportTitle") || "Support Tickets",
      description: t("fspAdminSupportDesc") || "Built-in helpdesk with ticket management, priority levels, and email integration."
    },
    {
      icon: Package,
      title: t("fspAdminSubscriptionsTitle") || "Subscription Plans",
      description: t("fspAdminSubscriptionsDesc") || "Create and manage subscription packages with credits per month, discounts, and automated billing."
    },
    {
      icon: Mail,
      title: t("fspAdminEmailTitle") || "Email Templates",
      description: t("fspAdminEmailDesc") || "Customizable email templates for all notifications with multi-language support."
    },
    {
      icon: Layers,
      title: t("fspAdminTuningTitle") || "Tuning Options",
      description: t("fspAdminTuningDesc") || "Configure tuning stages, DPF/EGR options, and pricing for all your services."
    },
    {
      icon: Clock,
      title: t("fspAdminHoursTitle") || "Opening Hours",
      description: t("fspAdminHoursDesc") || "Set your business hours displayed on the website with real-time availability status."
    },
    {
      icon: BarChart3,
      title: t("fspAdminAnalyticsTitle") || "Analytics Dashboard",
      description: t("fspAdminAnalyticsDesc") || "Track revenue, orders, customer activity, and business growth with detailed reports."
    }
  ];

  const userPortalFeatures = [
    {
      icon: FileCode,
      title: t("fspUserUploadTitle") || "Easy File Upload",
      description: t("fspUserUploadDesc") || "Customers upload ECU files with complete vehicle information and tuning preferences."
    },
    {
      icon: Clock,
      title: t("fspUserTrackingTitle") || "Order Tracking",
      description: t("fspUserTrackingDesc") || "Real-time status updates from submission to completion with email notifications."
    },
    {
      icon: CreditCard,
      title: t("fspUserCreditsTitle") || "Credit System",
      description: t("fspUserCreditsDesc") || "Buy credits with multiple payment methods, view balance, and transaction history."
    },
    {
      icon: Receipt,
      title: t("fspUserInvoicesTitle") || "Invoice Access",
      description: t("fspUserInvoicesDesc") || "Download all invoices as PDF with complete order and payment details."
    },
    {
      icon: Ticket,
      title: t("fspUserSupportTitle") || "Support Access",
      description: t("fspUserSupportDesc") || "Create and manage support tickets directly from the portal."
    },
    {
      icon: Settings,
      title: t("fspUserProfileTitle") || "Profile Management",
      description: t("fspUserProfileDesc") || "Update company details, billing information, and notification preferences."
    }
  ];

  const benefits = [
    {
      title: t("fspBenefit1Title") || "Launch in Weeks, Not Months",
      description: t("fspBenefit1Desc") || "Get your complete platform up and running quickly with our proven solution."
    },
    {
      title: t("fspBenefit2Title") || "Fully Customized to Your Brand",
      description: t("fspBenefit2Desc") || "Your logo, colors, and branding throughout the entire platform."
    },
    {
      title: t("fspBenefit3Title") || "No Technical Skills Required",
      description: t("fspBenefit3Desc") || "Easy-to-use interface designed for tuning professionals, not developers."
    },
    {
      title: t("fspBenefit4Title") || "Ongoing Support & Updates",
      description: t("fspBenefit4Desc") || "Continuous improvements, security updates, and dedicated technical support."
    }
  ];

  const techSpecs = [
    { label: t("fspTechHosting") || "Cloud Hosting", value: t("fspTechHostingValue") || "99.9% Uptime Guaranteed" },
    { label: t("fspTechSecurity") || "Security", value: t("fspTechSecurityValue") || "SSL, Encryption, Backups" },
    { label: t("fspTechLanguages") || "Languages", value: t("fspTechLanguagesValue") || "8+ Languages Supported" },
    { label: t("fspTechMobile") || "Mobile Ready", value: t("fspTechMobileValue") || "Responsive on All Devices" },
    { label: t("fspTechStorage") || "File Storage", value: t("fspTechStorageValue") || "Secure Cloud Storage" },
    { label: t("fspTechEmail") || "Email System", value: t("fspTechEmailValue") || "Integrated Email Delivery" }
  ];

  return (
    <LandingLayout>
      <PageSEO
        title={t("fspPageTitle") || "Fileservice Platform | Complete SaaS Solution for Tuning Files"}
        description={t("fspPageDescription") || "Launch your own tuning file business with our complete SaaS platform. Professional website, customer portal, and powerful admin dashboard included."}
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <ServiceSchema
        serviceName="Fileservice Platform - Complete SaaS Solution"
        serviceDescription="Complete white-label SaaS platform for chiptuning and tuning file businesses. Includes professional website, customer portal with file upload and order tracking, and comprehensive admin dashboard for business management."
        serviceType="SaaS Platform"
      />
      <AggregateRatingSchema ratingValue={4.9} reviewCount={89} />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/bentley-grey.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/90 to-black/80" />
        
        <motion.div 
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-8"
            >
              <Rocket className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">
                {t("fspBadge") || "Complete SaaS Solution"}
              </span>
            </motion.div>

            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6"
            >
              <span className="bg-gradient-to-r from-white via-gray-100 to-white bg-clip-text text-transparent">
                {t("fspHeroTitle1") || "Launch Your Own"}
              </span>
              <br />
              <span className="bg-gradient-to-r from-primary via-red-400 to-primary bg-clip-text text-transparent">
                {t("fspHeroTitle2") || "Fileservice Platform"}
              </span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-6 max-w-3xl mx-auto"
            >
              {t("fspHeroSubtitle") || "Everything you need to run a professional tuning file business. Professional website, customer portal, and powerful admin dashboard - all in one complete package."}
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-4 mb-12"
            >
              <div className="flex items-center gap-2 text-gray-400">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>{t("fspHeroCheck1") || "Custom Website"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>{t("fspHeroCheck2") || "Customer Portal"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>{t("fspHeroCheck3") || "Admin Dashboard"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>{t("fspHeroCheck4") || "24/7 Support"}</span>
              </div>
            </motion.div>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/contact">
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-fsp-cta"
                >
                  {t("fspCTA") || "Get Started Today"}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <a href="#features">
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-fsp-features"
                >
                  {t("fspExplore") || "Explore Features"}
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
            className="w-6 h-10 rounded-full border-2 border-primary/50 flex items-start justify-center p-1"
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <div className="w-1.5 h-3 bg-primary rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* What You Get Section */}
      <section id="features" className="py-20 md:py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
              <Package className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">
                {t("fspWhatYouGetBadge") || "Complete Package"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspWhatYouGetTitle") || "Everything You Need"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              {t("fspWhatYouGetSubtitle") || "A complete SaaS platform designed specifically for tuning file providers. From customer-facing website to powerful back-office tools."}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {platformFeatures.map((feature, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group relative"
                data-testid={`fsp-feature-card-${index}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-red-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative h-full p-6 md:p-8 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-primary/20 to-red-500/20 flex items-center justify-center mb-6 border border-primary/30 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-6 w-6 md:h-7 md:w-7 text-primary" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-400 text-sm md:text-base leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Admin Dashboard Section */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/audi-rs6.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-black/95 to-black/95" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 mb-6">
              <LayoutDashboard className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-blue-500 font-medium">
                {t("fspAdminBadge") || "Powerful Admin Panel"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspAdminTitle") || "Complete Admin Dashboard"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              {t("fspAdminSubtitle") || "Manage every aspect of your tuning file business from one powerful dashboard. Built by tuning professionals, for tuning professionals."}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {adminFeatures.map((feature, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                className="group"
                data-testid={`fsp-admin-feature-${index}`}
              >
                <div className="h-full p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-xl border border-white/10 hover:border-blue-500/30 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0 border border-blue-500/30">
                      <feature.icon className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Admin Screenshot */}
          <motion.div 
            className="mt-16 relative"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-1 shadow-2xl shadow-blue-500/20">
              <div className="bg-gray-900 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-b border-gray-700">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <div className="ml-4 text-sm text-gray-400">admin.yourplatform.com</div>
                </div>
                <img 
                  src="/platform/admin_dashboard_interface_mockup.png" 
                  alt="Admin Dashboard Interface"
                  className="w-full h-auto"
                  data-testid="img-admin-dashboard-screenshot"
                />
              </div>
            </div>
          </motion.div>

          {/* Additional Admin Screenshots */}
          <motion.div 
            className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div variants={scaleIn} className="relative group">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-1 shadow-xl">
                <div className="bg-gray-900 rounded-lg overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 border-b border-gray-700">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <img 
                    src="/platform/file_upload_form_interface.png" 
                    alt="File Upload Interface"
                    className="w-full h-auto"
                    data-testid="img-file-upload-screenshot"
                  />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                <h4 className="text-white font-semibold">{t("fspScreenshotFileUpload") || "File Upload System"}</h4>
                <p className="text-gray-400 text-sm">{t("fspScreenshotFileUploadDesc") || "Easy ECU file submission with vehicle details"}</p>
              </div>
            </motion.div>

            <motion.div variants={scaleIn} className="relative group">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-1 shadow-xl">
                <div className="bg-gray-900 rounded-lg overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 border-b border-gray-700">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <img 
                    src="/platform/invoice_management_interface.png" 
                    alt="Invoice Management Interface"
                    className="w-full h-auto"
                    data-testid="img-invoice-management-screenshot"
                  />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                <h4 className="text-white font-semibold">{t("fspScreenshotInvoices") || "Invoice Management"}</h4>
                <p className="text-gray-400 text-sm">{t("fspScreenshotInvoicesDesc") || "Automatic PDF generation and payment tracking"}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* User Portal Section */}
      <section className="py-20 md:py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30 mb-6">
              <Users className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-500 font-medium">
                {t("fspUserPortalBadge") || "Customer Experience"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspUserPortalTitle") || "Customer Portal"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              {t("fspUserPortalSubtitle") || "Give your customers a professional, easy-to-use portal to manage their tuning file orders, credits, and support tickets."}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {userPortalFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={scaleIn}
                  className="p-5 bg-gradient-to-br from-white/5 to-white/0 rounded-xl border border-white/10 hover:border-green-500/30 transition-all duration-300"
                  data-testid={`fsp-user-feature-${index}`}
                >
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center mb-4 border border-green-500/30">
                    <feature.icon className="h-5 w-5 text-green-500" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* User Portal Screenshot */}
            <motion.div 
              className="relative"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-1 shadow-2xl shadow-green-500/20">
                <div className="bg-gray-900 rounded-xl overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-b border-gray-700">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <div className="ml-4 text-sm text-gray-400">portal.yourplatform.com/dashboard</div>
                  </div>
                  <img 
                    src="/platform/customer_portal_dashboard_mockup.png" 
                    alt="Customer Portal Dashboard"
                    className="w-full h-auto"
                    data-testid="img-customer-portal-screenshot"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 mb-6">
              <Sparkles className="h-4 w-4 text-purple-500" />
              <span className="text-sm text-purple-500 font-medium">
                {t("fspBenefitsBadge") || "Why Choose Us"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspBenefitsTitle") || "Built for Success"}</span>
            </h2>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="flex items-start gap-4 p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10"
                data-testid={`fsp-benefit-${index}`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{benefit.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Tech Specs Section */}
      <section className="py-20 md:py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 mb-6">
              <Server className="h-4 w-4 text-cyan-500" />
              <span className="text-sm text-cyan-500 font-medium">
                {t("fspTechBadge") || "Enterprise Grade"}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspTechTitle") || "Technical Specifications"}</span>
            </h2>
          </motion.div>

          <motion.div 
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {techSpecs.map((spec, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                className="p-4 bg-gradient-to-br from-white/5 to-white/0 rounded-xl border border-white/10 text-center"
                data-testid={`fsp-tech-${index}`}
              >
                <div className="text-cyan-500 text-xs font-medium mb-2">{spec.label}</div>
                <div className="text-white font-semibold text-sm">{spec.value}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/reseller/porsche-yellow.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/90 to-black/85" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            className="text-center"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="text-white">{t("fspCTATitle") || "Ready to Launch Your Platform?"}</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
              {t("fspCTASubtitle") || "Join the growing number of tuning professionals who trust our platform to power their business. Get in touch today for a free consultation."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <LandingButton 
                  variant="primary"
                  size="lg"
                  glow
                  data-testid="button-fsp-cta-bottom"
                >
                  {t("fspCTAButton") || "Request a Demo"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </LandingButton>
              </Link>
              <a href="https://wa.me/32486699937" target="_blank" rel="noopener noreferrer">
                <LandingButton 
                  variant="secondary"
                  size="lg"
                  data-testid="button-fsp-whatsapp"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 mr-2 fill-current">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  {t("fspCTAWhatsApp") || "Chat on WhatsApp"}
                </LandingButton>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </LandingLayout>
  );
}
