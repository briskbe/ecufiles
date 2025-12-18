import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useLocation } from "wouter";
import { gtmLogin, gtmSignUp, gtmGenerateLead } from "@/lib/gtm";
import { setCredentialRefreshCallback } from "@/hooks/useFileOrderUpdates";

interface User {
  id: number;
  customerType: string;
  name: string | null;
  vatNumber: string | null;
  email: string;
  firstName: string;
  lastName: string;
  country: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  phone: string | null;
  contactPerson: string | null;
  preferredLanguage: string;
  isAdmin: boolean;
  status: string;
  creditBalance: number;
  profilePicture: string | null;
  createdAt: string;
  migratedAt: string | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  customerType: "private" | "business";
  name?: string;
  vatNumber?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  country: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  phone?: string;
  evcCustomerNumber?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  // Register the credit refresh callback for real-time credit updates
  useEffect(() => {
    if (user && !user.isAdmin) {
      setCredentialRefreshCallback(refreshUser);
      return () => {
        setCredentialRefreshCallback(null);
      };
    }
  }, [user, refreshUser]);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, rememberMe }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Login failed");
    }

    const data = await res.json();
    setUser(data);
    
    gtmLogin("email");
    
    // Check for stored redirect URL after login
    const redirectUrl = sessionStorage.getItem("authRedirectUrl");
    if (redirectUrl) {
      sessionStorage.removeItem("authRedirectUrl");
      setLocation(redirectUrl);
    } else if (data.isAdmin) {
      setLocation("/admin");
    } else {
      setLocation("/dashboard");
    }
  };

  const register = async (data: RegisterData) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Registration failed");
    }

    const userData = await res.json();
    setUser(userData);
    
    gtmSignUp("email");
    gtmGenerateLead("registration");
    
    // Check for stored redirect URL after registration
    const redirectUrl = sessionStorage.getItem("authRedirectUrl");
    if (redirectUrl) {
      sessionStorage.removeItem("authRedirectUrl");
      setLocation(redirectUrl);
    } else {
      setLocation("/dashboard");
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setLocation("/");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function RequireAuth({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        setRedirecting(true);
        setLocation("/");
      } else if (adminOnly && !user.isAdmin) {
        setRedirecting(true);
        setLocation("/dashboard");
      }
    }
  }, [user, isLoading, adminOnly, setLocation]);

  if (isLoading || redirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || (adminOnly && !user.isAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
}
