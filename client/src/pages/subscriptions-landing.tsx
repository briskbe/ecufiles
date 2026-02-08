import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Package, Check, Star, Clock, TrendingUp, Zap, FileText, Award, Sparkles, ArrowRight, Shield, RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { usePageMeta } from "@/hooks/usePageMeta";
import type { SubscriptionPackage } from "@shared/schema";
import LandingLayout from "@/components/layout/LandingLayout";

export default function SubscriptionsLanding() {
  const { t, language } = useI18n();
  const [selectedCommitments, setSelectedCommitments] = useState<Record<number, number>>({});
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  usePageMeta({ titleKey: "pageTitleSubscriptionsLanding" });

  const handleSubscriptionClick = () => {
    if (user) {
      setLocation("/dashboard/subscriptions");
    } else {
      sessionStorage.setItem("authRedirectUrl", "/dashboard/subscriptions");
      setLocation("/auth?register=true");
    }
  };

  const { data: packages = [], isLoading } = useQuery<SubscriptionPackage[]>({
    queryKey: ["/api/public/subscription-packages"],
    queryFn: async () => {
      const res = await fetch("/api/public/subscription-packages");
      if (!res.ok) throw new Error("Failed to fetch packages");
      return res.json();
    },
  });

  const getCommitmentOptions = (pkg: SubscriptionPackage) => {
    const options: number[] = [];
    if (pkg.minCommitment3Months) options.push(3);
    if (pkg.minCommitment6Months) options.push(6);
    if (pkg.minCommitment12Months) options.push(12);
    return options;
  };

  const calculatePrice = (pkg: SubscriptionPackage, months: number) => {
    const basePrice = parseFloat(pkg.monthlyPrice);
    let price = basePrice;
    if (months === 12 && pkg.annualDiscountPercent > 0) {
      price = basePrice * (1 - pkg.annualDiscountPercent / 100);
    }
    return price * 1.21;
  };

  const getSelectedCommitment = (pkg: SubscriptionPackage) => {
    if (selectedCommitments[pkg.id]) {
      return selectedCommitments[pkg.id];
    }
    const options = getCommitmentOptions(pkg);
    return options[0] || 3;
  };

  const getTranslatedDescription = (pkg: SubscriptionPackage): string | undefined => {
    if (pkg.descriptionTranslations && typeof pkg.descriptionTranslations === 'object') {
      const translations = pkg.descriptionTranslations as Record<string, string>;
      return translations[language] || translations['en'] || pkg.description || undefined;
    }
    return pkg.description || undefined;
  };

  const activePackages = packages.filter(p => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <LandingLayout>
      {/* Hero Section with FOMO */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.webp')" }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 border-green-500/50 text-green-400 bg-green-500/10 animate-pulse">
              <Sparkles className="h-3 w-3 mr-1" />
              {t("subscriptionExclusive") || "Exclusive Offer - Limited Availability"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-primary to-white bg-clip-text text-transparent leading-tight" data-testid="page-title">
              {t("subscriptionsHeroTitle") || "Stop Overpaying for Credits"}
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-6">
              {t("subscriptionsHeroSubtitle") || "Join the smartest tuning professionals who save up to 40% with our subscription plans"}
            </p>
            <p className="text-lg text-primary font-semibold">
              {t("subscriptionsPioneer") || "We are one of the first file service companies in Europe offering subscriptions - be among the early adopters!"}
            </p>
          </div>

          {/* FOMO Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12">
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-3xl font-bold text-primary">500+</p>
              <p className="text-sm text-gray-400">{t("subscriptionsActiveUsers") || "Active Subscribers"}</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-3xl font-bold text-green-400">40%</p>
              <p className="text-sm text-gray-400">{t("subscriptionsSavingsAvg") || "Average Savings"}</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-3xl font-bold text-yellow-400">25+</p>
              <p className="text-sm text-gray-400">{t("subscriptionsYearsExp") || "Years Experience"}</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-3xl font-bold text-blue-400">24/7</p>
              <p className="text-sm text-gray-400">{t("subscriptionsSupport") || "Priority Support"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Subscribe Section - Before Pricing */}
      <section className="py-16 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10">
              <TrendingUp className="h-3 w-3 mr-1" />
              {t("subscriptionsBenefits") || "Why Subscriptions?"}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              {t("subscriptionsWhyTitle") || "Why Smart Tuners Choose Subscriptions"}
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {t("subscriptionsWhyDesc") || "Calculate it yourself: individual credits cost more. With a subscription, you get guaranteed monthly savings and peace of mind."}
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center mb-4 border border-primary/30">
                <RefreshCw className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitRefill") || "Monthly Credit Refill"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitRefillDesc") || "Your credits are automatically topped up every month. No manual purchases, no interruptions to your workflow."}</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-green-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mb-4 border border-green-500/30">
                <TrendingUp className="h-6 w-6 text-green-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitSavings") || "Significant Savings"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitSavingsDesc") || "Save up to 40% compared to buying individual credits. The more you tune, the more you save."}</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4 border border-blue-500/30">
                <Shield className="h-6 w-6 text-blue-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitNoWorry") || "Never Run Out"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitNoWorryDesc") || "No more worrying about credit balance. Focus on your work knowing credits are always available."}</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-yellow-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center mb-4 border border-yellow-500/30">
                <FileText className="h-6 w-6 text-yellow-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitInvoice") || "Automatic Invoicing"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitInvoiceDesc") || "Receive professional invoices automatically every month. Simplify your bookkeeping and tax administration."}</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-purple-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-4 border border-purple-500/30">
                <Award className="h-6 w-6 text-purple-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitPortal") || "Premium Portal Access"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitPortalDesc") || "Access one of the best tuning file portals on the market with 25+ years of experience and 25,000+ satisfied customers."}</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl border border-white/10 hover:border-red-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-500/20 flex items-center justify-center mb-4 border border-red-500/30">
                <Clock className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("subscriptionBenefitPriority") || "Priority Processing"}</h3>
              <p className="text-sm text-gray-400">{t("subscriptionBenefitPriorityDesc") || "Subscribers get priority file processing and VIP support. Your files are handled first."}</p>
            </div>
          </div>

          {/* Comparison Box */}
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl border border-primary/30 p-8">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">{t("subscriptionCompareTitle") || "Individual Credits vs. Subscription"}</h3>
              <p className="text-gray-400">{t("subscriptionCompareDesc") || "See why subscriptions are the smarter choice"}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-white/5 rounded-xl border border-white/10">
                <h4 className="font-semibold text-gray-400 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gray-500/20 flex items-center justify-center text-xs">1</span>
                  {t("subscriptionCompareIndividual") || "Individual Credits"}
                </h4>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-center gap-2"><span className="text-red-400">✗</span> {t("comparePayMore") || "Pay full price every time"}</li>
                  <li className="flex items-center gap-2"><span className="text-red-400">✗</span> {t("compareManualPurchase") || "Manual purchase process"}</li>
                  <li className="flex items-center gap-2"><span className="text-red-400">✗</span> {t("compareNoGuarantee") || "No guaranteed availability"}</li>
                  <li className="flex items-center gap-2"><span className="text-red-400">✗</span> {t("compareMultipleInvoices") || "Multiple invoices to manage"}</li>
                </ul>
              </div>
              <div className="p-6 bg-primary/10 rounded-xl border border-primary/30">
                <h4 className="font-semibold text-primary mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-white">★</span>
                  {t("subscriptionCompareSubscription") || "Subscription Plan"}
                </h4>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-400" /> {t("compareSaveUp") || "Save up to 40% on every file"}</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-400" /> {t("compareAutoRefill") || "Automatic monthly credit refill"}</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-400" /> {t("comparePriorityAccess") || "Priority support & processing"}</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-400" /> {t("compareOneInvoice") || "One clean monthly invoice"}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10">
              <Package className="h-3 w-3 mr-1" />
              {t("subscriptionPlans") || "Subscription Plans"}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              {t("subscriptionsChoosePlan") || "Choose Your Plan"}
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {t("subscriptionsChooseDesc") || "Select the plan that fits your business. All plans include priority support and automatic monthly credits."}
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {activePackages.map((pkg) => {
                const commitment = getSelectedCommitment(pkg);
                const commitmentOptions = getCommitmentOptions(pkg);
                const price = calculatePrice(pkg, commitment);
                const description = getTranslatedDescription(pkg);

                return (
                  <Card 
                    key={pkg.id} 
                    className={`relative overflow-hidden bg-gray-900/50 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 ${pkg.isPopular ? 'border-primary ring-2 ring-primary/20' : 'border-white/10'}`}
                    data-testid={`subscription-card-${pkg.id}`}
                  >
                    {pkg.isPopular && (
                      <div className="absolute top-0 right-0">
                        <Badge className="rounded-none rounded-bl-lg bg-primary text-primary-foreground">
                          <Star className="h-3 w-3 mr-1" />
                          {t("popular")}
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="pb-4">
                      <CardTitle className="text-2xl flex items-center gap-2 text-white">
                        <Package className="h-6 w-6 text-primary" />
                        {pkg.name}
                      </CardTitle>
                      {description && (
                        <CardDescription className="text-sm text-gray-400">{description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="text-center py-4 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-4xl font-bold text-primary">{pkg.creditsPerMonth}</p>
                        <p className="text-sm text-gray-400">{t("creditsPerMonth")}</p>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-gray-300">{t("selectCommitment") || "Select Commitment"}</Label>
                        <RadioGroup
                          value={commitment.toString()}
                          onValueChange={(value) => setSelectedCommitments(prev => ({ ...prev, [pkg.id]: parseInt(value) }))}
                          className="flex gap-2"
                        >
                          {commitmentOptions.map((months) => (
                            <div key={months} className="flex-1">
                              <RadioGroupItem
                                value={months.toString()}
                                id={`pkg-${pkg.id}-${months}`}
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor={`pkg-${pkg.id}-${months}`}
                                className="flex flex-col items-center justify-center rounded-lg border-2 border-white/10 bg-white/5 p-3 cursor-pointer hover:bg-white/10 hover:border-white/20 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all text-gray-300"
                              >
                                <span className="text-lg font-bold text-white">{months}</span>
                                <span className="text-xs text-gray-500">{t("monthsShort") || "mo"}</span>
                                {months === 12 && pkg.annualDiscountPercent > 0 && (
                                  <Badge variant="secondary" className="mt-1 text-xs bg-green-500/20 text-green-400 border-green-500/30">
                                    -{pkg.annualDiscountPercent}%
                                  </Badge>
                                )}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div className="border-t border-white/10 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-gray-400">{t("monthlyPriceLabel") || "Monthly"}</span>
                          <div className="text-right">
                            <span className="text-3xl font-bold text-white">€{price.toFixed(2)}</span>
                            <span className="text-sm text-gray-500">/{t("month")}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 text-right">{t("includingVat") || "incl. 21% VAT"}</p>
                      </div>

                      <ul className="space-y-2">
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("freshCreditsMonthly") || "Fresh credits every month"}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("prioritySupport") || "Priority support"}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("cancelAnytime") || "Cancel anytime"}
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className={`w-full ${pkg.isPopular ? 'bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold' : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'}`}
                        size="lg"
                        data-testid={`button-subscribe-${pkg.id}`}
                        onClick={handleSubscriptionClick}
                      >
                        {t("getStarted") || "Get Started"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary/10 border border-primary/30">
              <Star className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-gray-300">{t("subscriptionCta") || "Join thousands of tuning professionals worldwide"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-white">{t("whySubscribe") || "Why Choose a Subscription?"}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center mx-auto mb-4 border border-primary/30">
                <Package className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("saveMoney") || "Save Money"}</h3>
              <p className="text-sm text-gray-400">{t("saveMoneyDesc") || "Get more credits for less with our subscription discounts"}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-4 border border-green-500/30">
                <Check className="h-8 w-8 text-green-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("neverRunOut") || "Never Run Out"}</h3>
              <p className="text-sm text-gray-400">{t("neverRunOutDesc") || "Automatic monthly credit refills keep you working"}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center mx-auto mb-4 border border-yellow-500/30">
                <Star className="h-8 w-8 text-yellow-500" />
              </div>
              <h3 className="font-semibold mb-2 text-white text-lg">{t("vipSupport") || "VIP Support"}</h3>
              <p className="text-sm text-gray-400">{t("vipSupportDesc") || "Priority support for all subscription members"}</p>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
}
