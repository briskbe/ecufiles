import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { CheckCircle, Calendar, CreditCard, Clock, ArrowRight, Loader2, XCircle, RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { format } from "date-fns";
import confetti from "canvas-confetti";
import type { CompanySubscription } from "@shared/schema";
import { gtmSubscriptionComplete } from "@/lib/gtm";

type PaymentStatus = "checking" | "success" | "failed" | "cancelled";

export default function SubscriptionSuccess() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("checking");

  usePageMeta({ titleKey: "pageTitleSubscriptionSuccess", indexable: false });
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");

  // Check for pending upgrade payments and process them
  useEffect(() => {
    const checkUpgradePayment = async () => {
      try {
        const res = await fetch("/api/subscriptions/check-upgrade-payment", {
          method: "POST",
          credentials: "include",
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.processed) {
            // Payment was processed successfully
            queryClient.invalidateQueries({ queryKey: ["/api/my-subscription"] });
            queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
            setPaymentStatus("success");
          } else if (data.status === "canceled" || data.status === "cancelled") {
            // Payment was cancelled by user
            setPaymentStatus("cancelled");
          } else if (data.status === "failed" || data.status === "expired") {
            // Payment failed or expired
            setPaymentStatus("failed");
          } else if (data.noPayment) {
            // No pending payment found - check if subscription exists
            const subRes = await fetch("/api/my-subscription", { credentials: "include" });
            if (subRes.ok) {
              const subscription = await subRes.json();
              if (subscription && subscription.status === "active") {
                setPaymentStatus("success");
              } else {
                setPaymentStatus("failed");
              }
            } else {
              setPaymentStatus("failed");
            }
          } else {
            // Payment is still pending - keep checking
            setTimeout(checkUpgradePayment, 2000);
          }
        } else {
          setPaymentStatus("failed");
        }
      } catch (error) {
        console.error("Failed to check upgrade payment:", error);
        setPaymentStatus("failed");
      }
    };
    
    checkUpgradePayment();
  }, [queryClient]);

  const { data: subscription, isLoading } = useQuery<CompanySubscription>({
    queryKey: ["/api/my-subscription"],
    queryFn: async () => {
      const res = await fetch("/api/my-subscription", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch subscription");
      return res.json();
    },
    enabled: paymentStatus === "success",
  });

  useEffect(() => {
    if (paymentStatus === "success" && subscription) {
      const price = typeof subscription.monthlyPrice === 'string' 
        ? parseFloat(subscription.monthlyPrice) 
        : (subscription.monthlyPrice || 0);
      gtmSubscriptionComplete(
        `sub-${subscription.id}`,
        `subscription-pkg-${subscription.packageId}`,
        `Subscription Package ${subscription.packageId}`,
        price
      );
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [paymentStatus, subscription]);

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryError("");
    
    try {
      // Redirect back to subscriptions page to start fresh
      setLocation("/dashboard/subscriptions");
    } catch (error: any) {
      setRetryError(error.message || t("retryFailed"));
    } finally {
      setIsRetrying(false);
    }
  };

  // Loading state
  if (paymentStatus === "checking") {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">{t("processingPayment") || "Processing your payment..."}</p>
        </div>
      </DashboardLayout>
    );
  }

  // Failed or cancelled state
  if (paymentStatus === "failed" || paymentStatus === "cancelled") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
                <XCircle className="h-10 w-10 text-destructive" />
              </div>
              <CardTitle className="text-2xl text-destructive">
                {paymentStatus === "cancelled" ? t("paymentCancelled") : t("paymentFailed")}
              </CardTitle>
              <CardDescription>
                {paymentStatus === "cancelled" 
                  ? t("paymentCancelledDesc") 
                  : t("paymentFailedDesc")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                {t("paymentFailedExplanation")}
              </p>
              
              {retryError && (
                <p className="text-sm text-destructive">{retryError}</p>
              )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                onClick={handleRetry}
                disabled={isRetrying}
                className="flex-1"
                data-testid="button-retry-payment"
              >
                {isRetrying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("processing")}
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    {t("tryAgain")}
                  </>
                )}
              </Button>
              <Link href="/dashboard" className="flex-1">
                <Button variant="outline" className="w-full" data-testid="button-back-dashboard">
                  {t("backToDashboard")}
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Success state - loading subscription data
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">{t("loading")}</p>
        </div>
      </DashboardLayout>
    );
  }

  // Success state
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-green-500/20 bg-green-500/5">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
            <CardTitle className="text-2xl text-green-600">{t("subscriptionActivated")}</CardTitle>
            <CardDescription>{t("subscriptionActivatedDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {subscription && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="p-4 rounded-lg bg-background border text-center">
                    <CreditCard className="h-6 w-6 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold text-primary">{subscription.creditsPerMonth}</p>
                    <p className="text-sm text-muted-foreground">{t("creditsAdded")}</p>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-background border text-center">
                    <Calendar className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                    <p className="text-sm font-semibold">
                      {subscription.nextBillingDate 
                        ? format(new Date(subscription.nextBillingDate), "dd MMM yyyy")
                        : "-"
                      }
                    </p>
                    <p className="text-sm text-muted-foreground">{t("nextCreditsDate")}</p>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-background border text-center">
                    <Clock className="h-6 w-6 mx-auto mb-2 text-orange-500" />
                    <p className="text-sm font-semibold">
                      {subscription.commitmentEndDate 
                        ? format(new Date(subscription.commitmentEndDate), "dd MMM yyyy")
                        : "-"
                      }
                    </p>
                    <p className="text-sm text-muted-foreground">{t("subscriptionActiveUntil")}</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h4 className="font-medium mb-2">{t("subscriptionDetails")}</h4>
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("monthlyPriceLabel")}:</span>
                      <span className="font-medium">€{subscription.monthlyPrice}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("commitment")}:</span>
                      <span className="font-medium">{subscription.commitmentMonths} {t("months")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("creditsPerMonth")}:</span>
                      <span className="font-medium">{subscription.creditsPerMonth}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link href="/fileservice" className="flex-1">
                <Button className="w-full" data-testid="button-go-fileservice">
                  {t("startUsingCredits")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard/subscriptions" className="flex-1">
                <Button variant="outline" className="w-full" data-testid="button-view-subscription">
                  {t("viewSubscription")}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
