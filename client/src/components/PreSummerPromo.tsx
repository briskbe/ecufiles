import { useState, useEffect, useCallback } from "react";
import { X, Zap, Gift, Clock, ArrowRight, Flame } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";

const PROMO_START_KEY = "pre-summer-promo-start-v1";
const PROMO_POPUP_SEEN_KEY = "pre-summer-promo-popup-seen-v1";
const PROMO_BANNER_DISMISSED_KEY = "pre-summer-promo-banner-dismissed-v1";
const PROMO_DURATION_MS = 72 * 60 * 60 * 1000;

function getPromoEnd(): number {
  if (typeof window === "undefined") return Date.now() + PROMO_DURATION_MS;
  const stored = localStorage.getItem(PROMO_START_KEY);
  if (stored) return parseInt(stored, 10) + PROMO_DURATION_MS;
  const start = Date.now();
  localStorage.setItem(PROMO_START_KEY, String(start));
  return start + PROMO_DURATION_MS;
}

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState<{ h: number; m: number; s: number } | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const endTime = getPromoEnd();

    const tick = () => {
      const diff = endTime - Date.now();
      if (diff <= 0) {
        setExpired(true);
        setTimeLeft({ h: 0, m: 0, s: 0 });
        return;
      }
      const totalSecs = Math.floor(diff / 1000);
      setTimeLeft({
        h: Math.floor(totalSecs / 3600),
        m: Math.floor((totalSecs % 3600) / 60),
        s: totalSecs % 60,
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return { timeLeft, expired };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function CountdownDisplay({ h, m, s, large = false }: { h: number; m: number; s: number; large?: boolean }) {
  const numClass = large
    ? "text-4xl md:text-5xl font-black tabular-nums text-white drop-shadow-lg"
    : "text-2xl font-black tabular-nums text-white";
  const labelClass = large
    ? "text-[10px] font-semibold uppercase tracking-widest text-orange-200 mt-1"
    : "text-[9px] font-semibold uppercase tracking-widest text-orange-200 mt-0.5";
  const gapClass = large ? "gap-2 md:gap-4" : "gap-2";
  const sepClass = large ? "text-3xl md:text-4xl font-black text-orange-300 pb-4" : "text-xl font-black text-orange-300 pb-3";

  return (
    <div className={`flex items-end ${gapClass}`}>
      <div className="flex flex-col items-center">
        <span className={numClass}>{pad(h)}</span>
        <span className={labelClass}>hrs</span>
      </div>
      <span className={sepClass}>:</span>
      <div className="flex flex-col items-center">
        <span className={numClass}>{pad(m)}</span>
        <span className={labelClass}>min</span>
      </div>
      <span className={sepClass}>:</span>
      <div className="flex flex-col items-center">
        <span className={numClass}>{pad(s)}</span>
        <span className={labelClass}>sec</span>
      </div>
    </div>
  );
}

export function PreSummerPopup() {
  const [open, setOpen] = useState(false);
  const { timeLeft, expired } = useCountdown();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!expired) {
      const timer = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, [expired]);

  const dismiss = () => setOpen(false);

  const handleClaim = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dismiss();
    if (user) {
      setLocation("/promo/pre-summer");
    } else {
      sessionStorage.setItem("authRedirectUrl", "/promo/pre-summer");
      setLocation("/auth");
    }
  }, [user, setLocation]);

  if (!open || !timeLeft || expired) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={dismiss}
      />

      <div className="relative w-full max-w-lg mx-auto rounded-3xl overflow-hidden shadow-2xl">
        <div
          className="relative p-8 md:p-10"
          style={{
            background: "linear-gradient(135deg, #ff6b00 0%, #ff8c00 25%, #ffb300 55%, #ff6b35 80%, #e84393 100%)",
          }}
        >
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 80%, #fff 1px, transparent 1px), radial-gradient(circle at 50% 50%, #fff 1px, transparent 1px)",
              backgroundSize: "60px 60px, 80px 80px, 40px 40px",
            }}
          />

          <button
            onClick={dismiss}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-1.5 mb-5">
              <Flame className="h-4 w-4 text-white" />
              <span className="text-white text-xs font-bold uppercase tracking-widest">
                Pre Summer Promotion
              </span>
              <Flame className="h-4 w-4 text-white" />
            </div>

            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-2 drop-shadow-lg">
              Buy 10 Files,
            </h2>
            <h2 className="text-4xl md:text-5xl font-black leading-tight drop-shadow-lg mb-1"
              style={{ color: "#fff", WebkitTextStroke: "2px rgba(0,0,0,0.15)" }}>
              Get{" "}
              <span className="relative inline-block">
                <span className="relative z-10">10 FREE!</span>
                <span
                  className="absolute inset-0 rounded-lg -mx-1 -my-0.5 z-0"
                  style={{ background: "rgba(0,0,0,0.2)" }}
                />
              </span>
            </h2>

            <p className="text-white/90 text-sm mt-3 mb-8 font-medium">
              Never seen before offer — available for a limited time only
            </p>

            <div className="flex flex-col items-center gap-1 mb-8">
              <div className="flex items-center gap-2 text-white/80 text-xs font-semibold uppercase tracking-widest mb-3">
                <Clock className="h-3.5 w-3.5" />
                <span>Offer expires in</span>
              </div>
              <CountdownDisplay h={timeLeft.h} m={timeLeft.m} s={timeLeft.s} large />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleClaim}
                className="inline-flex items-center justify-center gap-2 bg-white text-orange-600 font-black text-base px-8 py-3.5 rounded-xl shadow-lg hover:bg-orange-50 transition-all hover:scale-105 active:scale-95"
              >
                <Zap className="h-4 w-4" />
                Claim Offer
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={dismiss}
                className="inline-flex items-center justify-center text-white/80 text-sm px-6 py-3.5 rounded-xl border border-white/30 hover:bg-white/10 transition-all"
              >
                Remind me later
              </button>
            </div>
          </div>
        </div>

        <div
          className="px-6 py-3 text-center"
          style={{ background: "rgba(0,0,0,0.85)" }}
        >
          <p className="text-xs text-gray-400">
            Promotion valid for 72 hours from first visit · Applies to standard file orders
          </p>
        </div>
      </div>
    </div>
  );
}

