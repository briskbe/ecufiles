export const CHIPTUNING_PATH_TRANSLATIONS: Record<string, string> = {
  en: "chiptuning-files",
  de: "chiptuning-dateien",
  nl: "chiptuning-bestanden",
  fr: "fichiers-de-reglage",
  tr: "cip-tuning-dosyalari",
  bs: "chiptuning-datoteke",
  sr: "chiptuning-datoteke",
};

export const VALID_LANG_CODES = ["en", "de", "nl", "fr", "tr", "bs", "sr"];

export function toSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\/\\]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]/g, '')
    .replace(/\-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function fromSlug(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

export function buildVehicleUrl(
  make: string, 
  model: string, 
  generation: string, 
  engine: string,
  language: string = "en"
): string {
  const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[language] || CHIPTUNING_PATH_TRANSLATIONS.en;
  const basePath = `/${pathSegment}/${make}/${model}/${generation}/${engine}`;
  return language === "en" ? basePath : `/${language}${basePath}`;
}

export function getChiptuningPathForLang(lang: string): string {
  return CHIPTUNING_PATH_TRANSLATIONS[lang] || CHIPTUNING_PATH_TRANSLATIONS.en;
}

export function getLangFromChiptuningPath(pathSegment: string): string | null {
  for (const [lang, path] of Object.entries(CHIPTUNING_PATH_TRANSLATIONS)) {
    if (path === pathSegment) {
      return lang;
    }
  }
  return null;
}

export function parseVehicleUrl(params: {
  make?: string;
  model?: string;
  generation?: string;
  engine?: string;
}): { make: string; model: string; generation: string; engine: string } {
  return {
    make: params.make ? decodeURIComponent(params.make) : '',
    model: params.model ? decodeURIComponent(params.model) : '',
    generation: params.generation ? decodeURIComponent(params.generation) : '',
    engine: params.engine ? decodeURIComponent(params.engine) : '',
  };
}
