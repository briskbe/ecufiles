import { useEffect } from "react";
import { useI18n, type TranslationKey } from "@/lib/i18n";

interface PageMetaOptions {
  titleKey: TranslationKey;
  indexable?: boolean;
}

export function usePageMeta({ titleKey, indexable = true }: PageMetaOptions) {
  const { t } = useI18n();

  useEffect(() => {
    document.title = t(titleKey);
  }, [t, titleKey]);

  useEffect(() => {
    let metaRobots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    
    if (!indexable) {
      if (!metaRobots) {
        metaRobots = document.createElement("meta");
        metaRobots.name = "robots";
        document.head.appendChild(metaRobots);
      }
      metaRobots.content = "noindex, nofollow";
    } else {
      if (metaRobots) {
        metaRobots.remove();
      }
    }

    return () => {
      const existingMeta = document.querySelector('meta[name="robots"]');
      if (existingMeta) {
        existingMeta.remove();
      }
    };
  }, [indexable]);
}
