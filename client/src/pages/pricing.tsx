import { useState, useEffect, useMemo } from "react";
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
import { trackPricingFlow } from "@/lib/analytics";
import LandingLayout from "@/components/layout/LandingLayout";
import { PageSEO, SEOHead, ProductSchema } from "@/components/SEOHead";
import { useAuth } from "@/lib/auth";
import type { TuningGroup, TuningOption, CreditPackage } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Flame, Clock, TrendingUp, Gift, Sparkles, Car, Settings, FileCheck, Rocket, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Visa, Mastercard, Paypal, Klarna, Applepay, Googlepay } from "react-pay-icons";

function FloatingCartBar({
  currentStep,
  selectedGroups,
  selectedOptions,
  selectedCreditBundle,
  subtotal,
  total,
  canProceed,
  onContinue,
  onBack,
  isProcessing,
  isVatExempt,
  t,
}: {
  currentStep: number;
  selectedGroups: TuningGroup[];
  selectedOptions: TuningOption[];
  selectedCreditBundle: CreditPackage | null;
  subtotal: number;
  total: number;
  canProceed: boolean;
  onContinue: () => void;
  onBack: () => void;
  isProcessing: boolean;
  isVatExempt: boolean;
  t: (key: any) => string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (currentStep >= 4) return null;
  
  const itemCount = selectedGroups.length + selectedOptions.length + (selectedCreditBundle ? 1 : 0);
  
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden w-full max-w-full overflow-hidden"
    >
      <div className="bg-black/95 backdrop-blur-xl border-t border-white/10 shadow-2xl shadow-black/50 w-full" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        {isExpanded && selectedGroups.length > 0 && (
          <div className="border-b border-white/10">
            <div className="p-4 space-y-3 max-h-[40vh] overflow-y-auto">
              {selectedGroups.map((group) => (
                <div key={group.id} className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{group.name}</span>
                  <span className="text-white font-medium">€{parseFloat(group.priceEuro).toFixed(2)}</span>
                </div>
              ))}
              {selectedOptions.map((opt) => (
                <div key={opt.id} className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{opt.name}</span>
                  <span className="text-white font-medium">€{parseFloat(opt.priceEuro).toFixed(2)}</span>
                </div>
              ))}
              {selectedCreditBundle && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{selectedCreditBundle.credits} Credits</span>
                  <span className="text-white font-medium">€{parseFloat(selectedCreditBundle.totalPrice).toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-white/50">
                  <span>{t("subtotal")}</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                {isVatExempt ? (
                  <div className="flex items-center justify-between text-xs text-emerald-400">
                    <span>{t("vatExempt") || "VAT Exempt"}</span>
                    <span>€0.00</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>{t("vat")} (21%)</span>
                    <span>€{(subtotal * 0.21).toFixed(2)}</span>
                  </div>
                )}
                {isVatExempt && (
                  <div className="mt-2 text-xs text-emerald-400/80 bg-emerald-500/10 rounded-md px-2 py-1.5">
                    {t("vatExemptMessage") || "VAT reversed - Valid EU VAT number"}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="p-4 flex items-center gap-3">
          {currentStep > 1 && (
            <Button
              variant="outline"
              size="icon"
              onClick={onBack}
              className="shrink-0 bg-white/5 border-white/10 text-white hover:bg-white/10"
              data-testid="button-mobile-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex-1 flex items-center justify-between min-w-0"
            data-testid="button-expand-cart"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative shrink-0">
                <ShoppingCart className="w-5 h-5 text-white/70" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-[10px] font-bold text-black flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs text-white/50 truncate">
                  {currentStep === 1 ? t("stepTuningShort") : currentStep === 2 ? t("stepOptionsShort") : t("stepCheckoutShort")}
                </p>
                <p className="font-bold text-white text-lg">€{total.toFixed(2)}</p>
              </div>
            </div>
            {selectedGroups.length > 0 && (
              <div className="shrink-0 ml-2">
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-white/50" />
                ) : (
                  <ChevronUp className="w-5 h-5 text-white/50" />
                )}
              </div>
            )}
          </button>
          
          <Button
            onClick={onContinue}
            disabled={!canProceed || isProcessing}
            className="shrink-0 gap-1.5 px-5 py-3 h-auto bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black font-bold shadow-lg shadow-yellow-500/30 disabled:opacity-50 disabled:shadow-none"
            data-testid="button-mobile-continue"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : currentStep === 3 ? (
              <>
                <CreditCard className="w-4 h-4" />
                <span>{t("wizardStepPay")}</span>
              </>
            ) : (
              <>
                <span>{t("nextStep")}</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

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

const STEP_CONFIG = [
  { id: 1, nameKey: "stepTuning", shortNameKey: "stepTuningShort", icon: Zap, descKey: "stepTuningDesc", color: "from-orange-500 to-amber-500", glowColor: "orange" },
  { id: 2, nameKey: "stepOptions", shortNameKey: "stepOptionsShort", icon: Settings, descKey: "stepOptionsDesc", color: "from-cyan-500 to-blue-500", glowColor: "cyan" },
  { id: 3, nameKey: "stepCheckout", shortNameKey: "stepCheckoutShort", icon: CreditCard, descKey: "stepCheckoutDesc", color: "from-violet-500 to-purple-500", glowColor: "violet" },
  { id: 4, nameKey: "stepComplete", shortNameKey: "stepCompleteShort", icon: Rocket, descKey: "stepCompleteDesc", color: "from-green-500 to-emerald-500", glowColor: "green" },
] as const;

export default function PricingPage() {
  const { t, language } = useI18n();
  const { user, login } = useAuth();
  const [location, setLocation] = useLocation();
  
  usePageMeta({ titleKey: "pageTitlePricing", indexable: true });
  
  const STEPS = STEP_CONFIG.map(step => ({
    id: step.id,
    name: t(step.nameKey as any),
    shortName: t(step.shortNameKey as any),
    icon: step.icon,
    description: t(step.descKey as any),
    color: step.color,
    glowColor: step.glowColor,
  }));
  
  const urlParams = new URLSearchParams(window.location.search);
  const initialStep = parseInt(urlParams.get("step") || "1");
  const returnCompanyId = urlParams.get("companyId");
  const initialVehicleType = urlParams.get("vehicleType") || "car";
  
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [vehicleType, setVehicleType] = useState(initialVehicleType);
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>([]);
  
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
  const [showPrePaymentUpsell, setShowPrePaymentUpsell] = useState(false);
  const [hasSeenUpsell, setHasSeenUpsell] = useState(false);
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
    enabled: showBundleModal || showPrePaymentUpsell,
  });

  const { data: tuningOptionMappings = [] } = useQuery<{ tuningOptionId: number; tuningGroupId: number }[]>({
    queryKey: ["/api/tuning-option-mappings"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-option-mappings");
      if (!res.ok) throw new Error("Failed to fetch tuning option mappings");
      return res.json();
    },
  });

  const filteredTuningGroups = useMemo(() => {
    return tuningGroups.filter(group => {
      if (!group.vehicleTypes || group.vehicleTypes.length === 0) {
        return true;
      }
      return group.vehicleTypes.includes(vehicleType);
    });
  }, [tuningGroups, vehicleType]);

  const sortedGroups = [...filteredTuningGroups].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedCreditPackages = [...creditPackages].sort((a, b) => a.sortOrder - b.sortOrder);

  const validOptionIds = useMemo(() => {
    if (selectedGroupIds.length === 0) return new Set<number>();
    return new Set(
      tuningOptionMappings
        .filter(m => selectedGroupIds.includes(m.tuningGroupId))
        .map(m => m.tuningOptionId)
    );
  }, [selectedGroupIds, tuningOptionMappings]);

  const filteredTuningOptions = useMemo(() => {
    if (selectedGroupIds.length === 0) return [];
    return tuningOptions.filter(opt => validOptionIds.has(opt.id));
  }, [tuningOptions, selectedGroupIds, validOptionIds]);

  const sortedOptions = [...filteredTuningOptions].sort((a, b) => a.sortOrder - b.sortOrder);

  useEffect(() => {
    setSelectedOptionIds(prev => {
      const filtered = prev.filter(optId => validOptionIds.has(optId));
      if (filtered.length === prev.length) return prev;
      return filtered;
    });
  }, [selectedGroupIds, tuningOptionMappings, validOptionIds]);

  const isOptionsStepRequired = useMemo(() => {
    return selectedGroupIds.some(groupId => {
      const group = tuningGroups.find(g => g.id === groupId);
      const name = group?.name?.toLowerCase() || '';
      return name.includes('standalone') || 
             (name.includes('truck') && name.includes('agri')) ||
             (name.includes('only') && name.includes('option'));
    });
  }, [selectedGroupIds, tuningGroups]);

  const selectedGroups = useMemo(() => {
    return tuningGroups.filter(g => selectedGroupIds.includes(g.id));
  }, [tuningGroups, selectedGroupIds]);

  const selectedOptions = useMemo(() => {
    return tuningOptions.filter(o => selectedOptionIds.includes(o.id));
  }, [tuningOptions, selectedOptionIds]);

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
            // Track successful payment completion
            trackPricingFlow({
              flowType: 'credit_purchase',
              stepName: 'complete',
              stepNumber: 4,
              action: 'complete',
              metadata: { paymentSuccess: true }
            });
          } else {
            setPaymentStatus("failed");
            // Track failed/cancelled payment
            trackPricingFlow({
              flowType: 'credit_purchase',
              stepName: 'complete',
              stepNumber: 4,
              action: 'bounce',
              metadata: { paymentFailed: true }
            });
          }
        })
        .catch(() => {
          setPaymentStatus("failed");
        });
    }
  }, [currentStep, returnCompanyId]);

  // Track pricing flow steps
  useEffect(() => {
    const stepNames = ['tuning', 'options', 'checkout', 'complete'];
    const stepName = stepNames[currentStep - 1] || 'unknown';
    
    trackPricingFlow({
      flowType: 'credit_purchase',
      stepName,
      stepNumber: currentStep,
      action: 'view',
      bundleId: selectedCreditBundle?.id,
      bundleName: selectedCreditBundle ? `${selectedCreditBundle.credits} Credits` : undefined,
      bundleCredits: selectedCreditBundle?.credits,
      bundlePrice: selectedCreditBundle ? parseFloat(selectedCreditBundle.totalPrice) : undefined,
      metadata: {
        vehicleType,
        selectedGroupIds,
        selectedOptionIds,
        total: currentStep >= 3 ? total : undefined
      }
    });
  }, [currentStep]);

  const bundlePrice = selectedCreditBundle ? parseFloat(selectedCreditBundle.totalPrice) : 0;
  const groupsTotal = selectedGroups.reduce((sum, group) => sum + parseFloat(group.priceEuro), 0);
  const optionsTotal = selectedOptions.reduce((sum, opt) => sum + parseFloat(opt.priceEuro), 0);
  const subtotal = groupsTotal + optionsTotal + bundlePrice;
  
  // Check if user is VAT exempt (valid VAT number outside Belgium)
  const isVatExempt = useMemo(() => {
    if (signedInUser && signedInUser.vatNumber && signedInUser.country) {
      return signedInUser.country !== "Belgium" && signedInUser.country !== "BE";
    }
    return false;
  }, [signedInUser]);
  
  const vatAmount = isVatExempt ? 0 : subtotal * 0.21;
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

  const canProceedStep1 = selectedGroupIds.length > 0;
  const canProceedStep2 = isOptionsStepRequired ? selectedOptionIds.length > 0 : true;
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
        throw new Error(data.message || t("invalidEmailOrPassword"));
      }
      setSignedInUser(data);
    } catch (err: any) {
      setError(err.message || t("signInFailed"));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleOptionToggle = (optionId: number) => {
    setSelectedOptionIds(prev => {
      if (prev.includes(optionId)) {
        return prev.filter(id => id !== optionId);
      }
      return [...prev, optionId];
    });
  };

  const handleGroupToggle = (groupId: number) => {
    setSelectedGroupIds(prev => {
      if (prev.includes(groupId)) {
        return prev.filter(id => id !== groupId);
      }
      return [...prev, groupId];
    });
  };

  const handleCompletePayment = async () => {
    // Show upsell modal if user hasn't selected a bundle and hasn't seen the upsell yet
    if (!selectedCreditBundle && !hasSeenUpsell) {
      setShowPrePaymentUpsell(true);
      return;
    }
    
    await proceedWithPayment();
  };

  const proceedWithPayment = async () => {
    setError("");
    setIsProcessing(true);
    
    try {
      const payload: any = {
        tuningGroupIds: selectedGroupIds,
        tuningOptionIds: selectedOptionIds,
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
        throw new Error(data.message || t("failedToCreatePayment"));
      }
      
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      setError(err.message || t("somethingWentWrong"));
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
            <h1 className="text-2xl font-bold mb-4">{t("checkingPaymentStatus")}</h1>
            <p className="text-muted-foreground">{t("pleaseWaitVerifyPayment")}</p>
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
            
            <h1 className="text-3xl font-bold mb-4">{t("paymentCancelled")}</h1>
            <p className="text-muted-foreground mb-8">
              {t("paymentNotCompleted")}
            </p>
            
            <div className="bg-muted/30 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-2">{t("wouldYouLikeTryAgain")}</p>
              <p className="text-lg font-medium">{t("canRestartCheckout")}</p>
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
              {t("tryAgainButton")}
            </Button>
            
            <div className="mt-8">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t("orReturnToHomepage")}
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
            
            <h1 className="text-3xl font-bold mb-4">{t("thankYouForOrder")}</h1>
            <p className="text-muted-foreground mb-8">
              {t("paymentSuccessful")}
            </p>
            
            <div className="bg-muted/30 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-2">{t("creditsAddedToAccount")}</p>
              <p className="text-lg font-medium">{t("canNowUploadEcu")}</p>
            </div>
            
            <Button
              size="lg"
              className="gap-2"
              onClick={() => setLocation("/files/new")}
              data-testid="button-upload-file"
            >
              <Upload className="w-5 h-5" />
              {t("uploadYourFile")}
            </Button>
            
            <div className="mt-8">
              <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t("orGoToDashboard")}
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
          <h1 className="text-2xl font-bold mb-4">{t("processingPayment")}</h1>
        </div>
      </LandingLayout>
    );
  }

  const currentPath = "/pricing";
  
  return (
    <LandingLayout>
      <PageSEO
        title="Chiptuning Pricing & Credits | Stage 1 & Stage 2 Tuning | HP Chiptuningfiles"
        description="Professional ECU chiptuning file service pricing. Buy tuning credits for Stage 1, Stage 2, DPF/EGR solutions. Starting from €40. Fast delivery, 30-day guarantee."
        currentPath={currentPath}
        currentLang={language}
        ogType="product"
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <ProductSchema
        name="Chiptuning Credits"
        description="Professional ECU tuning credits for automotive professionals. Use credits to purchase Stage 1, Stage 2, or standalone tuning options including DPF, EGR, AdBlue solutions."
        offers={{
          price: 40,
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock"
        }}
        aggregateRating={{
          ratingValue: 4.9,
          reviewCount: 2847
        }}
      />
      <div className="min-h-screen bg-zinc-900">
        {/* Compact Full-Width Stepper - Touching Header */}
        <div className="w-full bg-white/5 backdrop-blur-sm border-b border-white/10 py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              {STEPS.map((step, index) => {
                const isCompleted = currentStep > step.id;
                const isActive = currentStep === step.id;
                
                return (
                  <div 
                    key={step.id} 
                    className={cn(
                      "flex items-center",
                      isActive ? "flex-1 mx-3 sm:mx-0" : "flex-none sm:flex-1",
                      !isActive && "mr-1 sm:mr-0"
                    )} 
                    data-testid={`step-${step.id}`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3">
                      {/* Step Number/Check */}
                      <div 
                        className={cn(
                          "flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded text-sm font-bold transition-all",
                          isCompleted && "bg-green-500 text-white",
                          isActive && "bg-yellow-500 text-black",
                          !isCompleted && !isActive && "bg-transparent text-white/40"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : (
                          <span>{step.id}</span>
                        )}
                      </div>
                      
                      {/* Step Label - Only show active step text on mobile */}
                      <span 
                        className={cn(
                          "text-sm font-medium whitespace-nowrap transition-colors",
                          isCompleted && "text-gray-300",
                          isActive && "text-white",
                          !isCompleted && !isActive && "text-gray-300",
                          !isActive && "hidden sm:inline"
                        )}
                      >
                        {step.name}
                      </span>
                    </div>
                    
                    {/* Connector */}
                    {index < STEPS.length - 1 && (
                      <div className="flex-1 mx-4 hidden sm:block" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 overflow-x-hidden max-w-6xl">
        <div className="grid lg:grid-cols-3 gap-8 pb-24 lg:pb-0">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div 
                key="step-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="space-y-6"
              >
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="relative"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl blur-lg opacity-40" />
                      <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl shadow-lg">
                        <Zap className="w-6 h-6 text-black" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">{t("selectYourTuningService")}</h2>
                      <p className="text-white/60 text-sm">{t("choosePowerUpgrade")}</p>
                    </div>
                  </div>
                </motion.div>
                
                {/* Vehicle Type Selector */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="flex flex-wrap gap-2"
                >
                  {["car", "truck", "agriculture"].map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setVehicleType(type);
                        setSelectedGroupIds([]);
                      }}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                        vehicleType === type
                          ? "bg-gradient-to-r from-orange-500 to-amber-500 text-black shadow-lg shadow-orange-500/30"
                          : "bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                      data-testid={`button-vehicle-type-${type}`}
                    >
                      {type === "car" && (t("car") || "Car")}
                      {type === "truck" && (t("truck") || "Truck")}
                      {type === "agriculture" && (t("agriculture") || "Agricultural")}
                    </button>
                  ))}
                </motion.div>
                
                {groupsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-primary to-amber-500 rounded-full blur-xl opacity-30 animate-pulse" />
                      <Loader2 className="w-10 h-10 animate-spin text-primary relative" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedGroups.map((group, index) => {
                      const isSelected = selectedGroupIds.includes(group.id);
                      const gradients = [
                        { from: "from-orange-500", to: "to-amber-500", glow: "orange" },
                        { from: "from-cyan-500", to: "to-blue-500", glow: "cyan" },
                        { from: "from-violet-500", to: "to-purple-500", glow: "violet" },
                        { from: "from-emerald-500", to: "to-green-500", glow: "emerald" },
                        { from: "from-rose-500", to: "to-pink-500", glow: "rose" },
                      ];
                      const gradient = gradients[index % gradients.length];
                      
                      return (
                        <motion.div
                          key={group.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + index * 0.08, duration: 0.3 }}
                          whileHover={{ scale: 1.02, y: -2, transition: { duration: 0.2 } }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleGroupToggle(group.id)}
                          data-testid={`card-tuning-group-${group.id}`}
                          className={cn(
                            "relative cursor-pointer group",
                          )}
                        >
                          {/* Outer glow on selection */}
                          {isSelected && (
                            <motion.div 
                              className={`absolute -inset-1 bg-gradient-to-r ${gradient.from} ${gradient.to} rounded-2xl blur-lg opacity-40`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: [0.3, 0.5, 0.3] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          )}
                          
                          {/* Card */}
                          <div className={cn(
                            "relative overflow-hidden rounded-2xl transition-all duration-300",
                            "bg-gradient-to-br from-black/70 via-black/50 to-black/70",
                            "border backdrop-blur-xl",
                            isSelected 
                              ? `border-${gradient.glow}-500/50 shadow-xl shadow-${gradient.glow}-500/20` 
                              : "border-white/10 hover:border-white/20"
                          )}>
                            {/* Background gradients */}
                            <div className={cn(
                              "absolute inset-0 opacity-0 transition-opacity duration-300",
                              isSelected ? "opacity-100" : "group-hover:opacity-50"
                            )}>
                              <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-3xl opacity-20 translate-x-1/2 -translate-y-1/2`} />
                              <div className={`absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-2xl opacity-10 -translate-x-1/2 translate-y-1/2`} />
                            </div>
                            
                            {/* Shimmer effect on hover */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                              <motion.div 
                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12"
                                initial={{ x: "-100%" }}
                                whileHover={{ x: "200%" }}
                                transition={{ duration: 0.8 }}
                              />
                            </div>
                            
                            {/* Content */}
                            <div className="relative p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                              <div className="flex items-center gap-3 sm:gap-4">
                                {/* Animated selection indicator */}
                                <div className="relative">
                                  <motion.div 
                                    className={cn(
                                      "w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center transition-all duration-300",
                                      isSelected 
                                        ? `bg-gradient-to-br ${gradient.from} ${gradient.to} shadow-lg` 
                                        : "bg-white/5 border border-white/10 group-hover:border-white/20"
                                    )}
                                    animate={isSelected ? { scale: [1, 1.05, 1] } : {}}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                  >
                                    <AnimatePresence mode="wait">
                                      {isSelected ? (
                                        <motion.div
                                          key="check"
                                          initial={{ scale: 0, rotate: -180 }}
                                          animate={{ scale: 1, rotate: 0 }}
                                          exit={{ scale: 0, rotate: 180 }}
                                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                        >
                                          <Check className="w-7 h-7 text-black" />
                                        </motion.div>
                                      ) : (
                                        <motion.div
                                          key="icon"
                                          initial={{ opacity: 0 }}
                                          animate={{ opacity: 1 }}
                                          exit={{ opacity: 0 }}
                                        >
                                          <Zap className="w-6 h-6 text-white/40 group-hover:text-white/60 transition-colors" />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </motion.div>
                                  
                                  {/* Pulse ring on selection */}
                                  {isSelected && (
                                    <motion.div 
                                      className={`absolute inset-0 rounded-xl border-2 border-${gradient.glow}-500`}
                                      initial={{ scale: 1, opacity: 1 }}
                                      animate={{ scale: 1.4, opacity: 0 }}
                                      transition={{ duration: 1, repeat: Infinity }}
                                    />
                                  )}
                                </div>
                                
                                <div className="flex-1">
                                  <h3 className={cn(
                                    "font-bold text-lg transition-colors",
                                    isSelected ? "text-white" : "text-white/80 group-hover:text-white"
                                  )}>{group.name}</h3>
                                  {group.description && (
                                    <p className="text-sm text-white/50 mt-0.5 line-clamp-2">{group.description}</p>
                                  )}
                                </div>
                              </div>
                              
                              {/* Price section */}
                              <div className="text-right flex-shrink-0">
                                <div className="flex items-center justify-end gap-1.5 mb-1">
                                  <div className={cn(
                                    "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                                    isSelected 
                                      ? `bg-gradient-to-r ${gradient.from} ${gradient.to} text-black` 
                                      : "bg-white/10 text-white/60"
                                  )}>
                                    <CreditCard className="w-3 h-3" />
                                    {parseFloat(group.credits).toFixed(2)} Credits
                                  </div>
                                </div>
                                <div className={cn(
                                  "text-2xl font-bold transition-all",
                                  isSelected 
                                    ? `bg-gradient-to-r ${gradient.from} ${gradient.to} bg-clip-text text-transparent` 
                                    : "text-white"
                                )}>
                                  €{parseFloat(group.priceEuro).toFixed(2)}
                                </div>
                              </div>
                            </div>
                            
                            {/* Bottom accent line */}
                            <motion.div 
                              className={`h-1 bg-gradient-to-r ${gradient.from} ${gradient.to}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: isSelected ? 1 : 0 }}
                              transition={{ duration: 0.3 }}
                              style={{ transformOrigin: "left" }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
                
                <motion.div 
                  className="flex justify-end pt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button 
                      onClick={() => setCurrentStep(2)} 
                      disabled={!canProceedStep1}
                      className="relative gap-2 px-5 sm:px-8 py-4 sm:py-6 text-base sm:text-lg font-semibold bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black border-0 shadow-xl shadow-yellow-500/30 disabled:opacity-50 disabled:shadow-none"
                      data-testid="button-next-step-1"
                    >
                      <span>{t("continueButton")}</span>
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div 
                key="step-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="space-y-6"
              >
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="relative"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl blur-lg opacity-40" />
                      <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl shadow-lg">
                        <Sliders className="w-6 h-6 text-black" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">{t("addTuningOptions")}</h2>
                      <p className="text-white/60 text-sm">{t("selectAdditionalFeatures")}</p>
                    </div>
                  </div>
                </motion.div>
                
                {selectedGroups.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/60 to-black/40 border border-primary/30 backdrop-blur-xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-amber-500/5 to-primary/10" />
                    <div className="absolute top-0 left-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl translate-x-1/2 translate-y-1/2" />
                    
                    <div className="relative p-3 sm:p-5">
                      <div className="flex items-center justify-between gap-2 sm:gap-4 mb-3">
                        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                          <span className="text-[9px] sm:text-xs uppercase tracking-wider text-primary font-medium">{t("selectedPackage")}</span>
                          <div className="flex items-center gap-0.5 px-1 sm:px-2 py-0.5 bg-green-500/20 rounded-full">
                            <Check className="w-2 h-2 sm:w-3 sm:h-3 text-green-400" />
                            <span className="text-[9px] sm:text-xs text-green-400 font-medium">{selectedGroups.length} {t("selected")}</span>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setCurrentStep(1)}
                          className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/30 text-[10px] sm:text-sm px-1.5 sm:px-3 h-7 sm:h-9"
                          data-testid="button-change-tuning"
                        >
                          {t("changeButton")}
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {selectedGroups.map((group) => (
                          <div key={group.id} className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Zap className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="text-xs sm:text-sm font-medium text-white truncate">{group.name}</span>
                            </div>
                            <span className="text-xs sm:text-sm font-bold text-white whitespace-nowrap">{parseFloat(group.priceEuro).toFixed(2)} EUR</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {optionsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-xl opacity-30 animate-pulse" />
                      <Loader2 className="w-10 h-10 animate-spin text-cyan-500 relative" />
                    </div>
                  </div>
                ) : sortedOptions.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-center py-12 text-white/50"
                  >
                    {t("noAdditionalOptions")}
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {sortedOptions.map((option, index) => {
                      const isSelected = selectedOptionIds.includes(option.id);
                      const gradients = [
                        { from: "from-cyan-500", to: "to-blue-500", glow: "cyan" },
                        { from: "from-violet-500", to: "to-purple-500", glow: "violet" },
                        { from: "from-emerald-500", to: "to-green-500", glow: "emerald" },
                        { from: "from-rose-500", to: "to-pink-500", glow: "rose" },
                        { from: "from-orange-500", to: "to-amber-500", glow: "orange" },
                      ];
                      const gradient = gradients[index % gradients.length];
                      
                      return (
                        <motion.div
                          key={option.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 + index * 0.06, duration: 0.3 }}
                          onClick={() => handleOptionToggle(option.id)}
                          data-testid={`card-tuning-option-${option.id}`}
                          className="relative cursor-pointer group"
                        >
                          {/* Outer glow on selection */}
                          {isSelected && (
                            <motion.div 
                              className={`absolute -inset-1 bg-gradient-to-r ${gradient.from} ${gradient.to} rounded-2xl blur-lg opacity-40`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: [0.3, 0.5, 0.3] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          )}
                          
                          {/* Card */}
                          <div className={cn(
                            "relative overflow-hidden rounded-2xl transition-all duration-300",
                            "bg-gradient-to-br from-black/70 via-black/50 to-black/70",
                            "border backdrop-blur-xl",
                            isSelected 
                              ? `border-${gradient.glow}-500/50 shadow-xl shadow-${gradient.glow}-500/20` 
                              : "border-white/10 hover:border-white/20"
                          )}>
                            {/* Background gradients */}
                            <div className={cn(
                              "absolute inset-0 opacity-0 transition-opacity duration-300",
                              isSelected ? "opacity-100" : "group-hover:opacity-50"
                            )}>
                              <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-3xl opacity-20 translate-x-1/2 -translate-y-1/2`} />
                              <div className={`absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-2xl opacity-10 -translate-x-1/2 translate-y-1/2`} />
                            </div>
                            
                            {/* Shimmer effect on hover */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                              <motion.div 
                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12"
                                initial={{ x: "-100%" }}
                                whileHover={{ x: "200%" }}
                                transition={{ duration: 0.8 }}
                              />
                            </div>
                            
                            {/* Content */}
                            <div className="relative p-3 sm:p-6 flex items-center justify-between gap-2 sm:gap-4">
                              <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
                                {/* Animated checkbox indicator */}
                                <div className="relative flex-shrink-0">
                                  <motion.div 
                                    className={cn(
                                      "w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center transition-all duration-300",
                                      isSelected 
                                        ? `bg-gradient-to-br ${gradient.from} ${gradient.to} shadow-lg` 
                                        : "bg-white/5 border border-white/10 group-hover:border-white/20"
                                    )}
                                    animate={isSelected ? { scale: [1, 1.05, 1] } : {}}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                  >
                                    <AnimatePresence mode="wait">
                                      {isSelected ? (
                                        <motion.div
                                          key="check"
                                          initial={{ scale: 0, rotate: -180 }}
                                          animate={{ scale: 1, rotate: 0 }}
                                          exit={{ scale: 0, rotate: 180 }}
                                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                        >
                                          <Check className="w-4 h-4 sm:w-6 sm:h-6 text-black" />
                                        </motion.div>
                                      ) : (
                                        <motion.div
                                          key="icon"
                                          initial={{ opacity: 0 }}
                                          animate={{ opacity: 1 }}
                                          exit={{ opacity: 0 }}
                                        >
                                          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-white/40 group-hover:text-white/60 transition-colors" />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </motion.div>
                                  
                                  {/* Pulse ring on selection */}
                                  {isSelected && (
                                    <motion.div 
                                      className={`absolute inset-0 rounded-lg sm:rounded-xl border-2 border-${gradient.glow}-500`}
                                      initial={{ scale: 1, opacity: 1 }}
                                      animate={{ scale: 1.4, opacity: 0 }}
                                      transition={{ duration: 1, repeat: Infinity }}
                                    />
                                  )}
                                </div>
                                
                                <div className="min-w-0 flex-1">
                                  <h3 className={cn(
                                    "font-bold text-xs sm:text-lg transition-colors truncate",
                                    isSelected ? "text-white" : "text-white/80 group-hover:text-white"
                                  )}>{option.name}</h3>
                                  {option.description && (
                                    <p className="text-[10px] sm:text-sm text-white/50 mt-0.5 line-clamp-1 sm:line-clamp-2">{option.description}</p>
                                  )}
                                </div>
                              </div>
                              
                              {/* Price section */}
                              <div className="text-right flex-shrink-0 pl-1">
                                <div className="flex items-center justify-end gap-1.5 mb-1">
                                  <div className={cn(
                                    "flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium",
                                    isSelected 
                                      ? `bg-gradient-to-r ${gradient.from} ${gradient.to} text-black` 
                                      : "bg-white/10 text-white/60"
                                  )}>
                                    <CreditCard className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                    {parseFloat(option.credits).toFixed(2)} Credits
                                  </div>
                                </div>
                                <div className={cn(
                                  "text-sm sm:text-2xl font-bold transition-all whitespace-nowrap",
                                  isSelected 
                                    ? `bg-gradient-to-r ${gradient.from} ${gradient.to} bg-clip-text text-transparent` 
                                    : "text-white"
                                )}>
                                  +€{parseFloat(option.priceEuro).toFixed(0)}
                                </div>
                              </div>
                            </div>
                            
                            {/* Bottom accent line */}
                            <motion.div 
                              className={`h-1 bg-gradient-to-r ${gradient.from} ${gradient.to}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: isSelected ? 1 : 0 }}
                              transition={{ duration: 0.3 }}
                              style={{ transformOrigin: "left" }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                <motion.div 
                  className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0 pt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="order-2 sm:order-1"
                  >
                    <Button 
                      variant="outline" 
                      onClick={() => setCurrentStep(1)}
                      className="w-full sm:w-auto gap-2 px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base border-white/20 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/30 backdrop-blur-sm"
                      data-testid="button-back-step-2"
                    >
                      <ArrowLeft className="w-5 h-5" /> {t("backButton")}
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="order-1 sm:order-2"
                  >
                    <Button 
                      onClick={() => setCurrentStep(3)} 
                      disabled={!canProceedStep2}
                      className="w-full sm:w-auto relative gap-2 px-5 sm:px-8 py-4 sm:py-6 text-base sm:text-lg font-semibold bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black border-0 shadow-xl shadow-yellow-500/30 disabled:opacity-50 disabled:shadow-none"
                      data-testid="button-next-step-2"
                    >
                      <span>{t("continueButton")}</span>
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div 
                key="step-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="space-y-6"
              >
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="relative"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl blur-lg opacity-40" />
                      <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl shadow-lg">
                        <CreditCard className="w-6 h-6 text-black" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">{t("completeYourOrder")}</h2>
                      <p className="text-white/60 text-sm">{t("enterDetailsToFinish")}</p>
                    </div>
                  </div>
                </motion.div>

                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-500/20 via-red-500/10 to-red-500/20 border border-red-500/30 backdrop-blur-xl px-4 py-3"
                    >
                      <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                      <p className="relative text-sm text-red-400">{error}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div 
                  className="space-y-5"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.4 }}
                >
                  <motion.div 
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-white/10 backdrop-blur-xl p-5"
                    whileHover={{ borderColor: "rgba(255,255,255,0.2)" }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                    
                    <div className="relative space-y-3">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                          <User className="w-4 h-4 text-violet-400" />
                        </div>
                        <span className="text-sm font-medium text-white/80">{t("accountDetails")}</span>
                      </div>
                      
                      <Label htmlFor="email" className="text-white/70">{t("emailAddress")} *</Label>
                      <div className="relative">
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
                          className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-violet-500/50 focus:ring-violet-500/20"
                          data-testid="input-email"
                        />
                        {checkingEmail && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                          </div>
                        )}
                      </div>
                      {checkingEmail && (
                        <p className="text-sm text-violet-400/80 flex items-center gap-2">
                          {t("checkingAccount")}
                        </p>
                      )}
                    </div>
                  </motion.div>

                  {emailExists === true && !signedInUser && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-cyan-500/30 backdrop-blur-xl p-5"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
                      
                      <div className="relative space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                            <User className="w-5 h-5 text-black" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">{t("welcomeBackExclaim")}</p>
                            <p className="text-sm text-white/60">{t("enterPasswordToSignIn")}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-white/70">{t("password")} *</Label>
                          <div className="relative">
                            <Input
                              id="password"
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-cyan-500/50 focus:ring-cyan-500/20 pr-10"
                              data-testid="input-password"
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        
                        <Link href="/forgot-password" className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                          {t("forgotPassword")}
                        </Link>
                        
                        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                          <Button
                            onClick={handleSignIn}
                            disabled={!password || isSigningIn}
                            className="w-full gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-black font-semibold shadow-lg shadow-cyan-500/30 disabled:opacity-50 disabled:shadow-none"
                            data-testid="button-sign-in"
                          >
                            {isSigningIn ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                {t("signingIn")}
                              </>
                            ) : (
                              t("signIn")
                            )}
                          </Button>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}

                  {emailExists === true && signedInUser && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-emerald-500/30 backdrop-blur-xl p-5"
                    >
                      <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl blur-lg opacity-20" />
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                      
                      <div className="relative space-y-4">
                        <div className="flex items-center gap-3">
                          <motion.div 
                            className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-lg shadow-emerald-500/30"
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <CheckCircle2 className="w-6 h-6 text-black" />
                          </motion.div>
                          <div>
                            <p className="font-bold text-white text-lg">{t("signedInSuccessfully")}</p>
                            <p className="text-sm text-emerald-400/80">{t("yourAccountIsReady")}</p>
                          </div>
                        </div>
                        
                        <div className="grid gap-3 bg-white/5 rounded-xl p-3 sm:p-4 border border-white/5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("name")}</span>
                              <p className="font-medium text-white">{signedInUser.firstName} {signedInUser.lastName}</p>
                            </div>
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("email")}</span>
                              <p className="font-medium text-white truncate">{signedInUser.email}</p>
                            </div>
                          </div>
                          {signedInUser.name && (
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("company")}</span>
                              <p className="font-medium text-white">{signedInUser.name}</p>
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("country")}</span>
                              <p className="font-medium text-white">{signedInUser.country || "-"}</p>
                            </div>
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("city")}</span>
                              <p className="font-medium text-white">{signedInUser.city || "-"}</p>
                            </div>
                          </div>
                          {signedInUser.vatNumber && (
                            <div>
                              <span className="text-xs uppercase tracking-wider text-white/40">{t("vatNumber")}</span>
                              <p className="font-medium text-white">{signedInUser.vatNumber}</p>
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
                          className="text-white/50 hover:text-white/80 hover:bg-white/5"
                        >
                          {t("signInWithDifferentAccount")}
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {emailExists === false && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5"
                    >
                      <motion.div 
                        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-white/10 backdrop-blur-xl p-5"
                        whileHover={{ borderColor: "rgba(255,255,255,0.2)" }}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-amber-500/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                        
                        <div className="relative space-y-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-orange-400" />
                            </div>
                            <span className="text-sm font-medium text-white/80">{t("accountType")}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <motion.button
                              type="button"
                              onClick={() => setCustomerType("private")}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className={cn(
                                "relative flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all overflow-hidden",
                                customerType === "private"
                                  ? "border-orange-500/50 bg-gradient-to-br from-orange-500/10 to-amber-500/10"
                                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                              )}
                              data-testid="radio-private"
                            >
                              {customerType === "private" && (
                                <motion.div 
                                  className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-amber-500/20"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                />
                              )}
                              <div className={cn(
                                "relative w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                                customerType === "private" 
                                  ? "bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg shadow-orange-500/30" 
                                  : "bg-white/10"
                              )}>
                                <User className={cn(
                                  "w-6 h-6 transition-colors",
                                  customerType === "private" ? "text-black" : "text-white/60"
                                )} />
                              </div>
                              <span className={cn(
                                "font-semibold text-sm relative",
                                customerType === "private" ? "text-white" : "text-white/70"
                              )}>{t("privateCustomer")}</span>
                              {customerType === "private" && (
                                <motion.div 
                                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                >
                                  <Check className="h-3.5 w-3.5 text-black" />
                                </motion.div>
                              )}
                            </motion.button>
                            
                            <motion.button
                              type="button"
                              onClick={() => setCustomerType("business")}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className={cn(
                                "relative flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all overflow-hidden",
                                customerType === "business"
                                  ? "border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-purple-500/10"
                                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                              )}
                              data-testid="radio-business"
                            >
                              {customerType === "business" && (
                                <motion.div 
                                  className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-500/20"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                />
                              )}
                              <div className={cn(
                                "relative w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                                customerType === "business" 
                                  ? "bg-gradient-to-br from-violet-500 to-purple-500 shadow-lg shadow-violet-500/30" 
                                  : "bg-white/10"
                              )}>
                                <Building2 className={cn(
                                  "w-6 h-6 transition-colors",
                                  customerType === "business" ? "text-black" : "text-white/60"
                                )} />
                              </div>
                              <span className={cn(
                                "font-semibold text-sm relative",
                                customerType === "business" ? "text-white" : "text-white/70"
                              )}>Company</span>
                              {customerType === "business" && (
                                <motion.div 
                                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                >
                                  <Check className="h-3.5 w-3.5 text-black" />
                                </motion.div>
                              )}
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div 
                        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-white/10 backdrop-blur-xl p-5"
                        whileHover={{ borderColor: "rgba(255,255,255,0.2)" }}
                      >
                        <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                        
                        <div className="relative space-y-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
                              <ClipboardList className="w-4 h-4 text-cyan-400" />
                            </div>
                            <span className="text-sm font-medium text-white/80">{t("personalInformation")}</span>
                          </div>

                      <div className="space-y-2">
                        <Label htmlFor="country" className="text-white/70">{t("country")} *</Label>
                        <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20"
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
                              ) : <span className="text-white/40">{t("selectCountryPlaceholder")}</span>}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-white/40" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                            <Command>
                              <CommandInput placeholder={t("searchCountry")} />
                              <CommandList>
                                <CommandEmpty>{t("noCountryFound")}</CommandEmpty>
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
                            <Label htmlFor="vatNumber" className="text-white/70">{t("vatNumber")} *</Label>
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
                                  "bg-white/5 border-white/10 text-white placeholder:text-white/30 pr-10",
                                  vatValid === true && "border-emerald-500/50",
                                  vatValid === false && "border-red-500/50"
                                )}
                                data-testid="input-vat-number"
                              />
                              {vatValidating && (
                                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-violet-400" />
                              )}
                              {vatValid === true && !vatValidating && (
                                <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                              )}
                              {vatValid === false && !vatValidating && (
                                <X className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="companyName" className="text-white/70">{t("companyName")} *</Label>
                            <Input
                              id="companyName"
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                              data-testid="input-company-name"
                            />
                          </div>
                        </>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName" className="text-white/70">{t("firstName")} *</Label>
                          <Input
                            id="firstName"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-first-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName" className="text-white/70">{t("lastName")} *</Label>
                          <Input
                            id="lastName"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-last-name"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div className="sm:col-span-2 space-y-2">
                          <Label htmlFor="street" className="text-white/70">{t("street")} *</Label>
                          <Input
                            id="street"
                            value={street}
                            onChange={(e) => setStreet(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-street"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="houseNumber" className="text-white/70">{t("houseNumber")}</Label>
                          <Input
                            id="houseNumber"
                            value={houseNumber}
                            onChange={(e) => setHouseNumber(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-house-number"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="postalCode" className="text-white/70">{t("postalCode")} *</Label>
                          <Input
                            id="postalCode"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-postal-code"
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-2">
                          <Label htmlFor="city" className="text-white/70">{t("city")} *</Label>
                          <Input
                            id="city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-city"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-white/70">{t("phone")}</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+32 123 456 789"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-phone"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="evcCustomerNumber" className="text-white/70">{t("evcCustomerNumber")}</Label>
                          <Input
                            id="evcCustomerNumber"
                            placeholder={t("optional")}
                            value={evcCustomerNumber}
                            onChange={(e) => setEvcCustomerNumber(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                            data-testid="input-evc-customer-number"
                          />
                        </div>
                      </div>
                        </div>
                      </motion.div>

                      <motion.div 
                        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/70 via-black/50 to-black/70 border border-white/10 backdrop-blur-xl p-5"
                        whileHover={{ borderColor: "rgba(255,255,255,0.2)" }}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                        
                        <div className="relative space-y-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                              <Eye className="w-4 h-4 text-emerald-400" />
                            </div>
                            <span className="text-sm font-medium text-white/80">{t("securitySection")}</span>
                          </div>

                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-white/70">{t("password")} *</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30 pr-10"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <span className={cn(
                            "text-xs px-2.5 py-1 rounded-full transition-all",
                            hasUppercase ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/40 border border-white/10"
                          )}>{t("uppercaseReq")}</span>
                          <span className={cn(
                            "text-xs px-2.5 py-1 rounded-full transition-all",
                            hasNumber ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/40 border border-white/10"
                          )}>{t("numberReq")}</span>
                          <span className={cn(
                            "text-xs px-2.5 py-1 rounded-full transition-all",
                            hasSpecialChar ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/40 border border-white/10"
                          )}>{t("specialCharReq")}</span>
                          <span className={cn(
                            "text-xs px-2.5 py-1 rounded-full transition-all",
                            password.length >= 8 ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/40 border border-white/10"
                          )}>{t("minCharsReq")}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="text-white/70">{t("confirmPassword")} *</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={cn(
                            "bg-white/5 border-white/10 text-white placeholder:text-white/30",
                            confirmPassword.length > 0 && (passwordsMatch ? "border-emerald-500/50" : "border-red-500/50")
                          )}
                          data-testid="input-confirm-password"
                        />
                      </div>

                      <div className="flex items-center space-x-3 pt-2">
                        <Checkbox
                          id="newsletter"
                          checked={newsletter}
                          onCheckedChange={(checked) => setNewsletter(checked === true)}
                          className="border-white/20 data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-violet-500 data-[state=checked]:to-purple-500 data-[state=checked]:border-violet-500"
                        />
                        <Label htmlFor="newsletter" className="text-sm font-normal text-white/70">
                          {t("subscribeNewsletter")}
                        </Label>
                      </div>

                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="terms"
                          checked={termsAccepted}
                          onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                          data-testid="checkbox-terms"
                          className="border-white/20 data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-violet-500 data-[state=checked]:to-purple-500 data-[state=checked]:border-violet-500 mt-0.5"
                        />
                        <Label htmlFor="terms" className="text-sm font-normal text-white/70">
                          {t("iAgreeToTerms")} <a href="/terms" className="text-violet-400 hover:text-violet-300 transition-colors" target="_blank">{t("termsAndConditionsLink")}</a> {t("andText")} <a href="/privacy" className="text-violet-400 hover:text-violet-300 transition-colors" target="_blank">{t("privacyPolicyLink")}</a> *
                        </Label>
                      </div>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </motion.div>

                <motion.div 
                  className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0 pt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="order-2 sm:order-1"
                  >
                    <Button 
                      variant="outline" 
                      onClick={() => setCurrentStep(2)}
                      className="w-full sm:w-auto gap-2 px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base border-white/20 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/30 backdrop-blur-sm"
                      data-testid="button-back-step-3"
                    >
                      <ArrowLeft className="w-5 h-5" /> {t("backButton")}
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="order-1 sm:order-2"
                  >
                    <Button 
                      onClick={handleCompletePayment} 
                      disabled={!canProceedStep3 || isProcessing}
                      className="w-full sm:w-auto relative gap-2 px-5 sm:px-8 py-4 sm:py-6 text-base sm:text-lg font-semibold bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black border-0 shadow-xl shadow-yellow-500/30 disabled:opacity-50 disabled:shadow-none"
                      data-testid="button-complete-payment"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          {t("processingPayment")}
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          {t("completePayment")}
                        </>
                      )}
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          <div className="hidden lg:block lg:col-span-1">
            <motion.div 
              className="lg:sticky lg:top-8"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-black/80 via-black/60 to-black/80 backdrop-blur-xl border border-white/10 overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/20 via-amber-500/10 to-transparent rounded-bl-full blur-xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-violet-500/15 to-transparent rounded-tr-full blur-xl" />
                
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-500/30 flex items-center justify-center">
                      <ShoppingCart className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-white">{t("orderSummary")}</h3>
                      <p className="text-xs text-white/50">{t("yourSelectedServices")}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                      {selectedGroups.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/20"
                        >
                          <div className="space-y-3">
                            {selectedGroups.map((group) => (
                              <div key={group.id} className="flex justify-between items-start">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                                    <Zap className="w-4 h-4 text-black" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-white">{group.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                                        {parseFloat(group.credits).toFixed(2)} Credits
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <p className="font-bold text-white text-lg">{parseFloat(group.priceEuro).toFixed(2)} <span className="text-sm text-white/50">EUR</span></p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {selectedOptions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-2"
                        >
                          {selectedOptions.map((option, index) => (
                            <motion.div 
                              key={option.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              transition={{ delay: index * 0.05 }}
                              className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-500/30 transition-all"
                            >
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <Settings className="w-3.5 h-3.5 text-cyan-400" />
                                  <div>
                                    <p className="text-sm text-white">{option.name}</p>
                                    <p className="text-[10px] text-white/40">{parseFloat(option.credits).toFixed(2)} Credits</p>
                                  </div>
                                </div>
                                <p className="text-sm font-medium text-cyan-400">+{parseFloat(option.priceEuro).toFixed(2)} EUR</p>
                              </div>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}

                      {selectedCreditBundle && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-green-500/5 border border-emerald-500/30"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex items-start gap-2">
                              <div className="w-6 h-6 rounded-md bg-emerald-500/20 flex items-center justify-center">
                                <Gift className="w-3.5 h-3.5 text-emerald-400" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-emerald-400">{t("creditBundle")}</p>
                                <p className="text-[10px] text-white/50">{selectedCreditBundle.credits} {t("extraCredits")}</p>
                                {selectedCreditBundle.discountPercent > 0 && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-block mt-1">
                                    {t("save")} {selectedCreditBundle.discountPercent}%
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-emerald-400">+{parseFloat(selectedCreditBundle.totalPrice).toFixed(2)} EUR</p>
                              <motion.button 
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setSelectedCreditBundle(null)}
                                className="w-5 h-5 rounded-full bg-white/10 hover:bg-red-500/20 text-white/50 hover:text-red-400 flex items-center justify-center transition-all"
                                data-testid="button-remove-bundle"
                              >
                                <X className="w-3 h-3" />
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {selectedGroups.length === 0 && selectedOptions.length === 0 && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-8 text-center"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3">
                          <ShoppingCart className="w-8 h-8 text-white/20" />
                        </div>
                        <p className="text-sm text-white/40">{t("noItemsSelected")}</p>
                        <p className="text-xs text-white/25 mt-1">{t("selectTuningToStart")}</p>
                      </motion.div>
                    )}

                    {(selectedGroups.length > 0 || selectedOptions.length > 0) && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="pt-4 mt-2 border-t border-white/10"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-white/50">{t("subtotal")}</span>
                            <motion.span 
                              key={subtotal}
                              initial={{ scale: 1.1, color: "#f97316" }}
                              animate={{ scale: 1, color: "#ffffff" }}
                              className="text-white font-medium"
                            >
                              {subtotal.toFixed(2)} EUR
                            </motion.span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-white/40">{t("vatPercent")}</span>
                            <span className="text-white/60">{vatAmount.toFixed(2)} EUR</span>
                          </div>
                          <div className="pt-3 mt-3 border-t border-dashed border-white/20">
                            <div className="flex justify-between items-center">
                              <span className="text-white font-semibold">{t("totalAmount")}</span>
                              <motion.div
                                key={total}
                                initial={{ scale: 1.1 }}
                                animate={{ scale: 1 }}
                                className="text-right"
                              >
                                <span className="text-2xl font-bold bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                                  {total.toFixed(2)}
                                </span>
                                <span className="text-sm text-white/50 ml-1">EUR</span>
                              </motion.div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                    
                    {selectedGroups.length > 0 && currentStep < 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setCurrentStep(currentStep + 1)}
                          className={cn(
                            "relative w-full mt-4 py-3.5 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 overflow-hidden transition-all",
                            "bg-gradient-to-r from-yellow-500 to-amber-500 text-black shadow-xl shadow-yellow-500/30",
                            "hover:shadow-yellow-500/40 hover:from-yellow-400 hover:to-amber-400",
                            "disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
                          )}
                          disabled={currentStep === 2 && !canProceedStep2}
                          data-testid="button-continue-sidebar"
                        >
                          <span>{currentStep === 1 ? t("continueToOptions") : t("continueToCheckout")}</span>
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              {(currentStep === 1 || currentStep === 2) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-4 p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent border border-cyan-500/20 backdrop-blur-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
                      <Info className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-cyan-400 mb-1">{t("vatNotice")}</p>
                      <p className="text-xs text-white/50 leading-relaxed">
                        {t("vatNoticeDescription")}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="mt-4 p-5 rounded-xl bg-gradient-to-br from-emerald-500/15 via-green-500/10 to-amber-500/10 border-2 border-emerald-500/40 backdrop-blur-sm relative overflow-hidden shadow-lg shadow-emerald-500/10"
              >
                {/* Animated glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent animate-pulse" />
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-400/30 to-transparent rounded-bl-full blur-2xl animate-pulse" />
                <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-gradient-to-tr from-amber-500/25 to-transparent rounded-tr-full blur-xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/30 to-green-500/30 border border-emerald-400/50 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-emerald-300" />
                      </div>
                      <h4 className="font-bold text-white whitespace-nowrap">{t("bundleAndSave")}</h4>
                    </div>
                    <motion.span 
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold shadow-md flex-shrink-0"
                    >
                      {t("upToOff")}
                    </motion.span>
                  </div>
                  <p className="text-xs text-white/60 mb-4 leading-relaxed">
                    {t("bundleAndSaveDescription")}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowBundleModal(true)}
                    className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/25"
                    data-testid="button-view-bundles"
                  >
                    <Gift className="w-4 h-4" />
                    {selectedCreditBundle ? t("changeBundleButton") : t("viewCreditBundles")}
                  </motion.button>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-4 p-5 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-blue-400" />
                  </div>
                  <h4 className="font-semibold text-white">{t("securePayment")}</h4>
                </div>
                
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <div className="h-6 px-1.5 bg-[#005498] rounded flex items-center justify-center">
                    <span className="text-white text-[8px] font-bold">Bancontact</span>
                  </div>
                  <div className="h-6 px-1.5 bg-[#CC0066] rounded flex items-center justify-center">
                    <span className="text-white text-[9px] font-bold">iDEAL</span>
                  </div>
                  <Visa style={{ width: 40, height: 24 }} />
                  <Mastercard style={{ width: 40, height: 24 }} />
                  <Klarna style={{ width: 40, height: 24 }} />
                  <Paypal style={{ width: 40, height: 24 }} />
                  <Applepay style={{ width: 40, height: 24 }} />
                  <Googlepay style={{ width: 40, height: 24 }} />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-xs text-white/70">{t("uspFastDelivery")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-xs text-white/70">{t("uspMoneyBack")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-xs text-white/70">{t("uspWhatsappSupport")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-xs text-white/70">{t("uspSecureSSL")}</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      <Dialog open={showBundleModal} onOpenChange={setShowBundleModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              {t("addExtraCreditsAndSave")}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="flex items-center justify-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <Clock className="w-4 h-4 text-amber-500" />
              <p className="text-sm text-amber-600 font-medium">
                {t("limitedTimeOfferBundle")}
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
                        {t("mostPopularLabel")}
                      </div>
                    )}
                    
                    {pkg.discountPercent > 0 && (
                      <div className="absolute -top-3 right-4 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                        {pkg.discountPercent}% {t("discountOff")}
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
                              <Badge variant="outline" className="text-xs">{t("starter")}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            €{pkg.pricePerCredit}{t("perCreditPrice")}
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
                            {t("youSaveAmount")} €{(parseFloat(pkg.totalPrice) / (1 - pkg.discountPercent / 100) - parseFloat(pkg.totalPrice)).toFixed(2)}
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
                <p className="text-muted-foreground">{t("loadingCreditBundles")}</p>
              </div>
            )}

            <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-muted-foreground">
                <p className="text-blue-500 font-medium mb-1">{t("whyAddExtraCredits")}</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>{t("creditsNeverExpire")}</li>
                  <li>{t("betterBulkPricing")}</li>
                  <li>{t("skipCheckoutFuture")}</li>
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
                {t("skipForNow")}
              </Button>
              <Button 
                className="flex-1 gap-2 bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold"
                onClick={() => setShowBundleModal(false)}
                disabled={!selectedCreditBundle}
                data-testid="button-add-bundle"
              >
                <Gift className="w-4 h-4" />
                {selectedCreditBundle 
                  ? `${t("addCreditsButton")} ${selectedCreditBundle.credits}` 
                  : t("selectABundle")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pre-Payment Upsell Modal with FOMO */}
      <Dialog open={showPrePaymentUpsell} onOpenChange={(open) => {
        setShowPrePaymentUpsell(open);
        if (!open) setHasSeenUpsell(true);
      }}>
        <DialogContent className="max-w-lg p-0 overflow-hidden border-0 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
          {/* Header with urgency */}
          <div className="relative p-6 pb-4 bg-gradient-to-r from-red-500/20 via-orange-500/10 to-yellow-500/20 border-b border-orange-500/20">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-orange-500/5 to-yellow-500/5 animate-pulse" />
            <div className="relative">
              <div className="flex items-center justify-center gap-2 mb-3">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/30"
                >
                  <Clock className="w-5 h-5 text-white" />
                </motion.div>
              </div>
              <h2 className="text-xl font-bold text-center text-white mb-1">
                {t("waitBeforeYouGo")}
              </h2>
              <p className="text-center text-orange-300 text-sm font-medium">
                {t("exclusiveOfferJustForYou")}
              </p>
            </div>
          </div>

          {/* Main content */}
          <div className="p-6 space-y-4">
            {/* Urgency banner */}
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-xl"
            >
              <Flame className="w-4 h-4 text-red-400" />
              <span className="text-sm font-bold text-red-300">
                {t("limitedTimeOffer")}
              </span>
              <span className="text-xs text-white/60">|</span>
              <span className="text-sm text-orange-300">
                {t("onlyAvailableNow")}
              </span>
            </motion.div>

            {/* Bundle options */}
            <div className="space-y-3">
              {sortedCreditPackages.slice(0, 3).map((pkg, index) => {
                const isSelected = selectedCreditBundle?.id === pkg.id;
                const originalPrice = (parseFloat(pkg.totalPrice) / (1 - pkg.discountPercent / 100));
                
                return (
                  <motion.div 
                    key={pkg.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      "relative p-4 rounded-xl border-2 transition-all cursor-pointer",
                      isSelected 
                        ? "border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/20" 
                        : "border-white/10 hover:border-emerald-500/50 bg-white/5",
                      pkg.isPopular && "ring-2 ring-orange-500/50"
                    )}
                    onClick={() => setSelectedCreditBundle(isSelected ? null : pkg)}
                    data-testid={`upsell-bundle-${pkg.id}`}
                  >
                    {pkg.isPopular && (
                      <motion.div 
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold rounded-full shadow-lg"
                      >
                        <Star className="w-3 h-3" />
                        {t("bestValue")}
                      </motion.div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center",
                          pkg.isPopular 
                            ? "bg-gradient-to-br from-orange-500 to-amber-500" 
                            : "bg-gradient-to-br from-emerald-500/20 to-green-500/20"
                        )}>
                          <Gift className={cn(
                            "w-6 h-6",
                            pkg.isPopular ? "text-white" : "text-emerald-400"
                          )} />
                        </div>
                        <div>
                          <p className="font-bold text-white text-lg">{pkg.credits} Credits</p>
                          <p className="text-xs text-emerald-400">
                            €{pkg.pricePerCredit} {t("perCredit")}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        {pkg.discountPercent > 0 && (
                          <p className="text-xs text-white/40 line-through">
                            €{originalPrice.toFixed(2)}
                          </p>
                        )}
                        <p className="font-bold text-xl text-emerald-400">€{parseFloat(pkg.totalPrice).toFixed(2)}</p>
                        {pkg.discountPercent > 0 && (
                          <span className="inline-block px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">
                            -{pkg.discountPercent}%
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center"
                      >
                        <Check className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Benefits reminder */}
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-blue-300">{t("bundleBenefits")}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-white/60">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-emerald-400" />
                  {t("creditsNeverExpire")}
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-emerald-400" />
                  {t("betterBulkPricing")}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setShowPrePaymentUpsell(false);
                  setHasSeenUpsell(true);
                  proceedWithPayment();
                }}
                disabled={!selectedCreditBundle || isProcessing}
                className={cn(
                  "w-full py-3.5 px-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all",
                  selectedCreditBundle
                    ? "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white shadow-lg shadow-emerald-500/30"
                    : "bg-white/10 text-white/50 cursor-not-allowed"
                )}
                data-testid="button-accept-upsell"
              >
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Gift className="w-5 h-5" />
                    {selectedCreditBundle 
                      ? `${t("addAndPay")} €${(parseFloat(selectedCreditBundle.totalPrice) + total).toFixed(2)}`
                      : t("selectABundleFirst")}
                  </>
                )}
              </motion.button>
              
              <button
                onClick={() => {
                  setShowPrePaymentUpsell(false);
                  setHasSeenUpsell(true);
                  proceedWithPayment();
                }}
                disabled={isProcessing}
                className="w-full py-2.5 text-sm text-white/50 hover:text-white/70 transition-colors"
                data-testid="button-decline-upsell"
              >
                {t("noThanksJustPay")} €{total.toFixed(2)}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <FloatingCartBar
        currentStep={currentStep}
        selectedGroups={selectedGroups}
        selectedOptions={selectedOptions}
        selectedCreditBundle={selectedCreditBundle}
        subtotal={subtotal}
        total={total}
        canProceed={currentStep === 1 ? canProceedStep1 : currentStep === 2 ? canProceedStep2 : canProceedStep3}
        onContinue={() => {
          if (currentStep === 3) {
            handleCompletePayment();
          } else {
            setCurrentStep(currentStep + 1);
          }
        }}
        onBack={() => setCurrentStep(currentStep - 1)}
        isProcessing={isProcessing}
        isVatExempt={isVatExempt}
        t={t}
      />
      </div>
    </LandingLayout>
  );
}
