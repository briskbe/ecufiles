import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Zap, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function BuyCredits() {
  const { refreshUser } = useAuth();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handlePurchase = async (packageType: string) => {
    setIsLoading(packageType);
    setError("");
    setSuccess(null);

    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packageType }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || t("purchaseFailed"));
      }

      const data = await res.json();
      await refreshUser();
      setSuccess(`${t("successfullyPurchased")} ${data.newBalance} ${t("creditsLabel")}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="text-center mb-8 md:mb-12 mt-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display" data-testid="page-title">{t("buyCredits")}</h1>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto text-sm md:text-base">{t("purchaseCredits")}</p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm mb-6 max-w-2xl mx-auto" data-testid="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-md text-sm mb-6 max-w-2xl mx-auto" data-testid="success-message">
          {success}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
        <PricingCard 
          title={t("starter")} 
          packageType="basic"
          credits={10} 
          price={50} 
          pricePerCredit={5.0}
          onPurchase={handlePurchase}
          isLoading={isLoading === "basic"}
          t={t}
        />
        <PricingCard 
          title={t("professional")} 
          packageType="standard"
          credits={50} 
          price={200} 
          pricePerCredit={4.0}
          isPopular
          onPurchase={handlePurchase}
          isLoading={isLoading === "standard"}
          t={t}
        />
        <PricingCard 
          title={t("enterprise")} 
          packageType="premium"
          credits={100} 
          price={350} 
          pricePerCredit={3.5}
          onPurchase={handlePurchase}
          isLoading={isLoading === "premium"}
          t={t}
        />
      </div>

      <div className="mt-10 md:mt-16 max-w-3xl mx-auto text-center">
        <h3 className="text-lg md:text-xl font-bold mb-4">{t("whyChoose")}</h3>
        <div className="grid sm:grid-cols-3 gap-4 md:gap-6">
          <div className="p-4 rounded-lg bg-muted/30">
            <Zap className="h-6 w-6 text-primary mx-auto mb-2" />
            <h4 className="font-medium">{t("instantProcessing")}</h4>
            <p className="text-sm text-muted-foreground">{t("automatedTools")}</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <Check className="h-6 w-6 text-green-500 mx-auto mb-2" />
            <h4 className="font-medium">{t("testedSolutions")}</h4>
            <p className="text-sm text-muted-foreground">{t("dynoTested")}</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <Check className="h-6 w-6 text-blue-500 mx-auto mb-2" />
            <h4 className="font-medium">{t("supportIncluded")}</h4>
            <p className="text-sm text-muted-foreground">{t("expertSupport")}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function PricingCard({ 
  title, 
  packageType,
  credits, 
  price, 
  pricePerCredit, 
  isPopular,
  onPurchase,
  isLoading,
  t
}: { 
  title: string, 
  packageType: string,
  credits: number, 
  price: number, 
  pricePerCredit: number, 
  isPopular?: boolean,
  onPurchase: (packageType: string) => void,
  isLoading: boolean,
  t: (key: string) => string
}) {
  return (
    <Card className={`relative flex flex-col ${isPopular ? 'border-primary shadow-2xl shadow-primary/10' : ''}`} data-testid={`card-${packageType}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
          {t("mostPopular")}
        </div>
      )}
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-lg font-medium text-muted-foreground">{title}</CardTitle>
        <div className="flex items-baseline justify-center gap-1 mt-4">
          <span className="text-5xl font-bold font-display">€{price}</span>
        </div>
        <CardDescription>€{pricePerCredit.toFixed(2)} {t("perCredit")}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 text-center mt-4">
        <div className="text-4xl font-bold text-foreground mb-2">{credits}</div>
        <div className="text-sm uppercase tracking-wider text-muted-foreground font-medium">{t("credits")}</div>
        
        <ul className="mt-8 space-y-3 text-sm text-left px-4">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>{t("validForever")}</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>{t("instantDelivery")}</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>{t("fullApiAccess")}</span>
          </li>
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full h-11" 
          variant={isPopular ? "default" : "outline"}
          onClick={() => onPurchase(packageType)}
          disabled={isLoading}
          data-testid={`button-purchase-${packageType}`}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("processing")}...
            </>
          ) : (
            t("purchaseNow")
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
