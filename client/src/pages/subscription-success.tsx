import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle, Calendar, CreditCard, Clock, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { format } from "date-fns";
import confetti from "canvas-confetti";
import type { CompanySubscription } from "@shared/schema";

export default function SubscriptionSuccess() {
  const { t } = useI18n();

  const { data: subscription, isLoading } = useQuery<CompanySubscription>({
    queryKey: ["/api/my-subscription"],
    queryFn: async () => {
      const res = await fetch("/api/my-subscription", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch subscription");
      return res.json();
    },
  });

  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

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
              <Link href="/subscriptions" className="flex-1">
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
