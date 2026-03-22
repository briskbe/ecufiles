import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/lib/auth";
import { useFileOrderUpdates, playNotificationChime } from "@/hooks/useFileOrderUpdates";
import { useToast } from "@/hooks/use-toast";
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
  Bell,
  StickyNote,
  Layers,
  ToggleLeft,
  Ticket,
  Plus,
  List,
  Mail,
  Send,
  Receipt,
  Package,
  Coins,
  AlertTriangle,
  Globe,
  Users,
  Download,
  CheckCircle2,
  MessageSquare,
  Zap,
  Sparkles,
  FileCheck,
  BellRing,
  Newspaper,
  Search,
  BarChart3,
  MailCheck,
  FileText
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { Sun, Moon } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";
import logoUrl from '@assets/logoo_1765022925784.webp';
import { SaleBanner } from "@/components/SaleAnnouncement";
import { PreSummerBanner } from "@/components/PreSummerPromo";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface OpeningHoursData {
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

interface NotificationData {
  id: number;
  companyId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  relatedId: number | null;
  createdAt: string;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [openingHours, setOpeningHours] = useState<OpeningHoursData[]>([]);
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [openTicketsCount, setOpenTicketsCount] = useState(0);
  const [completedOrdersCount, setCompletedOrdersCount] = useState(0);
  const [showNewFileConfirm, setShowNewFileConfirm] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  const isAdmin = user?.isAdmin || false;
  const isOnNewFilePage = location === "/files/new" || location.startsWith("/files/new");
  const isAdminRoute = location.startsWith("/admin");

  const { toast } = useToast();

  // Customer Socket.IO for order completion notifications - plays sound and shows badge
  useEffect(() => {
    if (!user || user.isAdmin) return;

    console.log("[Customer Socket.IO] Connecting for user:", user.id);
    const socket = io("/customer", {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    
    socket.on("connect", () => {
      console.log("[Customer Socket.IO] Connected, authenticating...");
      socket.emit("auth", { companyId: user.id });
    });
    
    socket.on("connected", (data: any) => {
      console.log("[Customer Socket.IO] Authenticated:", data);
    });
    
    socket.on("notification", (data: any) => {
      console.log("[Customer Socket.IO] Notification received:", data);
      
      if (data.type === "order_completed") {
        setCompletedOrdersCount(prev => prev + 1);
        playNotificationChime();
        toast({
          title: "File Ready!",
          description: `Your tuning file for ${data.vehicleMake} ${data.vehicleModel} is ready for download.`,
          duration: 10000,
        });
      } else if (data.type === "ticket_reply") {
        playNotificationChime();
        setUnreadCount(prev => prev + 1);
        toast({
          title: "New Ticket Reply",
          description: `Admin replied to your ticket: ${data.subject}`,
          duration: 8000,
        });
        window.dispatchEvent(new CustomEvent("ticket-update", { detail: data }));
      } else if (data.type === "ticket_status_changed") {
        playNotificationChime();
        setUnreadCount(prev => prev + 1);
        toast({
          title: "Ticket Status Updated",
          description: `Your ticket "${data.subject}" is now ${data.status}`,
          duration: 8000,
        });
        window.dispatchEvent(new CustomEvent("ticket-update", { detail: data }));
      } else if (data.type === "credits_added" || data.type === "credits_deducted") {
        playNotificationChime();
        setUnreadCount(prev => prev + 1);
        toast({
          title: data.type === "credits_added" ? "Credits Added!" : "Credits Deducted",
          description: `${data.amount} ${data.creditType?.toUpperCase() || ''} credits ${data.type === "credits_added" ? 'added to' : 'deducted from'} your account.`,
          duration: 8000,
        });
        window.dispatchEvent(new CustomEvent("credits-update", { detail: data }));
      } else if (data.type === "system_update") {
        playNotificationChime();
        setUnreadCount(prev => prev + 1);
        toast({
          title: data.title || "System Update",
          description: data.message,
          duration: 10000,
        });
      }
    });
    
    socket.on("disconnect", (reason) => {
      console.log("[Customer Socket.IO] Disconnected:", reason);
    });
    
    socket.on("connect_error", (error) => {
      console.error("[Customer Socket.IO] Connection error:", error);
    });

    return () => {
      console.log("[Customer Socket.IO] Cleaning up...");
      socket.disconnect();
    };
  }, [user?.id, user?.isAdmin]);

  const getAudioContext = () => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.log("Failed to create AudioContext:", e);
      }
    }
    return audioContextRef.current;
  };

  const fetchPendingCount = async () => {
    if (!user?.isAdmin) return;
    try {
      const res = await fetch("/api/admin/orders/pending-count", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setPendingOrdersCount(data.count);
      }
    } catch (error) {
      console.error("Failed to fetch pending orders:", error);
    }
  };

  useEffect(() => {
    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, [user?.isAdmin]);

  useEffect(() => {
    const fetchOpenTickets = async () => {
      if (!user) return;
      try {
        const endpoint = user.isAdmin ? "/api/admin/tickets" : "/api/tickets";
        const res = await fetch(endpoint, { credentials: "include" });
        if (res.ok) {
          const tickets = await res.json();
          const openCount = tickets.filter((ticket: any) => 
            ticket.status === "open" || ticket.status === "in_progress"
          ).length;
          setOpenTicketsCount(openCount);
        }
      } catch (error) {
        console.error("Failed to fetch open tickets:", error);
      }
    };
    fetchOpenTickets();
    const interval = setInterval(fetchOpenTickets, 60000);
    return () => clearInterval(interval);
  }, [user]);

  // Socket.IO for admin real-time notifications with sound
  useEffect(() => {
    console.log("[Admin Socket.IO] User check - isAdmin:", user?.isAdmin, "user:", user?.email);
    if (!user?.isAdmin) return;

    const playNotificationSound = () => {
      try {
        const audioContext = getAudioContext();
        if (!audioContext) return;
        
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }
        
        // Play a louder, more noticeable notification sound
        // Three-tone ascending chime pattern
        const playTone = (freq: number, startTime: number, duration: number) => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          oscillator.frequency.setValueAtTime(freq, startTime);
          gainNode.gain.setValueAtTime(0.5, startTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
          oscillator.start(startTime);
          oscillator.stop(startTime + duration);
        };
        
        const now = audioContext.currentTime;
        // First chime - ascending pattern
        playTone(523.25, now, 0.15);        // C5
        playTone(659.25, now + 0.15, 0.15); // E5
        playTone(783.99, now + 0.3, 0.25);  // G5
        // Repeat for emphasis
        playTone(523.25, now + 0.6, 0.15);  // C5
        playTone(659.25, now + 0.75, 0.15); // E5
        playTone(783.99, now + 0.9, 0.3);   // G5
      } catch (e) {
        console.log("Audio notification failed:", e);
      }
    };

    const showBrowserNotification = (data: any) => {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification("New File Request!", {
          body: `${data.vehicle} - ${data.service}\nFrom: ${data.company}`,
          icon: "/favicon.ico",
          tag: `order-${data.orderId}`,
        });
      }
    };

    // Request notification permission
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }

    console.log("[Admin Socket.IO] Connecting to /admin namespace...");
    const socket = io("/admin", {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    
    socket.on("connect", () => {
      console.log("[Admin Socket.IO] ✓ Connected successfully!");
    });
    
    socket.on("connected", (data: any) => {
      console.log("[Admin Socket.IO] Server confirmed connection:", data);
    });
    
    socket.on("notification", (data: any) => {
      console.log("[Admin Socket.IO] Notification received:", data);
      if (data.type === "new_order") {
        console.log("[Admin Socket.IO] New order! Playing sound...");
        playNotificationSound();
        showBrowserNotification(data);
        fetchPendingCount();
        window.dispatchEvent(new CustomEvent("admin-new-order", { detail: data }));
      } else if (data.type === "ticket_reply") {
        playNotificationSound();
        setOpenTicketsCount(prev => prev + 1);
        toast({
          title: "New Ticket Reply",
          description: `${data.company} replied to ticket: ${data.subject}`,
          duration: 8000,
        });
        window.dispatchEvent(new CustomEvent("admin-ticket-update", { detail: data }));
      } else if (data.type === "new_ticket") {
        playNotificationSound();
        setOpenTicketsCount(prev => prev + 1);
        toast({
          title: "New Support Ticket",
          description: `${data.company} created: ${data.subject}`,
          duration: 8000,
        });
        window.dispatchEvent(new CustomEvent("admin-ticket-update", { detail: data }));
      } else if (data.type === "payment_received") {
        // Play cash register sound effect
        const playCashSound = () => {
          try {
            const audioContext = getAudioContext();
            if (!audioContext) return;
            if (audioContext.state === 'suspended') audioContext.resume();
            
            const now = audioContext.currentTime;
            // Cash register "ka-ching" sound - coin drop + register bell
            const playTone = (freq: number, startTime: number, duration: number, volume: number = 0.4) => {
              const osc = audioContext.createOscillator();
              const gain = audioContext.createGain();
              osc.connect(gain);
              gain.connect(audioContext.destination);
              osc.frequency.setValueAtTime(freq, startTime);
              gain.gain.setValueAtTime(volume, startTime);
              gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
              osc.start(startTime);
              osc.stop(startTime + duration);
            };
            // High bell tones
            playTone(2093, now, 0.1, 0.5);         // C7
            playTone(2637, now + 0.05, 0.15, 0.6); // E7
            playTone(3136, now + 0.1, 0.2, 0.5);  // G7
            // Second ring
            playTone(2093, now + 0.3, 0.1, 0.4);
            playTone(2637, now + 0.35, 0.15, 0.5);
            playTone(3136, now + 0.4, 0.25, 0.4);
          } catch (e) {
            console.log("Cash sound failed:", e);
          }
        };
        playCashSound();
        toast({
          title: "💰 Payment Received!",
          description: `€${data.amount} from ${data.company}`,
          duration: 10000,
        });
        window.dispatchEvent(new CustomEvent("admin-payment-received", { detail: data }));
      }
    });
    
    socket.on("disconnect", (reason) => {
      console.log("[Admin Socket.IO] Disconnected:", reason);
    });
    
    socket.on("connect_error", (error) => {
      console.error("[Admin Socket.IO] Connection error:", error);
    });

    return () => {
      console.log("[Admin Socket.IO] Cleaning up...");
      socket.disconnect();
    };
  }, [user?.isAdmin]);

  // Reset completed orders badge when navigating to /files
  useEffect(() => {
    if (location === "/files") {
      setCompletedOrdersCount(0);
    }
  }, [location]);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (user?.isAdmin) return;
      try {
        const [notifRes, countRes] = await Promise.all([
          fetch("/api/notifications", { credentials: "include" }),
          fetch("/api/notifications/unread-count", { credentials: "include" })
        ]);
        if (notifRes.ok) {
          const data = await notifRes.json();
          setNotifications(data);
        }
        if (countRes.ok) {
          const data = await countRes.json();
          setUnreadCount(data.count);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user?.isAdmin]);

  const markAsRead = async (id: number) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: "PUT", credentials: "include" });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "PUT", credentials: "include" });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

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
      
      // Use Amsterdam timezone for business hours comparison
      const now = new Date();
      const amsterdamOptions: Intl.DateTimeFormatOptions = { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false };
      const amsterdamFormatter = new Intl.DateTimeFormat('en-US', amsterdamOptions);
      const parts = amsterdamFormatter.formatToParts(now);
      
      const weekdayPart = parts.find(p => p.type === 'weekday')?.value || '';
      const hourPart = parts.find(p => p.type === 'hour')?.value || '00';
      const minutePart = parts.find(p => p.type === 'minute')?.value || '00';
      
      // Convert weekday to day number (0 = Sunday, 1 = Monday, etc.)
      const weekdayMap: Record<string, number> = { 'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6 };
      const currentDay = weekdayMap[weekdayPart] ?? new Date().getDay();
      const currentTimeStr = `${hourPart}:${minutePart}`;
      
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

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };
  
  const formatNotificationTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return t("justNow") || "Just now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 xl:hidden" 
          onClick={closeSidebar}
          data-testid="sidebar-overlay"
        />
      )}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } xl:relative xl:translate-x-0`}
      >
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
            <Link href={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-2" data-testid="link-logo-home">
              <img src={logoUrl} alt="HP Chiptuning Files" className="h-5 w-auto object-contain" />
            </Link>
            <Button variant="ghost" size="icon" className="xl:hidden" onClick={closeSidebar} data-testid="button-close-sidebar">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {!isAdmin && (
            <div className="px-4 pt-4 flex flex-col gap-3">
              {isOnNewFilePage ? (
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium gap-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98]"
                  data-testid="button-upload-new-file-top"
                  onClick={() => setShowNewFileConfirm(true)}
                >
                  <Upload className="h-4 w-4" />
                  {t("navUploadNewFile")}
                </Button>
              ) : (
                <Link href="/files/new" onClick={closeSidebar} className="block">
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium gap-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98]"
                    data-testid="button-upload-new-file-top"
                  >
                    <Upload className="h-4 w-4" />
                    {t("navUploadNewFile")}
                  </Button>
                </Link>
              )}
              <Link href="/credits" onClick={closeSidebar} className="block">
                <Button 
                  variant="secondary"
                  className="w-full font-medium gap-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-md active:scale-[0.98]"
                  data-testid="button-buy-credits-top"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {t("navBuyCredits")}
                </Button>
              </Link>
            </div>
          )}

          <ScrollArea className="flex-1 py-6 px-4">
            <nav className="space-y-1">
              {isAdmin ? (
                <>
                  <NavItem href="/admin" icon={<LayoutDashboard />} label={t("navOverview")} active={location === "/admin"} testId="nav-admin-overview" onNavigate={closeSidebar} />
                  <NavItem href="/admin/companies" icon={<Building2 />} label={t("navCompanies")} active={location === "/admin/companies"} testId="nav-admin-companies" onNavigate={closeSidebar} />
                  <NavItem href="/admin/file-services" icon={<FileCode />} label={t("fileServices")} active={location === "/admin/file-services"} testId="nav-admin-file-services" onNavigate={closeSidebar} badgeCount={pendingOrdersCount} />
                  <NavItem href="/admin/orders" icon={<ListOrdered />} label={t("orders")} active={location === "/admin/orders"} testId="nav-admin-orders" onNavigate={closeSidebar} />
                  <NavItem href="/admin/tickets" icon={<Ticket />} label={t("supportTickets")} active={location === "/admin/tickets"} testId="nav-admin-tickets" onNavigate={closeSidebar} badgeCount={openTicketsCount} />
                  <NavItem href="/admin/opening-hours" icon={<Clock />} label={t("navOpeningHours")} active={location === "/admin/opening-hours"} testId="nav-admin-opening-hours" onNavigate={closeSidebar} />
                  <NavItem href="/admin/updates" icon={<Bell />} label={t("navUpdates")} active={location === "/admin/updates"} testId="nav-admin-updates" onNavigate={closeSidebar} />
                  <NavItem href="/admin/memos" icon={<StickyNote />} label={t("memos")} active={location === "/admin/memos"} testId="nav-admin-memos" onNavigate={closeSidebar} />
                  <NavItem href="/admin/credit-prices" icon={<CreditCard />} label={t("navCreditPrices")} active={location === "/admin/credit-prices"} testId="nav-admin-credit-prices" onNavigate={closeSidebar} />
                  <NavItem href="/admin/evc-credits" icon={<Cpu />} label={t("navEvcCredits")} active={location === "/admin/evc-credits"} testId="nav-admin-evc-credits" onNavigate={closeSidebar} />
                  <NavItem href="/admin/tuning-groups" icon={<Layers />} label={t("navTuningGroups")} active={location === "/admin/tuning-groups"} testId="nav-admin-tuning-groups" onNavigate={closeSidebar} />
                  <NavItem href="/admin/tuning-options" icon={<ToggleLeft />} label={t("navTuningOptions")} active={location === "/admin/tuning-options"} testId="nav-admin-tuning-options" onNavigate={closeSidebar} />
                  <NavItem href="/admin/invoices" icon={<Receipt />} label={t("invoices")} active={location === "/admin/invoices"} testId="nav-admin-invoices" onNavigate={closeSidebar} />
                  <NavItem href="/admin/subscriptions" icon={<Package />} label={t("subscriptions")} active={location === "/admin/subscriptions"} testId="nav-admin-subscriptions" onNavigate={closeSidebar} />
                  <NavItem href="/admin/email-templates" icon={<Mail />} label={t("emailTemplates")} active={location === "/admin/email-templates"} testId="nav-admin-email-templates" onNavigate={closeSidebar} />
                  <NavItem href="/admin/sent-mails" icon={<Send />} label={t("sentMails")} active={location === "/admin/sent-mails"} testId="nav-admin-sent-mails" onNavigate={closeSidebar} />
                  <NavItem href="/admin/mailerlite" icon={<MailCheck />} label="MailerLite" active={location === "/admin/mailerlite"} testId="nav-admin-mailerlite" onNavigate={closeSidebar} />
                  <NavItem href="/admin/news-articles" icon={<Newspaper />} label={t("newsArticles")} active={location === "/admin/news-articles"} testId="nav-admin-news-articles" onNavigate={closeSidebar} />
                  <NavItem href="/admin/dtc-database" icon={<AlertTriangle />} label={t("dtcDatabase")} active={location === "/admin/dtc-database"} testId="nav-admin-dtc-database" onNavigate={closeSidebar} />
                  <NavItem href="/admin/seo" icon={<Search />} label={t("seoManagement")} active={location === "/admin/seo"} testId="nav-admin-seo" onNavigate={closeSidebar} />
                  <NavItem href="/admin/analytics" icon={<BarChart3 />} label={t("analyticsTitle") || "Analytics"} active={location === "/admin/analytics"} testId="nav-admin-analytics" onNavigate={closeSidebar} />
                  <NavItem href="/admin/admin-accounts" icon={<Users />} label={t("adminAccounts")} active={location === "/admin/admin-accounts"} testId="nav-admin-accounts" onNavigate={closeSidebar} />
                  <NavItem href="/admin/changelog" icon={<FileText />} label={t("changelog")} active={location === "/admin/changelog"} testId="nav-admin-changelog" onNavigate={closeSidebar} />
                </>
              ) : (
                <>
                  <NavItem href="/dashboard" icon={<LayoutDashboard />} label={t("navDashboard")} active={location === "/dashboard"} testId="nav-dashboard" onNavigate={closeSidebar} />
                  
                  <NavGroup label={t("navTransactions")} icon={<CreditCard />}>
                    <NavItem href="/credits" label={t("navBuyCredits")} icon={<ShoppingCart className="h-4 w-4" />} active={location === "/credits"} isChild testId="nav-buy-credits" onNavigate={closeSidebar} />
                    <NavItem href="/dashboard/subscriptions" label={t("payPerMonth")} icon={<Package className="h-4 w-4" />} active={location === "/dashboard/subscriptions"} isChild testId="nav-subscriptions" onNavigate={closeSidebar} hotBadge />
                    <NavItem href="/orders" label={t("navOrders")} icon={<ListOrdered className="h-4 w-4" />} active={location === "/orders"} isChild testId="nav-orders" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavGroup label={t("navFileservice")} icon={<FileCode />}>
                    <NavItem href="/files" label={t("navHistory")} icon={<History className="h-4 w-4" />} active={location === "/files"} isChild testId="nav-file-history" onNavigate={closeSidebar} badgeCount={completedOrdersCount} />
                    <NavItem href="/database" label={t("navOriginalFiles")} icon={<Database className="h-4 w-4" />} active={location === "/database"} isChild testId="nav-original-files" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavGroup label={t("navTools")} icon={<Wrench />}>
                    <NavItem href="/dtc-database" label={t("dtcDatabase")} icon={<AlertTriangle className="h-4 w-4" />} active={location === "/dtc-database"} isChild testId="nav-dtc-database" onNavigate={closeSidebar} />
                  </NavGroup>

                  <NavGroup label={t("navSupportTickets")} icon={<Ticket />}>
                    <NavItem href="/tickets/new" label={t("navCreateTicket")} icon={<Plus className="h-4 w-4" />} active={location === "/tickets/new"} isChild testId="nav-create-ticket" onNavigate={closeSidebar} />
                    <NavItem href="/tickets" label={t("navAllTickets")} icon={<List className="h-4 w-4" />} active={location === "/tickets"} isChild testId="nav-all-tickets" onNavigate={closeSidebar} badgeCount={openTicketsCount} />
                  </NavGroup>
                </>
              )}
            </nav>
          </ScrollArea>

          {!isAdmin && (
            <div className="p-4 border-t border-sidebar-border">
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-amber-500/20 p-[1px] group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700" />
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/30 to-transparent rounded-full animate-pulse" style={{ animationDuration: '3s' }} />
                  <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-amber-500/30 to-transparent rounded-full animate-pulse" style={{ animationDuration: '4s', animationDelay: '1s' }} />
                </div>
                <div className="relative bg-sidebar/95 backdrop-blur-xl rounded-xl p-4">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-amber-500/10 rounded-full blur-xl" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/30 rounded-full blur-md animate-pulse" />
                        <div className="relative h-8 w-8 rounded-full bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center">
                          <Coins className="h-4 w-4 text-white" />
                        </div>
                      </div>
                      <span className="text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">{t("yourBalance")}</span>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-baseline gap-1">
                        <span 
                          className="font-bold text-primary" 
                          data-testid="text-credit-balance"
                        >
                          <span className="text-xl">{Number(user?.creditBalance || 0).toFixed(2)}</span>
                        </span>
                        <span className="text-[9px] text-sidebar-foreground/50 uppercase">{t("credits")}</span>
                      </div>
                      {Number(user?.creditBalance || 0) < 10 && (
                        <span className="text-[9px] text-amber-500 animate-pulse mt-1 block">{t("lowBalance")}</span>
                      )}
                    </div>
                    
                    <Link href="/credits">
                      <Button 
                        size="sm" 
                        className="w-full h-9 text-xs font-semibold bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-white border-0 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200" 
                        data-testid="button-topup"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        {t("topUp")}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-sidebar-foreground/40 text-center leading-tight mt-4" data-testid="text-platform-built">
                {t("platformBuiltInHouse")}
              </p>
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <PreSummerBanner />
        {(user as any)?.impersonatedBy && (
          <div className="bg-red-600 text-white px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Admin impersonating: {user?.name || `${user?.firstName} ${user?.lastName}`} • {user?.email}
              </span>
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white text-red-600 hover:bg-red-50"
              onClick={async () => {
                try {
                  const res = await fetch('/api/admin/stop-impersonation', {
                    method: 'POST',
                    credentials: 'include',
                  });
                  if (res.ok) {
                    window.location.href = '/admin/companies';
                  }
                } catch (error) {
                  console.error('Failed to stop impersonation:', error);
                }
              }}
              data-testid="button-exit-impersonation"
            >
              Exit Impersonation
            </Button>
          </div>
        )}
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-40">
          <Button variant="ghost" size="icon" className="xl:hidden" onClick={toggleSidebar} data-testid="button-menu">
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" />

          <div className="flex items-center gap-2 md:gap-4">
            {isOpen !== null && (
              <div 
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                  isOpen 
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400" 
                    : "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
                }`}
                data-testid="badge-open-status"
              >
                <span className="relative flex h-2.5 w-2.5">
                  {isOpen && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOpen ? "bg-emerald-500" : "bg-red-500"}`} />
                </span>
                <span className="text-xs font-semibold tracking-wide uppercase">
                  {isOpen ? t("open") : t("closed")}
                </span>
              </div>
            )}
            <LanguageSwitcher />
            
            {!isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="h-9 w-9"
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5 text-amber-500" />
                ) : (
                  <Moon className="h-5 w-5 text-slate-700" />
                )}
              </Button>
            )}
            
            {!isAdmin && (
              <Link href="/credits">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 px-3 h-9 rounded-full bg-primary/10 hover:bg-primary/20 border border-primary/20"
                  data-testid="button-header-credits"
                >
                  <Coins className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-primary" data-testid="text-header-credits">
                    {user?.creditBalance || 0}
                  </span>
                  <span className="text-xs text-primary/70 hidden sm:inline">{t("credits")}</span>
                </Button>
              </Link>
            )}
            
            {!isAdmin && (
              <DropdownMenu open={notificationOpen} onOpenChange={setNotificationOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative group" data-testid="button-notifications">
                    <Bell className="h-5 w-5 group-hover:hidden transition-all" />
                    <BellRing className="h-5 w-5 hidden group-hover:block animate-pulse text-primary transition-all" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-xs flex items-center justify-center font-bold shadow-lg shadow-primary/30 animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-96 p-0 overflow-hidden border-primary/20 shadow-2xl shadow-primary/10">
                  <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 border-b border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{t("notifications")}</h3>
                          {unreadCount > 0 && (
                            <p className="text-xs text-muted-foreground">{unreadCount} new</p>
                          )}
                        </div>
                      </div>
                      {unreadCount > 0 && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 text-xs text-primary hover:text-primary hover:bg-primary/10" 
                          onClick={markAllAsRead} 
                          data-testid="button-mark-all-read"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {t("markAllAsRead")}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
                          <Bell className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <p className="text-muted-foreground text-sm">{t("noNotifications")}</p>
                      </div>
                    ) : (
                      <div className="p-2 space-y-1">
                        {notifications.map((notification) => {
                          const getNotificationIcon = () => {
                            if (notification.type === "file_ready" || notification.title.toLowerCase().includes("download") || notification.title.toLowerCase().includes("ready")) {
                              return { icon: Download, color: "text-emerald-500", bg: "bg-emerald-500/10", ring: "ring-emerald-500/20" };
                            }
                            if (notification.type === "ticket_update" || notification.title.toLowerCase().includes("ticket")) {
                              return { icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10", ring: "ring-blue-500/20" };
                            }
                            if (notification.type === "subscription" || notification.title.toLowerCase().includes("subscription") || notification.title.toLowerCase().includes("iframe")) {
                              return { icon: Zap, color: "text-purple-500", bg: "bg-purple-500/10", ring: "ring-purple-500/20" };
                            }
                            if (notification.type === "credit" || notification.title.toLowerCase().includes("credit")) {
                              return { icon: Coins, color: "text-amber-500", bg: "bg-amber-500/10", ring: "ring-amber-500/20" };
                            }
                            if (notification.type === "order" || notification.title.toLowerCase().includes("order")) {
                              return { icon: FileCheck, color: "text-cyan-500", bg: "bg-cyan-500/10", ring: "ring-cyan-500/20" };
                            }
                            return { icon: Bell, color: "text-primary", bg: "bg-primary/10", ring: "ring-primary/20" };
                          };
                          const { icon: NotifIcon, color, bg, ring } = getNotificationIcon();
                          
                          const translateNotificationTitle = (title: string) => {
                            const titleMap: Record<string, string> = {
                              "File Ready for Download": t("notifFileReady") as string,
                              "Ticket Status Updated": t("notifTicketUpdated") as string,
                              "iFrame Subscription Purchased": t("notifIframePurchased") as string,
                              "Credits Added": t("notifCreditsAdded") as string,
                              "Order Completed": t("notifOrderCompleted") as string,
                              "New Message": t("notifNewMessage") as string,
                              "Subscription Downgrade Scheduled": t("notifSubDowngrade") as string,
                              "Subscription Upgraded": t("notifSubUpgraded") as string,
                              "Subscription Activated": t("notifSubActivated") as string,
                              "Subscription Cancelled": t("notifSubCancelled") as string,
                              "Credits Purchased": t("notifCreditsPurchased") as string,
                              "New Reply on Your Ticket": t("notifTicketReply") as string,
                              "Credits toegevoegd": t("notifCreditsAdded") as string,
                            };
                            return titleMap[title] || title;
                          };
                          
                          const getNotificationLink = (notif: NotificationData): string | null => {
                            if (notif.type === "credit" || notif.title.toLowerCase().includes("credit")) {
                              return `/credits`;
                            }
                            if (notif.type === "subscription" || notif.title.toLowerCase().includes("subscription") || notif.title.toLowerCase().includes("iframe")) {
                              return `/billing`;
                            }
                            if (!notif.relatedId) return null;
                            if (notif.type === "support_ticket" || notif.type === "ticket_update" || notif.title.toLowerCase().includes("ticket")) {
                              return `/tickets/${notif.relatedId}`;
                            }
                            if (notif.type === "file_ready" || notif.type === "order" || notif.type === "order_completed" || notif.title.toLowerCase().includes("order") || notif.title.toLowerCase().includes("file") || notif.title.toLowerCase().includes("download")) {
                              return `/files/${notif.relatedId}`;
                            }
                            return null;
                          };
                          
                          const notificationLink = getNotificationLink(notification);
                          
                          const translateNotificationMessage = (message: string) => {
                            let translated = message;
                            translated = translated.replace(/Your tuning file for (.+) \(Order #(\d+)\) is ready for download\./g, 
                              (_, vehicle, orderId) => `${t("notifFileReadyMsg") as string || "Your tuning file for"} ${vehicle} (${t("orderNumber")} #${orderId}) ${t("notifIsReady") as string || "is ready for download"}.`);
                            translated = translated.replace(/Your ticket "(.+)" status has been changed to (.+)/g,
                              (_, subject, status) => {
                                const statusMap: Record<string, string> = {
                                  "open": "Open",
                                  "in_progress": "In Progress",
                                  "closed": "Closed",
                                  "resolved": "Resolved"
                                };
                                return `${t("notifTicketMsg") as string || "Your ticket"} "${subject}" ${t("notifStatusChanged") as string || "status has been changed to"} ${statusMap[status.toLowerCase()] || status}`;
                              });
                            translated = translated.replace(/Your iFrame subscription has been purchased successfully\. Our engineers will contact you/g,
                              t("notifIframeMsg") as string || "Your iFrame subscription has been purchased successfully. Our engineers will contact you");
                            translated = translated.replace(/Your subscription will be downgraded to (.+) on (.+)\. The new price of (.+)/g,
                              (_, plan, date, price) => `${t("notifSubDowngradeMsg") as string || "Your subscription will be downgraded to"} ${plan} on ${date}. ${t("notifNewPrice") as string || "The new price of"} ${price}`);
                            translated = translated.replace(/Your subscription has been upgraded\. (.+) additional credits have been added\./g,
                              (_, credits) => `${t("notifSubUpgradedMsg") as string || "Your subscription has been upgraded."} ${credits} ${t("notifAdditionalCredits") as string || "additional credits have been added."}`);
                            translated = translated.replace(/Your subscription is now active\. (.+) credits have been added to your account\./g,
                              (_, credits) => `${t("notifSubActivatedMsg") as string || "Your subscription is now active."} ${credits} ${t("notifCreditsAddedAccount") as string || "credits have been added to your account."}`);
                            translated = translated.replace(/Admin replied to your ticket: (.+)/g,
                              (_, subject) => `${t("notifAdminReplied") as string || "Admin replied to your ticket:"} ${subject}`);
                            translated = translated.replace(/(\d+) credits have been added to your account\./g,
                              (_, credits) => `${credits} ${t("notifCreditsAddedAccount") as string || "credits have been added to your account."}`);
                            return translated;
                          };
                          
                          return (
                            <div
                              key={notification.id}
                              className={`group flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:bg-muted/80 ${!notification.isRead ? "bg-gradient-to-r from-primary/5 to-transparent" : ""}`}
                              onClick={() => {
                                if (!notification.isRead) markAsRead(notification.id);
                                if (notificationLink) {
                                  setNotificationOpen(false);
                                  navigate(notificationLink);
                                }
                              }}
                              data-testid={`notification-item-${notification.id}`}
                            >
                              <div className={`relative h-10 w-10 rounded-xl ${bg} ring-1 ${ring} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110`}>
                                <NotifIcon className={`h-5 w-5 ${color}`} />
                                {!notification.isRead && (
                                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background animate-pulse" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className={`text-sm font-medium leading-tight ${!notification.isRead ? "text-foreground" : "text-muted-foreground"}`}>
                                    {translateNotificationTitle(notification.title)}
                                  </p>
                                  <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0 mt-0.5">
                                    {formatNotificationTime(notification.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                                  {translateNotificationMessage(notification.message)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            <div className="h-6 w-px bg-border hidden sm:block" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 md:gap-3 p-2 md:pl-2 md:pr-4 h-10 rounded-full hover:bg-sidebar-accent" data-testid="button-user-menu">
                  <Avatar className="h-8 w-8 border border-border">
                    {user?.profilePicture && <AvatarImage src={user.profilePicture} alt="Profile" />}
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
                <Link href={user?.isAdmin ? "/admin/profile" : "/profile"}>
                  <DropdownMenuItem data-testid="menu-profile">{t("profile")}</DropdownMenuItem>
                </Link>
                <Link href={user?.isAdmin ? "/admin/billing" : "/billing"}>
                  <DropdownMenuItem data-testid="menu-billing">{t("billing")}</DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={logout} data-testid="button-logout">
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("logOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 bg-background overflow-auto">
          <div className={`p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8 pb-20 ${isAdminRoute ? "" : "max-w-7xl mx-auto"}`}>
            {children}
          </div>
          <footer className="border-t bg-muted/30 py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center gap-4">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-2 bg-background rounded-lg border">
                    <svg className="h-6 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="38" height="24" rx="4" fill="#1A1F71"/>
                      <path d="M15.5 16.5L17 7.5H19.5L18 16.5H15.5Z" fill="white"/>
                      <path d="M24.5 7.7C24 7.5 23.2 7.3 22.2 7.3C19.7 7.3 18 8.6 18 10.4C18 11.7 19.2 12.4 20.1 12.9C21 13.4 21.3 13.7 21.3 14.1C21.3 14.7 20.6 15 19.9 15C18.9 15 18.4 14.9 17.6 14.5L17.3 14.4L17 16.1C17.6 16.4 18.6 16.6 19.6 16.6C22.3 16.6 24 15.3 24 13.4C24 12.4 23.4 11.6 22 11C21.2 10.6 20.7 10.3 20.7 9.8C20.7 9.4 21.2 9 22 9C22.7 9 23.3 9.1 23.7 9.3L23.9 9.4L24.2 7.8L24.5 7.7Z" fill="white"/>
                      <path d="M28.5 7.5H26.6C26 7.5 25.5 7.7 25.3 8.3L21.5 16.5H24.2L24.7 15H28L28.3 16.5H30.7L28.5 7.5ZM25.4 13C25.6 12.4 26.5 10.1 26.5 10.1C26.5 10.1 26.7 9.5 26.9 9.1L27.1 10L27.7 13H25.4Z" fill="white"/>
                      <path d="M13.5 7.5L11 13.4L10.7 12C10.2 10.5 8.8 8.9 7.2 8L9.5 16.5H12.2L16.2 7.5H13.5Z" fill="white"/>
                      <path d="M9.2 7.5H5L5 7.7C8.2 8.5 10.3 10.5 11 12L10.2 8.3C10.1 7.7 9.6 7.5 9.2 7.5Z" fill="#F9A533"/>
                    </svg>
                    <svg className="h-6 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="38" height="24" rx="4" fill="#252525"/>
                      <circle cx="15" cy="12" r="7" fill="#EB001B"/>
                      <circle cx="23" cy="12" r="7" fill="#F79E1B"/>
                      <path d="M19 7.5C20.3 8.6 21.1 10.2 21.1 12C21.1 13.8 20.3 15.4 19 16.5C17.7 15.4 16.9 13.8 16.9 12C16.9 10.2 17.7 8.6 19 7.5Z" fill="#FF5F00"/>
                    </svg>
                    <svg className="h-6 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="38" height="24" rx="4" fill="#CC2131"/>
                      <path d="M19 4L12 12L19 20L26 12L19 4Z" fill="white"/>
                      <text x="19" y="14" textAnchor="middle" fontSize="6" fill="#CC2131" fontWeight="bold">iDEAL</text>
                    </svg>
                    <svg className="h-6 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="38" height="24" rx="4" fill="#005498"/>
                      <circle cx="19" cy="12" r="8" fill="#FFD800"/>
                      <circle cx="19" cy="12" r="5" fill="#005498"/>
                    </svg>
                    <svg className="h-6 w-auto" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="38" height="24" rx="4" fill="#003087"/>
                      <text x="19" y="14" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">PayPal</text>
                    </svg>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 rounded-lg border border-green-500/20">
                    <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span className="text-green-600 dark:text-green-400 text-sm font-medium">{t("securePayment") || "Secure Payment"}</span>
                  </div>
                </div>
                <a 
                  href="https://www.evc.de/en/check_evc_license.asp?k=tYKOvprtrQDKVTB5xzB6QQ%3d%3d" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block"
                  data-testid="link-evc-license"
                >
                  <img 
                    src="https://www.evc.de/common/check_evc_license_image.asp?k=tYKOvprtrQDKVTB5xzB6QQ%3d%3d" 
                    alt="WinOLS EVC License" 
                    className="h-10 w-auto"
                  />
                </a>
                <p className="text-xs text-muted-foreground text-center">
                  © Copyright HP-Chiptuningfiles.com (ECU Group BV - BE1021559062). All rights reserved
                </p>
              </div>
            </div>
          </footer>
        </div>
      </main>
      
      {!user?.isAdmin && <WhatsAppButton />}

      <AlertDialog open={showNewFileConfirm} onOpenChange={setShowNewFileConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirmNewFileTitle") || "Start New Upload?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("confirmNewFileDescription") || "You are currently filling out the upload form. If you start a new upload, your current progress will be lost. Are you sure you want to restart?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-new-file">{t("cancel") || "Cancel"}</AlertDialogCancel>
            <AlertDialogAction 
              data-testid="button-confirm-new-file"
              onClick={() => {
                closeSidebar();
                window.location.href = "/files/new";
              }}
            >
              {t("confirmNewFileAction") || "Yes, Start New Upload"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function NavItem({ href, icon, label, active, isChild = false, testId, onNavigate, badgeCount, hotBadge }: { href: string; icon?: React.ReactNode; label: string; active: boolean; isChild?: boolean; testId?: string; onNavigate?: () => void; badgeCount?: number; hotBadge?: boolean }) {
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
        <span className="flex-1">{label}</span>
        {hotBadge && (
          <span className="h-5 px-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse shadow-lg shadow-orange-500/30" data-testid="badge-hot">
            HOT
          </span>
        )}
        {badgeCount !== undefined && badgeCount > 0 && (
          <span className="h-5 min-w-5 px-1.5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-medium" data-testid="badge-pending-orders">
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}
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
