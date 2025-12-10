import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Star, 
  Phone, 
  Globe, 
  ChevronDown, 
  Check,
  Menu,
  X
} from "lucide-react";
import logoUrl from "@assets/Group_16_1765310783985.png";

const languages = [
  { code: "en", name: "English", flag: "gb" },
  { code: "de", name: "Deutsch", flag: "de" },
  { code: "nl", name: "Nederlands", flag: "nl" },
  { code: "fr", name: "Français", flag: "fr" },
  { code: "tr", name: "Türkçe", flag: "tr" },
  { code: "bs", name: "Bosanski", flag: "ba" },
  { code: "sr", name: "Srpski", flag: "rs" },
];

const navItems = [
  { label: "Homepage", href: "/" },
  { label: "Pricing", href: "/pricing" },
  { label: "Reseller", href: "/reseller" },
  { label: "News", href: "/news" },
  { label: "API iFrame Database", href: "/api-iframe" },
  { label: "Subscriptions", href: "/subscriptions" },
];

const featureBadges = [
  { icon: <Check className="h-4 w-4" />, text: "25 years of experience" },
  { icon: <Check className="h-4 w-4" />, text: "25.000+ clients worldwide" },
  { icon: <Check className="h-4 w-4" />, text: "Receive in 30 mins" },
  { icon: <Check className="h-4 w-4" />, text: "24/7 WhatsApp support" },
];

export default function LandingPage() {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(languages[0]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Utility Bar */}
      <div className="bg-[#1a1a1a] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end gap-4 sm:gap-6 h-10 text-sm">
            <span className="hidden sm:inline text-gray-400">Website for tuners</span>
            
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
                data-testid="button-language-selector"
              >
                <img src={`https://flagcdn.com/24x18/${selectedLang.flag}.png`} alt={selectedLang.name} className="h-4 w-5 object-cover rounded-sm" />
                <span className="hidden sm:inline">{selectedLang.name}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {isLangOpen && (
                <div className="absolute right-0 top-full mt-2 bg-[#2a2a2a] border border-white/10 rounded-lg shadow-xl z-50 min-w-[150px]">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLang(lang);
                        setIsLangOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-4 py-2 hover:bg-white/10 transition-colors text-left"
                      data-testid={`button-lang-${lang.code}`}
                    >
                      <img src={`https://flagcdn.com/24x18/${lang.flag}.png`} alt={lang.name} className="h-4 w-5 object-cover rounded-sm" />
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* WhatsApp Contact */}
            <a 
              href="tel:+32486699937" 
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
              data-testid="link-phone"
            >
              <div className="flex items-center justify-center h-5 w-5 rounded-full bg-green-500">
                <Phone className="h-3 w-3 text-white" />
              </div>
              <span className="hidden sm:inline">+32 486 69 99 37</span>
              <span className="flex items-center gap-1 text-green-400">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                <span className="text-xs">Online</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#1a1a1a]/95 backdrop-blur-sm sticky top-0 z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center" data-testid="link-logo">
              <img 
                src={logoUrl} 
                alt="HP Chiptuningfiles" 
                className="h-[15px] sm:h-[20px]"
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <Link href="/auth" asChild>
                <Button 
                  variant="ghost" 
                  className="text-gray-300 hover:text-white hover:bg-white/10"
                  data-testid="button-signin-nav"
                >
                  Sign in
                </Button>
              </Link>
              <Link href="/auth?register=true" asChild>
                <Button 
                  className="bg-primary hover:bg-primary/90 text-black font-semibold px-6"
                  data-testid="button-register-nav"
                >
                  Register now
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white"
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-white/10">
              <div className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="flex gap-2 mt-4 px-4">
                  <Link href="/auth" asChild>
                    <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10">
                      Sign in
                    </Button>
                  </Link>
                  <Link href="/auth?register=true" asChild>
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-black font-semibold">
                      Register now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-104px)] flex items-center">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1544636331-e26879cd4d9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')`,
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex">
                {[1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                ))}
                <Star className="h-5 w-5 fill-primary/50 text-primary" />
              </div>
              <span className="text-gray-300 text-sm">4.9/5 (1903+ reviews)</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Custom tuning files provider for more then{" "}
              <span className="text-primary">25.000 clients</span>
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-300 mb-8 leading-relaxed">
              We provide tuning files for more then 25.000 customers worldwide.
              <br />
              We provide 24/7 WhatsApp support and the highest quality custom fileservice.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link href="/auth" asChild>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="bg-white text-black hover:bg-gray-100 border-white px-8 py-6 text-base font-semibold"
                  data-testid="button-signin-hero"
                >
                  Sign in
                </Button>
              </Link>
              <Link href="/auth?register=true" asChild>
                <Button 
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-black px-8 py-6 text-base font-semibold"
                  data-testid="button-register-hero"
                >
                  Register now
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center lg:justify-between gap-4 py-4">
              {featureBadges.map((badge, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-2 text-sm text-gray-300"
                  data-testid={`badge-feature-${index}`}
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-green-500/20 text-green-400">
                    {badge.icon}
                  </span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
