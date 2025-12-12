import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Zap, Loader2, Info, Shield, Clock, Flame, TrendingUp, Star, Users, Gift, Sparkles, Award, Coins, Package, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import type { CreditPackage, CompanySubscription } from "@shared/schema";
import { gtmBeginCheckout, gtmAddToCart } from "@/lib/gtm";

export default function BuyCredits() {
  const { user, refreshUser } = useAuth();
  const { t } = useI18n();
  
  const isBelgian = user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasVatNumber;
  const [isLoading, setIsLoading] = useState<number | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const calculateBuyerCount = () => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const minutesSinceStart = Math.floor((now.getTime() - startOfDay.getTime()) / 60000);
    const increments = Math.floor(minutesSinceStart / 10);
    const incrementAmount = 2;
    return increments * incrementAmount;
  };
  
  const [recentBuyers, setRecentBuyers] = useState(calculateBuyerCount);

  const { data: packages = [], isLoading: packagesLoading } = useQuery<CreditPackage[]>({
    queryKey: ["/api/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch packages");
      return res.json();
    },
  });

  const { data: subscription } = useQuery<CompanySubscription | null>({
    queryKey: ["/api/my-subscription"],
    queryFn: async () => {
      const res = await fetch("/api/my-subscription", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setRecentBuyers(calculateBuyerCount());
    }, 600000);
    return () => clearInterval(interval);
  }, []);

  const handlePurchase = async (pkg: CreditPackage) => {
    setIsLoading(pkg.id);
    setError("");
    setSuccess(null);

    gtmAddToCart(`credit-pkg-${pkg.id}`, `${pkg.credits} Credits`, pkg.price);
    gtmBeginCheckout(`credit-pkg-${pkg.id}`, `${pkg.credits} Credits`, pkg.credits, pkg.price);

    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packageId: pkg.id, credits: pkg.credits }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
          return;
        }
        throw new Error(data.message || t("purchaseFailed"));
      }

      const data = await res.json();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      
      await refreshUser();
      setSuccess(`${t("successfullyPurchased")} ${data.newBalance} ${t("creditsLabel")}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(null);
    }
  };

  const triggerCardAnimation = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    
    confetti({
      particleCount: 20,
      spread: 50,
      origin: { x, y },
      colors: ['#ffd700', '#ffcc00', '#ff9900'],
      startVelocity: 20,
      gravity: 0.8,
      scalar: 0.8,
      ticks: 40,
    });
  };

  const popularPackage = packages.find(p => p.isPopular);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8 md:mb-12 mt-4 relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-yellow-500/20 border border-primary/30 mb-4">
            <Sparkles className="h-4 w-4 text-yellow-500" />
            <span className="text-sm font-medium">{t("creditsNeverExpire")}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent" data-testid="page-title">
            {t("buyCredits")}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto text-base md:text-lg">{t("purchaseCredits")}</p>
          
          <div className="flex items-center justify-center gap-2 mt-4 text-sm">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/30">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <Users className="h-3.5 w-3.5 text-green-500" />
              <span className="text-green-500 font-medium">{recentBuyers} {t("recentBuyers")}</span>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mb-8">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Coins className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("yourBalance")}</p>
                  <p className="text-3xl font-bold text-primary" data-testid="text-credits-balance">
                    {user?.creditBalance || 0} <span className="text-base font-normal text-muted-foreground">{t("credits")}</span>
                  </p>
                </div>
              </div>
              
              {subscription && subscription.status === "active" && (
                <Link href="/dashboard/subscriptions">
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 hover:border-green-500/50 transition-colors cursor-pointer group">
                    <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <Package className="h-4 w-4 text-green-500" />
                    </div>
                    <div>
                      <p className="text-xs text-green-500/70">{t("activeSubscription")}</p>
                      <p className="text-sm font-medium text-green-500">
                        {subscription.creditsPerMonth} {t("creditsPerMonth")}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-green-500/50 group-hover:text-green-500 transition-colors" />
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl text-sm mb-6 max-w-2xl mx-auto flex items-center gap-2" data-testid="error-message">
            <Info className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-xl text-sm mb-6 max-w-2xl mx-auto flex items-center gap-2" data-testid="success-message">
            <Check className="h-4 w-4 flex-shrink-0" />
            {success}
          </div>
        )}

        <div className="mb-8 p-5 bg-gradient-to-r from-muted/50 via-muted/30 to-muted/50 border border-border/50 rounded-2xl max-w-3xl mx-auto">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Info className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold mb-1">{t("vatInfo")}</p>
              <p className="text-sm text-muted-foreground">
                {isVatExempted 
                  ? t("vatExemptedExplanation")
                  : t("vatIncludedExplanation")
                }
              </p>
            </div>
          </div>
        </div>

        {packagesLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : packages.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {t("noPackagesAvailable")}
          </div>
        ) : (
          <div className={cn(
            "grid gap-6 md:gap-8 mb-12",
            packages.length === 1 && "max-w-md mx-auto",
            packages.length === 2 && "sm:grid-cols-2 max-w-2xl mx-auto",
            packages.length >= 3 && "sm:grid-cols-2 lg:grid-cols-3"
          )}>
            {packages.map((pkg, index) => (
              <PricingCard
                key={pkg.id}
                pkg={pkg}
                index={index}
                isSelected={selectedPackage === pkg.id}
                onSelect={() => {
                  setSelectedPackage(pkg.id);
                }}
                onPurchase={handlePurchase}
                isLoading={isLoading === pkg.id}
                isVatExempted={isVatExempted}
                triggerAnimation={triggerCardAnimation}
                t={t}
              />
            ))}
          </div>
        )}

        <div className="mb-12 p-6 rounded-2xl bg-gradient-to-r from-orange-500/10 via-red-500/10 to-orange-500/10 border border-orange-500/30 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center animate-pulse">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="font-bold text-orange-500">{t("limitedTimeOffer")}</p>
              <p className="text-sm text-muted-foreground">{t("bulkDiscountInfo")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-orange-400">
            <TrendingUp className="h-4 w-4" />
            <span>{t("savingsInfo")}</span>
          </div>
        </div>

        <div className="mb-16">
          <h3 className="text-xl md:text-2xl font-bold text-center mb-8">{t("whyChoose")}</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <USPCard 
              icon={<Zap className="h-6 w-6" />}
              iconColor="text-yellow-500"
              bgColor="bg-yellow-500/10"
              title={t("instantProcessing")}
              description={t("automatedTools")}
            />
            <USPCard 
              icon={<Shield className="h-6 w-6" />}
              iconColor="text-green-500"
              bgColor="bg-green-500/10"
              title={t("testedSolutions")}
              description={t("dynoTested")}
            />
            <USPCard 
              icon={<Award className="h-6 w-6" />}
              iconColor="text-blue-500"
              bgColor="bg-blue-500/10"
              title={t("supportIncluded")}
              description={t("expertSupport")}
            />
            <USPCard 
              icon={<Clock className="h-6 w-6" />}
              iconColor="text-purple-500"
              bgColor="bg-purple-500/10"
              title={t("validForever")}
              description={t("noExpiry")}
            />
          </div>
        </div>

        <div className="text-center pb-8">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-muted/50 border border-border/50">
            <Gift className="h-5 w-5 text-primary" />
            <span className="text-sm">{t("securePayment")}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-sm">{t("instantDelivery")}</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function PricingCard({ 
  pkg,
  index,
  isSelected,
  onSelect,
  onPurchase,
  isLoading,
  isVatExempted,
  triggerAnimation,
  t
}: { 
  pkg: CreditPackage;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onPurchase: (pkg: CreditPackage) => void;
  isLoading: boolean;
  isVatExempted: boolean;
  triggerAnimation: (e: React.MouseEvent) => void;
  t: ReturnType<typeof useI18n>["t"];
}) {
  const basePrice = parseFloat(pkg.totalPrice);
  const discountedPrice = pkg.discountPercent > 0 
    ? basePrice * (1 - pkg.discountPercent / 100) 
    : basePrice;
  const effectivePricePerCredit = discountedPrice / pkg.credits;
  const vatAmount = isVatExempted ? 0 : discountedPrice * 0.21;
  const totalPrice = discountedPrice + vatAmount;
  
  const packageName = `${pkg.credits} ${t("credits")}`;

  return (
    <Card 
      className={cn(
        "relative flex flex-col overflow-hidden transition-all duration-500 cursor-pointer group",
        pkg.isPopular 
          ? "border-2 border-primary shadow-2xl shadow-primary/20 scale-[1.02] z-10" 
          : "border-border/50 hover:border-primary/50 hover:shadow-xl",
        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}
      onClick={(e) => {
        onSelect();
        triggerAnimation(e);
      }}
      data-testid={`card-package-${pkg.id}`}
    >
      {pkg.isPopular && (
        <div className="absolute -top-px left-0 right-0 h-1 bg-gradient-to-r from-primary via-yellow-500 to-primary" />
      )}
      
      {pkg.isPopular && (
        <div className="absolute top-4 -right-8 px-10 py-1 bg-gradient-to-r from-primary to-yellow-500 text-primary-foreground text-xs font-bold transform rotate-45 shadow-lg">
          {t("mostPopular")}
        </div>
      )}

      {pkg.discountPercent > 0 && (
        <div className="absolute top-4 left-4">
          <div className="px-2.5 py-1 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold shadow-lg shadow-green-500/30 flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            {t("save")} {pkg.discountPercent}%
          </div>
        </div>
      )}
      
      <CardContent className="p-6 flex flex-col h-full">
        <div className="text-center mb-6">
          <h3 className="text-lg font-medium text-muted-foreground mb-4">{packageName}</h3>
          
          <div className="relative">
            {pkg.discountPercent > 0 && (
              <div className="text-lg text-muted-foreground line-through mb-1">
                €{(basePrice + (isVatExempted ? 0 : basePrice * 0.21)).toFixed(2)}
              </div>
            )}
            <div className="flex items-baseline justify-center gap-1">
              <span className={cn(
                "font-bold font-display transition-all duration-300",
                pkg.isPopular ? "text-5xl text-primary" : "text-4xl"
              )}>
                €{totalPrice.toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              €{effectivePricePerCredit.toFixed(2)} {t("perCredit")} ({t("excludingVat")})
            </p>
          </div>
          
          <div className="mt-6 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-xl" />
            <div className="relative py-4">
              <div className={cn(
                "font-bold font-display transition-all duration-300",
                pkg.isPopular ? "text-6xl" : "text-5xl"
              )}>
                {pkg.credits}
              </div>
              <div className="text-sm uppercase tracking-widest text-muted-foreground font-medium mt-1">
                {t("credits")}
              </div>
            </div>
          </div>
        </div>
        
        <div className="rounded-xl bg-muted/30 border border-border/50 p-4 text-sm space-y-2 mb-6">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t("subtotal")}</span>
            <span>€{discountedPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t("vat")} (21%)</span>
            <span>{isVatExempted ? t("vatExempted") : `€${vatAmount.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold border-t border-border/50 pt-2 mt-2">
            <span>{t("total")}</span>
            <span className="text-primary">€{totalPrice.toFixed(2)}</span>
          </div>
        </div>
        
        <ul className="space-y-2 text-sm mb-6 flex-1">
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("creditsNeverExpire")}</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("whatsappSupport")}</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("highestQualityService")}</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("moreClients")}</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("bestSolutionsVip")}</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-3 w-3 text-green-500" />
            </div>
            <span>{t("lowPrices")}</span>
          </li>
        </ul>
        
        <Button 
          className={cn(
            "w-full h-12 text-base font-semibold rounded-xl transition-all duration-300",
            pkg.isPopular 
              ? "bg-gradient-to-r from-primary to-yellow-500 hover:from-primary/90 hover:to-yellow-500/90 shadow-xl shadow-primary/30 hover:scale-[1.02]" 
              : "hover:scale-[1.02]"
          )}
          variant={pkg.isPopular ? "default" : "outline"}
          onClick={(e) => {
            e.stopPropagation();
            onPurchase(pkg);
          }}
          disabled={isLoading}
          data-testid={`button-purchase-${pkg.id}`}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              {t("processing")}...
            </>
          ) : (
            <>
              <Zap className="mr-2 h-5 w-5" />
              {t("purchaseNow")}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function USPCard({ 
  icon, 
  iconColor, 
  bgColor, 
  title, 
  description 
}: { 
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  title: string;
  description: string;
}) {
  return (
    <div className="p-5 rounded-2xl bg-muted/30 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110", bgColor)}>
        <div className={iconColor}>{icon}</div>
      </div>
      <h4 className="font-semibold mb-1">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
