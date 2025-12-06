import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { ArrowRight, Check, X, ChevronsUpDown } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import generatedImage from "@assets/generated_images/dark_abstract_automotive_carbon_fiber_background_with_neon_accents.png";
import logoUrl from '@assets/logoo_1765022925784.png';

const EUROPEAN_COUNTRIES = [
  { name: "Germany", code: "DE" },
  { name: "Netherlands", code: "NL" },
  { name: "Belgium", code: "BE" },
  { name: "France", code: "FR" },
  { name: "Austria", code: "AT" },
  { name: "Switzerland", code: "CH" },
  { name: "Poland", code: "PL" },
  { name: "Czech Republic", code: "CZ" },
  { name: "Italy", code: "IT" },
  { name: "Spain", code: "ES" },
  { name: "Portugal", code: "PT" },
  { name: "United Kingdom", code: "GB" },
  { name: "Ireland", code: "IE" },
  { name: "Denmark", code: "DK" },
  { name: "Sweden", code: "SE" },
  { name: "Norway", code: "NO" },
  { name: "Finland", code: "FI" },
  { name: "Luxembourg", code: "LU" },
  { name: "Greece", code: "GR" },
  { name: "Hungary", code: "HU" },
  { name: "Romania", code: "RO" },
  { name: "Bulgaria", code: "BG" },
  { name: "Croatia", code: "HR" },
  { name: "Slovakia", code: "SK" },
  { name: "Slovenia", code: "SI" },
];

function getFlagUrl(code: string) {
  return `https://flagcdn.com/24x18/${code.toLowerCase()}.png`;
}

export default function AuthPage() {
  const { login, register, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Registration fields
  const [customerType, setCustomerType] = useState<"private" | "company">("private");
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [street, setStreet] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);

  // Password validation
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const isPasswordValid = hasNumber && hasSpecialChar && hasUppercase;
  const isCountrySelected = country.length > 0;
  const isCompanyValid = customerType === "private" || (customerType === "company" && companyName.length > 0);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (isRegister) {
        if (!isPasswordValid) {
          throw new Error("Password does not meet requirements");
        }
        if (!passwordsMatch) {
          throw new Error("Passwords do not match");
        }
        await register({
          customerType,
          name: customerType === "company" ? companyName : undefined,
          vatNumber: customerType === "company" ? vatNumber : undefined,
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
        });
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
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
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-6">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-12 w-auto object-contain" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="auth-title">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-muted-foreground">
              {isRegister 
                ? "Register to access our file service" 
                : "Enter your credentials to access your dashboard"}
            </p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm" data-testid="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                {/* Customer Type Toggle */}
                <div className="space-y-3">
                  <Label>Account Type</Label>
                  <RadioGroup
                    value={customerType}
                    onValueChange={(value) => setCustomerType(value as "private" | "company")}
                    className="flex gap-4"
                    data-testid="radio-customer-type"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="private" id="private" data-testid="radio-private" />
                      <Label htmlFor="private" className="cursor-pointer">Private Customer</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="company" id="company" data-testid="radio-company" />
                      <Label htmlFor="company" className="cursor-pointer">Company</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Company fields (conditional) */}
                {customerType === "company" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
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
                      <Label htmlFor="vatNumber">VAT Number</Label>
                      <Input 
                        id="vatNumber" 
                        type="text" 
                        placeholder="DE123456789" 
                        className="bg-muted/50"
                        value={vatNumber}
                        onChange={(e) => setVatNumber(e.target.value)}
                        data-testid="input-vat-number"
                      />
                    </div>
                  </>
                )}

                {/* Country */}
                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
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
                              src={getFlagUrl(EUROPEAN_COUNTRIES.find(c => c.name === country)?.code || '')} 
                              alt="" 
                              className="h-4 w-6 object-cover rounded-sm"
                            />
                            {country}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Select your country</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search country..." data-testid="input-country-search" />
                        <CommandList>
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandGroup>
                            {EUROPEAN_COUNTRIES.map((c) => (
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
                    <Label htmlFor="firstName">First Name *</Label>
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
                    <Label htmlFor="lastName">Last Name *</Label>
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
                    <Label htmlFor="street">Street *</Label>
                    <Input 
                      id="street" 
                      type="text" 
                      placeholder="Main Street" 
                      required 
                      className="bg-muted/50"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      data-testid="input-street"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="houseNumber">House No. *</Label>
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
                    <Label htmlFor="postalCode">Postal Code *</Label>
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
                    <Label htmlFor="city">City *</Label>
                    <Input 
                      id="city" 
                      type="text" 
                      placeholder="Berlin" 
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
                  <Label htmlFor="phone">Phone (optional)</Label>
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
              </>
            )}
            
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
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
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password *</Label>
                {!isRegister && (
                  <a href="#" className="text-sm text-primary hover:underline">Forgot password?</a>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                className="bg-muted/50"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
              />
              
              {/* Password validation indicators */}
              {isRegister && password.length > 0 && (
                <div className="space-y-1 text-sm mt-2">
                  <div className="flex items-center gap-2" data-testid="validation-number">
                    {hasNumber ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-red-500" />
                    )}
                    <span className={hasNumber ? "text-green-500" : "text-muted-foreground"}>
                      At least 1 number
                    </span>
                  </div>
                  <div className="flex items-center gap-2" data-testid="validation-special">
                    {hasSpecialChar ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-red-500" />
                    )}
                    <span className={hasSpecialChar ? "text-green-500" : "text-muted-foreground"}>
                      At least 1 special character
                    </span>
                  </div>
                  <div className="flex items-center gap-2" data-testid="validation-uppercase">
                    {hasUppercase ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-red-500" />
                    )}
                    <span className={hasUppercase ? "text-green-500" : "text-muted-foreground"}>
                      At least 1 uppercase letter
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password (registration only) */}
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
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
                      Passwords match
                    </span>
                  </div>
                )}
              </div>
            )}
            
            <Button 
              type="submit" 
              className="w-full h-11 text-base" 
              disabled={isLoading || (isRegister && !isFormValid)} 
              data-testid="button-submit"
            >
              {isLoading ? (isRegister ? "Creating account..." : "Signing in...") : (isRegister ? "Create account" : "Sign in")}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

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
                Already have an account?{" "}
                <button 
                  onClick={() => { setIsRegister(false); resetForm(); }}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-login"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <button 
                  onClick={() => { setIsRegister(true); resetForm(); }}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-register"
                >
                  Register now
                </button>
              </>
            )}
          </div>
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
            "The most reliable file service platform we've used. Fast turnarounds and excellent support for our tuning business."
          </blockquote>
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-white/10 backdrop-blur" />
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
