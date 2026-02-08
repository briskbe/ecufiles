import { useRoute, Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import LandingLayout from "@/components/layout/LandingLayout";
import { Calendar, Clock, ArrowLeft, Tag, Facebook, Linkedin, ChevronRight, Check, Copy, Loader2, Zap, ArrowRight } from "lucide-react";
import { LandingButton } from "@/components/ui/landing-button";
import { SEOHead } from "@/components/SEOHead";
import authorAvatarUrl from "@assets/Frame_157_1765716993309.webp";
import type { NewsArticleWithCategory } from "@shared/schema";
import { format } from "date-fns";
import { useI18n } from "@/lib/i18n";
import { EVTuningResults } from "@/components/EVTuningResults";
import { VALID_LANG_CODES } from "@/lib/url-helpers";

const BASE_URL = "https://hp-chiptuningfiles.com";

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

function formatDate(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMMM d, yyyy");
}

function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(title);

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'width=600,height=400');
  };

  const shareOnX = () => {
    window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'width=600,height=400');
  };

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, '_blank', 'width=600,height=400');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="flex items-center gap-3 mb-8 pb-8 border-b border-white/10">
      <span className="text-sm text-gray-400">Share this article:</span>
      <div className="flex items-center gap-2">
        <button 
          onClick={shareOnFacebook}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-blue-600/20 hover:border-blue-500/30 transition-colors group" 
          data-testid="share-facebook"
          title="Share on Facebook"
        >
          <Facebook className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>
        <button 
          onClick={shareOnX}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 hover:border-white/30 transition-colors group" 
          data-testid="share-x"
          title="Share on X"
        >
          <XIcon className="h-4 w-4 text-gray-400 group-hover:text-white transition-colors" />
        </button>
        <button 
          onClick={shareOnLinkedIn}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-blue-700/20 hover:border-blue-600/30 transition-colors group" 
          data-testid="share-linkedin"
          title="Share on LinkedIn"
        >
          <Linkedin className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
        </button>
        <button 
          onClick={copyLink}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary/20 hover:border-primary/30 transition-colors group" 
          data-testid="share-copy"
          title={copied ? "Copied!" : "Copy link"}
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4 text-gray-400 group-hover:text-primary transition-colors" />
          )}
        </button>
      </div>
    </div>
  );
}

function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setProgress(Math.min(scrollPercent, 100));
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-1 bg-black/50 backdrop-blur-sm md:hidden">
      <div 
        className="h-full bg-gradient-to-r from-primary via-amber-500 to-primary transition-all duration-150 ease-out"
        style={{ 
          width: `${progress}%`,
          boxShadow: '0 0 10px rgba(249, 115, 22, 0.5), 0 0 20px rgba(249, 115, 22, 0.3)'
        }}
      />
    </div>
  );
}

function ArticleSEO({ article, currentLang }: { article: NewsArticleWithCategory; currentLang: string }) {
  const articlePath = `/news/${article.slug}`;
  const langPrefix = currentLang === "en" ? "" : `/${currentLang}`;
  const currentUrl = `${BASE_URL}${langPrefix}${articlePath}`;
  const pageTitle = `${article.metaTitle || article.title} - HP Chip Tuning Files`;
  
  useEffect(() => {
    // Set document title with requested format: [Post Title] - HP Chip Tuning Files
    document.title = pageTitle;
    
    // Update/create meta tags for article-specific SEO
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
    
    updateMeta("description", article.metaDescription || article.excerpt || "", true);
    updateMeta("og:type", "article");
    updateMeta("og:title", pageTitle);
    updateMeta("og:description", article.metaDescription || article.excerpt || "");
    updateMeta("og:image", article.imageUrl || `${BASE_URL}/og-image.png`);
    updateMeta("og:url", currentUrl);
    updateMeta("og:site_name", "HP Chip Tuning Files");
    updateMeta("article:published_time", article.publishedAt?.toString() || "");
    updateMeta("article:author", article.author || "HP Chiptuningfiles");
    updateMeta("article:section", article.category?.name || "");
    updateMeta("twitter:card", "summary_large_image", true);
    updateMeta("twitter:title", pageTitle, true);
    updateMeta("twitter:description", article.metaDescription || article.excerpt || "", true);
    updateMeta("twitter:image", article.imageUrl || `${BASE_URL}/og-image.png`, true);
    
    return () => {
      document.title = "HP Chip Tuning Files";
    };
  }, [article, currentLang, currentUrl, pageTitle]);
  
  // Structured data for article
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": article.title,
      "description": article.excerpt,
      "image": article.imageUrl || `${BASE_URL}/og-image.png`,
      "author": {
        "@type": "Organization",
        "name": article.author || "HP Chiptuningfiles"
      },
      "publisher": {
        "@type": "Organization",
        "name": "HP Chip Tuning Files",
        "logo": {
          "@type": "ImageObject",
          "url": `${BASE_URL}/og-image.png`
        }
      },
      "datePublished": article.publishedAt,
      "dateModified": article.updatedAt || article.publishedAt,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": currentUrl
      }
    })}} />
  );
}

