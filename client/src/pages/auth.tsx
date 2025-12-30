import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth";
import { ArrowRight, ArrowLeft, Check, X, ChevronsUpDown, Eye, EyeOff, User, Building2, Mail } from "lucide-react";
import { Link } from "wouter";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import generatedImage from "@assets/dd_1765380850718.webp";
import logoUrl from '@assets/logoo_1765022925784.png';
import tuningLogo from '@assets/generated_images/tuning_company_circular_logo.png';
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";

const COUNTRIES = [
  { name: "Afghanistan", code: "AF" },
  { name: "Albania", code: "AL" },
  { name: "Algeria", code: "DZ" },
  { name: "Andorra", code: "AD" },
  { name: "Angola", code: "AO" },
  { name: "Argentina", code: "AR" },
  { name: "Armenia", code: "AM" },
  { name: "Australia", code: "AU" },
  { name: "Austria", code: "AT" },
  { name: "Azerbaijan", code: "AZ" },
  { name: "Bahamas", code: "BS" },
  { name: "Bahrain", code: "BH" },
  { name: "Bangladesh", code: "BD" },
  { name: "Barbados", code: "BB" },
  { name: "Belarus", code: "BY" },
  { name: "Belgium", code: "BE" },
  { name: "Belize", code: "BZ" },
  { name: "Benin", code: "BJ" },
  { name: "Bhutan", code: "BT" },
  { name: "Bolivia", code: "BO" },
  { name: "Bosnia and Herzegovina", code: "BA" },
  { name: "Botswana", code: "BW" },
  { name: "Brazil", code: "BR" },
  { name: "Brunei", code: "BN" },
  { name: "Bulgaria", code: "BG" },
  { name: "Burkina Faso", code: "BF" },
  { name: "Burundi", code: "BI" },
  { name: "Cambodia", code: "KH" },
  { name: "Cameroon", code: "CM" },
  { name: "Canada", code: "CA" },
  { name: "Cape Verde", code: "CV" },
  { name: "Central African Republic", code: "CF" },
  { name: "Chad", code: "TD" },
  { name: "Chile", code: "CL" },
  { name: "China", code: "CN" },
  { name: "Colombia", code: "CO" },
  { name: "Comoros", code: "KM" },
  { name: "Congo", code: "CG" },
  { name: "Costa Rica", code: "CR" },
  { name: "Croatia", code: "HR" },
  { name: "Cuba", code: "CU" },
  { name: "Cyprus", code: "CY" },
  { name: "Czech Republic", code: "CZ" },
  { name: "Denmark", code: "DK" },
  { name: "Djibouti", code: "DJ" },
  { name: "Dominican Republic", code: "DO" },
  { name: "Ecuador", code: "EC" },
  { name: "Egypt", code: "EG" },
  { name: "El Salvador", code: "SV" },
  { name: "Equatorial Guinea", code: "GQ" },
  { name: "Eritrea", code: "ER" },
  { name: "Estonia", code: "EE" },
  { name: "Eswatini", code: "SZ" },
  { name: "Ethiopia", code: "ET" },
  { name: "Fiji", code: "FJ" },
  { name: "Finland", code: "FI" },
  { name: "France", code: "FR" },
  { name: "Gabon", code: "GA" },
  { name: "Gambia", code: "GM" },
  { name: "Georgia", code: "GE" },
  { name: "Germany", code: "DE" },
  { name: "Ghana", code: "GH" },
  { name: "Greece", code: "GR" },
  { name: "Grenada", code: "GD" },
  { name: "Guatemala", code: "GT" },
  { name: "Guinea", code: "GN" },
  { name: "Guinea-Bissau", code: "GW" },
  { name: "Guyana", code: "GY" },
  { name: "Haiti", code: "HT" },
  { name: "Honduras", code: "HN" },
  { name: "Hungary", code: "HU" },
  { name: "Iceland", code: "IS" },
  { name: "India", code: "IN" },
  { name: "Indonesia", code: "ID" },
  { name: "Iran", code: "IR" },
  { name: "Iraq", code: "IQ" },
  { name: "Ireland", code: "IE" },
  { name: "Israel", code: "IL" },
  { name: "Italy", code: "IT" },
  { name: "Ivory Coast", code: "CI" },
  { name: "Jamaica", code: "JM" },
  { name: "Japan", code: "JP" },
  { name: "Jordan", code: "JO" },
  { name: "Kazakhstan", code: "KZ" },
  { name: "Kenya", code: "KE" },
  { name: "Kiribati", code: "KI" },
  { name: "Kuwait", code: "KW" },
  { name: "Kyrgyzstan", code: "KG" },
  { name: "Laos", code: "LA" },
  { name: "Latvia", code: "LV" },
  { name: "Lebanon", code: "LB" },
  { name: "Lesotho", code: "LS" },
  { name: "Liberia", code: "LR" },
  { name: "Libya", code: "LY" },
  { name: "Liechtenstein", code: "LI" },
  { name: "Lithuania", code: "LT" },
  { name: "Luxembourg", code: "LU" },
  { name: "Madagascar", code: "MG" },
  { name: "Malawi", code: "MW" },
  { name: "Malaysia", code: "MY" },
  { name: "Maldives", code: "MV" },
  { name: "Mali", code: "ML" },
  { name: "Malta", code: "MT" },
  { name: "Marshall Islands", code: "MH" },
  { name: "Mauritania", code: "MR" },
  { name: "Mauritius", code: "MU" },
  { name: "Mexico", code: "MX" },
  { name: "Micronesia", code: "FM" },
  { name: "Moldova", code: "MD" },
  { name: "Monaco", code: "MC" },
  { name: "Mongolia", code: "MN" },
  { name: "Montenegro", code: "ME" },
  { name: "Morocco", code: "MA" },
  { name: "Mozambique", code: "MZ" },
  { name: "Myanmar", code: "MM" },
  { name: "Namibia", code: "NA" },
  { name: "Nauru", code: "NR" },
  { name: "Nepal", code: "NP" },
  { name: "Netherlands", code: "NL" },
  { name: "New Zealand", code: "NZ" },
  { name: "Nicaragua", code: "NI" },
  { name: "Niger", code: "NE" },
  { name: "Nigeria", code: "NG" },
  { name: "North Korea", code: "KP" },
  { name: "North Macedonia", code: "MK" },
  { name: "Norway", code: "NO" },
  { name: "Oman", code: "OM" },
  { name: "Pakistan", code: "PK" },
  { name: "Palau", code: "PW" },
  { name: "Palestine", code: "PS" },
  { name: "Panama", code: "PA" },
  { name: "Papua New Guinea", code: "PG" },
  { name: "Paraguay", code: "PY" },
  { name: "Peru", code: "PE" },
  { name: "Philippines", code: "PH" },
  { name: "Poland", code: "PL" },
  { name: "Portugal", code: "PT" },
  { name: "Qatar", code: "QA" },
  { name: "Romania", code: "RO" },
  { name: "Russia", code: "RU" },
  { name: "Rwanda", code: "RW" },
  { name: "Saint Kitts and Nevis", code: "KN" },
  { name: "Saint Lucia", code: "LC" },
  { name: "Saint Vincent and the Grenadines", code: "VC" },
  { name: "Samoa", code: "WS" },
  { name: "San Marino", code: "SM" },
  { name: "Sao Tome and Principe", code: "ST" },
  { name: "Saudi Arabia", code: "SA" },
  { name: "Senegal", code: "SN" },
  { name: "Serbia", code: "RS" },
  { name: "Seychelles", code: "SC" },
  { name: "Sierra Leone", code: "SL" },
  { name: "Singapore", code: "SG" },
  { name: "Slovakia", code: "SK" },
  { name: "Slovenia", code: "SI" },
  { name: "Solomon Islands", code: "SB" },
  { name: "Somalia", code: "SO" },
  { name: "South Africa", code: "ZA" },
  { name: "South Korea", code: "KR" },
  { name: "South Sudan", code: "SS" },
  { name: "Spain", code: "ES" },
  { name: "Sri Lanka", code: "LK" },
  { name: "Sudan", code: "SD" },
  { name: "Suriname", code: "SR" },
  { name: "Sweden", code: "SE" },
  { name: "Switzerland", code: "CH" },
  { name: "Syria", code: "SY" },
  { name: "Taiwan", code: "TW" },
  { name: "Tajikistan", code: "TJ" },
  { name: "Tanzania", code: "TZ" },
  { name: "Thailand", code: "TH" },
  { name: "Timor-Leste", code: "TL" },
  { name: "Togo", code: "TG" },
  { name: "Tonga", code: "TO" },
  { name: "Trinidad and Tobago", code: "TT" },
  { name: "Tunisia", code: "TN" },
  { name: "Turkey", code: "TR" },
  { name: "Turkmenistan", code: "TM" },
  { name: "Tuvalu", code: "TV" },
  { name: "Uganda", code: "UG" },
  { name: "Ukraine", code: "UA" },
  { name: "United Arab Emirates", code: "AE" },
  { name: "United Kingdom", code: "GB" },
  { name: "United States", code: "US" },
  { name: "Uruguay", code: "UY" },
  { name: "Uzbekistan", code: "UZ" },
  { name: "Vanuatu", code: "VU" },
  { name: "Vatican City", code: "VA" },
  { name: "Venezuela", code: "VE" },
  { name: "Vietnam", code: "VN" },
  { name: "Yemen", code: "YE" },
  { name: "Zambia", code: "ZM" },
  { name: "Zimbabwe", code: "ZW" },
];

