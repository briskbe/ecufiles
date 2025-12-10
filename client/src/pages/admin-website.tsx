import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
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
  MessageSquare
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
    title: "Maximize Your Vehicle's Performance with",
    highlightText: "1000+ Tuners",
    description1: "Professional chiptuning file service for automotive businesses.",
    description2: "Fast delivery, competitive pricing, and expert support.",
    rating: "4.8",
    ratingText: "Rated by 500+ tuning companies",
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
      { icon: "Zap", title: "Fast Delivery", description: "Get your tuned files within 30 minutes" },
      { icon: "Shield", title: "Quality Guaranteed", description: "100% tested and verified files" },
      { icon: "Clock", title: "24/7 Support", description: "Round the clock technical assistance" },
      { icon: "Users", title: "Expert Team", description: "Experienced tuning professionals" },
    ],
  });

  const [contactConfig, setContactConfig] = useState({
    whatsappNumber: "+32486699937",
    showOnlineStatus: true,
    email: "info@hpchiptuningfiles.com",
  });

  const pages = [
    { id: "landing", name: "Landing Page", icon: <LayoutTemplate className="h-4 w-4" /> },
    { id: "vehicle", name: "Vehicle Details", icon: <FileText className="h-4 w-4" /> },
    { id: "auth", name: "Login/Register", icon: <Users className="h-4 w-4" /> },
  ];

  const blocks: BlockConfig[] = [
    { id: "hero", name: "Hero Section", type: "hero", enabled: true, order: 1 },
    { id: "vehicle-selector", name: "Vehicle Selector", type: "selector", enabled: true, order: 2 },
    { id: "features", name: "Features", type: "features", enabled: true, order: 3 },
    { id: "testimonials", name: "Testimonials", type: "testimonials", enabled: true, order: 4 },
    { id: "pricing", name: "Pricing", type: "pricing", enabled: true, order: 5 },
    { id: "contact", name: "Contact", type: "contact", enabled: true, order: 6 },
    { id: "footer", name: "Footer", type: "footer", enabled: true, order: 7 },
  ];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "Changes saved",
        description: "Your website configuration has been updated successfully.",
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

      case "contact":
        return (
          <div className="space-y-6">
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

            <div>
              <Label htmlFor="email">Contact Email</Label>
              <Input
                id="email"
                type="email"
                value={contactConfig.email}
                onChange={(e) => setContactConfig({ ...contactConfig, email: e.target.value })}
                className="mt-1.5"
                data-testid="input-contact-email"
              />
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
