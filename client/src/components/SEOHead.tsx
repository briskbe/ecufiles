import { useEffect } from "react";
import { CHIPTUNING_PATH_TRANSLATIONS, VALID_LANG_CODES } from "@/lib/url-helpers";

const BASE_URL = "https://hp-chiptuningfiles.com";

interface SEOHeadProps {
  currentPath: string;
  currentLang: string;
  makeSlug?: string;
  modelSlug?: string;
  generationSlug?: string;
  engineSlug?: string;
}

export function SEOHead({ 
  currentPath, 
  currentLang,
  makeSlug,
  modelSlug,
  generationSlug,
  engineSlug
}: SEOHeadProps) {
  useEffect(() => {
    const existingHreflang = document.querySelectorAll('link[rel="alternate"][hreflang]');
    existingHreflang.forEach(el => el.remove());
    
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    if (existingCanonical) {
      existingCanonical.remove();
    }

    const isChiptuningPage = !!makeSlug;
    
    if (isChiptuningPage) {
      for (const lang of VALID_LANG_CODES) {
        const pathSegment = CHIPTUNING_PATH_TRANSLATIONS[lang] || CHIPTUNING_PATH_TRANSLATIONS.en;
        const langPrefix = lang === "en" ? "" : `/${lang}`;
        
        let vehiclePath = `/${pathSegment}/${makeSlug}`;
        if (modelSlug) vehiclePath += `/${modelSlug}`;
        if (generationSlug) vehiclePath += `/${generationSlug}`;
        if (engineSlug) vehiclePath += `/${engineSlug}`;
        
        const href = `${BASE_URL}${langPrefix}${vehiclePath}`;
        
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = lang;
        link.href = href;
        document.head.appendChild(link);
      }
      
      const xDefaultLink = document.createElement('link');
      xDefaultLink.rel = 'alternate';
      xDefaultLink.hreflang = 'x-default';
      let defaultPath = `/${CHIPTUNING_PATH_TRANSLATIONS.en}/${makeSlug}`;
      if (modelSlug) defaultPath += `/${modelSlug}`;
      if (generationSlug) defaultPath += `/${generationSlug}`;
      if (engineSlug) defaultPath += `/${engineSlug}`;
      xDefaultLink.href = `${BASE_URL}${defaultPath}`;
      document.head.appendChild(xDefaultLink);
      
      const canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      const canonicalPathSegment = CHIPTUNING_PATH_TRANSLATIONS[currentLang] || CHIPTUNING_PATH_TRANSLATIONS.en;
      const canonicalLangPrefix = currentLang === "en" ? "" : `/${currentLang}`;
      let canonicalVehiclePath = `/${canonicalPathSegment}/${makeSlug}`;
      if (modelSlug) canonicalVehiclePath += `/${modelSlug}`;
      if (generationSlug) canonicalVehiclePath += `/${generationSlug}`;
      if (engineSlug) canonicalVehiclePath += `/${engineSlug}`;
      canonicalLink.href = `${BASE_URL}${canonicalLangPrefix}${canonicalVehiclePath}`;
      document.head.appendChild(canonicalLink);
    } else {
      let normalizedPath = currentPath;
      for (const langCode of VALID_LANG_CODES) {
        if (langCode !== "en" && normalizedPath.startsWith(`/${langCode}/`)) {
          normalizedPath = normalizedPath.slice(langCode.length + 1);
          break;
        }
        if (langCode !== "en" && normalizedPath === `/${langCode}`) {
          normalizedPath = "/";
          break;
        }
      }
      
      for (const lang of VALID_LANG_CODES) {
        const langPrefix = lang === "en" ? "" : `/${lang}`;
        const href = `${BASE_URL}${langPrefix}${normalizedPath === "/" ? "" : normalizedPath}`;
        
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = lang;
        link.href = href;
        document.head.appendChild(link);
      }
      
      const xDefaultLink = document.createElement('link');
      xDefaultLink.rel = 'alternate';
      xDefaultLink.hreflang = 'x-default';
      xDefaultLink.href = `${BASE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;
      document.head.appendChild(xDefaultLink);
      
      const canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      const canonicalLangPrefix = currentLang === "en" ? "" : `/${currentLang}`;
      canonicalLink.href = `${BASE_URL}${canonicalLangPrefix}${normalizedPath === "/" ? "" : normalizedPath}`;
      document.head.appendChild(canonicalLink);
    }

    return () => {
      const hreflangLinks = document.querySelectorAll('link[rel="alternate"][hreflang]');
      hreflangLinks.forEach(el => el.remove());
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink) canonicalLink.remove();
    };
  }, [currentPath, currentLang, makeSlug, modelSlug, generationSlug, engineSlug]);

  return null;
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FAQSchema() {
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is ECU chiptuning?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "ECU chiptuning is the process of modifying the software in your vehicle's Engine Control Unit (ECU) to optimize performance. This can increase horsepower, torque, and fuel efficiency without any physical modifications to the engine."
        }
      },
      {
        "@type": "Question",
        "name": "What is the difference between Stage 1 and Stage 2 tuning?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Stage 1 tuning is a software-only modification that works with your stock vehicle, typically providing 20-30% power gains. Stage 2 tuning requires hardware modifications like upgraded intercoolers, exhaust systems, or air intakes, and provides greater power gains of 30-50% or more."
        }
      },
      {
        "@type": "Question",
        "name": "Is chiptuning safe for my engine?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "When done professionally by experienced tuners like HP Chiptuningfiles, chiptuning is safe for your engine. We use conservative tuning maps that stay within safe parameters, and all our files are dyno-tested. We also offer a 30-day money-back guarantee on all tuning files."
        }
      },
      {
        "@type": "Question",
        "name": "How fast will I receive my tuning file?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Most tuning files are delivered within 30 minutes to 2 hours during business hours. We operate 7 days a week with extended hours to ensure quick turnaround times for our customers worldwide."
        }
      },
      {
        "@type": "Question",
        "name": "What vehicles do you support?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We support virtually all vehicle makes and models including cars, trucks, agricultural vehicles, and marine engines. Our database includes over 50,000 vehicle configurations from manufacturers like BMW, Mercedes, Audi, Volkswagen, Ford, and many more."
        }
      },
      {
        "@type": "Question",
        "name": "Do you offer DPF, EGR, and AdBlue solutions?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we offer professional DPF (Diesel Particulate Filter) removal, EGR (Exhaust Gas Recirculation) delete, and AdBlue/SCR solutions. These modifications are intended for off-road and competition use only in regions where permitted by law."
        }
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
    />
  );
}