function getFlagUrl(code: string) {
  return `https://flagcdn.com/24x18/${code.toLowerCase()}.png`;
}

type AuthStep = 'email' | 'password' | 'migration' | 'register';

type IdentifyResult = {
  status: 'not_found' | 'existing' | 'migrated';
  displayName?: string;
  requiresPasswordSetup?: boolean;
};

export default function AuthPage() {
  const { login, register, user, isLoading: authLoading } = useAuth();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('register') === 'true';
  });
  const [error, setError] = useState("");
  
  // Two-step auth flow state
  const [authStep, setAuthStep] = useState<AuthStep>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('register') === 'true' ? 'register' : 'email';
  });
  const [identifyResult, setIdentifyResult] = useState<IdentifyResult | null>(null);
  const [welcomeMessage, setWelcomeMessage] = useState("");

  // Store redirect URL from query params for post-login redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectUrl = params.get('redirect');
    if (redirectUrl) {
      sessionStorage.setItem("authRedirectUrl", redirectUrl);
    }
  }, []);

  // Set SEO page title based on login/register mode
  useEffect(() => {
    document.title = isRegister ? t("pageTitleRegister") : t("pageTitleLogin");
  }, [t, isRegister]);

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Registration fields
  const [customerType, setCustomerType] = useState<"private" | "business">("private");
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [street, setStreet] = useState("");
  const [streetHasNumber, setStreetHasNumber] = useState(false);
  const [houseNumber, setHouseNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [evcCustomerNumber, setEvcCustomerNumber] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // VAT validation state
  const [vatValidating, setVatValidating] = useState(false);
  const [vatValid, setVatValid] = useState<boolean | null>(null);
  const [vatCompanyName, setVatCompanyName] = useState<string | null>(null);
  const [vatError, setVatError] = useState<string | null>(null);
  const [vatIsNonEU, setVatIsNonEU] = useState(false);

  // Validate VAT number using VIES
  const validateVat = async (vat: string) => {
    if (vat.length < 4) {
      setVatValid(null);
      setVatCompanyName(null);
      setVatError(null);
      setVatIsNonEU(false);
      return;
    }
    
    setVatValidating(true);
    setVatError(null);
    setVatIsNonEU(false);
    
    try {
      const response = await fetch('/api/validate-vat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vatNumber: vat }),
      });
      
      const data = await response.json();
      
      setVatValid(data.valid);
      setVatCompanyName(data.name || null);
      setVatIsNonEU(data.nonEU || false);
      setVatError(data.valid ? null : (data.error || t("vatInvalid")));
      
      // Auto-fill company data from VIES (only for EU VAT)
      if (data.valid && !data.nonEU) {
        if (data.name) {
          setCompanyName(data.name);
        }
        // Auto-fill address fields from parsed VIES address
        if (data.parsedAddress) {
          if (data.parsedAddress.street) {
            setStreet(data.parsedAddress.street);
            setStreetHasNumber(false);
          }
          if (data.parsedAddress.houseNumber) {
            setHouseNumber(data.parsedAddress.houseNumber);
          }
          if (data.parsedAddress.postalCode) {
            setPostalCode(data.parsedAddress.postalCode);
          }
          if (data.parsedAddress.city) {
            setCity(data.parsedAddress.city);
          }
        }
        // Set country from VAT country code
        if (data.countryCode) {
          const countryMatch = COUNTRIES.find(c => c.code === data.countryCode);
          if (countryMatch) {
            setCountry(countryMatch.name);
          }
        }
      }
    } catch (error) {
      setVatError(t("vatValidationError") || "Validation service unavailable");
      setVatValid(null);
    } finally {
      setVatValidating(false);
    }
  };

  // Password validation
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const isPasswordValid = hasNumber && hasSpecialChar && hasUppercase;
  const isCountrySelected = country.length > 0;
  const isCompanyValid = customerType === "private" || (customerType === "business" && companyName.length > 0 && vatNumber.length > 0 && vatValid === true);
  const isFormValid = isPasswordValid && passwordsMatch && isCountrySelected && isCompanyValid;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    window.location.href = user.isAdmin ? "/admin" : "/dashboard";
    return null;
  }

  // Handle email identification step
  const handleIdentifyEmail = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch('/api/auth/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
        credentials: 'include',
      });
      
      const result: IdentifyResult = await response.json();
      setIdentifyResult(result);
      
      if (result.status === 'existing') {
        setWelcomeMessage(result.displayName ? `${t("welcomeBack")}, ${result.displayName}!` : t("welcomeBack"));
        setAuthStep('password');
      } else if (result.status === 'migrated') {
        setWelcomeMessage(result.displayName 
          ? `${t("welcomeNewPlatform") || "Welcome to the new HP Chiptuningfiles platform"}, ${result.displayName}!` 
          : (t("welcomeNewPlatform") || "Welcome to the new HP Chiptuningfiles platform!"));
        setAuthStep('migration');
      } else {
        // User not found - offer registration
        setError(t("emailNotFound") || "No account found with this email. Please create an account.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle migration password setup
  const handleCompleteMigration = async () => {
    setIsLoading(true);
    setError("");
    
    if (!isPasswordValid) {
      setError(t("passwordNotMeetRequirements") || "Password does not meet requirements");
      setIsLoading(false);
      return;
    }
    
    if (password !== confirmPassword) {
      setError(t("passwordsDoNotMatch") || "Passwords do not match");
      setIsLoading(false);
      return;
    }
    
    try {
      const response = await fetch('/api/auth/complete-migration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email.toLowerCase().trim(),
          password,
          confirmPassword
        }),
        credentials: 'include',
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || t("failedToSetPassword") || "Failed to set password");
      }
      
      // Successful migration - user is now logged in
      window.location.href = result.user?.isAdmin ? "/admin" : "/dashboard";
    } catch (err: any) {
      setError(err.message || t("somethingWentWrong") || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Handle registration first (takes priority over email step)
      if (isRegister || authStep === 'register') {
        if (!isPasswordValid) {
          throw new Error(t("passwordNotMeetRequirements") || "Password does not meet requirements");
        }
        if (!passwordsMatch) {
          throw new Error(t("passwordsDoNotMatch") || "Passwords do not match");
        }
        await register({
          customerType,
          name: customerType === "business" ? companyName : undefined,
          vatNumber: customerType === "business" ? vatNumber : undefined,
          email,
          password,
          firstName,
          lastName,
          country,
          street,
          houseNumber,
          postalCode,
          city,
          phone: phone || undefined,
          evcCustomerNumber: evcCustomerNumber || undefined,
        });
        return;
      }
      
      // Handle email step (login flow)
      if (authStep === 'email') {
        await handleIdentifyEmail();
        return;
      }
      
      // Handle migration step
      if (authStep === 'migration') {
        await handleCompleteMigration();
        return;
      }
      
      // Handle regular login (password step)
      if (authStep === 'password') {
        await login(email, password, rememberMe);
        return;
      }
    } catch (err: any) {
      setError(err.message || t("somethingWentWrong") || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setRememberMe(false);
    setCustomerType("private");
    setCompanyName("");
    setVatNumber("");
    setFirstName("");
    setLastName("");
    setCountry("");
    setStreet("");
    setHouseNumber("");
    setPostalCode("");
    setCity("");
    setPhone("");
    setConfirmPassword("");
    setError("");
    setAuthStep('email');
    setIdentifyResult(null);
    setWelcomeMessage("");
  };
  
  // Go back to email step
  const handleBackToEmail = () => {
    setAuthStep('email');
    setPassword("");
    setConfirmPassword("");
    setError("");
    setIdentifyResult(null);
    setWelcomeMessage("");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>
      <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-background overflow-y-auto min-h-screen lg:min-h-0">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            {(authStep === 'password' || authStep === 'migration') ? (
              <button 
                type="button"
                onClick={handleBackToEmail}
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4 text-sm"
                data-testid="button-back-to-email"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("changeEmail") || "Use a different email"}
              </button>
            ) : (
              <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4 text-sm" data-testid="link-go-back">
                <ArrowLeft className="h-4 w-4" />
                Go back to homepage
              </Link>
            )}
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-6">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-8 w-auto object-contain" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="auth-title">
              {(authStep === 'register' || isRegister) ? t("createAccount") : (
                <>
                  {authStep === 'email' && (t("signIn") || "Sign In")}
                  {authStep === 'password' && (welcomeMessage || t("welcomeBack"))}
                  {authStep === 'migration' && (welcomeMessage || (t("welcomeNewPlatform") || "Welcome to the new platform!"))}
                </>
              )}
            </h1>
            <p className="text-muted-foreground">
              {(authStep === 'register' || isRegister) ? t("registerSubtitle") : (
                <>
                  {authStep === 'email' && (t("enterEmailToContinue") || "Enter your email to continue")}
                  {authStep === 'password' && (t("enterPasswordToContinue") || "Enter your password to sign in")}
                  {authStep === 'migration' && (t("createNewPassword") || "Please create a new password for your account")}
                </>
              )}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/20 border-2 border-red-500/50 text-red-400 px-4 py-3 rounded-md text-sm font-medium flex items-center gap-2" data-testid="auth-error">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Migration info banner */}
          {authStep === 'migration' && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4" data-testid="migration-banner">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-500 mb-1">
                    {t("migrationPasswordRequired") || "Password Setup Required"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("migrationPasswordExplanation") || "Your account has been migrated to our new platform. For security reasons, please create a new password to continue using your account."}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                {/* Customer Type Toggle */}
                <div className="space-y-3">
                  <Label>{t("accountType")}</Label>
                  <div className="grid grid-cols-2 gap-3" data-testid="radio-customer-type">
                    <button
                      type="button"
                      onClick={() => setCustomerType("private")}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer",
                        customerType === "private"
                          ? "border-primary bg-primary/10 shadow-md scale-[1.02]"
                          : "border-muted-foreground/20 bg-muted/30 hover:border-muted-foreground/40 hover:bg-muted/50"
                      )}
                      data-testid="radio-private"
                    >
                      <div className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200",
                        customerType === "private"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted-foreground/10 text-muted-foreground"
                      )}>
                        <User className="h-6 w-6" />
                      </div>
                      <span className={cn(
                        "font-medium text-sm transition-colors duration-200",
                        customerType === "private" ? "text-primary" : "text-muted-foreground"
                      )}>
                        {t("privateCustomer")}
                      </span>
                      {customerType === "private" && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerType("business")}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer",
                        customerType === "business"
                          ? "border-primary bg-primary/10 shadow-md scale-[1.02]"
                          : "border-muted-foreground/20 bg-muted/30 hover:border-muted-foreground/40 hover:bg-muted/50"
                      )}
                      data-testid="radio-company"
                    >
                      <div className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200",
                        customerType === "business"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted-foreground/10 text-muted-foreground"
                      )}>
                        <Building2 className="h-6 w-6" />
                      </div>
                      <span className={cn(
                        "font-medium text-sm transition-colors duration-200",
                        customerType === "business" ? "text-primary" : "text-muted-foreground"
                      )}>
                        {t("company")}
                      </span>
                      {customerType === "business" && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Company fields (conditional) */}
                {customerType === "business" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">{t("companyName")} *</Label>
                      <Input 
                        id="companyName" 
                        type="text" 
                        placeholder="Your Company Ltd" 
                        required 
                        className="bg-muted/50"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        data-testid="input-company-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vatNumber">{t("vatNumber")} *</Label>
                      <div className="relative">
                        <Input 
                          id="vatNumber" 
                          type="text" 
                          placeholder="BE0123456789" 
                          required
                          className={cn(
                            "bg-muted/50 pr-10",
                            vatValid === true && "border-green-500 focus-visible:ring-green-500",
                            vatValid === false && "border-red-500 focus-visible:ring-red-500"
                          )}
                          value={vatNumber}
                          onChange={(e) => {
                            const newVat = e.target.value.replace(/[\s.,]/g, '').toUpperCase();
                            setVatNumber(newVat);
                            setVatValid(null);
                            setVatCompanyName(null);
                          }}
                          onBlur={() => vatNumber.length >= 4 && validateVat(vatNumber)}
                          data-testid="input-vat-number"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {vatValidating && (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
                          )}
                          {!vatValidating && vatValid === true && (
                            <Check className="h-4 w-4 text-green-500" />
                          )}
                          {!vatValidating && vatValid === false && (
                            <X className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                      {vatValid === true && vatCompanyName && !vatIsNonEU && (
                        <p className="text-xs text-green-500 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          {t("vatVerified") || "VAT verified"}: {vatCompanyName}
                        </p>
                      )}
                      {vatValid === true && vatIsNonEU && (
                        <p className="text-xs text-green-500 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          {t("vatNonEUAccepted") || "Non-EU VAT number accepted"}
                        </p>
                      )}
                      {vatValid === false && vatError && (
                        <p className="text-xs text-red-500">{vatError}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {t("vatHelp") || "Enter your VAT number including country code (e.g., BE0123456789)"}
                      </p>
                    </div>
                  </>
                )}

                {/* Country */}
                <div className="space-y-2">
                  <Label htmlFor="country">{t("country")} *</Label>
                  <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={countryOpen}
                        className="w-full justify-between bg-muted/50 font-normal"
                        data-testid="select-country"
                      >
                        {country ? (
                          <span className="flex items-center gap-2">
                            <img 
                              src={getFlagUrl(COUNTRIES.find(c => c.name === country)?.code || '')} 
                              alt="" 
                              className="h-4 w-6 object-cover rounded-sm"
                            />
                            {country}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{t("selectCountry")}</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchCountry")} data-testid="input-country-search" />
                        <CommandList>
                          <CommandEmpty>{t("noCountryFound")}</CommandEmpty>
                          <CommandGroup>
                            {COUNTRIES.map((c) => (
                              <CommandItem
                                key={c.code}
                                value={c.name}
                                onSelect={(currentValue) => {
                                  setCountry(currentValue === country ? "" : currentValue);
                                  setCountryOpen(false);
                                }}
                                className="flex items-center gap-2"
                                data-testid={`option-country-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                <img 
                                  src={getFlagUrl(c.code)} 
                                  alt={`${c.name} flag`} 
                                  className="h-4 w-6 object-cover rounded-sm"
                                />
                                <span className={cn(country === c.name && "font-medium")}>{c.name}</span>
                                {country === c.name && <Check className="ml-auto h-4 w-4" />}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Name fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t("firstName")} *</Label>
                    <Input 
                      id="firstName" 
                      type="text" 
                      placeholder="John" 
                      required 
                      className="bg-muted/50"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      data-testid="input-first-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t("lastName")} *</Label>
                    <Input 
                      id="lastName" 
                      type="text" 
                      placeholder="Doe" 
                      required 
                      className="bg-muted/50"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      data-testid="input-last-name"
                    />
                  </div>
                </div>

                {/* Address fields */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="street">{t("street")} *</Label>
                    <Input 
                      id="street" 
                      type="text" 
                      placeholder="Main Street" 
                      required 
                      className="bg-muted/50"
                      value={street}
                      onChange={(e) => {
                        const value = e.target.value;
                        const hasNumbers = /\d/.test(value);
                        setStreetHasNumber(hasNumbers);
                        setStreet(value.replace(/\d/g, ''));
                      }}
                      data-testid="input-street"
                    />
                    {streetHasNumber && !houseNumber && (
                      <p className="text-xs text-amber-600">{t("streetNumberWarning")}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="houseNumber">{t("houseNumber")} *</Label>
                    <Input 
                      id="houseNumber" 
                      type="text" 
                      placeholder="123" 
                      required 
                      className="bg-muted/50"
                      value={houseNumber}
                      onChange={(e) => setHouseNumber(e.target.value)}
                      data-testid="input-house-number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">{t("postalCode")} *</Label>
                    <Input 
                      id="postalCode" 
                      type="text" 
                      placeholder="12345" 
                      required 
                      className="bg-muted/50"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      data-testid="input-postal-code"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="city">{t("city")} *</Label>
                    <Input 
                      id="city" 
                      type="text" 
                      placeholder="Frankfurt" 
                      required 
                      className="bg-muted/50"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      data-testid="input-city"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("phone")} ({t("optional")})</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="+49 123 456 7890" 
                    className="bg-muted/50"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    data-testid="input-phone"
                  />
                </div>

                {/* EVC Account Number */}
                <div className="space-y-2">
                  <Label htmlFor="evcCustomerNumber">{t("evcCustomerNumber")} ({t("optional")})</Label>
                  <Input 
                    id="evcCustomerNumber" 
                    type="text" 
                    placeholder="EVC-12345" 
                    className="bg-muted/50"
                    value={evcCustomerNumber}
                    onChange={(e) => setEvcCustomerNumber(e.target.value)}
                    data-testid="input-evc-customer-number"
                  />
                  <p className="text-xs text-muted-foreground">{t("evcRegisterHint")}</p>
                </div>
              </>
            )}
            
            {/* Email - shown for all steps */}
            <div className="space-y-2">
              <Label htmlFor="email">{t("email")} *</Label>
              {(authStep === 'password' || authStep === 'migration') ? (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md border">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{email}</span>
                </div>
              ) : (
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@company.com" 
                  required 
                  className="bg-muted/50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-email"
                />
              )}
            </div>

            {/* Password - shown for password step, migration step, and registration */}
            {(authStep === 'password' || authStep === 'migration' || isRegister) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">{authStep === 'migration' ? (t("newPassword") || "New Password") : t("password")} *</Label>
                  {authStep === 'password' && (
                    <Link href="/forgot-password" className="text-sm text-primary hover:underline" data-testid="link-forgot-password">{t("forgotPassword")}</Link>
                  )}
                </div>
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
                
                {/* Password validation indicators - for registration and migration */}
                {(isRegister || authStep === 'migration') && password.length > 0 && (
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
            )}

            {/* Confirm Password - for registration and migration */}
            {(isRegister || authStep === 'migration') && (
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
            )}

            {/* Remember Me - password step only */}
            {authStep === 'password' && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  data-testid="checkbox-remember-me"
                />
                <Label 
                  htmlFor="rememberMe" 
                  className="text-sm font-normal cursor-pointer"
                >
                  {t("rememberMe")}
                </Label>
              </div>
            )}
            
            {/* Submit Button - different text based on step */}
            <Button 
              type="submit" 
              className="w-full h-11 text-base" 
              disabled={isLoading || (isRegister && !isFormValid) || (authStep === 'migration' && (!isPasswordValid || !passwordsMatch))} 
              data-testid="button-submit"
            >
              {isLoading ? (
                authStep === 'email' ? (t("checking") || "Checking...") :
                authStep === 'migration' ? (t("settingPassword") || "Setting password...") :
                isRegister ? t("creatingAccount") : t("signingIn")
              ) : (
                authStep === 'email' ? (t("continue") || "Continue") :
                authStep === 'migration' ? (t("setPasswordAndLogin") || "Set Password & Login") :
                isRegister ? t("createAccountBtn") : t("signIn")
              )}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          {/* Or divider and toggle section - hide during migration step */}
          {authStep !== 'migration' && (
            <>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <div className="text-center text-sm">
                {isRegister ? (
                  <>
                    {t("alreadyHaveAccount")}{" "}
                    <button 
                      onClick={() => { setIsRegister(false); setAuthStep('email'); resetForm(); }}
                      className="text-primary hover:underline font-medium"
                      data-testid="link-login"
                    >
                      {t("signIn")}
                    </button>
                  </>
                ) : (
                  <>
                    {t("dontHaveAccount")}{" "}
                    <button 
                      onClick={() => { setIsRegister(true); setAuthStep('register'); resetForm(); }}
                      className="text-primary hover:underline font-medium"
                      data-testid="link-register"
                    >
                      {t("registerNow")}
                    </button>
                  </>
                )}
              </div>
            </>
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
        
        <div className="absolute bottom-0 left-0 p-12 space-y-4 max-w-lg">
          <blockquote className="text-2xl font-display font-medium leading-relaxed text-white">
            "{t("testimonialQuote")}"
          </blockquote>
          <div className="flex items-center gap-4">
            <img src={tuningLogo} alt="Performance Tuning UK" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <p className="font-medium text-white">Alex M.</p>
              <p className="text-sm text-white/60">Performance Tuning UK</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
