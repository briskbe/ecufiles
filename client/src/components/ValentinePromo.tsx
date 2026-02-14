import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { Heart, Gift, Clock, X, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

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
    <div className="flex items-center gap-2 justify-center" data-testid="promo-countdown">
      <Clock className="w-4 h-4 text-pink-300" />
      <div className="flex gap-1 font-mono text-lg font-bold">
        <span className="bg-white/20 backdrop-blur-sm rounded px-2 py-0.5">{pad(timeLeft.hours)}</span>
        <span className="text-pink-300">:</span>
        <span className="bg-white/20 backdrop-blur-sm rounded px-2 py-0.5">{pad(timeLeft.minutes)}</span>
        <span className="text-pink-300">:</span>
        <span className="bg-white/20 backdrop-blur-sm rounded px-2 py-0.5">{pad(timeLeft.seconds)}</span>
      </div>
    </div>
  );
}

function FloatingHearts() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute animate-float-heart text-pink-300/30"
          style={{
            left: `${10 + i * 12}%`,
            animationDelay: `${i * 0.4}s`,
            animationDuration: `${3 + (i % 3)}s`,
            fontSize: `${14 + (i % 4) * 4}px`,
          }}
        >
          &#x2665;
        </div>
      ))}
    </div>
  );
}

export function ValentinePromoPopup() {
  const [isOpen, setIsOpen] = useState(false);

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
    if (!promoData?.isActive || !promoData.promo) return;

    const dismissedKey = `valentine_promo_dismissed_${promoData.promo.endsAt}`;
    const dismissed = sessionStorage.getItem(dismissedKey);
    if (!dismissed) {
      const timer = setTimeout(() => setIsOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [promoData]);

  const handleDismiss = useCallback(() => {
    setIsOpen(false);
    if (promoData?.promo) {
      sessionStorage.setItem(`valentine_promo_dismissed_${promoData.promo.endsAt}`, "true");
    }
  }, [promoData]);

  if (!promoData?.isActive || !promoData.promo) return null;

  const { promo } = promoData;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleDismiss(); }}>
      <DialogContent
        className="sm:max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-2xl [&>button]:hidden"
        data-testid="valentine-promo-popup"
        aria-describedby={undefined}
      >
        <VisuallyHidden><DialogTitle>Valentine's Day Promotion</DialogTitle></VisuallyHidden>
        <div className="relative bg-gradient-to-br from-rose-600 via-pink-600 to-red-700 text-white rounded-lg overflow-hidden">
          <FloatingHearts />

          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            data-testid="button-close-valentine-promo"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-[1] p-6 sm:p-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Heart className="w-6 h-6 text-pink-200 fill-pink-200 animate-pulse" />
              <span className="text-xs uppercase tracking-[0.2em] font-semibold text-pink-200">
                Limited Time Offer
              </span>
              <Heart className="w-6 h-6 text-pink-200 fill-pink-200 animate-pulse" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold mb-2 font-display">
              Valentine's Day Special
            </h2>

            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 mb-4 mx-auto max-w-xs">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Gift className="w-8 h-8 text-yellow-300" />
                <div className="text-left">
                  <p className="text-lg font-bold leading-tight">
                    Buy {promo.triggerCredits} Credits
                  </p>
                  <p className="text-yellow-300 font-bold text-xl leading-tight">
                    Get {promo.bonusCredits} FREE!
                  </p>
                </div>
              </div>
              <p className="text-pink-100 text-sm">
                Pay for {promo.triggerCredits}, receive {promo.triggerCredits + promo.bonusCredits} credits
              </p>
            </div>

            <div className="mb-5">
              <p className="text-xs text-pink-200 mb-2 uppercase tracking-wider font-medium">Offer ends in</p>
              <CountdownTimer endsAt={promo.endsAt} />
            </div>

            <Link href="/valentine-deal" onClick={handleDismiss}>
              <Button
                className="bg-white text-rose-600 hover:bg-pink-50 font-bold px-8 py-3 text-base rounded-full shadow-lg hover:shadow-xl transition-all w-full sm:w-auto"
                data-testid="button-valentine-promo-cta"
              >
                Redeem Promotion
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>

            <p className="text-[11px] text-pink-200/70 mt-3">
              Bonus credits added automatically at checkout
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
