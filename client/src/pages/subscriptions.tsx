import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Package, Check, Star, AlertTriangle, AlertCircle, Calendar, CreditCard, Clock, ArrowUp, ArrowDown, ArrowDownCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { SubscriptionPackage, CompanySubscription } from "@shared/schema";
import { gtmSubscriptionCheckout } from "@/lib/gtm";

export default function Subscriptions() {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const { user } = useAuth();

  usePageMeta({ titleKey: "pageTitleSubscriptions", indexable: false });

  const isBelgian = user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasVatNumber;
  const vatRate = 0.21;

  const formatPrice = (price: string | number): string => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    if (isVatExempted) {
      return numPrice.toFixed(2);
    }
    return (numPrice * (1 + vatRate)).toFixed(2);
  };

  const getTranslatedDescription = (pkg: SubscriptionPackage): string | undefined => {
    if (pkg.descriptionTranslations && typeof pkg.descriptionTranslations === 'object') {
      const translations = pkg.descriptionTranslations as Record<string, string>;
      return translations[language] || translations['en'] || pkg.description || undefined;
    }
    return pkg.description || undefined;
  };
  const queryClient = useQueryClient();
  const [selectedPackage, setSelectedPackage] = useState<SubscriptionPackage | null>(null);
  const [selectedCommitment, setSelectedCommitment] = useState<number>(3);
  const [subscribeDialogOpen, setSubscribeDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [upgradePackage, setUpgradePackage] = useState<SubscriptionPackage | null>(null);
  const [selectedUpgradeCommitment, setSelectedUpgradeCommitment] = useState<number>(3);
  const [downgradeDialogOpen, setDowngradeDialogOpen] = useState(false);
  const [downgradePackage, setDowngradePackage] = useState<SubscriptionPackage | null>(null);
  const [selectedDowngradeCommitment, setSelectedDowngradeCommitment] = useState<number>(3);

  const { data: packages = [], isLoading: loadingPackages } = useQuery<SubscriptionPackage[]>({
    queryKey: ["/api/subscription-packages"],
    queryFn: async () => {
      const res = await fetch("/api/subscription-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch packages");
      return res.json();
    },
  });

  const { data: activeSubscription, isLoading: loadingSubscription } = useQuery<CompanySubscription | null>({
    queryKey: ["/api/my-subscription"],
    queryFn: async () => {
      const res = await fetch("/api/my-subscription", { credentials: "include" });
      if (!res.ok) return null;
      const data = await res.json();
      return data || null;
    },
  });

  const subscribeMutation = useMutation({
    mutationFn: async (data: { packageId: number; commitmentMonths: number }) => {
      const res = await fetch("/api/subscriptions/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to subscribe");
      }
      return res.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
        toast({ title: t("success"), description: t("subscriptionCreated") });
        setSubscribeDialogOpen(false);
      }
    },
    onError: (error: Error) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/subscriptions/cancel", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to cancel subscription");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
      toast({ title: t("success"), description: t("subscriptionCancelled") });
      setCancelDialogOpen(false);
    },
    onError: () => {
      toast({ title: t("error"), description: t("cancelFailed"), variant: "destructive" });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/subscriptions/reactivate", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to reactivate subscription");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
      toast({ title: t("success"), description: t("subscriptionReactivated") });
    },
    onError: (error: Error) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    },
  });

  const upgradeMutation = useMutation({
    mutationFn: async (data: { packageId: number; commitmentMonths?: number }) => {
      const res = await fetch("/api/subscriptions/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upgrade");
      }
      return res.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
        toast({ title: t("success"), description: t("subscriptionUpgraded") });
        setUpgradeDialogOpen(false);
      }
    },
    onError: (error: Error) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    },
  });

  const downgradeMutation = useMutation({
    mutationFn: async (data: { packageId: number; commitmentMonths?: number }) => {
      const res = await fetch("/api/subscriptions/downgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to downgrade");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
      const scheduledDate = data.scheduledDate ? format(new Date(data.scheduledDate), "dd MMMM yyyy") : "";
      toast({ 
        title: t("success"), 
        description: `${t("downgradeScheduledSuccess")} ${scheduledDate}` 
      });
      setDowngradeDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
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
    return isVatExempted ? price : price * (1 + vatRate);
  };

  const openSubscribeDialog = (pkg: SubscriptionPackage) => {
    setSelectedPackage(pkg);
    const options = getCommitmentOptions(pkg);
    setSelectedCommitment(options[0] || 3);
    setSubscribeDialogOpen(true);
  };

  const openUpgradeDialog = (pkg: SubscriptionPackage) => {
    setUpgradePackage(pkg);
    const options = getCommitmentOptions(pkg);
    setSelectedUpgradeCommitment(options[0] || 3);
    setUpgradeDialogOpen(true);
  };

  const handleSubscribe = () => {
    if (!selectedPackage) return;
    
    const price = calculatePrice(selectedPackage, selectedCommitment);
    gtmSubscriptionCheckout(
      `sub-pkg-${selectedPackage.id}`,
      selectedPackage.name,
      price
    );
    
    subscribeMutation.mutate({
      packageId: selectedPackage.id,
      commitmentMonths: selectedCommitment,
    });
  };

  const handleUpgrade = () => {
    if (!upgradePackage) return;
    
    const price = calculatePrice(upgradePackage, selectedUpgradeCommitment);
    gtmSubscriptionCheckout(
      `sub-pkg-${upgradePackage.id}`,
      upgradePackage.name,
      price
    );
    
    upgradeMutation.mutate({ 
      packageId: upgradePackage.id,
      commitmentMonths: selectedUpgradeCommitment,
    });
  };

  const openDowngradeDialog = (pkg: SubscriptionPackage) => {
    setDowngradePackage(pkg);
    const options = getCommitmentOptions(pkg);
    setSelectedDowngradeCommitment(options[0] || 3);
    setDowngradeDialogOpen(true);
  };

  const handleDowngrade = () => {
    if (!downgradePackage) return;
    downgradeMutation.mutate({ 
      packageId: downgradePackage.id,
      commitmentMonths: selectedDowngradeCommitment,
    });
  };

  const isLoading = loadingPackages || loadingSubscription;
  const activePackages = packages.filter(p => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <DashboardLayout title={t("subscriptions")}>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="page-title">
              <Package className="h-6 w-6 text-primary" />
              {t("subscriptions")}
            </h1>
            <p className="text-muted-foreground mt-1">{t("subscriptionPageDescription")}</p>
          </div>
        </div>

        {activeSubscription && (
          <Card className="border-primary" data-testid="active-subscription-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-primary" />
                    {t("yourCurrentSubscription")}
                  </CardTitle>
                  <CardDescription>{t("activeSubscriptionDetails")}</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-green-500/10 text-green-500">
                  {activeSubscription.status === "active" ? t("active") : t("cancelled")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t("creditsPerMonth")}</p>
                  <p className="text-2xl font-bold" data-testid="subscription-credits">{activeSubscription.creditsPerMonth}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("monthlyPriceLabel")}</p>
                  <p className="text-2xl font-bold" data-testid="subscription-price">€{formatPrice(activeSubscription.monthlyPrice)}</p>
                  <p className="text-xs text-muted-foreground">{isVatExempted ? t("excludingVat") : t("includingVat")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("commitment")}</p>
                  <p className="text-lg font-semibold">{activeSubscription.commitmentMonths} {t("months")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("nextBillingDate")}</p>
                  <p className="text-lg font-semibold">
                    {activeSubscription.nextBillingDate 
                      ? format(new Date(activeSubscription.nextBillingDate), "dd MMM yyyy")
                      : "-"}
                  </p>
                </div>
              </div>

              {(activeSubscription as any).paymentStatus === "past_due" && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex items-start gap-3" data-testid="payment-past-due-warning">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-500">{t("paymentPastDueTitle") || "Payment Past Due"}</p>
                    <p className="text-sm text-muted-foreground">
                      {t("paymentPastDueDescription") || "Your last subscription payment failed. We will retry payment automatically. Please ensure your payment method is up to date to avoid service interruption."}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      {t("retryAttempt") || "Retry attempt"}: {(activeSubscription as any).paymentRetryCount || 1}/2
                      {(activeSubscription as any).nextPaymentRetryAt && (
                        <span> • {t("nextRetry") || "Next retry"}: {format(new Date((activeSubscription as any).nextPaymentRetryAt), "dd MMM yyyy")}</span>
                      )}
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 border-amber-500 text-amber-600 hover:bg-amber-500/10"
                      onClick={() => window.location.href = "/dashboard/payment-methods"}
                      data-testid="update-payment-method-btn"
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      {t("updatePaymentMethod") || "Update Payment Method"}
                    </Button>
                  </div>
                </div>
              )}

              {activeSubscription.cancelledAt && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-500">{t("subscriptionCancelledTitle")}</p>
                    <p className="text-sm text-muted-foreground">
                      {t("subscriptionEndsOn")} {activeSubscription.cancellationEffectiveDate 
                        ? format(new Date(activeSubscription.cancellationEffectiveDate), "dd MMMM yyyy")
                        : format(new Date(activeSubscription.commitmentEndDate), "dd MMMM yyyy")}
                    </p>
                  </div>
                </div>
              )}

              {activeSubscription.pendingDowngradePackageId && !activeSubscription.cancelledAt && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4" data-testid="pending-downgrade-notice">
                  <div className="flex items-start gap-3">
                    <ArrowDownCircle className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium text-blue-500">{t("downgradeScheduledTitle")}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {t("downgradeScheduledInfo")}
                      </p>
                      <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-4 p-3 bg-background/50 rounded-lg border border-blue-500/10">
                        <div>
                          <p className="text-xs text-muted-foreground">{t("newCreditsPerMonth")}</p>
                          <p className="text-lg font-bold text-blue-500">{activeSubscription.pendingDowngradeCreditsPerMonth}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">{t("newMonthlyPrice")}</p>
                          <p className="text-lg font-bold text-blue-500">€{formatPrice(activeSubscription.pendingDowngradeMonthlyPrice || "0")}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">{t("effectiveFrom")}</p>
                          <p className="text-lg font-bold text-blue-500">
                            {activeSubscription.nextBillingDate 
                              ? format(new Date(activeSubscription.nextBillingDate), "dd MMM yyyy")
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-destructive">{t("importantNote")}</p>
                  <p className="text-sm text-muted-foreground">{t("creditsDeletedOnCancel")}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex gap-3">
              {!activeSubscription.cancelledAt ? (
                <Button 
                  variant="destructive" 
                  onClick={() => setCancelDialogOpen(true)}
                  data-testid="button-cancel-subscription"
                >
                  {t("cancelSubscription")}
                </Button>
              ) : (
                <Button 
                  variant="default"
                  onClick={() => reactivateMutation.mutate()}
                  disabled={reactivateMutation.isPending}
                  data-testid="button-reactivate-subscription"
                >
                  {reactivateMutation.isPending ? t("processing") : t("reactivateSubscription")}
                </Button>
              )}
            </CardFooter>
          </Card>
        )}

        <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
          <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">{t("commitmentInfo")}</p>
            <p className="text-sm text-muted-foreground">{t("commitmentDescription")}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activePackages.map((pkg) => {
            const isCurrentPackage = activeSubscription?.packageId === pkg.id;
            const isCancelled = !!activeSubscription?.cancelledAt;
            const canUpgrade = activeSubscription && !isCancelled && 
              pkg.creditsPerMonth > (activeSubscription?.creditsPerMonth || 0);
            const canUpgradeFromCancelled = activeSubscription && isCancelled && 
              pkg.creditsPerMonth > (activeSubscription?.creditsPerMonth || 0);
            const canDowngrade = activeSubscription && !isCancelled && 
              pkg.creditsPerMonth < (activeSubscription?.creditsPerMonth || 0);
            const canReactivate = isCurrentPackage && isCancelled;
            const commitmentOptions = getCommitmentOptions(pkg);
            const hasAnnualDiscount = pkg.minCommitment12Months && pkg.annualDiscountPercent > 0;

            return (
              <div key={pkg.id} className="relative">
                {pkg.isPopular && (
                  <div className="absolute -inset-[2px] bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-xl blur-sm opacity-75 animate-pulse" />
                )}
                <Card 
                  className={`relative ${
                    pkg.isPopular 
                      ? "border-0 bg-gradient-to-b from-yellow-500/10 via-background to-background shadow-2xl shadow-yellow-500/20" 
                      : ""
                  } ${
                    isCurrentPackage && !pkg.isPopular
                      ? "ring-2 ring-blue-500 bg-blue-500/5" 
                      : ""
                  }`}
                  data-testid={`subscription-card-${pkg.id}`}
                >
                  {pkg.isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 blur-md opacity-50" />
                        <Badge className="relative bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white font-bold px-4 py-1 text-sm border-0 shadow-lg">
                          ⭐ {t("mostPopular")} ⭐
                        </Badge>
                      </div>
                    </div>
                  )}
                  {isCurrentPackage && (
                    <div className="absolute -top-3 right-4 z-10">
                      <Badge className="bg-blue-500 text-white">{t("currentPlan")}</Badge>
                    </div>
                  )}
                  <CardHeader className={`text-center ${pkg.isPopular ? "pt-8" : ""}`}>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                  {getTranslatedDescription(pkg) && (
                    <CardDescription>{getTranslatedDescription(pkg)}</CardDescription>
                  )}
                  <div className="mt-4">
                    <span className="text-4xl font-bold">€{formatPrice(pkg.monthlyPrice)}</span>
                    <span className="text-muted-foreground">/{t("month")}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {isVatExempted ? t("excludingVat") : t("includingVat")}
                  </p>
                  {pkg.regularPrice && parseFloat(pkg.regularPrice) > parseFloat(pkg.monthlyPrice) && (
                    <p className="text-sm text-muted-foreground line-through">
                      €{formatPrice(pkg.regularPrice)} {t("regularPriceLabel")}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">{pkg.creditsPerMonth}</p>
                    <p className="text-sm text-muted-foreground">{t("creditsPerMonth")}</p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <p className="text-sm font-medium">{t("commitmentOptions")}:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {commitmentOptions.map((months) => (
                        <Badge key={months} variant="outline">
                          {months} {t("months")}
                          {months === 12 && hasAnnualDiscount && (
                            <span className="ml-1 text-green-600">(-{pkg.annualDiscountPercent}%)</span>
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {pkg.includedServices && pkg.includedServices.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <p className="text-sm font-medium">{t("includedServices")}:</p>
                        <ul className="space-y-1">
                          {pkg.includedServices.map((service, idx) => (
                            <li key={idx} className="text-sm flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-500" />
                              {service}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </CardContent>
                <CardFooter>
                  {canReactivate ? (
                    <Button 
                      className="w-full" 
                      onClick={() => reactivateMutation.mutate()}
                      disabled={reactivateMutation.isPending}
                      data-testid={`button-reactivate-${pkg.id}`}
                    >
                      {reactivateMutation.isPending ? t("processing") : t("reactivateSubscription")}
                    </Button>
                  ) : isCurrentPackage && !isCancelled ? (
                    <Button disabled className="w-full" variant="secondary">
                      {t("currentPlan")}
                    </Button>
                  ) : canUpgrade ? (
                    <Button 
                      className="w-full" 
                      onClick={() => openUpgradeDialog(pkg)}
                      data-testid={`button-upgrade-${pkg.id}`}
                    >
                      <ArrowUp className="h-4 w-4 mr-2" />
                      {t("upgradeTo")} {pkg.name}
                    </Button>
                  ) : canUpgradeFromCancelled ? (
                    <Button 
                      className="w-full" 
                      onClick={() => openUpgradeDialog(pkg)}
                      data-testid={`button-upgrade-cancelled-${pkg.id}`}
                    >
                      <ArrowUp className="h-4 w-4 mr-2" />
                      {t("upgradeTo")} {pkg.name}
                    </Button>
                  ) : canDowngrade ? (
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => openDowngradeDialog(pkg)}
                      data-testid={`button-downgrade-${pkg.id}`}
                    >
                      <ArrowDown className="h-4 w-4 mr-2" />
                      {t("downgradeTo")} {pkg.name}
                    </Button>
                  ) : !activeSubscription ? (
                    <Button 
                      className="w-full" 
                      onClick={() => openSubscribeDialog(pkg)}
                      data-testid={`button-subscribe-${pkg.id}`}
                    >
                      {t("selectPlan")}
                    </Button>
                  ) : (
                    <Button disabled className="w-full" variant="secondary">
                      {t("notAvailable")}
                    </Button>
                  )}
                </CardFooter>
              </Card>
              </div>
            );
          })}
        </div>

        <Dialog open={subscribeDialogOpen} onOpenChange={setSubscribeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("selectSubscription")}</DialogTitle>
              <DialogDescription>
                {selectedPackage?.name} - {selectedPackage?.creditsPerMonth} {t("creditsPerMonth")}
              </DialogDescription>
            </DialogHeader>
            {selectedPackage && (
              <div className="space-y-4">
                <div>
                  <Label>{t("selectCommitmentPeriod")}</Label>
                  <RadioGroup
                    value={selectedCommitment.toString()}
                    onValueChange={(v) => setSelectedCommitment(parseInt(v))}
                    className="mt-2 space-y-2"
                  >
                    {getCommitmentOptions(selectedPackage).map((months) => {
                      const price = calculatePrice(selectedPackage, months);
                      const isAnnual = months === 12;
                      const hasDiscount = isAnnual && selectedPackage.annualDiscountPercent > 0;
                      
                      return (
                        <div key={months} className="flex items-center space-x-3 border rounded-lg p-3">
                          <RadioGroupItem value={months.toString()} id={`commitment-${months}`} />
                          <Label htmlFor={`commitment-${months}`} className="flex-1 cursor-pointer">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="font-medium">{months} {t("months")}</span>
                                {hasDiscount && (
                                  <Badge className="ml-2 bg-green-500/10 text-green-600">
                                    {t("save")} {selectedPackage.annualDiscountPercent}%
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-bold">€{price.toFixed(2)}/{t("month")}</p>
                                {hasDiscount && (
                                  <p className="text-xs text-muted-foreground line-through">
                                    €{formatPrice(selectedPackage.monthlyPrice)}/{t("month")}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>

                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                  <p className="text-sm text-destructive font-medium">{t("importantNote")}</p>
                  <p className="text-xs text-muted-foreground">{t("creditsDeletedOnCancel")}</p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSubscribeDialogOpen(false)}>
                {t("cancel")}
              </Button>
              <Button onClick={handleSubscribe} disabled={subscribeMutation.isPending}>
                {subscribeMutation.isPending ? t("processing") : t("proceedToPayment")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("cancelSubscriptionTitle")}</AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>{t("cancelSubscriptionWarning")}</p>
                {activeSubscription && (
                  <div className="bg-muted p-3 rounded-lg mt-2">
                    <p className="font-medium">{t("subscriptionEndsOn")}:</p>
                    <p className="text-lg font-bold">
                      {format(new Date(activeSubscription.commitmentEndDate), "dd MMMM yyyy")}
                    </p>
                  </div>
                )}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mt-3">
                  <p className="text-amber-600 font-bold flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    {t("creditsRemovedOnEndDate")}
                  </p>
                  <p className="text-sm text-amber-600/80 mt-1">
                    {activeSubscription?.creditsPerMonth} {t("creditsWillBeRemovedOnDate")}
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("keepSubscription")}</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => cancelMutation.mutate()}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t("confirmCancellation")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("upgradeSubscription")}</DialogTitle>
              <DialogDescription>
                {t("upgradeToPackage")} {upgradePackage?.name}
              </DialogDescription>
            </DialogHeader>
            {upgradePackage && activeSubscription && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">{t("currentPlan")}</p>
                    <p className="font-bold">{activeSubscription.creditsPerMonth} {t("creditsPerMonth")}</p>
                    <p className="text-sm">€{formatPrice(activeSubscription.monthlyPrice)}/{t("month")}</p>
                  </div>
                  <div className="bg-primary/10 p-3 rounded-lg border border-primary">
                    <p className="text-sm text-primary">{t("newPlan")}</p>
                    <p className="font-bold">{upgradePackage.creditsPerMonth} {t("creditsPerMonth")}</p>
                    <p className="text-sm">€{formatPrice(upgradePackage.monthlyPrice)}/{t("month")}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <Label className="text-base font-medium">{t("selectCommitmentPeriod")}</Label>
                  <RadioGroup
                    value={selectedUpgradeCommitment.toString()}
                    onValueChange={(v) => setSelectedUpgradeCommitment(parseInt(v))}
                    className="mt-2 space-y-2"
                  >
                    {getCommitmentOptions(upgradePackage).map((months) => {
                      const price = calculatePrice(upgradePackage, months);
                      const isAnnual = months === 12;
                      const hasDiscount = isAnnual && upgradePackage.annualDiscountPercent > 0;
                      
                      return (
                        <div key={months} className="flex items-center space-x-3 border rounded-lg p-3">
                          <RadioGroupItem value={months.toString()} id={`upgrade-commitment-${months}`} />
                          <Label htmlFor={`upgrade-commitment-${months}`} className="flex-1 cursor-pointer">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="font-medium">{months} {t("months")}</span>
                                {hasDiscount && (
                                  <Badge className="ml-2 bg-green-500/10 text-green-600">
                                    {t("save")} {upgradePackage.annualDiscountPercent}%
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-bold">€{price.toFixed(2)}/{t("month")}</p>
                                {hasDiscount && (
                                  <p className="text-xs text-muted-foreground line-through">
                                    €{formatPrice(upgradePackage.monthlyPrice)}/{t("month")}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>
                
                <p className="text-sm text-muted-foreground">{t("upgradeProrationInfo")}</p>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
                {t("cancel")}
              </Button>
              <Button onClick={handleUpgrade} disabled={upgradeMutation.isPending}>
                {upgradeMutation.isPending ? t("processing") : t("confirmUpgrade")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={downgradeDialogOpen} onOpenChange={setDowngradeDialogOpen}>
          <AlertDialogContent className="max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("downgradeSubscription")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("downgradeToPackage")} {downgradePackage?.name}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {downgradePackage && activeSubscription && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">{t("currentPlan")}</p>
                    <p className="font-bold">{activeSubscription.creditsPerMonth} {t("creditsPerMonth")}</p>
                    <p className="text-sm">€{formatPrice(activeSubscription.monthlyPrice)}/{t("month")}</p>
                  </div>
                  <div className="bg-orange-500/10 p-3 rounded-lg border border-orange-500/30">
                    <p className="text-sm text-orange-600">{t("newPlan")}</p>
                    <p className="font-bold">{downgradePackage.creditsPerMonth} {t("creditsPerMonth")}</p>
                    <p className="text-sm">€{formatPrice(downgradePackage.monthlyPrice)}/{t("month")}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <Label className="text-base font-medium">{t("selectCommitmentPeriod")}</Label>
                  <RadioGroup
                    value={selectedDowngradeCommitment.toString()}
                    onValueChange={(v) => setSelectedDowngradeCommitment(parseInt(v))}
                    className="mt-2 space-y-2"
                  >
                    {getCommitmentOptions(downgradePackage).map((months) => {
                      const price = calculatePrice(downgradePackage, months);
                      const isAnnual = months === 12;
                      const hasDiscount = isAnnual && downgradePackage.annualDiscountPercent > 0;
                      
                      return (
                        <div key={months} className="flex items-center space-x-3 border rounded-lg p-3">
                          <RadioGroupItem value={months.toString()} id={`downgrade-commitment-${months}`} />
                          <Label htmlFor={`downgrade-commitment-${months}`} className="flex-1 cursor-pointer">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="font-medium">{months} {t("months")}</span>
                                {hasDiscount && (
                                  <Badge className="ml-2 bg-green-500/10 text-green-600">
                                    {t("save")} {downgradePackage.annualDiscountPercent}%
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-bold">€{price.toFixed(2)}/{t("month")}</p>
                                {hasDiscount && (
                                  <p className="text-xs text-muted-foreground line-through">
                                    €{formatPrice(downgradePackage.monthlyPrice)}/{t("month")}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>
                
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-orange-600 font-medium">{t("downgradeWarning")}</p>
                      <p className="text-xs text-muted-foreground">{t("downgradeScheduledInfo")}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDowngrade} 
                disabled={downgradeMutation.isPending}
                className="bg-orange-500 hover:bg-orange-600"
              >
                {downgradeMutation.isPending ? t("processing") : t("confirmDowngrade")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
