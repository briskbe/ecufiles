import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import generatedImage from "@assets/generated_images/dark_abstract_automotive_carbon_fiber_background_with_neon_accents.png";
import logoUrl from '@assets/logoo_1765022925784.png';

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Set SEO page title
  useEffect(() => {
    document.title = t("pageTitleForgotPassword");
  }, [t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>
      <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-background overflow-y-auto min-h-screen lg:min-h-0">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <Link href="/auth">
              <a className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4 text-sm" data-testid="link-back-to-login">
                <ArrowLeft className="h-4 w-4" />
                {t("backToLogin")}
              </a>
            </Link>
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-6">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-8 w-auto object-contain" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="forgot-password-title">
              {t("forgotPassword")}
            </h1>
            <p className="text-muted-foreground">
              {t("forgotPasswordSubtitle")}
            </p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm" data-testid="forgot-password-error">
              {error}
            </div>
          )}

          {isSubmitted ? (
            <div className="space-y-6">
              <div className="bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-4 py-6 rounded-lg text-center" data-testid="forgot-password-success">
                <CheckCircle className="h-12 w-12 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">{t("checkYourEmail")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("resetLinkSent")}
                </p>
              </div>
              <div className="text-center text-sm">
                <Link href="/auth" className="text-primary hover:underline font-medium" data-testid="link-return-to-login">
                  {t("returnToLogin")}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("email")} *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    required
                    className="bg-muted/50 pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-email"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base"
                disabled={isLoading || !email}
                data-testid="button-submit"
              >
                {isLoading ? t("sending") : t("sendResetLink")}
              </Button>
            </form>
          )}

          {!isSubmitted && (
            <div className="text-center text-sm">
              {t("rememberPassword")}{" "}
              <Link href="/auth" className="text-primary hover:underline font-medium" data-testid="link-login">
                {t("signIn")}
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="hidden lg:block relative bg-muted">
        <img
          src={generatedImage}
          alt="Abstract Automotive Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
      </div>
    </div>
  );
}
