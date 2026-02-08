import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { X, MessageCircle } from "lucide-react";

export default function WhatsAppWidget() {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const whatsappNumber = "+32486699937";
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasInteracted) {
        setIsOpen(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  useEffect(() => {
    if (!isOpen && !hasInteracted) {
      const timer = setTimeout(() => setTooltipVisible(true), 500);
      return () => clearTimeout(timer);
    }
    setTooltipVisible(false);
  }, [isOpen, hasInteracted]);

  const handleClose = () => {
    setIsOpen(false);
    setHasInteracted(true);
  };

  const handleButtonClick = () => {
    if (isOpen) {
      window.open(whatsappUrl, "_blank");
    } else {
      setIsOpen(true);
    }
    setHasInteracted(true);
  };

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40" data-testid="whatsapp-widget">
      <div
        role="dialog"
        aria-label="WhatsApp chat"
        className="absolute bottom-16 right-0 mb-2 w-72 sm:w-80 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-zinc-700 transition-all duration-200 origin-bottom-right"
        style={{
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(10px)',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      >
        <div className="bg-[#075E54] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-current" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold text-sm">HP Chiptuningfiles</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-green-200 text-xs">{t("online")}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="whatsapp-widget-close"
              aria-label="Close WhatsApp chat"
            >
              <X className="w-4 h-4 text-white" aria-hidden="true" />
            </button>
          </div>
        </div>
        
        <div className="p-4 bg-[#ECE5DD] dark:bg-zinc-800">
          <div className="bg-white dark:bg-zinc-700 rounded-lg p-3 shadow-sm relative">
            <div className="absolute -left-1 top-3 w-3 h-3 bg-white dark:bg-zinc-700 rotate-45" />
            <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
              {t("whatsappSupport")} 👋
            </p>
            <p className="text-gray-700 dark:text-gray-300 text-xs mt-1">
              {t("clickToChat")}
            </p>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-700">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#128C7E] hover:bg-[#075E54] text-white font-medium rounded-lg transition-colors text-sm"
            data-testid="whatsapp-widget-chat-button"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            {t("chatOnWhatsapp") || "Chat on WhatsApp"}
          </a>
        </div>
      </div>

      <button
        onClick={handleButtonClick}
        className="relative group"
        data-testid="whatsapp-widget-button"
        aria-label="Open WhatsApp chat"
      >
        <div className="absolute inset-0 bg-[#25D366] rounded-full animate-pulse opacity-20" />
        <div className="absolute inset-0 bg-[#25D366] rounded-full opacity-30 group-hover:opacity-40 transition-opacity" 
          style={{ animation: 'pulse 2s ease-in-out infinite' }} 
        />
        
        <div className="relative w-14 h-14 bg-[#25D366] rounded-full shadow-lg shadow-[#25D366]/30 flex items-center justify-center transition-all group-hover:shadow-xl group-hover:shadow-[#25D366]/40 group-hover:scale-110 group-active:scale-95">
          {isOpen ? (
            <MessageCircle className="w-7 h-7 text-white" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-white fill-current" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          )}
        </div>

        {!isOpen && !hasInteracted && (
          <div
            className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap transition-opacity duration-300"
            style={{ opacity: tooltipVisible ? 1 : 0 }}
          >
            <span className="text-sm font-medium">{t("whatsappSupport")}</span>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full">
              <div className="border-6 border-transparent border-l-white dark:border-l-zinc-800" style={{ borderWidth: '6px' }} />
            </div>
          </div>
        )}

        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 items-center justify-center">
            <span className="text-[8px] text-white font-bold">1</span>
          </span>
        </span>
      </button>
    </div>
  );
}
