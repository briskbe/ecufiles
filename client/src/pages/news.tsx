import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { Calendar, Clock, ArrowRight, Tag, ChevronRight, Newspaper, TrendingUp, Zap, Loader2 } from "lucide-react";
import { PageSEO, SEOHead, WebPageSchema } from "@/components/SEOHead";
import { LandingButton } from "@/components/ui/landing-button";
import type { NewsArticleWithCategory, NewsCategory } from "@shared/schema";
import { format } from "date-fns";

function formatDate(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMMM d, yyyy");
}

export default function NewsPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  const [activeCategory, setActiveCategory] = useState("All");
  const currentPath = location || "/news";

  const { data: articles = [], isLoading: articlesLoading, error: articlesError } = useQuery<NewsArticleWithCategory[]>({
    queryKey: ["/api/news/articles"],
  });

  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useQuery<NewsCategory[]>({
    queryKey: ["/api/news/categories"],
  });

  const categoryNames = ["All", ...categories.map(c => c.name)];

  const filteredArticles = activeCategory === "All" 
    ? articles 
    : articles.filter(article => article.category?.name === activeCategory);

  const featuredArticles = articles.filter(a => a.isFeatured);
  const regularArticles = filteredArticles.filter(a => !a.isFeatured);

  const isLoading = articlesLoading || categoriesLoading;
  const hasError = articlesError || categoriesError;

  return (
    <LandingLayout>
      <PageSEO
        title="News & Updates | HP Chiptuningfiles"
        description="Stay informed with the latest chiptuning innovations, product updates, platform features, and industry insights from HP Chiptuningfiles."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <WebPageSchema
        name="News & Updates"
        description="Latest news, updates, and industry insights from HP Chiptuningfiles - professional chiptuning file service."
        url={`https://hp-chiptuningfiles.com${currentPath}`}
        pageType="CollectionPage"
      />
      <section className="relative min-h-[50vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(249, 115, 22, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(245, 158, 11, 0.1) 0%, transparent 50%)'
          }} />
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'linear-gradient(rgba(255,193,7,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,193,7,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />
        </div>
        
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6">
              <Newspaper className="h-4 w-4 text-primary" />
              <span className="text-sm text-gray-300">Latest Updates & Announcements</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                News & 
              </span>{" "}
              <span className="bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Updates
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Stay informed with the latest chiptuning innovations, product updates, and industry insights from HP Chiptuningfiles.
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              {categoryNames.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeCategory === category
                      ? "bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg shadow-primary/30"
                      : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                  data-testid={`filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {isLoading ? (
        <section className="relative py-16 bg-gradient-to-b from-black to-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </section>
      ) : hasError ? (
        <section className="relative py-16 bg-gradient-to-b from-black to-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <Newspaper className="h-8 w-8 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Unable to load articles</h3>
            <p className="text-gray-400 mb-6">Please try again later.</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-6 py-2 bg-primary text-black font-medium rounded-lg hover:bg-amber-500 transition-colors"
              data-testid="button-retry"
            >
              Retry
            </button>
          </div>
        </section>
      ) : (
        <>
          {activeCategory === "All" && featuredArticles.length > 0 && (
            <section className="relative py-16 bg-gradient-to-b from-black to-gray-900/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-gradient-to-br from-primary/20 to-amber-500/10 rounded-lg border border-primary/30">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Featured Stories</h2>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {featuredArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group relative bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-500 block"
                      data-testid={`featured-article-${article.id}`}
                    >
                      <div className="absolute top-4 left-4 z-10">
                        <span className="px-3 py-1 bg-gradient-to-r from-primary to-amber-500 text-black text-xs font-bold rounded-full uppercase tracking-wide">
                          Featured
                        </span>
                      </div>

                      <div className="relative h-64 overflow-hidden">
                        {article.imageUrl ? (
                          <img
                            src={article.imageUrl}
                            alt={article.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      </div>

                      <div className="relative p-6 -mt-16 z-10">
                        <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
                          <span className="flex items-center gap-1.5">
                            <Tag className="h-3.5 w-3.5 text-primary" />
                            {article.category?.name || "Uncategorized"}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-gray-600" />
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(article.publishedAt)}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
                          {article.title}
                        </h3>

                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                          {article.excerpt}
                        </p>

                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock className="h-3.5 w-3.5" />
                            {article.readTime || "5 min read"}
                          </span>
                          <span className="flex items-center gap-2 text-primary text-sm font-medium group-hover:gap-3 transition-all">
                            Read More
                            <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="relative py-16 bg-gradient-to-b from-gray-900/50 to-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {activeCategory !== "All" && (
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-gradient-to-br from-primary/20 to-amber-500/10 rounded-lg border border-primary/30">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">{activeCategory}</h2>
                </div>
              )}

              {activeCategory === "All" && (
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-gradient-to-br from-white/10 to-white/5 rounded-lg border border-white/10">
                    <Newspaper className="h-5 w-5 text-gray-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">All Articles</h2>
                </div>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(activeCategory === "All" ? regularArticles : filteredArticles).map((article, index) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.slug}`}
                    className="group relative bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 block"
                    style={{ animationDelay: `${index * 100}ms` }}
                    data-testid={`article-${article.id}`}
                  >
                    <div className="relative h-48 overflow-hidden">
                      {article.imageUrl ? (
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 bg-black/60 backdrop-blur-sm text-gray-200 text-xs font-medium rounded-full border border-white/10">
                          {article.category?.name || "Uncategorized"}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(article.publishedAt)}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.readTime || "5 min read"}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {article.title}
                      </h3>

                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {article.excerpt}
                      </p>

                      <span className="flex items-center gap-1.5 text-primary text-sm font-medium hover:gap-2.5 transition-all">
                        Read Article
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {filteredArticles.length === 0 && !isLoading && (
                <div className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                    <Newspaper className="h-8 w-8 text-gray-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No articles found</h3>
                  <p className="text-gray-400">There are no articles in this category yet.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-amber-500/5 to-primary/10" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(249, 115, 22, 0.1) 0%, transparent 60%)'
        }} />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Stay Updated
          </h2>
          <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
            Want to receive the latest news and updates directly? Create an account and never miss an important announcement.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth?register=true" asChild>
              <LandingButton variant="primary" glow data-testid="button-signup-news">
                Buy tuning files
              </LandingButton>
            </Link>
            <Link href="/contact" asChild>
              <LandingButton variant="secondary" data-testid="button-contact-news">
                Contact Us
              </LandingButton>
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
}
