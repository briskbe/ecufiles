import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Globe,
  Settings,
  Moon,
  Sun,
  Database,
  Palette,
  MessageSquare,
  Check,
  CheckCircle,
  Car,
  Zap,
  Code,
  ArrowRight,
  Play,
  Sparkles,
  Languages,
  Layers,
  Shield,
  Rocket,
  Star,
  Loader2,
} from "lucide-react";

const AnimatedCounter = ({ end, duration = 2, suffix = "" }: { end: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

const FeatureCard = ({ icon: Icon, title, description, delay = 0 }: { icon: any; title: string; description: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
    >
      <Card className="relative overflow-hidden bg-gradient-to-br from-card/80 to-card border-border/50 hover:border-primary/50 transition-all duration-500 group h-full">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardContent className="p-6 relative">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">{title}</h3>
          <p className="text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const USPSection = ({ 
  icon: Icon, 
  title, 
  description, 
  features,
  reversed = false,
  gradient = "from-primary/20"
}: { 
  icon: any; 
  title: string; 
  description: string; 
  features: string[];
  reversed?: boolean;
  gradient?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: reversed ? 50 : -50 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8 }}
      className={`flex flex-col ${reversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} gap-8 lg:gap-16 items-center`}
    >
      <div className="flex-1 space-y-6">
        <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full bg-gradient-to-r ${gradient} to-transparent`}>
          <Icon className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-primary">Feature Highlight</span>
        </div>
        <h3 className="text-3xl lg:text-4xl font-bold">{title}</h3>
        <p className="text-lg text-muted-foreground leading-relaxed">{description}</p>
        <ul className="space-y-3">
          {features.map((feature, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Check className="h-3.5 w-3.5 text-primary" />
              </div>
              <span>{feature}</span>
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="flex-1 relative">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} to-transparent blur-3xl opacity-30 rounded-full`} />
        <motion.div
          initial={{ scale: 0.8, rotate: -5 }}
          animate={isInView ? { scale: 1, rotate: 0 } : {}}
          transition={{ duration: 0.8, type: "spring" }}
          className="relative bg-gradient-to-br from-card to-card/50 border border-border/50 rounded-2xl p-8 shadow-2xl"
        >
          <div className="h-48 lg:h-64 flex items-center justify-center">
            <Icon className="h-24 w-24 lg:h-32 lg:w-32 text-primary/50" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default function IframeLanding() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { user } = useAuth();
  const [location] = useLocation();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const [isDemoLight, setIsDemoLight] = useState(false);
  
  // VAT calculation based on user profile
  const basePrice = 349;
  const isBelgian = user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasVatNumber;
  const vatAmount = isVatExempted ? 0 : basePrice * 0.21;
  const totalPrice = basePrice + vatAmount;
  
  // Check for success message from payment redirect
  const showSuccess = typeof window !== 'undefined' && window.location.search.includes('purchase=success');

  // Check if user already has iFrame subscription
  const { data: iframeStatus } = useQuery({
    queryKey: ["/api/iframe/status"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/iframe/status");
      return response.json();
    },
  });
  
  const hasPurchased = iframeStatus?.hasPurchased || showSuccess;

  // Purchase mutation
  const purchaseMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/iframe/purchase");
      return response.json();
    },
    onSuccess: (data) => {
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to initiate purchase. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = () => {
    purchaseMutation.mutate();
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen">
        {/* Success Message - Just Purchased */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto px-4 pt-8"
          >
            <Alert className="bg-green-500/10 border-green-500/50">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <AlertTitle className="text-green-500 font-semibold">iFrame License Purchased Successfully!</AlertTitle>
              <AlertDescription className="text-green-400/90">
                Thank you for your purchase! Our engineers will contact you within 24 hours to set up your iFrame access and provide you with your unique integration code.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
        
        {/* Already Purchased - Setup in Progress */}
        {hasPurchased && !showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto px-4 pt-8"
          >
            <Card className="border-2 border-primary/50 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Settings className="h-7 w-7 text-primary animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-primary mb-2">Your iFrame is Being Set Up</h3>
                    <p className="text-muted-foreground mb-3">
                      Thank you for your purchase! Our engineering team is currently preparing your custom iFrame integration. 
                      We will contact you within <span className="text-primary font-semibold">24 hours</span> with your unique integration code and setup instructions.
                    </p>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
                        <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                        <span className="text-primary font-medium">Setup in progress</span>
                      </div>
                      <span className="text-muted-foreground">Questions? Contact support@hp-chiptuningfiles.com</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
        {/* Hero Section */}
        <motion.section
          ref={heroRef}
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="relative overflow-hidden py-12 lg:py-20"
        >
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-8">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Badge variant="outline" className="px-4 py-2 text-sm border-primary/50 bg-primary/10">
                  <Sparkles className="h-4 w-4 mr-2 text-primary" />
                  Car Database iFrame API
                </Badge>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight"
              >
                The Most Powerful{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-400 to-primary">
                  Car Tuning Database
                </span>
                <br />for Your Website
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-muted-foreground max-w-3xl mx-auto"
              >
                Integrate our comprehensive car configurator and tuning specifications database 
                into your website with just a few lines of code. Fully customizable, multi-language support.
              </motion.p>

            </div>

            {/* Demo Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-16"
            >
              <Card className={`overflow-hidden border-2 border-border/50 shadow-2xl ${isDemoLight ? 'bg-white' : 'bg-card'}`}>
                <div className={`p-4 border-b flex items-center justify-between ${isDemoLight ? 'bg-gray-100 border-gray-200' : 'bg-muted/50 border-border'}`}>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                  </div>
                  <span className={`text-sm font-mono ${isDemoLight ? 'text-gray-600' : 'text-muted-foreground'}`}>
                    your-website.com/tuning-configurator
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsDemoLight(!isDemoLight)}
                    className="gap-2"
                    data-testid="button-toggle-theme"
                  >
                    {isDemoLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                    {isDemoLight ? "Dark" : "Light"}
                  </Button>
                </div>
                <CardContent className="p-6 lg:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className={`p-4 rounded-xl ${isDemoLight ? 'bg-gray-50 border border-gray-200' : 'bg-muted/30 border border-border/50'}`}>
                      <label className={`text-sm font-medium mb-2 block ${isDemoLight ? 'text-gray-700' : 'text-foreground'}`}>
                        Brand
                      </label>
                      <div className={`p-3 rounded-lg flex items-center gap-2 ${isDemoLight ? 'bg-white border border-gray-300' : 'bg-background border border-border'}`}>
                        <Car className={`h-5 w-5 ${isDemoLight ? 'text-gray-400' : 'text-muted-foreground'}`} />
                        <span className={isDemoLight ? 'text-gray-900' : ''}>BMW</span>
                      </div>
                    </div>
                    <div className={`p-4 rounded-xl ${isDemoLight ? 'bg-gray-50 border border-gray-200' : 'bg-muted/30 border border-border/50'}`}>
                      <label className={`text-sm font-medium mb-2 block ${isDemoLight ? 'text-gray-700' : 'text-foreground'}`}>
                        Model
                      </label>
                      <div className={`p-3 rounded-lg flex items-center gap-2 ${isDemoLight ? 'bg-white border border-gray-300' : 'bg-background border border-border'}`}>
                        <Layers className={`h-5 w-5 ${isDemoLight ? 'text-gray-400' : 'text-muted-foreground'}`} />
                        <span className={isDemoLight ? 'text-gray-900' : ''}>M3 Competition</span>
                      </div>
                    </div>
                    <div className={`p-4 rounded-xl ${isDemoLight ? 'bg-gray-50 border border-gray-200' : 'bg-muted/30 border border-border/50'}`}>
                      <label className={`text-sm font-medium mb-2 block ${isDemoLight ? 'text-gray-700' : 'text-foreground'}`}>
                        Engine
                      </label>
                      <div className={`p-3 rounded-lg flex items-center gap-2 ${isDemoLight ? 'bg-white border border-gray-300' : 'bg-background border border-border'}`}>
                        <Zap className={`h-5 w-5 ${isDemoLight ? 'text-gray-400' : 'text-muted-foreground'}`} />
                        <span className={isDemoLight ? 'text-gray-900' : ''}>3.0 M TwinPower 510hp</span>
                      </div>
                    </div>
                  </div>
                  <div className={`mt-6 p-6 rounded-xl ${isDemoLight ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200' : 'bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-sm ${isDemoLight ? 'text-gray-600' : 'text-muted-foreground'}`}>Stage 1 Tuning Potential</p>
                        <p className={`text-3xl font-bold ${isDemoLight ? 'text-gray-900' : 'text-foreground'}`}>+70 HP</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm ${isDemoLight ? 'text-gray-600' : 'text-muted-foreground'}`}>New Power Output</p>
                        <p className={`text-3xl font-bold text-primary`}>580 HP</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.section>

        {/* Stats Section */}
        <section className="py-16 border-y border-border/50 bg-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { value: 30000, suffix: "+", label: "Car Specifications" },
                { value: 8, suffix: "+", label: "Languages" },
                { value: 500, suffix: "+", label: "Active Integrations" },
                { value: 99.9, suffix: "%", label: "Uptime" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="text-4xl lg:text-5xl font-bold text-primary">
                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-muted-foreground mt-2">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Badge variant="outline" className="mb-4">Why Choose Us</Badge>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Everything You Need to Enhance Your Website
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our iFrame solution provides a complete, ready-to-use car tuning database 
                that seamlessly integrates with any website.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FeatureCard
                icon={Languages}
                title="8+ Languages"
                description="Reach customers worldwide with built-in support for English, German, Dutch, French, Turkish, Polish, Spanish, and more."
                delay={0}
              />
              <FeatureCard
                icon={Settings}
                title="Flexible Configurator"
                description="The most customizable car configurator on the market. Adapt every aspect to match your business needs."
                delay={0.1}
              />
              <FeatureCard
                icon={Palette}
                title="Light & Dark Modes"
                description="Seamlessly match your website's theme with automatic light and dark mode support."
                delay={0.2}
              />
              <FeatureCard
                icon={Database}
                title="30,000+ Specifications"
                description="Access our comprehensive database with detailed tuning specifications for virtually every vehicle."
                delay={0.3}
              />
              <FeatureCard
                icon={Rocket}
                title="Custom Portal"
                description="Manage styling, upload your logo, and create upsell messages through your personal management portal."
                delay={0.4}
              />
              <FeatureCard
                icon={Code}
                title="Easy Integration"
                description="Copy and paste a simple code snippet. No complex setup required - works with any website platform."
                delay={0.5}
              />
            </div>
          </div>
        </section>

        {/* USP Sections */}
        <section className="py-20 space-y-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
            <USPSection
              icon={Globe}
              title="Speak Your Customer's Language"
              description="Break language barriers and expand your reach globally. Our iFrame comes with 8+ languages pre-installed, automatically detecting and adapting to your visitor's preferred language."
              features={[
                "English, German, Dutch, French, Turkish, Polish, Spanish",
                "Automatic language detection based on browser settings",
                "Easy to add custom translations",
                "Right-to-left (RTL) language support coming soon"
              ]}
              gradient="from-blue-500/20"
            />

            <USPSection
              icon={Settings}
              title="The Most Flexible Configurator"
              description="Unlike rigid alternatives, our configurator adapts to YOUR business. Enable or disable features, customize the flow, and create the perfect user experience."
              features={[
                "Show/hide specific vehicle categories",
                "Customize which data points to display",
                "Configure tuning stages and options",
                "Set your own pricing and credits system"
              ]}
              reversed
              gradient="from-purple-500/20"
            />

            <USPSection
              icon={Sun}
              title="Perfect Theme Matching"
              description="Your iFrame should feel like a natural part of your website. With automatic light and dark mode support, it seamlessly blends with any design."
              features={[
                "Automatic theme detection from host website",
                "Manual override options available",
                "Custom color scheme support",
                "CSS variable integration for advanced styling"
              ]}
              gradient="from-orange-500/20"
            />

            <USPSection
              icon={Database}
              title="30,000+ Car Specifications"
              description="Access the most comprehensive car tuning database in the industry. Every make, model, generation, and engine variant with detailed power specifications."
              features={[
                "All major car brands covered",
                "Regular database updates",
                "ECU and TCU specifications included",
                "Stage 1, Stage 2, and ECO tuning data"
              ]}
              reversed
              gradient="from-green-500/20"
            />

            <USPSection
              icon={Palette}
              title="Your Own Management Portal"
              description="Take full control with your personal portal. Upload your logo, customize styling, and create compelling upsell messages to boost conversions."
              features={[
                "Upload and manage your company logo",
                "Customize colors to match your brand",
                "Create promotional banners and messages",
                "Track usage and engagement analytics"
              ]}
              gradient="from-pink-500/20"
            />
          </div>
        </section>

        {/* Pricing Section with FOMO */}
        <section className="py-20 bg-gradient-to-b from-background to-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <Badge variant="destructive" className="mb-4 animate-pulse">
                <Zap className="h-4 w-4 mr-2" />
                Limited Time Offer - 73% OFF
              </Badge>
              <h2 className="text-3xl lg:text-5xl font-bold mb-4">
                Get Started Today
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join 500+ tuning professionals already using our iFrame to grow their business
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-lg mx-auto"
            >
              <Card className="relative overflow-hidden border-2 border-primary shadow-2xl shadow-primary/20">
                <div className="absolute top-0 right-0 bg-red-500 text-white px-4 py-1 text-sm font-bold transform rotate-0 origin-top-right">
                  BEST VALUE
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
                <CardContent className="relative p-8 text-center space-y-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Annual License</p>
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-2xl text-muted-foreground line-through">€1.299</span>
                      <span className="text-5xl lg:text-6xl font-bold text-primary">€{basePrice}</span>
                      <span className="text-muted-foreground">/year</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">excl. VAT</p>
                    <p className="text-sm text-green-500 mt-2 font-medium">You save €950 per year!</p>
                  </div>
                  
                  <div className="rounded-xl bg-muted/30 border border-border/50 p-4 text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>€{basePrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">VAT (21%)</span>
                      <span>{isVatExempted ? "VAT Exempt (Reverse Charge)" : `€${vatAmount.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-border/50 pt-2 mt-2">
                      <span>Total</span>
                      <span className="text-primary">€{totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 text-left">
                    {[
                      "Full access to 30,000+ car specifications",
                      "8+ languages included",
                      "Light & dark mode support",
                      "Custom branding & logo upload",
                      "Management portal access",
                      "Priority email support",
                      "Regular database updates",
                      "No hidden fees"
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="h-5 w-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                          <Check className="h-3 w-3 text-green-500" />
                        </div>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <Button 
                      size="lg" 
                      className={`w-full text-lg gap-2 group ${hasPurchased ? 'bg-green-600 hover:bg-green-700' : ''}`}
                      data-testid="button-purchase-now"
                      onClick={hasPurchased ? undefined : handlePurchase}
                      disabled={purchaseMutation.isPending || hasPurchased}
                    >
                      {purchaseMutation.isPending ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Processing...
                        </>
                      ) : hasPurchased ? (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          Already Purchased
                        </>
                      ) : (
                        <>
                          Purchase Now
                          <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Secure payment • Instant access • Cancel anytime
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* FOMO Elements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm"
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400">
                <div className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
                <span>Only 7 spots left at this price</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30 text-green-400">
                <Shield className="h-4 w-4" />
                <span>30-day money-back guarantee</span>
              </div>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-8 text-center"
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-muted-foreground text-sm">
                Rated 4.9/5 by 200+ tuning professionals
              </p>
            </motion.div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
