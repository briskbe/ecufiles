import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface AnnouncementBarProps {
  storageKey?: string;
}

export default function AnnouncementBar({ storageKey = "announcement-bar-dismissed-v1" }: AnnouncementBarProps) {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === "true";
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="relative w-full bg-amber-500/10 border-b border-amber-500/30 text-amber-200 px-4 py-2.5"
      role="alert"
      aria-live="polite"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 flex-1 min-w-0">
          <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="text-sm font-medium text-amber-100 leading-snug">
            {t("announcementBarMessage")}
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 rounded-md text-amber-400 hover:text-amber-200 hover:bg-amber-500/20 transition-colors"
          aria-label="Dismiss announcement"
          data-testid="button-dismiss-announcement"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
