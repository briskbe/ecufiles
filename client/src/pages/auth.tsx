import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { ArrowRight } from "lucide-react";
import generatedImage from "@assets/generated_images/dark_abstract_automotive_carbon_fiber_background_with_neon_accents.png";
import logoUrl from '@assets/logoo_1765022925784.png';

export default function AuthPage() {
  const { login, register, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");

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
        await register({ name, email, password, contactPerson, phone });
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-12 w-auto object-contain" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="auth-title">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-muted-foreground">
              {isRegister 
                ? "Register your company to access our file service" 
                : "Enter your credentials to access your dashboard"}
            </p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm" data-testid="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {isRegister && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Company Name</Label>
                  <Input 
                    id="name" 
                    type="text" 
                    placeholder="Your Company Ltd" 
                    required 
                    className="bg-muted/50"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    data-testid="input-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input 
                    id="contactPerson" 
                    type="text" 
                    placeholder="John Doe" 
                    className="bg-muted/50"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    data-testid="input-contact"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="+1 234 567 890" 
                    className="bg-muted/50"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    data-testid="input-phone"
                  />
                </div>
              </>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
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
            </div>
            
            <Button type="submit" className="w-full h-11 text-base" disabled={isLoading} data-testid="button-submit">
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
                  onClick={() => { setIsRegister(false); setError(""); }}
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
                  onClick={() => { setIsRegister(true); setError(""); }}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-register"
                >
                  Register your company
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
