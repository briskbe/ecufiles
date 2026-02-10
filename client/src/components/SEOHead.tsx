import { useEffect } from "react";
import { CHIPTUNING_PATH_TRANSLATIONS, VALID_LANG_CODES } from "@/lib/url-helpers";

const BASE_URL = "https://hp-chiptuningfiles.com";

export interface PageSEOProps {
  title: string;
  description: string;
  currentPath: string;
  currentLang: string;
  ogImage?: string;
  ogType?: "website" | "article" | "product";
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
  };
  noindex?: boolean;
}

export function PageSEO({
  title,
  description,
  currentPath,
  currentLang,
  ogImage = "/og-image.png",
  ogType = "website",
  article,
  noindex = false
}: PageSEOProps) {
  useEffect(() => {
    const fullTitle = title.startsWith("HP Chiptuningfiles") ? title : `HP Chiptuningfiles - ${title}`;
    document.title = fullTitle;

    const updateMeta = (property: string, content: string, isName = false) => {
      const attr = isName ? "name" : "property";
      let meta = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    updateMeta("description", description, true);
    updateMeta("og:title", fullTitle);
    updateMeta("og:description", description);
    updateMeta("og:type", ogType);
    updateMeta("og:image", ogImage.startsWith("http") ? ogImage : `${BASE_URL}${ogImage}`);
    updateMeta("og:url", `${BASE_URL}${currentPath}`);
    updateMeta("og:locale", currentLang === "en" ? "en_US" : `${currentLang}_${currentLang.toUpperCase()}`);
    updateMeta("twitter:title", fullTitle);
    updateMeta("twitter:description", description);
    updateMeta("twitter:image", ogImage.startsWith("http") ? ogImage : `${BASE_URL}${ogImage}`);

    if (article) {
      if (article.publishedTime) updateMeta("article:published_time", article.publishedTime);
      if (article.modifiedTime) updateMeta("article:modified_time", article.modifiedTime);
      if (article.author) updateMeta("article:author", article.author);
      if (article.section) updateMeta("article:section", article.section);
    }

    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
    if (noindex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.name = "robots";
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = "noindex, nofollow";
    } else if (robotsMeta) {
      robotsMeta.content = "index, follow";
    }

    return () => {
      document.title = "HP Chiptuningfiles";
    };
  }, [title, description, currentPath, currentLang, ogImage, ogType, article, noindex]);

  return null;
}

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "HP Chiptuningfiles",
    "alternateName": "HP Tuning",
    "url": BASE_URL,
    "logo": `${BASE_URL}/og-image.png`,
    "description": "Professional chiptuning file service for automotive professionals. ECU remapping, Stage 1 & Stage 2 tuning, DPF/EGR/AdBlue solutions.",
    "foundingDate": "2015",
    "sameAs": [
      "https://www.facebook.com/hpchiptuningfiles",
      "https://www.instagram.com/hpchiptuningfiles"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "availableLanguage": ["English", "German", "Dutch", "French", "Turkish", "Bosnian", "Serbian"],
      "email": "info@hp-chiptuningfiles.com"
    },
    "telephone": "+32486699937",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Mondeolaan 2C/04",
      "addressLocality": "Genk",
      "postalCode": "3600",
      "addressCountry": "BE"
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebsiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "HP Chiptuningfiles",
    "alternateName": "HP Tuning Files",
    "url": BASE_URL,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${BASE_URL}/chiptuning-files/{search_term_string}`
      },
      "query-input": "required name=search_term_string"
    },
    "inLanguage": ["en", "de", "nl", "fr", "tr", "bs", "sr"]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface AggregateRatingSchemaProps {
  ratingValue: number;
  reviewCount: number;
  bestRating?: number;
  worstRating?: number;
}

export function AggregateRatingSchema({
  ratingValue = 4.9,
  reviewCount = 2847,
  bestRating = 5,
  worstRating = 1
}: AggregateRatingSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "HP Chiptuningfiles",
    "url": BASE_URL,
    "image": `${BASE_URL}/og-image.png`,
    "telephone": "+32486699937",
    "email": "info@hp-chiptuningfiles.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Mondeolaan 2C/04",
      "addressLocality": "Genk",
      "postalCode": "3600",
      "addressCountry": "BE"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 50.9655,
      "longitude": 5.5013
    },
    "priceRange": "$$",
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "09:00",
        "closes": "22:00"
      }
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": ratingValue,
      "reviewCount": reviewCount,
      "bestRating": bestRating,
      "worstRating": worstRating
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface ReviewSchemaProps {
  reviews: Array<{
    author: string;
    rating: number;
    datePublished: string;
    reviewBody: string;
  }>;
  itemReviewed?: {
    type: string;
    name: string;
  };
}

export function ReviewSchema({ reviews, itemReviewed }: ReviewSchemaProps) {
  const schema = reviews.map(review => ({
    "@context": "https://schema.org",
    "@type": "Review",
    "author": {
      "@type": "Person",
      "name": review.author
    },
    "datePublished": review.datePublished,
    "reviewBody": review.reviewBody,
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": review.rating,
      "bestRating": 5,
      "worstRating": 1
    },
    "itemReviewed": itemReviewed ? {
      "@type": itemReviewed.type,
      "name": itemReviewed.name
    } : {
      "@type": "LocalBusiness",
      "name": "HP Chiptuningfiles"
    }
  }));

  return (
    <>
      {schema.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}
    </>
  );
}

export interface ServiceSchemaProps {
  serviceName: string;
  serviceDescription: string;
  provider?: string;
  areaServed?: string;
  serviceType?: string;
}

export function ServiceSchema({
  serviceName,
  serviceDescription,
  provider = "HP Chiptuningfiles",
  areaServed = "Worldwide",
  serviceType = "Automotive Tuning Service"
}: ServiceSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": serviceName,
    "description": serviceDescription,
    "provider": {
      "@type": "Organization",
      "name": provider,
      "url": BASE_URL
    },
    "areaServed": areaServed,
    "serviceType": serviceType
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface ProductSchemaProps {
  name: string;
  description: string;
  image?: string;
  sku?: string;
  brand?: string;
  offers?: {
    price: number;
    priceCurrency?: string;
    availability?: string;
  };
  aggregateRating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

export function ProductSchema({
  name,
  description,
  image,
  sku,
  brand = "HP Chiptuningfiles",
  offers,
  aggregateRating
}: ProductSchemaProps) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": name,
    "description": description,
    "brand": {
      "@type": "Brand",
      "name": brand
    }
  };

  if (image) schema.image = image;
  if (sku) schema.sku = sku;

  if (offers) {
    const priceValidUntil = new Date();
    priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);
    schema.offers = {
      "@type": "Offer",
      "price": offers.price,
      "priceCurrency": offers.priceCurrency || "EUR",
      "availability": offers.availability || "https://schema.org/InStock",
      "priceValidUntil": priceValidUntil.toISOString().split('T')[0]
    };
  }

  if (aggregateRating) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": aggregateRating.ratingValue,
      "reviewCount": aggregateRating.reviewCount,
      "bestRating": 5,
      "worstRating": 1
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface ArticleSchemaProps {
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author?: string;
  url: string;
}

export function ArticleSchema({
  headline,
  description,
  image,
  datePublished,
  dateModified,
  author = "HP Chiptuningfiles",
  url
}: ArticleSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": headline,
    "description": description,
    "image": image || `${BASE_URL}/og-image.png`,
    "datePublished": datePublished,
    "dateModified": dateModified || datePublished,
    "author": {
      "@type": "Organization",
      "name": author,
      "url": BASE_URL
    },
    "publisher": {
      "@type": "Organization",
      "name": "HP Chiptuningfiles",
      "logo": {
        "@type": "ImageObject",
        "url": `${BASE_URL}/og-image.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface WebPageSchemaProps {
  name: string;
  description: string;
  url: string;
  pageType?: "WebPage" | "AboutPage" | "ContactPage" | "FAQPage" | "CollectionPage";
}

export function WebPageSchema({
  name,
  description,
  url,
  pageType = "WebPage"
}: WebPageSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": pageType,
    "name": name,
    "description": description,
    "url": url,
    "isPartOf": {
      "@type": "WebSite",
      "name": "HP Chiptuningfiles",
      "url": BASE_URL
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export const DEFAULT_REVIEWS = [
  {
    author: "Marcus van den Berg",
    rating: 5,
    datePublished: "2024-11-15",
    reviewBody: "Excellent Stage 1 tuning file for my BMW 320d. Power increase was exactly as promised and fuel economy improved. File delivered in under 30 minutes!"
  },
  {
    author: "Thomas Müller",
    rating: 5,
    datePublished: "2024-10-28",
    reviewBody: "Professional service for our tuning shop. We've been using HP Chiptuningfiles for 3 years now. Always reliable, fast delivery, and great support."
  },
  {
    author: "Jean-Pierre Dubois",
    rating: 5,
    datePublished: "2024-09-12",
    reviewBody: "The DPF off solution worked perfectly on my Audi A4. No warning lights, smooth power delivery. Very happy with the result."
  },
  {
    author: "Mehmet Yilmaz",
    rating: 5,
    datePublished: "2024-08-20",
    reviewBody: "Great Stage 2 file for my Golf GTI. The car feels completely different now. Amazing performance increase and the team was very helpful."
  },
  {
    author: "Peter de Jong",
    rating: 4,
    datePublished: "2024-07-05",
    reviewBody: "Good service, fast delivery. The tuning file works well. Only 4 stars because I had to wait a bit longer during a busy weekend."
  }
];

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