export function PreSummerBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { timeLeft, expired } = useCountdown();

  useEffect(() => {
    const d = localStorage.getItem(PROMO_BANNER_DISMISSED_KEY);
    if (d) setDismissed(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem(PROMO_BANNER_DISMISSED_KEY, "1");
    setDismissed(true);
  };

  if (dismissed || expired || !timeLeft) return null;

  return (
    <div
      className="relative w-full flex items-center justify-between gap-4 px-4 md:px-6 py-3 overflow-hidden flex-shrink-0"
      style={{
        background: "linear-gradient(90deg, #c2410c 0%, #ea580c 25%, #f97316 50%, #fb923c 75%, #c2410c 100%)",
        backgroundSize: "200% 100%",
        animation: "bannerShift 6s linear infinite",
      }}
    >
      <style>{`
        @keyframes bannerShift {
          0% { background-position: 0% 0%; }
          50% { background-position: 100% 0%; }
          100% { background-position: 0% 0%; }
        }
        @keyframes pulse-badge {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>

      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative flex items-center gap-3 min-w-0">
        <div
          className="hidden sm:flex items-center gap-1.5 bg-white/20 border border-white/30 rounded-full px-3 py-1 text-white text-xs font-black uppercase tracking-widest flex-shrink-0"
          style={{ animation: "pulse-badge 2s ease-in-out infinite" }}
        >
          <Flame className="h-3.5 w-3.5" />
          Pre Summer
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <Gift className="h-4 w-4 text-white flex-shrink-0" />
          <span className="text-white font-black text-sm md:text-base truncate">
            Buy 10 Files →{" "}
            <span className="text-yellow-200">Get 10 FREE!</span>
          </span>
        </div>
      </div>

      <div className="relative flex items-center gap-3 md:gap-5 flex-shrink-0">
        <div className="hidden md:flex items-center gap-1 text-orange-200 text-xs font-semibold">
          <Clock className="h-3.5 w-3.5" />
          <CountdownDisplay h={timeLeft.h} m={timeLeft.m} s={timeLeft.s} />
        </div>

        <a
          href="/promo/pre-summer"
          className="inline-flex items-center gap-1.5 bg-white text-orange-600 font-black text-xs md:text-sm px-3 md:px-4 py-1.5 md:py-2 rounded-lg shadow hover:bg-orange-50 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
        >
          <Zap className="h-3.5 w-3.5" />
          Claim Offer
        </a>

        <button
          onClick={dismiss}
          className="text-white/60 hover:text-white transition-colors p-0.5 flex-shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
