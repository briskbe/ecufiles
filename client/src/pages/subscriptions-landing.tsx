import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Package, Check, Star } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import type { SubscriptionPackage } from "@shared/schema";
import LandingLayout from "@/components/layout/LandingLayout";

export default function SubscriptionsLanding() {
  const { t, language } = useI18n();
  const [selectedCommitments, setSelectedCommitments] = useState<Record<number, number>>({});

  usePageMeta({ titleKey: "pageTitleSubscriptionsLanding" });

  const { data: packages = [], isLoading } = useQuery<SubscriptionPackage[]>({
    queryKey: ["/api/subscription-packages"],
    queryFn: async () => {
      const res = await fetch("/api/subscription-packages", { credentials: "include" });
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
      <section className="py-20 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10">
              <Package className="h-3 w-3 mr-1" />
              {t("subscriptionPlans") || "Subscription Plans"}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-primary to-white bg-clip-text text-transparent" data-testid="page-title">
              {t("subscriptionsPageTitle") || "Monthly Credit Subscriptions"}
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t("subscriptionsPageSubtitle") || "Save money with our monthly subscription plans. Get fresh credits every month at discounted rates."}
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
                      <Link href="/auth?register=true" className="w-full">
                        <Button 
                          className={`w-full ${pkg.isPopular ? 'bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold' : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'}`}
                          size="lg"
                          data-testid={`button-subscribe-${pkg.id}`}
                        >
                          {t("getStarted") || "Get Started"}
                        </Button>
                      </Link>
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
