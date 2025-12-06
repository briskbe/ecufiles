import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { 
  LayoutDashboard, 
  CreditCard, 
  FileCode, 
  Wrench, 
  User, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  Upload,
  History,
  Database,
  Cpu,
  ShoppingCart,
  ListOrdered,
  Settings,
  Shield,
  Building2,
  Clock,
  Bell
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/lib/i18n";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

import logoUrl from '@assets/logoo_1765022925784.png';

interface OpeningHoursData {
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const [openingHours, setOpeningHours] = useState<OpeningHoursData[]>([]);
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchOpeningHours = async () => {
      try {
        const res = await fetch("/api/opening-hours", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setOpeningHours(data);
        }
      } catch (error) {
        console.error("Failed to fetch opening hours:", error);
      }
    };
    fetchOpeningHours();
  }, []);

  useEffect(() => {
    const checkIfOpen = () => {
      if (openingHours.length === 0) return;
      
      const now = new Date();
      const currentDay = now.getDay();
      const currentTimeStr = now.toTimeString().slice(0, 5);
      
      const todayData = openingHours.find(h => h.dayOfWeek === currentDay);
      if (!todayData || todayData.isClosed) {
        setIsOpen(false);
        return;
      }
      
      const openTime = todayData.openTime || "09:00";
      const closeTime = todayData.closeTime || "18:00";
      
      setIsOpen(currentTimeStr >= openTime && currentTimeStr <= closeTime);
    };

    checkIfOpen();
    const interval = setInterval(checkIfOpen, 60000);
    return () => clearInterval(interval);
  }, [openingHours]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);
  const isAdmin = user?.isAdmin || false;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={closeSidebar}
          data-testid="sidebar-overlay"
        />
      )}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:translate-x-0`}
      >
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-8 w-auto object-contain" />
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={closeSidebar} data-testid="button-close-sidebar">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 py-6 px-4">
            <nav className="space-y-1">
              {isAdmin ? (
                <>
                  <NavItem href="/admin" icon={<LayoutDashboard />} label={t("navOverview")} active={location === "/admin"} testId="nav-admin-overview" onNavigate={closeSidebar} />
                  <NavItem href="/admin/companies" icon={<Building2 />} label={t("navCompanies")} active={location === "/admin/companies"} testId="nav-admin-companies" onNavigate={closeSidebar} />
                  <NavItem href="/admin/orders" icon={<FileCode />} label={t("navFileOrders")} active={location === "/admin/orders"} testId="nav-admin-orders" onNavigate={closeSidebar} />
                  <NavItem href="/admin/opening-hours" icon={<Clock />} label={t("navOpeningHours")} active={location === "/admin/opening-hours"} testId="nav-admin-opening-hours" onNavigate={closeSidebar} />
                  <NavItem href="/admin/updates" icon={<Bell />} label={t("navUpdates")} active={location === "/admin/updates"} testId="nav-admin-updates" onNavigate={closeSidebar} />
                </>
              ) : (
                <>
                  <NavItem href="/dashboard" icon={<LayoutDashboard />} label={t("navDashboard")} active={location === "/dashboard"} testId="nav-dashboard" onNavigate={closeSidebar} />
                  
                  <NavGroup label={t("navTransactions")} icon={<CreditCard />}>
                    <NavItem href="/credits" label={t("navBuyCredits")} icon={<ShoppingCart className="h-4 w-4" />} active={location === "/credits"} isChild testId="nav-buy-credits" onNavigate={closeSidebar} />
                    <NavItem href="/orders" label={t("navOrders")} icon={<ListOrdered className="h-4 w-4" />} active={location === "/orders"} isChild testId="nav-orders" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavGroup label={t("navFileservice")} icon={<FileCode />}>
                    <NavItem href="/files/new" label={t("navUploadNewFile")} icon={<Upload className="h-4 w-4" />} active={location === "/files/new"} isChild testId="nav-upload-file" onNavigate={closeSidebar} />
                    <NavItem href="/files" label={t("navHistory")} icon={<History className="h-4 w-4" />} active={location === "/files"} isChild testId="nav-file-history" onNavigate={closeSidebar} />
                    <NavItem href="/database" label={t("navOriginalFiles")} icon={<Database className="h-4 w-4" />} active={location === "/database"} isChild testId="nav-original-files" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavGroup label={t("navTools")} icon={<Wrench />}>
                    <NavItem href="/tools/iframe" label={t("navIframe")} active={location === "/tools/iframe"} isChild testId="nav-tools-iframe" onNavigate={closeSidebar} />
                    <NavItem href="/tools/api" label={t("navHpApi")} active={location === "/tools/api"} isChild testId="nav-tools-api" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavItem href="/account" icon={<User />} label={t("navAccount")} active={location === "/account"} testId="nav-account" onNavigate={closeSidebar} />
                </>
              )}
            </nav>
          </ScrollArea>

          {!isAdmin && (
            <div className="p-4 border-t border-sidebar-border">
              <div className="bg-sidebar-accent/50 rounded-lg p-4 mb-4">
                <p className="text-xs text-sidebar-foreground/60 mb-1">{t("yourBalance")}</p>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-mono font-bold text-primary" data-testid="text-credit-balance">
                    {user?.creditBalance || 0}
                  </span>
                  <span className="text-xs text-sidebar-foreground/60 mb-1">{t("credits").toUpperCase()}</span>
                </div>
                <Link href="/credits">
                  <Button size="sm" variant="secondary" className="w-full mt-3 h-7 text-xs" data-testid="button-topup">{t("topUp")}</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-40">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar} data-testid="button-menu">
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" />

          <div className="flex items-center gap-2 md:gap-4">
            {isOpen !== null && (
              <Badge 
                className={`hidden sm:flex items-center gap-1.5 ${isOpen ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"}`}
                data-testid="badge-open-status"
              >
                <span className={`h-2 w-2 rounded-full ${isOpen ? "bg-green-200 animate-pulse" : "bg-red-200"}`} />
                {isOpen ? t("open") : t("closed")}
              </Badge>
            )}
            <LanguageSwitcher />
            <div className="h-6 w-px bg-border hidden sm:block" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 md:gap-3 p-2 md:pl-2 md:pr-4 h-10 rounded-full hover:bg-sidebar-accent" data-testid="button-user-menu">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarFallback>{user ? getInitials(user.name) : 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:flex flex-col items-start text-sm">
                    <span className="font-medium" data-testid="text-user-name">{user?.contactPerson || user?.name}</span>
                    <span className="text-xs text-muted-foreground" data-testid="text-company-name">{user?.name}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{t("myAccount")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>{t("profile")}</DropdownMenuItem>
                <DropdownMenuItem>{t("billing")}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={logout} data-testid="button-logout">
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("logOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <ScrollArea className="flex-1 bg-background">
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8 pb-20">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}

function NavItem({ href, icon, label, active, isChild = false, testId, onNavigate }: { href: string; icon?: React.ReactNode; label: string; active: boolean; isChild?: boolean; testId?: string; onNavigate?: () => void }) {
  return (
    <Link href={href} onClick={onNavigate}>
      <div 
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer mb-1 ${
          active 
            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        } ${isChild ? "pl-9" : ""}`}
        data-testid={testId || `nav-item`}
      >
        {icon && <span className={active ? "text-primary" : "text-sidebar-foreground/50"}>{icon}</span>}
        {label}
      </div>
    </Link>
  );
}

function NavGroup({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-1 mb-1">
      <CollapsibleTrigger asChild>
        <div className="flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/50 cursor-pointer group">
          <div className="flex items-center gap-3">
            <span className="group-hover:text-sidebar-foreground text-sidebar-foreground/50">{icon}</span>
            {label}
          </div>
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
