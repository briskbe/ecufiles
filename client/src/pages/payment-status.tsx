import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import confetti from "canvas-confetti";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock, RefreshCw, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { gtmCreditPurchaseComplete } from "@/lib/gtm";

interface PendingPayment {
  id: number;
  companyId: number;
  molliePaymentId: string;
  credits: number;
  amountEuros: string;
  status: string;
  createdAt: string;
  fileOrderId?: number | null;
}

type PaymentState = "loading" | "success" | "failed" | "pending" | "expired";

export default function PaymentStatus() {
  const [, setLocation] = useLocation();
  const { refreshUser } = useAuth();
  const { t } = useI18n();
  const [paymentState, setPaymentState] = useState<PaymentState>("loading");
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");
  const [showShake, setShowShake] = useState(false);
  const hasTriggeredEffect = useRef(false);

  useEffect(() => {
    checkPaymentStatus();
  }, []);

  useEffect(() => {
    if (hasTriggeredEffect.current) return;
    
    if (paymentState === "success") {
      hasTriggeredEffect.current = true;
      
      if (pendingPayment) {
        gtmCreditPurchaseComplete(
          `payment-${pendingPayment.molliePaymentId}`,
          `credit-pkg-${pendingPayment.id}`,
          `${pendingPayment.credits} Credits`,
          pendingPayment.credits,
          parseFloat(pendingPayment.amountEuros)
        );
      }
      
      const duration = 3000;
      const end = Date.now() + duration;
      
      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#22c55e', '#16a34a', '#15803d']
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#22c55e', '#16a34a', '#15803d']
        });
        
        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    } else if (paymentState === "failed" || paymentState === "expired") {
      hasTriggeredEffect.current = true;
      setShowShake(true);
      setTimeout(() => setShowShake(false), 500);
    }
  }, [paymentState]);

  const checkPaymentStatus = async () => {
    try {
      const res = await fetch("/api/payments/latest-pending", {
        credentials: "include",
      });
      
      if (!res.ok) {
        setPaymentState("failed");
        return;
      }
      
      const payment: PendingPayment | null = await res.json();
      
      if (!payment) {
        setPaymentState("success");
        await refreshUser();
        return;
      }
      
      setPendingPayment(payment);
      
      if (payment.status === "processed") {
        setPaymentState("success");
        await refreshUser();
      } else if (payment.status === "failed" || payment.status === "canceled") {
        setPaymentState("failed");
      } else if (payment.status === "expired") {
        setPaymentState("expired");
      } else {
        const createdAt = new Date(payment.createdAt);
        const now = new Date();
        const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceCreation > 1) {
          setPaymentState("expired");
        } else {
          setPaymentState("pending");
        }
      }
    } catch (error) {
      console.error("Error checking payment status:", error);
      setPaymentState("failed");
    }
  };

  const handleRetry = async () => {
    if (!pendingPayment) return;
    
    setIsRetrying(true);
    setRetryError("");
    
    try {
      const res = await fetch(`/api/payments/retry/${pendingPayment.id}`, {
        method: "POST",
        credentials: "include",
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || t("paymentRetryFailed"));
      }
      
      const data = await res.json();
      
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error: any) {
      setRetryError(error.message);
    } finally {
      setIsRetrying(false);
    }
  };

  const renderContent = () => {
    switch (paymentState) {
      case "loading":
        return (
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-8 pb-8 text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">{t("checkingPaymentStatus")}</p>
            </CardContent>
          </Card>
        );
        
      case "success":
        const hasFileOrder = pendingPayment?.fileOrderId != null;
        return (
          <Card className="max-w-md mx-auto border-green-500/30">
            <CardHeader className="text-center pb-2">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <CardTitle className="text-2xl text-green-500">{t("paymentSuccessful")}</CardTitle>
              <CardDescription className="text-base mt-2">
                {hasFileOrder 
                  ? t("paymentAndFileSuccessMessage") || "Payment successful! Your credits have been added and your file request has been automatically submitted."
                  : t("paymentSuccessMessage")
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-2">
              {pendingPayment && (
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-1">{t("creditsAdded")}</p>
                  <p className="text-3xl font-bold text-primary">{pendingPayment.credits}</p>
                </div>
              )}
              {hasFileOrder && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {t("fileAutoSubmitted") || "Your tuning file request has been automatically submitted!"}
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button 
                onClick={() => setLocation("/files")} 
                className="w-full"
                data-testid="button-go-to-files"
              >
                {hasFileOrder 
                  ? (t("viewMyOrder") || "View My Order")
                  : t("goToFileServices")
                }
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setLocation("/credits")}
                className="w-full"
                data-testid="button-buy-more"
              >
                {t("buyMoreCredits")}
              </Button>
            </CardFooter>
          </Card>
        );
        
      case "pending":
        return (
          <Card className="max-w-md mx-auto border-yellow-500/30">
            <CardHeader className="text-center pb-2">
              <Clock className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
              <CardTitle className="text-2xl text-yellow-600">{t("paymentPending")}</CardTitle>
              <CardDescription className="text-base mt-2">
                {t("paymentPendingMessage")}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-2">
              {pendingPayment && (
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-1">{t("pendingCredits")}</p>
                  <p className="text-2xl font-bold">{pendingPayment.credits} {t("creditsLabel")}</p>
                  <p className="text-sm text-muted-foreground mt-1">€{pendingPayment.amountEuros}</p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button 
                onClick={checkPaymentStatus}
                className="w-full"
                data-testid="button-refresh-status"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("refreshStatus")}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setLocation("/dashboard")}
                className="w-full"
                data-testid="button-go-dashboard"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("backToDashboard")}
              </Button>
            </CardFooter>
          </Card>
        );
        
      case "failed":
      case "expired":
        return (
          <Card className={`max-w-md mx-auto border-destructive/30 transition-transform ${showShake ? 'animate-shake' : ''}`}>
            <CardHeader className="text-center pb-2">
              <XCircle className={`h-16 w-16 text-destructive mx-auto mb-4 ${showShake ? 'animate-pulse' : ''}`} />
              <CardTitle className="text-2xl text-destructive">
                {paymentState === "expired" ? t("paymentExpired") : t("paymentFailed")}
              </CardTitle>
              <CardDescription className="text-base mt-2">
                {paymentState === "expired" 
                  ? t("paymentExpiredMessage")
                  : t("paymentFailedMessage")
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-2">
              {pendingPayment && (
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-1">{t("attemptedPurchase")}</p>
                  <p className="text-2xl font-bold">{pendingPayment.credits} {t("creditsLabel")}</p>
                  <p className="text-sm text-muted-foreground mt-1">€{pendingPayment.amountEuros}</p>
                </div>
              )}
              
              {retryError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm mb-4">
                  {retryError}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              {pendingPayment && (
                <Button 
                  onClick={handleRetry}
                  className="w-full"
                  disabled={isRetrying}
                  data-testid="button-retry-payment"
                >
                  {isRetrying ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t("processing")}
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      {t("retryPayment")}
                    </>
                  )}
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={() => setLocation("/credits")}
                className="w-full"
                data-testid="button-back-credits"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("backToCredits")}
              </Button>
            </CardFooter>
          </Card>
        );
    }
  };

  return (
    <DashboardLayout>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
      <div className="py-8 md:py-12">
        {renderContent()}
      </div>
    </DashboardLayout>
  );
}
