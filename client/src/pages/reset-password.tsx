import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Check, X, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { usePageMeta } from "@/hooks/usePageMeta";
import generatedImage from "@assets/generated_images/dark_abstract_automotive_carbon_fiber_background_with_neon_accents.png";
import logoUrl from '@assets/logoo_1765022925784.png';

export default function ResetPasswordPage() {
  const { t } = useI18n();
  const [, setLocation] = useLocation();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isInvalidToken, setIsInvalidToken] = useState(false);

  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const isPasswordValid = hasNumber && hasSpecialChar && hasUppercase;
  const isFormValid = isPasswordValid && passwordsMatch;

  usePageMeta({ titleKey: "pageTitleResetPassword" });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get("token");
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setIsInvalidToken(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.message?.includes("expired")) {
          setIsInvalidToken(true);
        }
        throw new Error(data.message || "Something went wrong");
      }

      setIsSuccess(true);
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
            <h1 className="text-3xl font-bold tracking-tight" data-testid="reset-password-title">
              {t("resetPassword")}
            </h1>
            <p className="text-muted-foreground">
              {t("resetPasswordSubtitle")}
            </p>
          </div>

          {error && !isInvalidToken && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm" data-testid="reset-password-error">
              {error}
            </div>
          )}

          {isInvalidToken ? (
            <div className="space-y-6">
              <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-6 rounded-lg text-center" data-testid="invalid-token-error">
                <AlertCircle className="h-12 w-12 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">{t("invalidOrExpiredLink")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("invalidLinkDescription")}
                </p>
              </div>
              <div className="text-center">
                <Link href="/forgot-password">
                  <Button variant="outline" className="w-full" data-testid="button-request-new-link">
                    {t("requestNewLink")}
                  </Button>
                </Link>
              </div>
            </div>
          ) : isSuccess ? (
            <div className="space-y-6">
              <div className="bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-4 py-6 rounded-lg text-center" data-testid="reset-password-success">
                <CheckCircle className="h-12 w-12 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">{t("passwordResetSuccess")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("passwordResetSuccessDescription")}
                </p>
              </div>
              <Link href="/auth">
                <Button className="w-full h-11 text-base" data-testid="button-go-to-login">
                  {t("goToLogin")}
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t("newPassword")} *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="bg-muted/50 pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="space-y-1 text-sm mt-2">
                    <div className="flex items-center gap-2" data-testid="validation-number">
                      {hasNumber ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-red-500" />
                      )}
                      <span className={hasNumber ? "text-green-500" : "text-muted-foreground"}>
                        {t("atLeastOneNumber")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2" data-testid="validation-special">
                      {hasSpecialChar ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-red-500" />
                      )}
                      <span className={hasSpecialChar ? "text-green-500" : "text-muted-foreground"}>
                        {t("atLeastOneSpecial")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2" data-testid="validation-uppercase">
                      {hasUppercase ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-red-500" />
                      )}
                      <span className={hasUppercase ? "text-green-500" : "text-muted-foreground"}>
                        {t("atLeastOneUppercase")}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t("confirmPassword")} *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  className="bg-muted/50"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  data-testid="input-confirm-password"
                />
                {confirmPassword.length > 0 && (
                  <div className="flex items-center gap-2 text-sm mt-1" data-testid="validation-match">
                    {passwordsMatch ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-red-500" />
                    )}
                    <span className={passwordsMatch ? "text-green-500" : "text-muted-foreground"}>
                      {t("passwordsMatch")}
                    </span>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base"
                disabled={isLoading || !isFormValid}
                data-testid="button-submit"
              >
                {isLoading ? t("resetting") : t("resetPassword")}
              </Button>
            </form>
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