export default function NewsArticlePage() {
  const [, params] = useRoute("/news/:slug");
  const [location] = useLocation();
  const slug = params?.slug || "";
  const { t, language } = useI18n();
  const currentPath = location || `/news/${slug}`;

  const { data: article, isLoading, error } = useQuery<NewsArticleWithCategory>({
    queryKey: ["/api/news/articles", slug],
    queryFn: async () => {
      const res = await fetch(`/api/news/articles/${slug}`);
      if (!res.ok) {
        throw new Error("Article not found");
      }
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: allArticles = [] } = useQuery<NewsArticleWithCategory[]>({
    queryKey: ["/api/news/articles"],
  });

  const relatedArticles = allArticles
    .filter(a => a.id !== article?.id)
    .slice(0, 3);

  if (isLoading) {
    return (
      <LandingLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </LandingLayout>
    );
  }

  if (error || !article) {
    return (
      <LandingLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">{t("noArticlesFound")}</h1>
            <p className="text-gray-400 mb-8">{t("pleaseTryAgainLater")}</p>
            <Link href="/news">
              <LandingButton variant="primary">{t("backToNews")}</LandingButton>
            </Link>
          </div>
        </div>
      </LandingLayout>
    );
  }

  return (
    <LandingLayout>
      <SEOHead currentPath={currentPath} currentLang={language} />
      <ArticleSEO article={article} currentLang={language} />
      <ReadingProgressBar />
      <article className="relative">
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          
          <div className="absolute inset-0 flex items-end">
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
              <Link href="/news" className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 group">
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                {t("backToNews")}
              </Link>
              
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-gradient-to-r from-primary to-amber-500 text-black text-xs font-bold rounded-full">
                  {article.category?.name || t("uncategorized")}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                  <Calendar className="h-4 w-4" />
                  {formatDate(article.publishedAt)}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                  <Clock className="h-4 w-4" />
                  {article.readTime || `5 ${t("minRead")}`}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                {article.title}
              </h1>
            </div>
          </div>
        </div>

        <div className="relative bg-gradient-to-b from-black to-gray-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center gap-4 mb-8 pb-8 border-b border-white/10">
              <img
                src={authorAvatarUrl}
                alt={article.author || "HP Chiptuningfiles"}
                className="w-12 h-12 rounded-full object-cover border-2 border-primary/30"
              />
              <div>
                <p className="font-semibold text-white">{article.author || "HP Chiptuningfiles"}</p>
                <p className="text-sm text-gray-400">{article.authorRole || "Team"}</p>
              </div>
            </div>

            <ShareButtons title={article.title} />

            <div className="prose prose-lg prose-invert max-w-none prose-headings:text-white prose-headings:font-bold prose-p:text-gray-300 prose-strong:text-white prose-a:text-primary hover:prose-a:text-amber-500 prose-li:text-gray-300 prose-th:text-white prose-td:text-gray-300">
              {(() => {
                const content = article.content || "";
                const evTuningTag = "{{EV_TUNING_RESULTS}}";
                
                if (content.includes(evTuningTag)) {
                  const parts = content.split(evTuningTag);
                  return parts.map((part, index) => (
                    <div key={index}>
                      {part && (
                        <div dangerouslySetInnerHTML={{ __html: part.replace(/<p>\s*<\/p>/g, '') }} />
                      )}
                      {index < parts.length - 1 && <EVTuningResults />}
                    </div>
                  ));
                }
                
                return <div dangerouslySetInnerHTML={{ __html: content }} />;
              })()}
            </div>

            {/* Buy Tuning Files CTA */}
            <div className="mt-12 relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/20 via-amber-500/10 to-primary/20 border border-primary/30">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-amber-500/5" />
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
                    <Zap className="w-8 h-8 text-black" />
                  </div>
                </div>
                
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                    {t("readyToUnlockPotential")}
                  </h3>
                  <p className="text-gray-400">
                    {t("getProfessionalTuningFiles")}
                  </p>
                </div>
                
                <Link href="/pricing" className="flex-shrink-0">
                  <LandingButton variant="primary" glow data-testid="button-buy-tuning-files">
                    {t("buyTuningFiles")}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </LandingButton>
                </Link>
              </div>
            </div>

            {relatedArticles.length > 0 && (
              <div className="mt-16 pt-8 border-t border-white/10">
                <h3 className="text-2xl font-bold text-white mb-6">{t("relatedArticles")}</h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  {relatedArticles.map((related) => (
                    <Link
                      key={related.id}
                      href={`/news/${related.slug}`}
                      className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:border-primary/30 transition-all"
                    >
                      <span className="text-xs text-primary font-medium">{related.category?.name || t("uncategorized")}</span>
                      <h4 className="text-white font-semibold mt-1 group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </h4>
                      <span className="flex items-center gap-1 text-primary text-sm mt-2">
                        {t("readMore")} <ChevronRight className="h-3 w-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      <section className="relative py-16 overflow-hidden bg-gradient-to-b from-gray-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            {t("readyToBoostPerformance")}
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            {t("joinThousandsTuners")}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/pricing" asChild>
              <LandingButton variant="primary" glow data-testid="button-signup-article">
                {t("getStarted")}
              </LandingButton>
            </Link>
            <Link href="/news" asChild>
              <LandingButton variant="secondary" data-testid="button-more-news">
                {t("moreNews")}
              </LandingButton>
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
}
