import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export type Language = "en" | "de" | "nl" | "fr" | "tr" | "bs" | "sr" | "zh";

export const LANGUAGES: { code: Language; name: string; flag: string }[] = [
  { code: "en", name: "English", flag: "gb" },
  { code: "de", name: "Deutsch", flag: "de" },
  { code: "nl", name: "Nederlands", flag: "nl" },
  { code: "fr", name: "Français", flag: "fr" },
  { code: "tr", name: "Türkçe", flag: "tr" },
  { code: "bs", name: "Bosanski", flag: "ba" },
  { code: "sr", name: "Srpski", flag: "rs" },
  { code: "zh", name: "中文", flag: "cn" },
];

type TranslationMap = Record<string, string>;

const translationCache: Partial<Record<Language, TranslationMap>> = {};

async function loadTranslations(lang: Language): Promise<TranslationMap> {
  if (translationCache[lang]) {
    return translationCache[lang]!;
  }
  try {
    const res = await fetch(`/locales/${lang}.json`);
    if (!res.ok) throw new Error(`Failed to load ${lang}`);
    const data = await res.json();
    translationCache[lang] = data;
    return data;
  } catch {
    console.warn(`Failed to load translations for ${lang}, falling back to en`);
    if (translationCache.en) return translationCache.en;
    const res = await fetch('/locales/en.json');
    const data = await res.json();
    translationCache.en = data;
    return data;
  }
}

export type TranslationKey = string;

const I18nContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
} | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("language") as Language | null;
      if (savedLang && LANGUAGES.some((l) => l.code === savedLang)) {
        return savedLang;
      }
    }
    return "en";
  });

  const [translations, setTranslations] = useState<TranslationMap>({});
  const [enFallback, setEnFallback] = useState<TranslationMap>({});

  useEffect(() => {
    loadTranslations("en").then(setEnFallback);
  }, []);

  useEffect(() => {
    loadTranslations(language).then(setTranslations);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  }, []);

  const t = useCallback((key: TranslationKey): string => {
    return translations[key] || enFallback[key] || key;
  }, [translations, enFallback]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
}

export function useLanguage() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useLanguage must be used within an I18nProvider");
  }
  return { language: context.language, setLanguage: context.setLanguage };
}
