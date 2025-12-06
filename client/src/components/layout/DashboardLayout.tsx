import { useState } from "react";
import { Link, useLocation } from "wouter";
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
  Shield
} from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  isAdmin?: boolean;
}

export default function DashboardLayout({ children, isAdmin = false }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [location] = useLocation();

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:translate-x-0`}
      >
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Cpu className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-display font-bold tracking-wider text-sidebar-foreground">
                TUNED<span className="text-primary">FLOW</span>
              </span>
            </div>
          </div>

          <ScrollArea className="flex-1 py-6 px-4">
            <nav className="space-y-1">
              {isAdmin ? (
                // Admin Nav
                <>
                  <NavItem href="/admin" icon={<LayoutDashboard />} label="Overview" active={location === "/admin"} />
                  <NavItem href="/admin/companies" icon={<Settings />} label="Companies" active={location === "/admin/companies"} />
                  <NavItem href="/admin/billing" icon={<CreditCard />} label="Billing" active={location === "/admin/billing"} />
                </>
              ) : (
                // User Nav
                <>
                  <NavItem href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" active={location === "/dashboard"} />
                  
                  <NavGroup label="Transactions" icon={<CreditCard />}>
                    <NavItem href="/credits" label="Buy Credits" icon={<ShoppingCart className="h-4 w-4" />} active={location === "/credits"} isChild />
                    <NavItem href="/orders" label="Orders" icon={<ListOrdered className="h-4 w-4" />} active={location === "/orders"} isChild />
                  </NavGroup>

                  <NavGroup label="Fileservice" icon={<FileCode />}>
                    <NavItem href="/files/new" label="Upload New File" icon={<Upload className="h-4 w-4" />} active={location === "/files/new"} isChild />
                    <NavItem href="/files" label="History" icon={<History className="h-4 w-4" />} active={location === "/files"} isChild />
                    <NavItem href="/database" label="Original Files" icon={<Database className="h-4 w-4" />} active={location === "/database"} isChild />
                  </NavGroup>

                  <NavGroup label="Tools" icon={<Wrench />}>
                    <NavItem href="/tools/iframe" label="iFrame" active={location === "/tools/iframe"} isChild />
                    <NavItem href="/tools/api" label="HP API" active={location === "/tools/api"} isChild />
                  </NavGroup>

                  <NavItem href="/account" icon={<User />} label="Account" active={location === "/account"} />
                </>
              )}
            </nav>
          </ScrollArea>

          <div className="p-4 border-t border-sidebar-border">
            <div className="bg-sidebar-accent/50 rounded-lg p-4 mb-4">
              <p className="text-xs text-sidebar-foreground/60 mb-1">Your Balance</p>
              <div className="flex items-end justify-between">
                <span className="text-2xl font-mono font-bold text-primary">50</span>
                <span className="text-xs text-sidebar-foreground/60 mb-1">CREDITS</span>
              </div>
              <Link href="/credits">
                <Button size="sm" variant="secondary" className="w-full mt-3 h-7 text-xs">Top Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-40">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" /> {/* Spacer */}

          <div className="flex items-center gap-4">
            {!isAdmin && (
               <Link href="/admin">
                 <Button variant="outline" size="sm" className="hidden md:flex gap-2">
                   <Shield className="h-4 w-4" />
                   Admin Demo
                 </Button>
               </Link>
            )}
            {isAdmin && (
               <Link href="/dashboard">
                 <Button variant="outline" size="sm" className="hidden md:flex gap-2">
                   <User className="h-4 w-4" />
                   User Demo
                 </Button>
               </Link>
            )}

            <div className="h-6 w-px bg-border mx-2" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 pl-2 pr-4 h-10 rounded-full hover:bg-sidebar-accent">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-sm">
                    <span className="font-medium">John Doe</span>
                    <span className="text-xs text-muted-foreground">Tuning Co.</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Billing</DropdownMenuItem>
                <DropdownMenuItem>Team</DropdownMenuItem>
                <DropdownMenuSeparator />
                <Link href="/auth">
                  <DropdownMenuItem className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <ScrollArea className="flex-1 bg-background">
          <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}

function NavItem({ href, icon, label, active, isChild = false }: { href: string; icon?: React.ReactNode; label: string; active: boolean; isChild?: boolean }) {
  return (
    <Link href={href}>
      <div 
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer mb-1 ${
          active 
            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        } ${isChild ? "pl-9" : ""}`}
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