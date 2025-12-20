import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function WhatsAppButton() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [isHovered, setIsHovered] = useState(false);

  if (!user) return null;

  const whatsappNumber = "+32486699937";
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-6 right-6 z-50 group"
      data-testid="whatsapp-button"
    >
      <div className="relative">
        <div className="absolute inset-0 bg-[#25D366] rounded-full animate-ping opacity-25" />
        <div className="absolute inset-0 bg-[#25D366] rounded-full animate-pulse opacity-40" style={{ animationDuration: '2s' }} />
        
        <div 
          className={`relative w-14 h-14 bg-[#25D366] rounded-full shadow-lg flex items-center justify-center transition-all duration-300 ${
            isHovered ? 'scale-110 shadow-xl shadow-[#25D366]/30' : ''
          }`}
        >
          <svg 
            viewBox="0 0 32 32" 
            className={`w-7 h-7 text-white fill-current transition-transform duration-300 ${isHovered ? 'scale-110' : ''}`}
          >
            <path d="M16.002 2.667c-7.364 0-13.335 5.971-13.335 13.333 0 2.348.612 4.641 1.775 6.669l-1.887 6.878 7.056-1.85a13.271 13.271 0 0 0 6.391 1.636c7.364 0 13.333-5.969 13.333-13.333S23.366 2.667 16.002 2.667zm0 24.41a11.076 11.076 0 0 1-5.643-1.544l-.404-.24-4.193 1.099 1.119-4.088-.264-.419a11.03 11.03 0 0 1-1.693-5.885c0-6.126 4.986-11.111 11.078-11.111 6.093 0 11.056 4.985 11.056 11.111 0 6.127-4.963 11.077-11.056 11.077zm6.074-8.308c-.333-.167-1.972-.973-2.278-1.084-.306-.111-.528-.167-.75.167-.222.333-.861 1.084-1.056 1.306-.194.222-.389.25-.722.083-.333-.167-1.407-.518-2.68-1.653-.991-.883-1.661-1.975-1.855-2.308-.195-.333-.021-.514.146-.68.15-.15.333-.389.5-.583.167-.195.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.808-1.028-2.475-.271-.65-.546-.562-.75-.572-.195-.01-.417-.012-.64-.012-.222 0-.583.083-.888.417-.306.333-1.167 1.139-1.167 2.778 0 1.639 1.195 3.222 1.361 3.444.167.222 2.352 3.593 5.699 5.038.796.344 1.418.549 1.903.703.799.254 1.527.218 2.102.132.642-.096 1.972-.806 2.25-1.584.278-.778.278-1.445.195-1.584-.084-.139-.306-.222-.64-.389z"/>
          </svg>
        </div>
      </div>
      
      <div 
        className={`absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-white px-4 py-2 rounded-lg shadow-lg whitespace-nowrap transition-all duration-300 ${
          isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
        }`}
      >
        <div className="text-sm font-medium">{t("whatsappSupport")}</div>
        <div className="text-xs text-muted-foreground">{t("clickToChat")}</div>
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full">
          <div className="border-8 border-transparent border-l-white dark:border-l-zinc-800" />
        </div>
      </div>
    </a>
  );
}
