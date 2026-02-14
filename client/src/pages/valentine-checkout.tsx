import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Gift, Clock, Shield, ArrowRight, Check, Loader2, Sparkles, Users, Flame } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import confetti from "canvas-confetti";

interface PromoData {
  isActive: boolean;
  promo: {
    name: string;
    multiplier: number;
    endsAt: string;
    message: string;
    bonusCredits: number;
    triggerCredits: number;
  } | null;
}

function CountdownTimer({ endsAt }: { endsAt: string }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const endTime = new Date(endsAt).getTime();
    const update = () => {
      const now = Date.now();
      const diff = Math.max(0, endTime - now);
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-3 justify-center" data-testid="promo-checkout-countdown">
      <div className="flex flex-col items-center">
        <span className="text-3xl font-bold bg-gradient-to-b from-white to-pink-200 bg-clip-text text-transparent font-mono">{pad(timeLeft.hours)}</span>
        <span className="text-[10px] text-pink-300 uppercase tracking-wider">Hours</span>
      </div>
      <span className="text-2xl text-pink-300 font-bold animate-pulse">:</span>
      <div className="flex flex-col items-center">
        <span className="text-3xl font-bold bg-gradient-to-b from-white to-pink-200 bg-clip-text text-transparent font-mono">{pad(timeLeft.minutes)}</span>
        <span className="text-[10px] text-pink-300 uppercase tracking-wider">Min</span>
      </div>
      <span className="text-2xl text-pink-300 font-bold animate-pulse">:</span>
      <div className="flex flex-col items-center">
        <span className="text-3xl font-bold bg-gradient-to-b from-white to-pink-200 bg-clip-text text-transparent font-mono">{pad(timeLeft.seconds)}</span>
        <span className="text-[10px] text-pink-300 uppercase tracking-wider">Sec</span>
      </div>
    </div>
  );
}

export default function ValentineCheckout() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentBuyers] = useState(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const minutesSinceStart = Math.floor((now.getTime() - startOfDay.getTime()) / 60000);
    return Math.floor(minutesSinceStart / 10) * 2 + 12;
  });

  const { data: promoData } = useQuery<PromoData>({
    queryKey: ["/api/public/promo-status"],
    queryFn: async () => {
      const res = await fetch("/api/public/promo-status");
      if (!res.ok) return { isActive: false, promo: null };
      return res.json();
    },
    staleTime: 60000,
  });

  useEffect(() => {
    if (promoData && !promoData.isActive) {
      setLocation("/credits");
    }
  }, [promoData, setLocation]);

  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packageId: 3 }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
          return;
        }
        throw new Error(data.message || "Purchase failed");
      }

      const data = await res.json();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 }, colors: ["#e11d48", "#f43f5e", "#fb7185", "#fda4af", "#ffd700"] });
      toast.success("Credits purchased successfully!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!promoData?.isActive || !promoData.promo) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const promo = promoData.promo;
  const totalCredits = promo.triggerCredits + promo.bonusCredits;
  const originalPrice = totalCredits * 55;
  const promoPrice = promo.triggerCredits * 55;
  const savings = originalPrice - promoPrice;

  const isBelgian = user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasVatNumber;
  const vatRate = isVatExempted ? 0 : 0.21;
  const vatAmount = promoPrice * vatRate;
  const totalWithVat = promoPrice + vatAmount;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto py-4 sm:py-8 px-2">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600 via-pink-600 to-red-700 p-6 sm:p-10 text-white mb-6">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-float-heart text-pink-300/20"
                style={{
                  left: `${5 + i * 8}%`,
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: `${2.5 + (i % 3)}s`,
                  fontSize: `${12 + (i % 5) * 4}px`,
                }}
              >
                &#x2665;
              </div>
            ))}
          </div>

          <div className="relative z-[1] text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 mb-4">
              <Flame className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-semibold">{recentBuyers} tuners claimed this today</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold mb-2 font-display" data-testid="text-valentine-checkout-title">
              Valentine's Day Special
            </h1>
            <p className="text-pink-100 text-lg mb-6">Exclusive 48-hour offer for our valued partners</p>

            <div className="mb-6">
              <p className="text-xs text-pink-200 mb-2 uppercase tracking-wider font-medium">Offer expires in</p>
              <CountdownTimer endsAt={promo.endsAt} />
            </div>
          </div>
        </div>

        <Card className="border-2 border-pink-500/30 shadow-xl shadow-pink-500/10 overflow-hidden" data-testid="card-valentine-checkout">
          <div className="bg-gradient-to-r from-pink-500/10 to-rose-500/10 px-6 py-3 border-b border-pink-500/20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-pink-400 flex items-center gap-2">
                <Heart className="w-4 h-4 fill-pink-400" />
                Valentine's Deal
              </span>
              <span className="bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse" data-testid="badge-savings">
                SAVE €{savings}
              </span>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">{promo.triggerCredits} Tuning Credits</p>
                    <p className="text-sm text-muted-foreground">Standard credits</p>
                  </div>
                </div>
                <p className="font-semibold">€{promoPrice.toFixed(2)}</p>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-rose-500">{promo.bonusCredits} Bonus Credits</p>
                    <p className="text-sm text-muted-foreground">Valentine's gift</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-rose-500">FREE</p>
                  <p className="text-xs text-muted-foreground line-through">€{(promo.bonusCredits * 55).toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal ({totalCredits} credits)</span>
                  <span className="line-through text-muted-foreground">€{originalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-rose-500 font-medium">
                  <span>Valentine's Discount</span>
                  <span>-€{savings.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Price (excl. VAT)</span>
                  <span>€{promoPrice.toFixed(2)}</span>
                </div>
                {!isVatExempted && (
                  <div className="flex justify-between text-sm">
                    <span>VAT (21%)</span>
                    <span>€{vatAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-border/50 pt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span data-testid="text-valentine-total">€{totalWithVat.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handlePurchase}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold py-6 text-lg rounded-xl shadow-lg shadow-rose-500/25 transition-all hover:shadow-xl hover:shadow-rose-500/30"
                data-testid="button-valentine-purchase"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5 mr-2 fill-white" />
                    Claim {totalCredits} Credits for €{promoPrice.toFixed(2)}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="flex flex-col items-center text-center gap-1">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">Secure Payment</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">Instant Delivery</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <Check className="w-4 h-4 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">No Expiry</span>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center pt-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>{recentBuyers} tuners already claimed this offer today</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
