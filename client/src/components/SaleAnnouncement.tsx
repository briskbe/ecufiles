import { useState, useEffect } from "react";
import { X, Building2, TrendingUp, Globe, Mail, ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const POPUP_STORAGE_KEY = "sale-popup-seen-v1";

export function SalePopup() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(POPUP_STORAGE_KEY);
    if (!seen) {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(POPUP_STORAGE_KEY, "true");
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sale-popup-title"
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={dismiss}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl shadow-black/60 animate-in fade-in zoom-in-95 duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a1a] via-[#1f1a0a] to-[#1a1a1a]" />
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />

        <div className="relative p-8 sm:p-10">
          <button
            onClick={dismiss}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close"
            data-testid="button-close-sale-popup"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/30">
              <Building2 className="h-6 w-6 text-amber-400" />
            </div>
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-amber-400">
              {t("saleAnnouncementLabel")}
            </span>
          </div>

          <h2
            id="sale-popup-title"
            className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-4"
          >
            {t("salePopupTitle")}
          </h2>

          <p className="text-gray-300 text-base leading-relaxed mb-8">
            {t("salePopupBody")}
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { icon: Globe, label: t("saleStatClients"), value: "25,000+" },
              { icon: TrendingUp, label: t("saleStatYears"), value: "25+" },
              { icon: Building2, label: t("saleStatCountries"), value: "100+" },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/5 border border-white/10"
              >
                <Icon className="h-4 w-4 text-amber-400 mb-1" />
                <span className="text-xl font-bold text-white">{value}</span>
                <span className="text-xs text-gray-400 text-center leading-tight">{label}</span>
              </div>
            ))}
          </div>

          <a
            href="mailto:info@hp-chiptuningfiles.com?subject=Acquisition%20Inquiry%20-%20HP%20Chiptuningfiles"
            className="flex items-center justify-center gap-2.5 w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-bold text-base hover:from-amber-400 hover:to-yellow-300 transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/30 hover:scale-[1.01] active:scale-[0.99]"
            data-testid="link-sale-contact-cta"
          >
            <Mail className="h-5 w-5" />
            {t("salePopupCta")}
            <ExternalLink className="h-4 w-4 opacity-70" />
          </a>

          <p className="text-center text-xs text-gray-500 mt-4">
            info@hp-chiptuningfiles.com
          </p>
        </div>
      </div>
    </div>
  );
}

export function SaleBanner() {
  const { t } = useI18n();

  return (
    <div
      className="relative w-full overflow-hidden"
      role="alert"
      aria-live="polite"
      data-testid="banner-company-for-sale"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20" />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.15) 10px, rgba(0,0,0,0.15) 20px)",
        }}
      />

      <div className="relative max-w-full px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-black/20 backdrop-blur-sm">
            <Building2 className="h-4 w-4 text-black" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-black text-sm sm:text-base leading-tight">
              {t("saleBannerTitle")}
            </p>
            <p className="text-black/70 text-xs sm:text-sm leading-tight hidden sm:block">
              {t("saleBannerSubtitle")}
            </p>
          </div>
        </div>

        <a
          href="mailto:info@hp-chiptuningfiles.com?subject=Acquisition%20Inquiry%20-%20HP%20Chiptuningfiles"
          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-black/20 hover:bg-black/30 text-black font-semibold text-sm transition-all duration-200 hover:shadow-md border border-black/20 whitespace-nowrap"
          data-testid="link-sale-banner-contact"
        >
          <Mail className="h-3.5 w-3.5" />
          {t("saleContactUs")}
        </a>
      </div>
    </div>
  );
}
