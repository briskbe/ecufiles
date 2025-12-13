import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Check, 
  ChevronRight, 
  ArrowLeft, 
  Loader2, 
  ShoppingCart, 
  CreditCard,
  CheckCircle2,
  Upload,
  User,
  Building2,
  ChevronsUpDown,
  Eye,
  EyeOff,
  X,
  Info,
  Zap,
  Sliders,
  ClipboardList
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import LandingLayout from "@/components/layout/LandingLayout";
import { useAuth } from "@/lib/auth";
import type { TuningGroup, TuningOption, CreditPackage } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Flame, Clock, TrendingUp, Gift, Sparkles } from "lucide-react";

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

const STEPS = [
  { id: 1, name: "Tuning", icon: Zap },
  { id: 2, name: "Tuning Options", icon: Sliders },
  { id: 3, name: "Order", icon: ClipboardList },
  { id: 4, name: "Upload File", icon: Upload },
];

export default function PricingPage() {
  const { t } = useI18n();
  const { user, login } = useAuth();
  const [location, setLocation] = useLocation();
  
  usePageMeta({ titleKey: "pageTitlePricing", indexable: true });
  
  const urlParams = new URLSearchParams(window.location.search);
  const initialStep = parseInt(urlParams.get("step") || "1");
  const returnCompanyId = urlParams.get("companyId");
  
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [selectedTuningGroup, setSelectedTuningGroup] = useState<TuningGroup | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<TuningOption[]>([]);
  
  const [email, setEmail] = useState("");
  const [emailExists, setEmailExists] = useState<boolean | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [customerType, setCustomerType] = useState<"private" | "business">("private");
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [street, setStreet] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [evcCustomerNumber, setEvcCustomerNumber] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  
  const [vatValidating, setVatValidating] = useState(false);
  const [vatValid, setVatValid] = useState<boolean | null>(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signedInUser, setSignedInUser] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState<"checking" | "success" | "failed" | null>(null);
  
  const [showBundleModal, setShowBundleModal] = useState(false);
  const [selectedCreditBundle, setSelectedCreditBundle] = useState<CreditPackage | null>(null);

  const { data: tuningGroups = [], isLoading: groupsLoading } = useQuery<TuningGroup[]>({
    queryKey: ["/api/tuning-groups"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-groups");
      if (!res.ok) throw new Error("Failed to fetch tuning groups");
      return res.json();
    },
  });

  const { data: tuningOptions = [], isLoading: optionsLoading } = useQuery<TuningOption[]>({
    queryKey: ["/api/tuning-options"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-options");
      if (!res.ok) throw new Error("Failed to fetch tuning options");
      return res.json();
    },
  });

  const { data: creditPackages = [] } = useQuery<CreditPackage[]>({
    queryKey: ["/api/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/credit-packages");
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return res.json();
    },
    enabled: showBundleModal,
  });

  const sortedGroups = [...tuningGroups].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedOptions = [...tuningOptions].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedCreditPackages = [...creditPackages].sort((a, b) => a.sortOrder - b.sortOrder);

  useEffect(() => {
    if (currentStep === 4 && returnCompanyId) {
      setPaymentStatus("checking");
      fetch(`/api/shopping/check-payment-status?companyId=${returnCompanyId}`, {
        credentials: "include",
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setPaymentStatus("success");
          } else {
            setPaymentStatus("failed");
          }
        })
        .catch(() => {
          setPaymentStatus("failed");
        });
    }
  }, [currentStep, returnCompanyId]);

  const bundlePrice = selectedCreditBundle ? parseFloat(selectedCreditBundle.totalPrice) : 0;
  const subtotal = (selectedTuningGroup ? parseFloat(selectedTuningGroup.priceEuro) : 0) + 
    selectedOptions.reduce((sum, opt) => sum + parseFloat(opt.priceEuro), 0) + bundlePrice;
  const vatAmount = subtotal * 0.21;
  const total = subtotal + vatAmount;

  const checkEmail = async () => {
    if (!email || !email.includes("@")) return;
    setCheckingEmail(true);
    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
      });
      const data = await res.json();
      setEmailExists(data.exists);
    } catch (err) {
      console.error("Email check failed:", err);
    } finally {
      setCheckingEmail(false);
    }
  };

  const validateVat = async (vat: string) => {
    if (vat.length < 4) {
      setVatValid(null);
      return;
    }
    setVatValidating(true);
    try {
      const response = await fetch('/api/validate-vat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vatNumber: vat }),
      });
      const data = await response.json();
      setVatValid(data.valid);
      if (data.valid && data.name) {
        setCompanyName(data.name);
      }
      if (data.parsedAddress) {
        if (data.parsedAddress.street) setStreet(data.parsedAddress.street);
        if (data.parsedAddress.houseNumber) setHouseNumber(data.parsedAddress.houseNumber);
        if (data.parsedAddress.postalCode) setPostalCode(data.parsedAddress.postalCode);
        if (data.parsedAddress.city) setCity(data.parsedAddress.city);
      }
      if (data.countryCode) {
        const countryMatch = COUNTRIES.find(c => c.code === data.countryCode);
        if (countryMatch) setCountry(countryMatch.name);
      }
    } catch (error) {
      setVatValid(null);
    } finally {
      setVatValidating(false);
    }
  };

  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const isPasswordValid = hasNumber && hasSpecialChar && hasUppercase && password.length >= 8;

  const canProceedStep1 = selectedTuningGroup !== null;
  const isStandaloneOptions = selectedTuningGroup?.name?.toLowerCase().includes("standalone");
  const canProceedStep2 = isStandaloneOptions ? selectedOptions.length > 0 : true;
  const canProceedStep3 = emailExists === true 
    ? (signedInUser !== null) 
    : (email.length > 0 && isPasswordValid && passwordsMatch && firstName.length > 0 && lastName.length > 0 && country.length > 0 && street.length > 0 && postalCode.length > 0 && city.length > 0 && termsAccepted && (customerType === "private" || (companyName.length > 0 && vatValid === true)));

  const handleSignIn = async () => {
    setError("");
    setIsSigningIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Invalid email or password");
      }
      setSignedInUser(data);
    } catch (err: any) {
      setError(err.message || "Sign in failed");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleOptionToggle = (option: TuningOption) => {
    setSelectedOptions(prev => {
      const exists = prev.find(o => o.id === option.id);
      if (exists) {
        return prev.filter(o => o.id !== option.id);
      }
      return [...prev, option];
    });
  };

  const handleCompletePayment = async () => {
    setError("");
    setIsProcessing(true);
    
    try {
      const payload: any = {
        tuningGroupId: selectedTuningGroup?.id,
        tuningOptionIds: selectedOptions.map(o => o.id),
        creditPackageId: selectedCreditBundle?.id || null,
      };
      
      if (emailExists === true && signedInUser) {
        // User is already signed in via session, no need to send loginData
      } else if (emailExists === false) {
        payload.isNewUser = true;
        payload.registrationData = {
          customerType,
          name: customerType === "business" ? companyName : undefined,
          vatNumber: customerType === "business" ? vatNumber : undefined,
          email: email.toLowerCase().trim(),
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
        };
      }
      
      const res = await fetch("/api/shopping/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Failed to create payment");
      }
      
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsProcessing(false);
    }
  };

  if (currentStep === 4) {
    if (paymentStatus === null || paymentStatus === "checking") {
      return (
        <LandingLayout>
          <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-8" />
            <h1 className="text-2xl font-bold mb-4">Checking payment status...</h1>
            <p className="text-muted-foreground">Please wait while we verify your payment.</p>
          </div>
        </LandingLayout>
      );
    }

    if (paymentStatus === "failed") {
      return (
        <LandingLayout>
          <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
            <div className="bg-red-500/10 border border-red-500/20 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-8">
              <X className="w-12 h-12 text-red-500" />
            </div>
            
            <h1 className="text-3xl font-bold mb-4">Payment Cancelled</h1>
            <p className="text-muted-foreground mb-8">
              Your payment was not completed. No charges have been made to your account.
            </p>
            
            <div className="bg-muted/30 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-2">Would you like to try again?</p>
              <p className="text-lg font-medium">You can restart the checkout process below.</p>
            </div>
            
            <Button
              size="lg"
              className="gap-2"
              onClick={() => {
                setCurrentStep(1);
                setPaymentStatus(null);
                setLocation("/pricing");
              }}
              data-testid="button-try-again"
            >
              <ArrowLeft className="w-5 h-5" />
              Try Again
            </Button>
            
            <div className="mt-8">
              <Link href="/">
                <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Or return to homepage
                </a>
              </Link>
            </div>
          </div>
        </LandingLayout>
      );
    }

    if (paymentStatus === "success") {
      return (
        <LandingLayout>
          <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
            <div className="bg-green-500/10 border border-green-500/20 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-8">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
            
            <h1 className="text-3xl font-bold mb-4">Thank you for your order!</h1>
            <p className="text-muted-foreground mb-8">
              Your payment was successful. You will receive a confirmation email shortly.
            </p>
            
            <div className="bg-muted/30 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-2">Your credits have been added to your account</p>
              <p className="text-lg font-medium">You can now upload your ECU file to get started!</p>
            </div>
            
            <Button
              size="lg"
              className="gap-2"
              onClick={() => setLocation("/files/new")}
              data-testid="button-upload-file"
            >
              <Upload className="w-5 h-5" />
              Upload your file
            </Button>
            
            <div className="mt-8">
              <Link href="/dashboard">
                <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Or go to your dashboard
                </a>
              </Link>
            </div>
          </div>
        </LandingLayout>
      );
    }

    return (
      <LandingLayout>
        <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-8" />
          <h1 className="text-2xl font-bold mb-4">Processing...</h1>
        </div>
      </LandingLayout>
    );
  }

  return (
    <LandingLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Premium Stepper */}
        <div className="relative mb-16">
          {/* Background glow effect */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full max-w-3xl h-24 bg-gradient-to-r from-transparent via-primary/10 to-transparent blur-3xl" />
          </div>
          
          <div className="relative flex items-center justify-center">
            <div className="flex items-center gap-0 sm:gap-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-black/50">
              {STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isCompleted = currentStep > step.id;
                const isActive = currentStep === step.id;
                const isPending = currentStep < step.id;
                
                return (
                  <div key={step.id} className="flex items-center" data-testid={`step-${step.id}`}>
                    {/* Step Item */}
                    <div className={cn(
                      "relative flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl transition-all duration-500",
                      isActive && "bg-gradient-to-r from-primary/20 to-amber-500/20 border border-primary/30",
                      isCompleted && "bg-white/5",
                      isPending && "opacity-50"
                    )}>
                      {/* Glow effect for active step */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/20 to-amber-500/20 blur-xl animate-pulse" />
                      )}
                      
                      {/* Step Circle with Icon */}
                      <div className={cn(
                        "relative flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all duration-500",
                        isActive && "bg-gradient-to-br from-primary to-amber-500 shadow-lg shadow-primary/50",
                        isCompleted && "bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30",
                        isPending && "bg-white/10 border border-white/20"
                      )}>
                        {/* Animated ring for active */}
                        {isActive && (
                          <>
                            <div className="absolute inset-0 rounded-full border-2 border-primary/50 animate-ping" />
                            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-primary to-amber-500 opacity-30 blur-sm animate-pulse" />
                          </>
                        )}
                        
                        {/* Icon or Check */}
                        {isCompleted ? (
                          <Check className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        ) : (
                          <StepIcon className={cn(
                            "w-5 h-5 sm:w-6 sm:h-6 transition-colors",
                            isActive ? "text-black" : "text-white/60"
                          )} />
                        )}
                      </div>
                      
                      {/* Step Text */}
                      <div className="hidden sm:block">
                        <div className={cn(
                          "text-xs uppercase tracking-wider mb-0.5 transition-colors",
                          isActive ? "text-primary" : isCompleted ? "text-green-400" : "text-white/40"
                        )}>
                          Step {step.id}
                        </div>
                        <div className={cn(
                          "text-sm font-semibold transition-colors whitespace-nowrap",
                          isActive ? "text-white" : isCompleted ? "text-white/80" : "text-white/50"
                        )}>
                          {step.name}
                        </div>
                      </div>
                    </div>
                    
                    {/* Connector Line */}
                    {index < STEPS.length - 1 && (
                      <div className="relative w-6 sm:w-12 h-1 mx-1 sm:mx-2">
                        {/* Background line */}
                        <div className="absolute inset-0 bg-white/10 rounded-full" />
                        {/* Progress line */}
                        <div 
                          className={cn(
                            "absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out",
                            isCompleted 
                              ? "w-full bg-gradient-to-r from-green-500 to-emerald-500 shadow-sm shadow-green-500/50" 
                              : isActive 
                                ? "w-1/2 bg-gradient-to-r from-primary to-amber-500/50"
                                : "w-0"
                          )}
                        />
                        {/* Glow dot at progress end */}
                        {(isCompleted || isActive) && (
                          <div 
                            className={cn(
                              "absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full transition-all duration-700",
                              isCompleted 
                                ? "right-0 bg-green-400 shadow-lg shadow-green-500/50" 
                                : "left-1/2 bg-primary shadow-lg shadow-primary/50 animate-pulse"
                            )}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Mobile step indicator */}
          <div className="sm:hidden mt-4 text-center">
            <span className="text-primary font-semibold">{STEPS[currentStep - 1]?.name}</span>
            <span className="text-white/40 ml-2">({currentStep} of {STEPS.length})</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Select Your Tuning Service</h2>
                  <p className="text-muted-foreground">Choose the tuning type that suits your needs</p>
                </div>
                
                {groupsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedGroups.map((group) => (
                      <Card 
                        key={group.id}
                        className={cn(
                          "cursor-pointer transition-all hover:shadow-md",
                          selectedTuningGroup?.id === group.id && "ring-2 ring-primary"
                        )}
                        onClick={() => setSelectedTuningGroup(group)}
                        data-testid={`card-tuning-group-${group.id}`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                                selectedTuningGroup?.id === group.id 
                                  ? "border-primary bg-primary" 
                                  : "border-muted-foreground/40"
                              )}>
                                {selectedTuningGroup?.id === group.id && (
                                  <Check className="w-4 h-4 text-primary-foreground" />
                                )}
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg">{group.name}</h3>
                                {group.description && (
                                  <p className="text-sm text-muted-foreground">{group.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold">{parseFloat(group.credits).toFixed(0)} Credits</div>
                              <div className="text-xl font-bold text-primary">{parseFloat(group.priceEuro).toFixed(2)} EUR</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={() => setCurrentStep(2)} 
                    disabled={!canProceedStep1}
                    className="gap-2"
                    data-testid="button-next-step-1"
                  >
                    Continue <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Add Tuning Options</h2>
                  <p className="text-muted-foreground">Select additional options for your tuning (optional)</p>
                </div>
                
                {selectedTuningGroup && (
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/60 to-black/40 border border-primary/30 backdrop-blur-xl">
                    {/* Background glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-amber-500/5 to-primary/10" />
                    <div className="absolute top-0 left-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl translate-x-1/2 translate-y-1/2" />
                    
                    <div className="relative p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {/* Animated icon container */}
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary to-amber-500 rounded-xl blur-lg opacity-50 animate-pulse" />
                          <div className="relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary to-amber-500 rounded-xl shadow-lg shadow-primary/30">
                            <Zap className="w-7 h-7 text-black" />
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs uppercase tracking-wider text-primary font-medium">Selected Package</span>
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-green-500/20 rounded-full">
                              <Check className="w-3 h-3 text-green-400" />
                              <span className="text-xs text-green-400 font-medium">Active</span>
                            </div>
                          </div>
                          <h3 className="text-lg font-bold text-white">{selectedTuningGroup.name}</h3>
                          {selectedTuningGroup.description && (
                            <p className="text-sm text-white/60 mt-0.5">{selectedTuningGroup.description}</p>
                          )}
                        </div>
                      </div>
                      
                      {/* Price and Credits */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1.5 text-sm text-amber-400/80 mb-0.5">
                            <CreditCard className="w-4 h-4" />
                            <span className="font-semibold">{parseFloat(selectedTuningGroup.credits).toFixed(0)} Credits</span>
                          </div>
                          <div className="text-2xl font-bold bg-gradient-to-r from-primary to-amber-400 bg-clip-text text-transparent">
                            {parseFloat(selectedTuningGroup.priceEuro).toFixed(2)} EUR
                          </div>
                        </div>
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setCurrentStep(1)}
                          className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/30"
                          data-testid="button-change-tuning"
                        >
                          Change
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {optionsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : sortedOptions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No additional options available
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedOptions.map((option) => {
                      const isSelected = selectedOptions.some(o => o.id === option.id);
                      return (
                        <Card 
                          key={option.id}
                          className={cn(
                            "cursor-pointer transition-all hover:shadow-md",
                            isSelected && "ring-2 ring-primary"
                          )}
                          onClick={() => handleOptionToggle(option)}
                          data-testid={`card-tuning-option-${option.id}`}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <Checkbox 
                                  checked={isSelected}
                                  className="w-5 h-5"
                                />
                                <div>
                                  <h3 className="font-semibold">{option.name}</h3>
                                  {option.description && (
                                    <p className="text-sm text-muted-foreground">{option.description}</p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">{parseFloat(option.credits).toFixed(0)} Credits</div>
                                <div className="font-bold text-primary">+{parseFloat(option.priceEuro).toFixed(2)} EUR</div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                <div className="flex justify-between pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep(1)}
                    className="gap-2"
                    data-testid="button-back-step-2"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button 
                    onClick={() => setCurrentStep(3)} 
                    className="gap-2"
                    data-testid="button-next-step-2"
                    disabled={!canProceedStep2}
                  >
                    Continue <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Complete Your Order</h2>
                  <p className="text-muted-foreground">Enter your details to proceed with payment</p>
                </div>

                {error && (
                  <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailExists(null);
                      }}
                      onBlur={checkEmail}
                      className="bg-muted/50"
                      data-testid="input-email"
                    />
                    {checkingEmail && (
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Checking...
                      </p>
                    )}
                  </div>

                  {emailExists === true && !signedInUser && (
                    <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm">Welcome back! Enter your password to sign in.</p>
                      <div className="space-y-2">
                        <Label htmlFor="password">Password *</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-muted/50 pr-10"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <Link href="/forgot-password">
                        <a className="text-sm text-primary hover:underline">Forgot password?</a>
                      </Link>
                      <Button
                        onClick={handleSignIn}
                        disabled={!password || isSigningIn}
                        className="w-full gap-2"
                        data-testid="button-sign-in"
                      >
                        {isSigningIn ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          "Sign In"
                        )}
                      </Button>
                    </div>
                  )}

                  {emailExists === true && signedInUser && (
                    <div className="space-y-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <div className="flex items-center gap-2 text-green-500">
                        <CheckCircle2 className="w-5 h-5" />
                        <p className="font-medium">Signed in successfully!</p>
                      </div>
                      <div className="grid gap-3 text-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-muted-foreground">Name:</span>
                            <p className="font-medium">{signedInUser.firstName} {signedInUser.lastName}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Email:</span>
                            <p className="font-medium">{signedInUser.email}</p>
                          </div>
                        </div>
                        {signedInUser.name && (
                          <div>
                            <span className="text-muted-foreground">Company:</span>
                            <p className="font-medium">{signedInUser.name}</p>
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-muted-foreground">Country:</span>
                            <p className="font-medium">{signedInUser.country || "-"}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">City:</span>
                            <p className="font-medium">{signedInUser.city || "-"}</p>
                          </div>
                        </div>
                        {signedInUser.vatNumber && (
                          <div>
                            <span className="text-muted-foreground">VAT Number:</span>
                            <p className="font-medium">{signedInUser.vatNumber}</p>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSignedInUser(null);
                          setPassword("");
                        }}
                        className="text-muted-foreground"
                      >
                        Sign in with different account
                      </Button>
                    </div>
                  )}

                  {emailExists === false && (
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <Label>Account Type</Label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setCustomerType("private")}
                            className={cn(
                              "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                              customerType === "private"
                                ? "border-primary bg-primary/10"
                                : "border-muted-foreground/20 hover:border-muted-foreground/40"
                            )}
                            data-testid="radio-private"
                          >
                            <User className={cn(
                              "w-8 h-8",
                              customerType === "private" ? "text-primary" : "text-muted-foreground"
                            )} />
                            <span className="font-medium text-sm">Private</span>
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
                              "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                              customerType === "business"
                                ? "border-primary bg-primary/10"
                                : "border-muted-foreground/20 hover:border-muted-foreground/40"
                            )}
                            data-testid="radio-business"
                          >
                            <Building2 className={cn(
                              "w-8 h-8",
                              customerType === "business" ? "text-primary" : "text-muted-foreground"
                            )} />
                            <span className="font-medium text-sm">Company</span>
                            {customerType === "business" && (
                              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <Check className="h-3 w-3 text-primary-foreground" />
                              </div>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="country">Country *</Label>
                        <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between bg-muted/50"
                              data-testid="select-country"
                            >
                              {country ? (
                                <span className="flex items-center gap-2">
                                  <img 
                                    src={getFlagUrl(COUNTRIES.find(c => c.name === country)?.code || "")} 
                                    alt="" 
                                    className="w-5 h-4 object-cover rounded-sm"
                                  />
                                  {country}
                                </span>
                              ) : "Select country..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                            <Command>
                              <CommandInput placeholder="Search country..." />
                              <CommandList>
                                <CommandEmpty>No country found.</CommandEmpty>
                                <CommandGroup>
                                  {COUNTRIES.map((c) => (
                                    <CommandItem
                                      key={c.code}
                                      value={c.name}
                                      onSelect={() => {
                                        setCountry(c.name);
                                        setCountryOpen(false);
                                      }}
                                    >
                                      <img 
                                        src={getFlagUrl(c.code)} 
                                        alt="" 
                                        className="w-5 h-4 object-cover rounded-sm mr-2"
                                      />
                                      {c.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {customerType === "business" && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="vatNumber">VAT Number *</Label>
                            <div className="relative">
                              <Input
                                id="vatNumber"
                                placeholder="BE0123456789"
                                value={vatNumber}
                                onChange={(e) => {
                                  const newVat = e.target.value.replace(/[\s.,]/g, '').toUpperCase();
                                  setVatNumber(newVat);
                                  setVatValid(null);
                                }}
                                onBlur={() => vatNumber.length >= 4 && validateVat(vatNumber)}
                                className={cn(
                                  "bg-muted/50 pr-10",
                                  vatValid === true && "border-green-500",
                                  vatValid === false && "border-red-500"
                                )}
                                data-testid="input-vat-number"
                              />
                              {vatValidating && (
                                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                              )}
                              {vatValid === true && !vatValidating && (
                                <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                              )}
                              {vatValid === false && !vatValidating && (
                                <X className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="companyName">Company Name *</Label>
                            <Input
                              id="companyName"
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              className="bg-muted/50"
                              data-testid="input-company-name"
                            />
                          </div>
                        </>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name *</Label>
                          <Input
                            id="firstName"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-first-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name *</Label>
                          <Input
                            id="lastName"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-last-name"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="street">Street *</Label>
                          <Input
                            id="street"
                            value={street}
                            onChange={(e) => setStreet(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-street"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="houseNumber">Number</Label>
                          <Input
                            id="houseNumber"
                            value={houseNumber}
                            onChange={(e) => setHouseNumber(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-house-number"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="postalCode">Postal Code *</Label>
                          <Input
                            id="postalCode"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-postal-code"
                          />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-city"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+32 123 456 789"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-phone"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="evcCustomerNumber">EVC Customer Number</Label>
                          <Input
                            id="evcCustomerNumber"
                            placeholder="Optional"
                            value={evcCustomerNumber}
                            onChange={(e) => setEvcCustomerNumber(e.target.value)}
                            className="bg-muted/50"
                            data-testid="input-evc-customer-number"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">Password *</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-muted/50 pr-10"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className={cn(
                            "text-xs px-2 py-1 rounded",
                            hasUppercase ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"
                          )}>Uppercase</span>
                          <span className={cn(
                            "text-xs px-2 py-1 rounded",
                            hasNumber ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"
                          )}>Number</span>
                          <span className={cn(
                            "text-xs px-2 py-1 rounded",
                            hasSpecialChar ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"
                          )}>Special character</span>
                          <span className={cn(
                            "text-xs px-2 py-1 rounded",
                            password.length >= 8 ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"
                          )}>8+ characters</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm Password *</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={cn(
                            "bg-muted/50",
                            confirmPassword.length > 0 && (passwordsMatch ? "border-green-500" : "border-red-500")
                          )}
                          data-testid="input-confirm-password"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="newsletter"
                          checked={newsletter}
                          onCheckedChange={(checked) => setNewsletter(checked === true)}
                        />
                        <Label htmlFor="newsletter" className="text-sm font-normal">
                          Subscribe to newsletter for updates and offers
                        </Label>
                      </div>

                      <div className="flex items-start space-x-2">
                        <Checkbox
                          id="terms"
                          checked={termsAccepted}
                          onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                          data-testid="checkbox-terms"
                        />
                        <Label htmlFor="terms" className="text-sm font-normal">
                          I agree to the <a href="/terms" className="text-primary hover:underline" target="_blank">Terms & Conditions</a> and <a href="/privacy" className="text-primary hover:underline" target="_blank">Privacy Policy</a> *
                        </Label>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep(2)}
                    className="gap-2"
                    data-testid="button-back-step-3"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button 
                    onClick={handleCompletePayment} 
                    disabled={!canProceedStep3 || isProcessing}
                    className="gap-2"
                    data-testid="button-complete-payment"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Complete Payment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <Card className="border-2">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <ShoppingCart className="w-5 h-5" />
                    <h3 className="font-semibold text-lg">Order Summary</h3>
                  </div>

                  <div className="space-y-4">
                    {selectedTuningGroup && (
                      <div className="flex justify-between items-start pb-4 border-b">
                        <div>
                          <p className="font-medium">{selectedTuningGroup.name}</p>
                          <p className="text-sm text-muted-foreground">{parseFloat(selectedTuningGroup.credits).toFixed(0)} Credits</p>
                        </div>
                        <p className="font-semibold">{parseFloat(selectedTuningGroup.priceEuro).toFixed(2)} EUR</p>
                      </div>
                    )}

                    {selectedOptions.length > 0 && (
                      <div className="space-y-2 pb-4 border-b">
                        {selectedOptions.map((option) => (
                          <div key={option.id} className="flex justify-between items-start">
                            <div>
                              <p className="text-sm">{option.name}</p>
                              <p className="text-xs text-muted-foreground">{parseFloat(option.credits).toFixed(0)} Credits</p>
                            </div>
                            <p className="text-sm font-medium">+{parseFloat(option.priceEuro).toFixed(2)} EUR</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedCreditBundle && (
                      <div className="pb-4 border-b">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-2">
                            <Gift className="w-4 h-4 text-green-500 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium text-green-500">Credit Bundle</p>
                              <p className="text-xs text-muted-foreground">{selectedCreditBundle.credits} Extra Credits</p>
                              {selectedCreditBundle.discountPercent > 0 && (
                                <p className="text-xs text-green-500">Save {selectedCreditBundle.discountPercent}%</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-green-500">+{parseFloat(selectedCreditBundle.totalPrice).toFixed(2)} EUR</p>
                            <button 
                              onClick={() => setSelectedCreditBundle(null)}
                              className="text-muted-foreground hover:text-foreground"
                              data-testid="button-remove-bundle"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {!selectedTuningGroup && selectedOptions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No items selected
                      </p>
                    )}

                    {(selectedTuningGroup || selectedOptions.length > 0) && (
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal</span>
                          <span>{subtotal.toFixed(2)} EUR</span>
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>VAT (21%)</span>
                          <span>{vatAmount.toFixed(2)} EUR</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold pt-2 border-t">
                          <span>Total</span>
                          <span className="text-primary">{total.toFixed(2)} EUR</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Continue button in sidebar */}
                    {selectedTuningGroup && currentStep < 3 && (
                      <Button 
                        onClick={() => setCurrentStep(currentStep + 1)}
                        className="w-full mt-4 gap-2 bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold shadow-lg shadow-primary/30"
                        data-testid="button-continue-sidebar"
                        disabled={currentStep === 2 && !canProceedStep2}
                      >
                        Continue to {currentStep === 1 ? "Options" : "Checkout"} <ChevronRight className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {(currentStep === 1 || currentStep === 2) && (
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    <span className="text-blue-500 font-medium">VAT Notice:</span> If you provide a valid VAT number during checkout, VAT will be deducted from your order (reverse charge).
                  </p>
                </div>
              )}

              <div className="mt-6 p-4 bg-gradient-to-br from-primary/10 via-amber-500/10 to-green-500/10 border border-primary/20 rounded-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-primary/20 to-transparent rounded-bl-full" />
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h4 className="font-semibold text-sm">Bundle & Save</h4>
                  <Badge variant="secondary" className="text-[10px] bg-green-500/20 text-green-500 border-green-500/30">
                    Up to 20% OFF
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Add extra credits to your order and save! The more you buy, the more you save.
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full gap-2 border-primary/30 hover:bg-primary/10 hover:border-primary/50"
                  onClick={() => setShowBundleModal(true)}
                  data-testid="button-view-bundles"
                >
                  <Gift className="w-4 h-4" />
                  {selectedCreditBundle ? "Change Bundle" : "View Credit Bundles"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showBundleModal} onOpenChange={setShowBundleModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              Add Extra Credits & Save
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="flex items-center justify-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <Clock className="w-4 h-4 text-amber-500" />
              <p className="text-sm text-amber-600 font-medium">
                Limited time offer! Add credits now and save up to 20%
              </p>
            </div>

            <div className="grid gap-4">
              {sortedCreditPackages.map((pkg, index) => {
                const isSelected = selectedCreditBundle?.id === pkg.id;
                const regularPrice = pkg.credits * 1.5;
                const savings = regularPrice - parseFloat(pkg.totalPrice);
                
                return (
                  <div 
                    key={pkg.id}
                    className={cn(
                      "relative p-4 rounded-xl border-2 transition-all cursor-pointer hover:border-primary/50",
                      isSelected ? "border-primary bg-primary/5" : "border-border",
                      pkg.isPopular && "ring-2 ring-green-500/30"
                    )}
                    onClick={() => setSelectedCreditBundle(isSelected ? null : pkg)}
                    data-testid={`bundle-option-${pkg.id}`}
                  >
                    {pkg.isPopular && (
                      <div className="absolute -top-3 left-4 flex items-center gap-1 px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded-full">
                        <Flame className="w-3 h-3" />
                        MOST POPULAR
                      </div>
                    )}
                    
                    {pkg.discountPercent > 0 && (
                      <div className="absolute -top-3 right-4 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                        {pkg.discountPercent}% OFF
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center",
                          pkg.isPopular ? "bg-green-500/20" : "bg-muted"
                        )}>
                          <TrendingUp className={cn(
                            "w-6 h-6",
                            pkg.isPopular ? "text-green-500" : "text-muted-foreground"
                          )} />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-lg">{pkg.credits} Credits</p>
                            {index === 0 && (
                              <Badge variant="outline" className="text-xs">Starter</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            €{pkg.pricePerCredit}/credit
                            {pkg.discountPercent > 0 && (
                              <span className="ml-2 line-through text-xs">
                                €{(parseFloat(pkg.totalPrice) / (1 - pkg.discountPercent / 100) / pkg.credits).toFixed(2)}/credit
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-xl text-primary">€{parseFloat(pkg.totalPrice).toFixed(2)}</p>
                        {pkg.discountPercent > 0 && (
                          <p className="text-xs text-green-500 font-medium">
                            You save €{(parseFloat(pkg.totalPrice) / (1 - pkg.discountPercent / 100) - parseFloat(pkg.totalPrice)).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && (
                      <div className="absolute top-1/2 right-4 -translate-y-1/2">
                        <Check className="w-6 h-6 text-primary" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {sortedCreditPackages.length === 0 && (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading credit bundles...</p>
              </div>
            )}

            <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-muted-foreground">
                <p className="text-blue-500 font-medium mb-1">Why add extra credits?</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Credits never expire - use them anytime</li>
                  <li>Get better value with bulk pricing</li>
                  <li>Skip checkout for future orders</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowBundleModal(false)}
                data-testid="button-skip-bundle"
              >
                Skip for now
              </Button>
              <Button 
                className="flex-1 gap-2 bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold"
                onClick={() => setShowBundleModal(false)}
                disabled={!selectedCreditBundle}
                data-testid="button-add-bundle"
              >
                <Gift className="w-4 h-4" />
                {selectedCreditBundle 
                  ? `Add ${selectedCreditBundle.credits} Credits` 
                  : "Select a Bundle"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </LandingLayout>
  );
}
