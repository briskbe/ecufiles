import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { 
  Globe, 
  Layout, 
  Image, 
  Type, 
  Save, 
  Eye, 
  Settings2,
  Palette,
  Star,
  Phone,
  Zap,
  Shield,
  Clock,
  Users,
  ChevronRight,
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
  LayoutTemplate,
  FileText,
  MessageSquare,
  Check
} from "lucide-react";

interface BlockConfig {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  order: number;
}

export default function AdminWebsite() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [selectedPage, setSelectedPage] = useState("landing");
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [heroConfig, setHeroConfig] = useState({
    title: "Custom tuning files provider for more than",
    highlightText: "25.000 clients",
    description1: "We provide tuning files for more than 25.000 customers worldwide.",
    description2: "We provide 24/7 WhatsApp support and the highest quality custom fileservice.",
    rating: "4.9",
    ratingText: "4.9/5 (1903+ reviews)",
    ctaButtonText: "Sign In",
    ctaButton2Text: "Register Now",
    backgroundImage: "/attached_assets/heroo_1765380346240.jpg",
    showRating: true,
    showCTA: true,
  });

  const [vehicleSelectorConfig, setVehicleSelectorConfig] = useState({
    title: "Select Your Vehicle",
    showBrandCount: true,
    showProgressIndicator: true,
    animatedBorder: true,
    glowEffect: true,
  });

  const [featuresConfig, setFeaturesConfig] = useState({
    enabled: true,
    title: "Why Choose Us",
    items: [
      { icon: "Check", title: "25 years of experience", description: "Industry expertise since 1999" },
      { icon: "Check", title: "25.000+ clients worldwide", description: "Trusted by tuners globally" },
      { icon: "Check", title: "Receive in 30 mins", description: "Fast turnaround on all files" },
      { icon: "Check", title: "24/7 WhatsApp support", description: "Always here to help" },
    ],
  });

  const [contactConfig, setContactConfig] = useState({
    whatsappNumber: "+32486699937",
    showOnlineStatus: true,
    email: "info@hpchiptuningfiles.com",
  });

  const [topBarConfig, setTopBarConfig] = useState({
    showLanguageSelector: true,
    showTunersText: true,
  });

  const [navigationConfig, setNavigationConfig] = useState({
    links: ["Homepage", "Pricing", "Reseller", "News", "API/iFrame", "Subscriptions"],
    signInText: "Sign In",
    registerText: "Register Now",
  });

  const [featureBadgesConfig, setFeatureBadgesConfig] = useState({
    badges: ["25 years of experience", "25.000+ clients worldwide", "Receive in 30 mins", "24/7 WhatsApp support"],
  });

  const [vehicleBackgroundConfig, setVehicleBackgroundConfig] = useState({
    showParticles: true,
    showOrbs: true,
    showBlur: true,
    primaryGlowColor: "#ffc107",
    secondaryGlowColor: "#f97316",
  });

  const [vehicleHeaderConfig, setVehicleHeaderConfig] = useState({
    showCarLogo: true,
    showBreadcrumb: true,
    showAvailability: true,
  });

  const [vehicleStagesConfig, setVehicleStagesConfig] = useState({
    showStage1: true,
    showStage2: true,
    showOriginal: true,
    showGains: true,
    showGauges: true,
    showGlow: true,
  });

  const [vehicleSpecsConfig, setVehicleSpecsConfig] = useState({
    specs: ["Engine ECU", "Gearbox ECU", "Fuel Type", "Turbo Type", "Displacement", "Compression Ratio"],
  });

  const [vehicleMethodsConfig, setVehicleMethodsConfig] = useState({
    showReadMethods: true,
    showOptions: true,
  });

  const [vehicleCtaConfig, setVehicleCtaConfig] = useState({
    buttonText: "Get Started Now",
    secondaryText: "Sign in to order this tuning file",
  });

  const [authBackgroundConfig, setAuthBackgroundConfig] = useState({
    imageUrl: "/attached_assets/dd_1765380850718.jpg",
    enableOverlay: true,
    overlayOpacity: 60,
  });

  const [authLogoConfig, setAuthLogoConfig] = useState({
    logoUrl: "/attached_assets/logoo_1765022925784.png",
  });

  const [authLoginConfig, setAuthLoginConfig] = useState({
    title: "Welcome Back",
    subtitle: "Sign in to your account",
    showForgotPassword: true,
    showRememberMe: true,
  });

  const [authRegisterConfig, setAuthRegisterConfig] = useState({
    title: "Create Account",
    subtitle: "Join our tuning community",
  });

  const [authCustomerTypeConfig, setAuthCustomerTypeConfig] = useState({
    showPrivate: true,
    showBusiness: true,
    defaultBusiness: false,
  });

  const [authAddressConfig, setAuthAddressConfig] = useState({
    showCountry: true,
    showNames: true,
    showStreet: true,
    showPostalCity: true,
    showPhone: true,
  });

  const [authTermsConfig, setAuthTermsConfig] = useState({
    requireTerms: true,
    termsText: "I agree to the Terms of Service and Privacy Policy",
  });

  const pages = [
    { id: "landing", name: "Landing Page", icon: <LayoutTemplate className="h-4 w-4" /> },
    { id: "vehicle", name: "Vehicle Details", icon: <FileText className="h-4 w-4" /> },
    { id: "auth", name: "Login/Register", icon: <Users className="h-4 w-4" /> },
  ];

  const landingBlocks: BlockConfig[] = [
    { id: "top-bar", name: "Top Utility Bar", type: "utility", enabled: true, order: 1 },
    { id: "navigation", name: "Main Navigation", type: "nav", enabled: true, order: 2 },
    { id: "hero", name: "Hero Section", type: "hero", enabled: true, order: 3 },
    { id: "vehicle-selector", name: "Vehicle Selector", type: "selector", enabled: true, order: 4 },
    { id: "feature-badges", name: "Feature Badges", type: "features", enabled: true, order: 5 },
  ];

  const vehicleBlocks: BlockConfig[] = [
    { id: "v-top-bar", name: "Top Utility Bar", type: "utility", enabled: true, order: 1 },
    { id: "v-navigation", name: "Main Navigation", type: "nav", enabled: true, order: 2 },
    { id: "v-background", name: "Animated Background", type: "background", enabled: true, order: 3 },
    { id: "v-header", name: "Vehicle Info Header", type: "header", enabled: true, order: 4 },
    { id: "v-stages", name: "Tuning Stages Cards", type: "cards", enabled: true, order: 5 },
    { id: "v-specs", name: "Technical Specifications", type: "specs", enabled: true, order: 6 },
    { id: "v-methods", name: "Read Methods & Options", type: "list", enabled: true, order: 7 },
    { id: "v-cta", name: "Call to Action", type: "cta", enabled: true, order: 8 },
  ];

  const authBlocks: BlockConfig[] = [
    { id: "a-background", name: "Background Image", type: "background", enabled: true, order: 1 },
    { id: "a-logo", name: "Logo & Branding", type: "branding", enabled: true, order: 2 },
    { id: "a-login", name: "Login Form", type: "form", enabled: true, order: 3 },
    { id: "a-register", name: "Registration Form", type: "form", enabled: true, order: 4 },
    { id: "a-customer-type", name: "Customer Type Selection", type: "selector", enabled: true, order: 5 },
    { id: "a-address", name: "Address Fields", type: "form", enabled: true, order: 6 },
    { id: "a-terms", name: "Terms & Conditions", type: "text", enabled: true, order: 7 },
  ];

  const getBlocksForPage = () => {
    switch (selectedPage) {
      case "landing":
        return landingBlocks;
      case "vehicle":
        return vehicleBlocks;
      case "auth":
        return authBlocks;
      default:
        return landingBlocks;
    }
  };

  const blocks = getBlocksForPage();

  useEffect(() => {
    const loadSavedConfig = async () => {
      try {
        const response = await fetch("/api/website-config");
        if (response.ok) {
          const configs = await response.json();
          configs.forEach((item: { pageId: string; blockId: string; config: Record<string, unknown> }) => {
            const { pageId, blockId, config } = item;
            if (pageId === "landing") {
              if (blockId === "hero") setHeroConfig(prev => ({ ...prev, ...config }));
              if (blockId === "vehicle-selector") setVehicleSelectorConfig(prev => ({ ...prev, ...config }));
              if (blockId === "features") setFeaturesConfig(prev => ({ ...prev, ...config }));
              if (blockId === "contact") setContactConfig(prev => ({ ...prev, ...config }));
              if (blockId === "top-bar") setTopBarConfig(prev => ({ ...prev, ...config }));
              if (blockId === "navigation") setNavigationConfig(prev => ({ ...prev, ...config }));
              if (blockId === "feature-badges") setFeatureBadgesConfig(prev => ({ ...prev, ...config }));
            } else if (pageId === "vehicle") {
              if (blockId === "background") setVehicleBackgroundConfig(prev => ({ ...prev, ...config }));
              if (blockId === "header") setVehicleHeaderConfig(prev => ({ ...prev, ...config }));
              if (blockId === "stages") setVehicleStagesConfig(prev => ({ ...prev, ...config }));
              if (blockId === "specs") setVehicleSpecsConfig(prev => ({ ...prev, ...config }));
              if (blockId === "methods") setVehicleMethodsConfig(prev => ({ ...prev, ...config }));
              if (blockId === "cta") setVehicleCtaConfig(prev => ({ ...prev, ...config }));
            } else if (pageId === "auth") {
              if (blockId === "background") setAuthBackgroundConfig(prev => ({ ...prev, ...config }));
              if (blockId === "logo") setAuthLogoConfig(prev => ({ ...prev, ...config }));
              if (blockId === "login") setAuthLoginConfig(prev => ({ ...prev, ...config }));
              if (blockId === "register") setAuthRegisterConfig(prev => ({ ...prev, ...config }));
              if (blockId === "customer-type") setAuthCustomerTypeConfig(prev => ({ ...prev, ...config }));
              if (blockId === "address") setAuthAddressConfig(prev => ({ ...prev, ...config }));
              if (blockId === "terms") setAuthTermsConfig(prev => ({ ...prev, ...config }));
            }
          });
        }
      } catch (error) {
        console.error("Failed to load website config:", error);
      }
    };
    loadSavedConfig();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const configs = [];
      
      if (selectedPage === "landing" || selectedPage === "all") {
        configs.push({ pageId: "landing", blockId: "hero", config: heroConfig });
        configs.push({ pageId: "landing", blockId: "vehicle-selector", config: vehicleSelectorConfig });
        configs.push({ pageId: "landing", blockId: "features", config: featuresConfig });
        configs.push({ pageId: "landing", blockId: "contact", config: contactConfig });
        configs.push({ pageId: "landing", blockId: "top-bar", config: topBarConfig });
        configs.push({ pageId: "landing", blockId: "navigation", config: navigationConfig });
        configs.push({ pageId: "landing", blockId: "feature-badges", config: featureBadgesConfig });
      }
      if (selectedPage === "vehicle" || selectedPage === "all") {
        configs.push({ pageId: "vehicle", blockId: "background", config: vehicleBackgroundConfig });
        configs.push({ pageId: "vehicle", blockId: "header", config: vehicleHeaderConfig });
        configs.push({ pageId: "vehicle", blockId: "stages", config: vehicleStagesConfig });
        configs.push({ pageId: "vehicle", blockId: "specs", config: vehicleSpecsConfig });
        configs.push({ pageId: "vehicle", blockId: "methods", config: vehicleMethodsConfig });
        configs.push({ pageId: "vehicle", blockId: "cta", config: vehicleCtaConfig });
      }
      if (selectedPage === "auth" || selectedPage === "all") {
        configs.push({ pageId: "auth", blockId: "background", config: authBackgroundConfig });
        configs.push({ pageId: "auth", blockId: "logo", config: authLogoConfig });
        configs.push({ pageId: "auth", blockId: "login", config: authLoginConfig });
        configs.push({ pageId: "auth", blockId: "register", config: authRegisterConfig });
        configs.push({ pageId: "auth", blockId: "customer-type", config: authCustomerTypeConfig });
        configs.push({ pageId: "auth", blockId: "address", config: authAddressConfig });
        configs.push({ pageId: "auth", blockId: "terms", config: authTermsConfig });
      }

      await apiRequest("POST", "/api/website-config/batch", { configs });
      
      toast({
        title: "Changes saved",
        description: "Your website configuration has been saved to the database.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderBlockEditor = () => {
    switch (selectedBlock) {
      case "hero":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="hero-title">Main Title</Label>
                <Input
                  id="hero-title"
                  value={heroConfig.title}
                  onChange={(e) => setHeroConfig({ ...heroConfig, title: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-hero-title"
                />
              </div>
              <div>
                <Label htmlFor="hero-highlight">Highlighted Text</Label>
                <Input
                  id="hero-highlight"
                  value={heroConfig.highlightText}
                  onChange={(e) => setHeroConfig({ ...heroConfig, highlightText: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-hero-highlight"
                />
              </div>
              <div>
                <Label htmlFor="hero-desc1">Description Line 1</Label>
                <Textarea
                  id="hero-desc1"
                  value={heroConfig.description1}
                  onChange={(e) => setHeroConfig({ ...heroConfig, description1: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-hero-desc1"
                />
              </div>
              <div>
                <Label htmlFor="hero-desc2">Description Line 2</Label>
                <Textarea
                  id="hero-desc2"
                  value={heroConfig.description2}
                  onChange={(e) => setHeroConfig({ ...heroConfig, description2: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-hero-desc2"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Rating Section</h4>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-rating">Show Rating</Label>
                <Switch
                  id="show-rating"
                  checked={heroConfig.showRating}
                  onCheckedChange={(checked) => setHeroConfig({ ...heroConfig, showRating: checked })}
                  data-testid="switch-show-rating"
                />
              </div>
              {heroConfig.showRating && (
                <>
                  <div>
                    <Label htmlFor="hero-rating">Rating Value</Label>
                    <Input
                      id="hero-rating"
                      value={heroConfig.rating}
                      onChange={(e) => setHeroConfig({ ...heroConfig, rating: e.target.value })}
                      className="mt-1.5"
                      data-testid="input-hero-rating"
                    />
                  </div>
                  <div>
                    <Label htmlFor="hero-rating-text">Rating Text</Label>
                    <Input
                      id="hero-rating-text"
                      value={heroConfig.ratingText}
                      onChange={(e) => setHeroConfig({ ...heroConfig, ratingText: e.target.value })}
                      className="mt-1.5"
                      data-testid="input-hero-rating-text"
                    />
                  </div>
                </>
              )}
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Call to Action Buttons</h4>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-cta">Show CTA Buttons</Label>
                <Switch
                  id="show-cta"
                  checked={heroConfig.showCTA}
                  onCheckedChange={(checked) => setHeroConfig({ ...heroConfig, showCTA: checked })}
                  data-testid="switch-show-cta"
                />
              </div>
              {heroConfig.showCTA && (
                <>
                  <div>
                    <Label htmlFor="cta-button1">Primary Button Text</Label>
                    <Input
                      id="cta-button1"
                      value={heroConfig.ctaButtonText}
                      onChange={(e) => setHeroConfig({ ...heroConfig, ctaButtonText: e.target.value })}
                      className="mt-1.5"
                      data-testid="input-cta-button1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cta-button2">Secondary Button Text</Label>
                    <Input
                      id="cta-button2"
                      value={heroConfig.ctaButton2Text}
                      onChange={(e) => setHeroConfig({ ...heroConfig, ctaButton2Text: e.target.value })}
                      className="mt-1.5"
                      data-testid="input-cta-button2"
                    />
                  </div>
                </>
              )}
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Background Image</h4>
              <div>
                <Label htmlFor="hero-bg">Image URL</Label>
                <Input
                  id="hero-bg"
                  value={heroConfig.backgroundImage}
                  onChange={(e) => setHeroConfig({ ...heroConfig, backgroundImage: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-hero-bg"
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Image className="h-4 w-4" />
                Upload New Image
              </Button>
            </div>
          </div>
        );

      case "vehicle-selector":
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="selector-title">Section Title</Label>
              <Input
                id="selector-title"
                value={vehicleSelectorConfig.title}
                onChange={(e) => setVehicleSelectorConfig({ ...vehicleSelectorConfig, title: e.target.value })}
                className="mt-1.5"
                data-testid="input-selector-title"
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Display Options</h4>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-brand-count">Show Brand Count</Label>
                <Switch
                  id="show-brand-count"
                  checked={vehicleSelectorConfig.showBrandCount}
                  onCheckedChange={(checked) => setVehicleSelectorConfig({ ...vehicleSelectorConfig, showBrandCount: checked })}
                  data-testid="switch-brand-count"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-progress">Show Progress Indicator</Label>
                <Switch
                  id="show-progress"
                  checked={vehicleSelectorConfig.showProgressIndicator}
                  onCheckedChange={(checked) => setVehicleSelectorConfig({ ...vehicleSelectorConfig, showProgressIndicator: checked })}
                  data-testid="switch-progress"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Animation Effects</h4>
              <div className="flex items-center justify-between">
                <Label htmlFor="animated-border">Animated Border</Label>
                <Switch
                  id="animated-border"
                  checked={vehicleSelectorConfig.animatedBorder}
                  onCheckedChange={(checked) => setVehicleSelectorConfig({ ...vehicleSelectorConfig, animatedBorder: checked })}
                  data-testid="switch-animated-border"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="glow-effect">Glow Effect</Label>
                <Switch
                  id="glow-effect"
                  checked={vehicleSelectorConfig.glowEffect}
                  onCheckedChange={(checked) => setVehicleSelectorConfig({ ...vehicleSelectorConfig, glowEffect: checked })}
                  data-testid="switch-glow"
                />
              </div>
            </div>
          </div>
        );

      case "features":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Label htmlFor="features-enabled">Enable Section</Label>
              <Switch
                id="features-enabled"
                checked={featuresConfig.enabled}
                onCheckedChange={(checked) => setFeaturesConfig({ ...featuresConfig, enabled: checked })}
                data-testid="switch-features-enabled"
              />
            </div>

            <div>
              <Label htmlFor="features-title">Section Title</Label>
              <Input
                id="features-title"
                value={featuresConfig.title}
                onChange={(e) => setFeaturesConfig({ ...featuresConfig, title: e.target.value })}
                className="mt-1.5"
                data-testid="input-features-title"
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Feature Items</h4>
                <Button variant="outline" size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Feature
                </Button>
              </div>
              
              {featuresConfig.items.map((item, index) => (
                <Card key={index} className="bg-muted/30">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{item.icon}</Badge>
                          <Input 
                            value={item.title} 
                            className="h-8"
                            data-testid={`input-feature-title-${index}`}
                          />
                        </div>
                        <Textarea 
                          value={item.description} 
                          className="min-h-[60px]"
                          data-testid={`input-feature-desc-${index}`}
                        />
                      </div>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case "top-bar":
      case "v-top-bar":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">WhatsApp Contact</h4>
              <div>
                <Label htmlFor="whatsapp-number">WhatsApp Number</Label>
                <Input
                  id="whatsapp-number"
                  value={contactConfig.whatsappNumber}
                  onChange={(e) => setContactConfig({ ...contactConfig, whatsappNumber: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-whatsapp-number"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-online-status">Show Online Status</Label>
                <Switch
                  id="show-online-status"
                  checked={contactConfig.showOnlineStatus}
                  onCheckedChange={(checked) => setContactConfig({ ...contactConfig, showOnlineStatus: checked })}
                  data-testid="switch-online-status"
                />
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <h4 className="font-medium">Language Selector</h4>
              <div className="flex items-center justify-between">
                <Label>Show Language Selector</Label>
                <Switch 
                  checked={topBarConfig.showLanguageSelector} 
                  onCheckedChange={(checked) => setTopBarConfig({ ...topBarConfig, showLanguageSelector: checked })}
                  data-testid="switch-show-lang" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show "Website for Tuners" Text</Label>
                <Switch 
                  checked={topBarConfig.showTunersText} 
                  onCheckedChange={(checked) => setTopBarConfig({ ...topBarConfig, showTunersText: checked })}
                  data-testid="switch-show-tuners-text" 
                />
              </div>
            </div>
          </div>
        );

      case "navigation":
      case "v-navigation":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Navigation Links</h4>
              <div className="space-y-2">
                {navigationConfig.links.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    <Input 
                      value={item} 
                      onChange={(e) => {
                        const newLinks = [...navigationConfig.links];
                        newLinks[idx] = e.target.value;
                        setNavigationConfig({ ...navigationConfig, links: newLinks });
                      }}
                      className="h-8 flex-1" 
                      data-testid={`input-nav-${idx}`} 
                    />
                    <Switch checked={true} />
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Link
              </Button>
            </div>
            <Separator />
            <div className="space-y-4">
              <h4 className="font-medium">Auth Buttons</h4>
              <div>
                <Label>Sign In Button Text</Label>
                <Input 
                  value={navigationConfig.signInText} 
                  onChange={(e) => setNavigationConfig({ ...navigationConfig, signInText: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-signin-text" 
                />
              </div>
              <div>
                <Label>Register Button Text</Label>
                <Input 
                  value={navigationConfig.registerText} 
                  onChange={(e) => setNavigationConfig({ ...navigationConfig, registerText: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-register-text" 
                />
              </div>
            </div>
          </div>
        );

      case "feature-badges":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Feature Badges</h4>
              <p className="text-sm text-muted-foreground">These appear below the hero section</p>
              {featureBadgesConfig.badges.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Check className="h-4 w-4 text-primary" />
                  <Input 
                    value={item} 
                    onChange={(e) => {
                      const newBadges = [...featureBadgesConfig.badges];
                      newBadges[idx] = e.target.value;
                      setFeatureBadgesConfig({ ...featureBadgesConfig, badges: newBadges });
                    }}
                    className="h-8 flex-1" 
                    data-testid={`input-badge-${idx}`} 
                  />
                  <Switch checked={true} />
                </div>
              ))}
            </div>
          </div>
        );

      case "v-background":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Animated Background</h4>
              <div className="flex items-center justify-between">
                <Label>Enable Floating Particles</Label>
                <Switch 
                  checked={vehicleBackgroundConfig.showParticles} 
                  onCheckedChange={(checked) => setVehicleBackgroundConfig({ ...vehicleBackgroundConfig, showParticles: checked })}
                  data-testid="switch-particles" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Enable Gradient Orbs</Label>
                <Switch 
                  checked={vehicleBackgroundConfig.showOrbs} 
                  onCheckedChange={(checked) => setVehicleBackgroundConfig({ ...vehicleBackgroundConfig, showOrbs: checked })}
                  data-testid="switch-orbs" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Enable Blur Effects</Label>
                <Switch 
                  checked={vehicleBackgroundConfig.showBlur} 
                  onCheckedChange={(checked) => setVehicleBackgroundConfig({ ...vehicleBackgroundConfig, showBlur: checked })}
                  data-testid="switch-blur" 
                />
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <h4 className="font-medium">Colors</h4>
              <div>
                <Label>Primary Glow Color</Label>
                <Input 
                  value={vehicleBackgroundConfig.primaryGlowColor} 
                  onChange={(e) => setVehicleBackgroundConfig({ ...vehicleBackgroundConfig, primaryGlowColor: e.target.value })}
                  type="color" 
                  className="mt-1.5 h-10" 
                  data-testid="input-glow-color" 
                />
              </div>
              <div>
                <Label>Secondary Glow Color</Label>
                <Input 
                  value={vehicleBackgroundConfig.secondaryGlowColor} 
                  onChange={(e) => setVehicleBackgroundConfig({ ...vehicleBackgroundConfig, secondaryGlowColor: e.target.value })}
                  type="color" 
                  className="mt-1.5 h-10" 
                  data-testid="input-glow-color-2" 
                />
              </div>
            </div>
          </div>
        );

      case "v-header":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Vehicle Info Display</h4>
              <div className="flex items-center justify-between">
                <Label>Show Car Logo</Label>
                <Switch 
                  checked={vehicleHeaderConfig.showCarLogo} 
                  onCheckedChange={(checked) => setVehicleHeaderConfig({ ...vehicleHeaderConfig, showCarLogo: checked })}
                  data-testid="switch-car-logo" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Breadcrumb</Label>
                <Switch 
                  checked={vehicleHeaderConfig.showBreadcrumb} 
                  onCheckedChange={(checked) => setVehicleHeaderConfig({ ...vehicleHeaderConfig, showBreadcrumb: checked })}
                  data-testid="switch-breadcrumb" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Availability Badge</Label>
                <Switch 
                  checked={vehicleHeaderConfig.showAvailability} 
                  onCheckedChange={(checked) => setVehicleHeaderConfig({ ...vehicleHeaderConfig, showAvailability: checked })}
                  data-testid="switch-availability" 
                />
              </div>
            </div>
          </div>
        );

      case "v-stages":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Tuning Stage Cards</h4>
              <div className="flex items-center justify-between">
                <Label>Show Stage 1</Label>
                <Switch 
                  checked={vehicleStagesConfig.showStage1} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showStage1: checked })}
                  data-testid="switch-stage1" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Stage 2</Label>
                <Switch 
                  checked={vehicleStagesConfig.showStage2} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showStage2: checked })}
                  data-testid="switch-stage2" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Original File</Label>
                <Switch 
                  checked={vehicleStagesConfig.showOriginal} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showOriginal: checked })}
                  data-testid="switch-original" 
                />
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <h4 className="font-medium">Display Options</h4>
              <div className="flex items-center justify-between">
                <Label>Show Power Gains</Label>
                <Switch 
                  checked={vehicleStagesConfig.showGains} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showGains: checked })}
                  data-testid="switch-gains" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Animated Gauges</Label>
                <Switch 
                  checked={vehicleStagesConfig.showGauges} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showGauges: checked })}
                  data-testid="switch-gauges" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Enable Glow Effects</Label>
                <Switch 
                  checked={vehicleStagesConfig.showGlow} 
                  onCheckedChange={(checked) => setVehicleStagesConfig({ ...vehicleStagesConfig, showGlow: checked })}
                  data-testid="switch-card-glow" 
                />
              </div>
            </div>
          </div>
        );

      case "v-specs":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Technical Specifications</h4>
              <p className="text-sm text-muted-foreground">Choose which specs to display</p>
              {vehicleSpecsConfig.specs.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <Label>{item}</Label>
                  <Switch checked={true} data-testid={`switch-spec-${idx}`} />
                </div>
              ))}
            </div>
          </div>
        );

      case "v-methods":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Read Methods & Options</h4>
              <div className="flex items-center justify-between">
                <Label>Show Read Methods</Label>
                <Switch 
                  checked={vehicleMethodsConfig.showReadMethods} 
                  onCheckedChange={(checked) => setVehicleMethodsConfig({ ...vehicleMethodsConfig, showReadMethods: checked })}
                  data-testid="switch-read-methods" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Additional Options</Label>
                <Switch 
                  checked={vehicleMethodsConfig.showOptions} 
                  onCheckedChange={(checked) => setVehicleMethodsConfig({ ...vehicleMethodsConfig, showOptions: checked })}
                  data-testid="switch-options" 
                />
              </div>
            </div>
          </div>
        );

      case "v-cta":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Call to Action</h4>
              <div>
                <Label>Button Text</Label>
                <Input 
                  value={vehicleCtaConfig.buttonText} 
                  onChange={(e) => setVehicleCtaConfig({ ...vehicleCtaConfig, buttonText: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-v-cta-text" 
                />
              </div>
              <div>
                <Label>Secondary Text</Label>
                <Input 
                  value={vehicleCtaConfig.secondaryText} 
                  onChange={(e) => setVehicleCtaConfig({ ...vehicleCtaConfig, secondaryText: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-v-cta-secondary" 
                />
              </div>
            </div>
          </div>
        );

      case "a-background":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Background Image</h4>
              <div>
                <Label>Image URL</Label>
                <Input 
                  value={authBackgroundConfig.imageUrl} 
                  onChange={(e) => setAuthBackgroundConfig({ ...authBackgroundConfig, imageUrl: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-auth-bg" 
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Image className="h-4 w-4" />
                Upload New Image
              </Button>
            </div>
            <Separator />
            <div className="space-y-4">
              <h4 className="font-medium">Overlay</h4>
              <div className="flex items-center justify-between">
                <Label>Enable Dark Overlay</Label>
                <Switch 
                  checked={authBackgroundConfig.enableOverlay} 
                  onCheckedChange={(checked) => setAuthBackgroundConfig({ ...authBackgroundConfig, enableOverlay: checked })}
                  data-testid="switch-overlay" 
                />
              </div>
              <div>
                <Label>Overlay Opacity: {authBackgroundConfig.overlayOpacity}%</Label>
                <Input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={authBackgroundConfig.overlayOpacity} 
                  onChange={(e) => setAuthBackgroundConfig({ ...authBackgroundConfig, overlayOpacity: parseInt(e.target.value) })}
                  className="mt-1.5" 
                  data-testid="input-overlay-opacity" 
                />
              </div>
            </div>
          </div>
        );

      case "a-logo":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Logo & Branding</h4>
              <div>
                <Label>Logo URL</Label>
                <Input 
                  value={authLogoConfig.logoUrl} 
                  onChange={(e) => setAuthLogoConfig({ ...authLogoConfig, logoUrl: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-logo-url" 
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Image className="h-4 w-4" />
                Upload New Logo
              </Button>
            </div>
          </div>
        );

      case "a-login":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Login Form</h4>
              <div>
                <Label>Title</Label>
                <Input 
                  value={authLoginConfig.title} 
                  onChange={(e) => setAuthLoginConfig({ ...authLoginConfig, title: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-login-title" 
                />
              </div>
              <div>
                <Label>Subtitle</Label>
                <Input 
                  value={authLoginConfig.subtitle} 
                  onChange={(e) => setAuthLoginConfig({ ...authLoginConfig, subtitle: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-login-subtitle" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show "Forgot Password" Link</Label>
                <Switch 
                  checked={authLoginConfig.showForgotPassword} 
                  onCheckedChange={(checked) => setAuthLoginConfig({ ...authLoginConfig, showForgotPassword: checked })}
                  data-testid="switch-forgot-password" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show "Remember Me" Checkbox</Label>
                <Switch 
                  checked={authLoginConfig.showRememberMe} 
                  onCheckedChange={(checked) => setAuthLoginConfig({ ...authLoginConfig, showRememberMe: checked })}
                  data-testid="switch-remember-me" 
                />
              </div>
            </div>
          </div>
        );

      case "a-register":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Registration Form</h4>
              <div>
                <Label>Title</Label>
                <Input 
                  value={authRegisterConfig.title} 
                  onChange={(e) => setAuthRegisterConfig({ ...authRegisterConfig, title: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-register-title" 
                />
              </div>
              <div>
                <Label>Subtitle</Label>
                <Input 
                  value={authRegisterConfig.subtitle} 
                  onChange={(e) => setAuthRegisterConfig({ ...authRegisterConfig, subtitle: e.target.value })}
                  className="mt-1.5" 
                  data-testid="input-register-subtitle" 
                />
              </div>
            </div>
          </div>
        );

      case "a-customer-type":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Customer Type Selection</h4>
              <div className="flex items-center justify-between">
                <Label>Show Private Customer Option</Label>
                <Switch 
                  checked={authCustomerTypeConfig.showPrivate} 
                  onCheckedChange={(checked) => setAuthCustomerTypeConfig({ ...authCustomerTypeConfig, showPrivate: checked })}
                  data-testid="switch-private" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Business Option</Label>
                <Switch 
                  checked={authCustomerTypeConfig.showBusiness} 
                  onCheckedChange={(checked) => setAuthCustomerTypeConfig({ ...authCustomerTypeConfig, showBusiness: checked })}
                  data-testid="switch-business" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Default to Business</Label>
                <Switch 
                  checked={authCustomerTypeConfig.defaultBusiness} 
                  onCheckedChange={(checked) => setAuthCustomerTypeConfig({ ...authCustomerTypeConfig, defaultBusiness: checked })}
                  data-testid="switch-default-business" 
                />
              </div>
            </div>
          </div>
        );

      case "a-address":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Address Fields</h4>
              <p className="text-sm text-muted-foreground">Choose which fields to show</p>
              <div className="flex items-center justify-between">
                <Label>Country</Label>
                <Switch 
                  checked={authAddressConfig.showCountry} 
                  onCheckedChange={(checked) => setAuthAddressConfig({ ...authAddressConfig, showCountry: checked })}
                  data-testid="switch-field-0" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>First Name / Last Name</Label>
                <Switch 
                  checked={authAddressConfig.showNames} 
                  onCheckedChange={(checked) => setAuthAddressConfig({ ...authAddressConfig, showNames: checked })}
                  data-testid="switch-field-1" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Street / House Number</Label>
                <Switch 
                  checked={authAddressConfig.showStreet} 
                  onCheckedChange={(checked) => setAuthAddressConfig({ ...authAddressConfig, showStreet: checked })}
                  data-testid="switch-field-2" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Postal Code / City</Label>
                <Switch 
                  checked={authAddressConfig.showPostalCity} 
                  onCheckedChange={(checked) => setAuthAddressConfig({ ...authAddressConfig, showPostalCity: checked })}
                  data-testid="switch-field-3" 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Phone Number</Label>
                <Switch 
                  checked={authAddressConfig.showPhone} 
                  onCheckedChange={(checked) => setAuthAddressConfig({ ...authAddressConfig, showPhone: checked })}
                  data-testid="switch-field-4" 
                />
              </div>
            </div>
          </div>
        );

      case "a-terms":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Terms & Conditions</h4>
              <div className="flex items-center justify-between">
                <Label>Require Terms Acceptance</Label>
                <Switch 
                  checked={authTermsConfig.requireTerms} 
                  onCheckedChange={(checked) => setAuthTermsConfig({ ...authTermsConfig, requireTerms: checked })}
                  data-testid="switch-require-terms" 
                />
              </div>
              <div>
                <Label>Terms Text</Label>
                <Textarea 
                  value={authTermsConfig.termsText} 
                  onChange={(e) => setAuthTermsConfig({ ...authTermsConfig, termsText: e.target.value })}
                  className="mt-1.5"
                  data-testid="input-terms-text"
                />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-muted/30 rounded-full mb-4">
              <Pencil className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg mb-2">Select a Block to Edit</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Choose a block from the list on the left to start editing its content and settings.
            </p>
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Globe className="h-6 w-6 text-primary" />
              Website Editor
            </h1>
            <p className="text-muted-foreground mt-1">
              Visually edit and customize your website pages
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2" asChild>
              <a href="/" target="_blank" rel="noopener noreferrer">
                <Eye className="h-4 w-4" />
                Preview
              </a>
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="gap-2" data-testid="button-save-website">
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Page Selector */}
          <div className="lg:col-span-1">
            <Card className="bg-card/50 backdrop-blur sticky top-20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Layout className="h-4 w-4" />
                  Pages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {pages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => {
                      setSelectedPage(page.id);
                      setSelectedBlock(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                      selectedPage === page.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                    data-testid={`page-${page.id}`}
                  >
                    {page.icon}
                    <span className="text-sm font-medium">{page.name}</span>
                    <ChevronRight className="h-4 w-4 ml-auto opacity-50" />
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur mt-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4" />
                  Blocks
                </CardTitle>
                <CardDescription className="text-xs">
                  Drag to reorder, click to edit
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-1">
                {blocks.map((block) => (
                  <button
                    key={block.id}
                    onClick={() => setSelectedBlock(block.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all group ${
                      selectedBlock === block.id
                        ? "bg-primary/10 border border-primary/30"
                        : "hover:bg-muted border border-transparent"
                    }`}
                    data-testid={`block-${block.id}`}
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="text-sm font-medium flex-1">{block.name}</span>
                    <Switch
                      checked={block.enabled}
                      onClick={(e) => e.stopPropagation()}
                      className="scale-75"
                    />
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Block Editor */}
          <div className="lg:col-span-3">
            <Card className="bg-card/50 backdrop-blur">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Settings2 className="h-5 w-5 text-primary" />
                      {selectedBlock 
                        ? blocks.find(b => b.id === selectedBlock)?.name || "Block Settings"
                        : "Block Settings"
                      }
                    </CardTitle>
                    <CardDescription>
                      {selectedBlock
                        ? "Configure the content and appearance of this block"
                        : "Select a block from the sidebar to edit"
                      }
                    </CardDescription>
                  </div>
                  {selectedBlock && (
                    <Badge variant="outline" className="text-xs">
                      {pages.find(p => p.id === selectedPage)?.name}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {renderBlockEditor()}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
