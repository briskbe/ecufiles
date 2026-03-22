import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Flame,
  Gift,
  Clock,
  Shield,
  ArrowRight,
  Check,
  Loader2,
  Zap,
  Sun,
  Star,
} from "lucide-react";

interface CreditPackage {
  id: number;
  name: string;
  credits: number;
  totalPrice: string;
  pricePerCredit: string;
  isActive: boolean;
  discountPercent: number;
}

const PROMO_START_KEY = "pre-summer-promo-start-v1";
const PROMO_DURATION_MS = 72 * 60 * 60 * 1000;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const stored = localStorage.getItem(PROMO_START_KEY);
    const start = stored ? parseInt(stored, 10) : Date.now();
    if (!stored) localStorage.setItem(PROMO_START_KEY, String(start));
    const endTime = start + PROMO_DURATION_MS;

    const tick = () => {
      const diff = Math.max(0, endTime - Date.now());
      const total = Math.floor(diff / 1000);
      setTimeLeft({ h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-end gap-2" data-testid="promo-countdown">
      {[{ v: timeLeft.h, l: "hrs" }, { v: timeLeft.m, l: "min" }, { v: timeLeft.s, l: "sec" }].map(
        ({ v, l }, i) => (
          <span key={l} className="flex items-end gap-2">
            <span className="flex flex-col items-center">
              <span className="text-3xl font-black tabular-nums text-white">{pad(v)}</span>
              <span className="text-[10px] text-orange-200 font-semibold uppercase tracking-widest">{l}</span>
            </span>
            {i < 2 && <span className="text-2xl font-black text-orange-300 pb-3">:</span>}
          </span>
        )
      )}
    </div>
  );
}

export default function PreSummerCheckout() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);

  const { data: packages = [], isLoading } = useQuery<CreditPackage[]>({
    queryKey: ["/api/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/credit-packages", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const activePackages = packages.filter((p) => p.isActive);

  useEffect(() => {
    if (activePackages.length > 0 && !selectedPackageId) {
      const tenCredit = activePackages.find((p) => p.credits === 10);
      setSelectedPackageId(tenCredit?.id ?? activePackages[0].id);
    }
  }, [activePackages, selectedPackageId]);

  const selectedPkg = activePackages.find((p) => p.id === selectedPackageId);

  const isBelgian =
    user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasVatNumber;
  const vatRate = isVatExempted ? 0 : 0.21;

  const basePrice = selectedPkg ? parseFloat(selectedPkg.totalPrice) : 0;
  const vatAmount = basePrice * vatRate;
  const totalWithVat = basePrice + vatAmount;
  const credits = selectedPkg?.credits ?? 0;
  const bonusCredits = credits;
  const totalCredits = credits + bonusCredits;
  const savedValue = bonusCredits * parseFloat(selectedPkg?.pricePerCredit ?? "0");

  const handlePurchase = async () => {
    if (!selectedPackageId) return;
    setIsProcessing(true);
    try {
      const res = await fetch("/api/credits/pre-summer-purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packageId: selectedPackageId }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.redirectUrl) { window.location.href = data.redirectUrl; return; }
        throw new Error(data.message || "Purchase failed");
      }

      const data = await res.json();
      if (data.redirectUrl) { window.location.href = data.redirectUrl; return; }
      toast.success("Credits purchased successfully!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto py-6 px-4">

        <div
          className="relative overflow-hidden rounded-3xl p-8 md:p-10 text-white mb-6"
          style={{
            background: "linear-gradient(135deg, #c2410c 0%, #ea580c 20%, #f97316 50%, #fb923c 80%, #c2410c 100%)",
          }}
        >
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
          {[...Array(8)].map((_, i) => (
            <Sun
              key={i}
              className="absolute text-white/10"
              style={{
                width: `${20 + (i % 4) * 15}px`,
                height: `${20 + (i % 4) * 15}px`,
                left: `${8 + i * 11}%`,
                top: `${10 + (i % 3) * 25}%`,
                transform: `rotate(${i * 23}deg)`,
              }}
            />
          ))}

          <div className="relative text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-1.5 mb-4">
              <Flame className="h-4 w-4" />
              <span className="text-xs font-black uppercase tracking-widest">Pre Summer Promotion</span>
              <Flame className="h-4 w-4" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black mb-1 drop-shadow-lg" data-testid="text-promo-title">
              Buy {credits}, Get {bonusCredits} FREE
            </h1>
            <p className="text-orange-100 text-lg mb-6">Never-before-seen offer — limited 72 hours only</p>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-2 text-orange-200 text-xs font-semibold uppercase tracking-widest mb-2">
                <Clock className="h-3.5 w-3.5" />
                <span>Offer expires in</span>
              </div>
              <CountdownTimer />
            </div>
          </div>
        </div>

        {activePackages.length > 1 && (
          <div className="mb-5">
            <p className="text-sm font-semibold text-muted-foreground mb-3">Choose your package:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {activePackages.map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => setSelectedPackageId(pkg.id)}
                  data-testid={`button-package-${pkg.id}`}
                  className={`relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                    selectedPackageId === pkg.id
                      ? "border-orange-500 bg-orange-500/10 shadow-lg shadow-orange-500/20"
                      : "border-border hover:border-orange-300 bg-card"
                  }`}
                >
                  {selectedPackageId === pkg.id && (
                    <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      Selected
                    </span>
                  )}
                  <span className="text-2xl font-black">{pkg.credits}</span>
                  <span className="text-xs text-muted-foreground">credits</span>
                  <span className="text-sm font-bold mt-1">€{parseFloat(pkg.totalPrice).toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedPkg && (
          <div className="rounded-2xl border-2 border-orange-500/30 overflow-hidden shadow-xl shadow-orange-500/10">
            <div className="bg-orange-500/10 px-6 py-3 border-b border-orange-500/20 flex items-center justify-between">
              <span className="text-sm font-semibold text-orange-500 flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Pre Summer Deal
              </span>
              <span
                className="bg-orange-500 text-white text-xs font-black px-3 py-1 rounded-full animate-pulse"
                data-testid="badge-savings"
              >
                SAVE €{savedValue.toFixed(2)}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="font-semibold">{credits} Tuning Credits</p>
                    <p className="text-sm text-muted-foreground">Standard purchase</p>
                  </div>
                </div>
                <p className="font-semibold">€{basePrice.toFixed(2)}</p>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-yellow-600 dark:text-yellow-400">
                      + {bonusCredits} FREE Bonus Credits
                    </p>
                    <p className="text-sm text-muted-foreground">Pre Summer gift</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-yellow-600 dark:text-yellow-400">FREE</p>
                  <p className="text-xs text-muted-foreground line-through">€{savedValue.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>You pay ({credits} credits)</span>
                  <span>€{basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-yellow-600 dark:text-yellow-400 font-medium">
                  <span>Bonus credits (FREE)</span>
                  <span>+ {bonusCredits} credits</span>
                </div>
                {!isVatExempted && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>VAT (21%)</span>
                    <span>€{vatAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-border/50 pt-2 flex justify-between font-black text-lg">
                  <span>Total</span>
                  <span data-testid="text-promo-total">€{totalWithVat.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-orange-600 dark:text-orange-400">
                  <span>You receive</span>
                  <span>{totalCredits} credits total 🎉</span>
                </div>
              </div>

              <Button
                onClick={handlePurchase}
                disabled={isProcessing}
                className="w-full font-black py-7 text-lg rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-95"
                style={{
                  background: "linear-gradient(135deg, #c2410c, #ea580c, #f97316)",
                  boxShadow: "0 8px 24px rgba(234, 88, 12, 0.35)",
                }}
                data-testid="button-promo-purchase"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Flame className="w-5 h-5 mr-2" />
                    Claim {totalCredits} Credits for €{totalWithVat.toFixed(2)}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {[
                  { icon: Shield, label: "Secure Payment" },
                  { icon: Clock, label: "Instant Delivery" },
                  { icon: Check, label: "No Expiry" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center text-center gap-1">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-[11px] text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 justify-center pt-1 text-sm text-muted-foreground">
                <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                <span>Trusted by chiptuning professionals in 100+ countries</span>
                <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
