import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Package, Check, Star, ChevronDown, Globe, Menu, X } from "lucide-react";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import type { SubscriptionPackage } from "@shared/schema";
import logoUrl from "@assets/Group_16_1765310783985.png";

export default function SubscriptionsLanding() {
  const { t, language, setLanguage } = useI18n();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCommitments, setSelectedCommitments] = useState<Record<number, number>>({});

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const navItems = [
    { label: t("landingNavHomepage"), href: "/" },
    { label: t("landingNavPricing"), href: "/pricing" },
    { label: t("landingNavReseller"), href: "/reseller" },
    { label: t("landingNavNews"), href: "/news" },
    { label: t("landingNavApiIframe"), href: "/api-iframe" },
    { label: t("landingNavSubscriptions"), href: "/subscriptions" },
  ];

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
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-background/95">
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer">
                <img src={logoUrl} alt="HP Chiptuningfiles" className="h-10 md:h-12 w-auto" />
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span className={`text-sm font-medium transition-colors hover:text-primary ${item.href === '/subscriptions' ? 'text-primary' : 'text-muted-foreground'}`}>
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{selectedLang.flag}</span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
                </button>
                {isLangOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-card shadow-lg py-1 z-50">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLangOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-muted/50 transition-colors"
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Link href="/auth">
                <Button variant="outline" className="border-primary/50 hover:bg-primary/10">
                  {t("landingBtnLogin")}
                </Button>
              </Link>
              <Link href="/auth">
                <Button className="bg-primary hover:bg-primary/90">
                  {t("landingBtnRegister")}
                </Button>
              </Link>
            </div>

            <button 
              className="lg:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {isMobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-border/40 pt-4">
              <nav className="flex flex-col gap-4">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <span 
                      className={`text-sm font-medium ${item.href === '/subscriptions' ? 'text-primary' : 'text-muted-foreground'}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </span>
                  </Link>
                ))}
                <div className="flex gap-3 mt-4">
                  <Link href="/auth" className="flex-1">
                    <Button variant="outline" className="w-full">{t("landingBtnLogin")}</Button>
                  </Link>
                  <Link href="/auth" className="flex-1">
                    <Button className="w-full">{t("landingBtnRegister")}</Button>
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary">
              <Package className="h-3 w-3 mr-1" />
              {t("subscriptionPlans") || "Subscription Plans"}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent" data-testid="page-title">
              {t("subscriptionsPageTitle") || "Monthly Credit Subscriptions"}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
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
                    className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 ${pkg.isPopular ? 'border-primary ring-2 ring-primary/20' : 'border-border/50'}`}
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
                      <CardTitle className="text-2xl flex items-center gap-2">
                        <Package className="h-6 w-6 text-primary" />
                        {pkg.name}
                      </CardTitle>
                      {description && (
                        <CardDescription className="text-sm">{description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="text-center py-4 bg-muted/30 rounded-xl">
                        <p className="text-4xl font-bold text-primary">{pkg.creditsPerMonth}</p>
                        <p className="text-sm text-muted-foreground">{t("creditsPerMonth")}</p>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-sm font-medium">{t("selectCommitment") || "Select Commitment"}</Label>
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
                                className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 cursor-pointer hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all"
                              >
                                <span className="text-lg font-bold">{months}</span>
                                <span className="text-xs text-muted-foreground">{t("monthsShort") || "mo"}</span>
                                {months === 12 && pkg.annualDiscountPercent > 0 && (
                                  <Badge variant="secondary" className="mt-1 text-xs bg-green-500/10 text-green-500">
                                    -{pkg.annualDiscountPercent}%
                                  </Badge>
                                )}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div className="border-t border-border/50 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-muted-foreground">{t("monthlyPriceLabel") || "Monthly"}</span>
                          <div className="text-right">
                            <span className="text-3xl font-bold">€{price.toFixed(2)}</span>
                            <span className="text-sm text-muted-foreground">/{t("month")}</span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground text-right">{t("includingVat") || "incl. 21% VAT"}</p>
                      </div>

                      <ul className="space-y-2">
                        <li className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("freshCreditsMonthly") || "Fresh credits every month"}
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("prioritySupport") || "Priority support"}
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500" />
                          {t("cancelAnytime") || "Cancel anytime"}
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Link href="/auth" className="w-full">
                        <Button 
                          className="w-full" 
                          size="lg"
                          variant={pkg.isPopular ? "default" : "outline"}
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
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary/10 border border-primary/20">
              <Star className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">{t("subscriptionCta") || "Join thousands of tuning professionals worldwide"}</span>
            </div>
          </div>

          <div className="mt-20 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">{t("whySubscribe") || "Why Choose a Subscription?"}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{t("saveMoney") || "Save Money"}</h3>
                <p className="text-sm text-muted-foreground">{t("saveMoneyDesc") || "Get more credits for less with our subscription discounts"}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Check className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{t("neverRunOut") || "Never Run Out"}</h3>
                <p className="text-sm text-muted-foreground">{t("neverRunOutDesc") || "Automatic monthly credit refills keep you working"}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{t("vipSupport") || "VIP Support"}</h3>
                <p className="text-sm text-muted-foreground">{t("vipSupportDesc") || "Priority support for all subscription members"}</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/40 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} HP Chiptuningfiles. {t("allRightsReserved") || "All rights reserved."}</p>
        </div>
      </footer>
    </div>
  );
}
