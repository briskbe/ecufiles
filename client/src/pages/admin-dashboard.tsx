import { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileCode, Activity, Building2, ChevronRight, CalendarIcon, Wifi } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import { useAdminDashboardRealtime } from "@/hooks/useAdminRealtimeUpdates";
import { usePageMeta } from "@/hooks/usePageMeta";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, subDays, startOfMonth, endOfMonth, startOfYear, subMonths } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";

interface Company {
  id: number;
  name: string;
  email: string;
  contactPerson: string | null;
  phone: string | null;
  status: string;
  creditBalance: number;
  createdAt: string;
}

interface FileOrder {
  id: number;
  companyId: number;
  vehicleMake: string;
  vehicleModel: string;
  tuningStage: string;
  options: string[];
  status: string;
  creditsUsed: number;
  createdAt: string;
  completedAt: string | null;
  company?: { name: string; email: string };
}

interface SupportTicket {
  id: number;
  companyId: number;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  company?: { name: string; email: string };
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  companyId: number;
  credits: number;
  totalAmount: string;
  description: string | null;
  status: string;
  createdAt: string;
  company?: { name: string; email: string };
}

type OrderType = 'file_order' | 'subscription' | 'iframe' | 'credits' | 'evc_credits';

interface UnifiedOrder {
  id: number;
  type: OrderType;
  companyId: number;
  companyName: string;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
  link: string;
}

const datePresets = [
  { label: "today", days: 0 },
  { label: "yesterday", days: 1 },
  { label: "last7Days", days: 7 },
  { label: "last14Days", days: 14 },
  { label: "last30Days", days: 30 },
  { label: "last90Days", days: 90 },
  { label: "thisMonth", preset: "thisMonth" },
  { label: "lastMonth", preset: "lastMonth" },
  { label: "thisYear", preset: "thisYear" },
];

export default function AdminDashboard() {
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const [companies, setCompanies] = useState<Company[]>([]);

  usePageMeta({ titleKey: "pageTitleAdminDashboard", indexable: false });
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true);
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState({ totalConnections: 0, uniqueCompanies: 0 });
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const CREDIT_PRICE = 55;

  const applyPreset = (preset: typeof datePresets[0]) => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (preset.preset === "thisMonth") {
      setDateRange({ from: startOfMonth(today), to: today });
    } else if (preset.preset === "lastMonth") {
      const lastMonth = subMonths(today, 1);
      setDateRange({ from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) });
    } else if (preset.preset === "thisYear") {
      setDateRange({ from: startOfYear(today), to: today });
    } else if (preset.days === 0) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      setDateRange({ from: start, to: today });
    } else if (preset.days === 1) {
      const yesterday = subDays(today, 1);
      yesterday.setHours(0, 0, 0, 0);
      const yesterdayEnd = subDays(today, 1);
      yesterdayEnd.setHours(23, 59, 59, 999);
      setDateRange({ from: yesterday, to: yesterdayEnd });
    } else {
      setDateRange({ from: subDays(today, preset.days!), to: today });
    }
    setIsCalendarOpen(false);
  };

  const normalizedDateRange = useMemo(() => {
    if (!dateRange?.from) return null;
    const from = new Date(dateRange.from);
    from.setHours(0, 0, 0, 0);
    const to = new Date(dateRange.to || dateRange.from);
    to.setHours(23, 59, 59, 999);
    return { from, to };
  }, [dateRange]);

  const filteredOrders = useMemo(() => {
    if (!normalizedDateRange) return orders;
    return orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= normalizedDateRange.from && orderDate <= normalizedDateRange.to;
    });
  }, [orders, normalizedDateRange]);

  const filteredCompletedOrders = useMemo(() => {
    if (!normalizedDateRange) return orders.filter(o => o.status === 'completed');
    return orders.filter(o => {
      if (o.status !== 'completed' || !o.completedAt) return false;
      const completedDate = new Date(o.completedAt);
      return completedDate >= normalizedDateRange.from && completedDate <= normalizedDateRange.to;
    });
  }, [orders, normalizedDateRange]);

  // Helper function to get local date string (YYYY-MM-DD) without UTC conversion
  const getLocalDateString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fileServicesChartData = useMemo(() => {
    if (!dateRange?.from) return [];
    const data: { date: string; count: number }[] = [];
    const from = dateRange.from;
    const to = dateRange.to || dateRange.from;
    const daysDiff = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    for (let i = 0; i < daysDiff; i++) {
      const date = new Date(from);
      date.setDate(date.getDate() + i);
      // Use local date string to avoid UTC timezone shift
      const dateStr = getLocalDateString(date);
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const count = orders.filter(o => {
        // Compare using local dates to avoid UTC timezone issues
        const orderDate = new Date(o.createdAt);
        const orderDateStr = getLocalDateString(orderDate);
        return orderDateStr === dateStr;
      }).length;
      
      data.push({ date: displayDate, count });
    }
    return data;
  }, [orders, dateRange]);

  const revenueChartData = useMemo(() => {
    if (!dateRange?.from) return [];
    const data: { date: string; revenue: number }[] = [];
    const from = dateRange.from;
    const to = dateRange.to || dateRange.from;
    const daysDiff = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // Filter paid invoices for actual Mollie revenue
    const paidInvoices = invoices.filter(inv => inv.status === 'paid');
    
    for (let i = 0; i < daysDiff; i++) {
      const date = new Date(from);
      date.setDate(date.getDate() + i);
      // Use local date string to avoid UTC timezone shift
      const dateStr = getLocalDateString(date);
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      // Calculate revenue from paid invoices on this day
      const dayRevenue = paidInvoices
        .filter(inv => {
          // Compare using local dates to avoid UTC timezone issues
          const invDate = new Date(inv.createdAt);
          const invDateStr = getLocalDateString(invDate);
          return invDateStr === dateStr;
        })
        .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
      
      data.push({ date: displayDate, revenue: dayRevenue });
    }
    return data;
  }, [invoices, dateRange]);

  const filteredPaidInvoices = useMemo(() => {
    const paidInvoices = invoices.filter(inv => inv.status === 'paid');
    if (!normalizedDateRange) return paidInvoices;
    return paidInvoices.filter(inv => {
      const invDate = new Date(inv.createdAt);
      return invDate >= normalizedDateRange.from && invDate <= normalizedDateRange.to;
    });
  }, [invoices, normalizedDateRange]);

  const periodStats = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const pendingOrders = filteredOrders.filter(o => o.status === 'pending').length;
    const processingOrders = filteredOrders.filter(o => o.status === 'processing').length;
    const completedOrders = filteredCompletedOrders.length;
    // Calculate total revenue from actual paid Mollie invoices
    const totalRevenue = filteredPaidInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
    
    return { totalOrders, pendingOrders, processingOrders, completedOrders, totalRevenue };
  }, [filteredOrders, filteredCompletedOrders, filteredPaidInvoices]);

  const latestCompletedOrders = useMemo(() => {
    return filteredCompletedOrders
      .sort((a, b) => new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime())
      .slice(0, 10);
  }, [filteredCompletedOrders]);

  const getOrderType = (description: string | null): OrderType => {
    if (!description) return 'credits';
    const desc = description.toLowerCase();
    if (desc.includes('iframe')) return 'iframe';
    if (desc.includes('subscription')) return 'subscription';
    if (desc.includes('evc')) return 'evc_credits';
    return 'credits';
  };

  const getOrderTypeLabel = (type: OrderType): string => {
    switch (type) {
      case 'file_order': return t("fileServices") || 'File Service';
      case 'subscription': return t("subscription") || 'Subscription';
      case 'iframe': return 'iFrame';
      case 'credits': return t("credits") || 'Credits';
      case 'evc_credits': return 'EVC Credits';
    }
  };

  const getOrderTypeBadgeColor = (type: OrderType): string => {
    switch (type) {
      case 'file_order': return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
      case 'subscription': return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      case 'iframe': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      case 'credits': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'evc_credits': return 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30';
    }
  };

  const unifiedLatestOrders = useMemo((): UnifiedOrder[] => {
    const unified: UnifiedOrder[] = [];

    // Add completed file orders
    filteredCompletedOrders.forEach(order => {
      const company = companies.find(c => c.id === order.companyId);
      // Use company name from order if available (from joined data), otherwise look up
      const companyName = (order as any).company?.name || company?.name || 'Unknown';
      unified.push({
        id: order.id,
        type: 'file_order',
        companyId: order.companyId,
        companyName,
        description: `${order.vehicleMake} ${order.vehicleModel}`,
        amount: order.creditsUsed * CREDIT_PRICE,
        status: order.status,
        createdAt: order.completedAt || order.createdAt,
        link: `/admin/file-services/${order.id}`,
      });
    });

    // Add paid invoices (subscriptions, iFrame, credits)
    invoices
      .filter(inv => inv.status === 'paid')
      .filter(inv => {
        if (!normalizedDateRange) return true;
        const invDate = new Date(inv.createdAt);
        return invDate >= normalizedDateRange.from && invDate <= normalizedDateRange.to;
      })
      .forEach(inv => {
        const company = companies.find(c => c.id === inv.companyId);
        const type = getOrderType(inv.description);
        unified.push({
          id: inv.id,
          type,
          companyId: inv.companyId,
          companyName: inv.customerName || company?.name || 'Unknown',
          description: inv.description || `${inv.credits} credits`,
          amount: parseFloat(inv.totalAmount),
          status: 'completed',
          createdAt: inv.createdAt,
          link: `/admin/invoices`,
        });
      });

    // Sort by date and take latest 10
    return unified
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
  }, [filteredCompletedOrders, invoices, companies, normalizedDateRange]);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders-with-company", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await fetch("/api/admin/companies", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setCompanies(data);
        }
      } catch (error) {
        console.error("Failed to fetch companies:", error);
      } finally {
        setIsLoadingCompanies(false);
      }
    };

    const fetchTickets = async () => {
      try {
        const res = await fetch("/api/admin/tickets", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } catch (error) {
        console.error("Failed to fetch tickets:", error);
      } finally {
        setIsLoadingTickets(false);
      }
    };

    const fetchInvoices = async () => {
      try {
        const res = await fetch("/api/admin/invoices", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setInvoices(data);
        }
      } catch (error) {
        console.error("Failed to fetch invoices:", error);
      } finally {
        setIsLoadingInvoices(false);
      }
    };

    const fetchOnlineUsers = async () => {
      try {
        const res = await fetch("/api/admin/online-users", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setOnlineUsers(data);
        }
      } catch (error) {
        console.error("Failed to fetch online users:", error);
      }
    };

    fetchCompanies();
    fetchOrders();
    fetchTickets();
    fetchInvoices();
    fetchOnlineUsers();
  }, []);

  // Real-time updates via unified admin WebSocket hook (for query invalidation)
  useAdminDashboardRealtime((event) => {
    if (event.type === "online_users_updated" && event.totalConnections !== undefined) {
      setOnlineUsers({
        totalConnections: event.totalConnections,
        uniqueCompanies: event.uniqueCompanies || 0
      });
    }
  });

  // Listen for window events dispatched by DashboardLayout's socket
  useEffect(() => {
    const handleNewOrder = () => {
      console.log("New order received via window event, refreshing dashboard data...");
      fetchOrders();
    };
    window.addEventListener("admin-new-order", handleNewOrder);
    return () => window.removeEventListener("admin-new-order", handleNewOrder);
  }, []);

  const stats = {
    totalCompanies: companies.length,
    activeCompanies: companies.filter(c => c.status === 'active').length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("adminPortal")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("platformOverview")}</p>
        </div>
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              data-testid="date-range-picker"
              className={cn(
                "w-full sm:w-[280px] justify-start text-left font-normal",
                !dateRange && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    <span className="hidden md:inline">{format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}</span>
                    <span className="md:hidden">{format(dateRange.from, "MMM dd")} - {format(dateRange.to, "MMM dd")}</span>
                  </>
                ) : (
                  format(dateRange.from, "LLL dd, y")
                )
              ) : (
                <span>{t("selectDateRange") || "Select date range"}</span>
              )}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <div className="flex">
              <div className="flex flex-col gap-1 border-r p-3">
                <p className="text-sm font-medium text-muted-foreground mb-2">{t("presets") || "Presets"}</p>
                {datePresets.map((preset) => (
                  <Button
                    key={preset.label}
                    variant="ghost"
                    size="sm"
                    className="justify-start font-normal h-8"
                    onClick={() => applyPreset(preset)}
                    data-testid={`preset-${preset.label}`}
                  >
                    {t(preset.label as any) || preset.label}
                  </Button>
                ))}
              </div>
              <div className="p-3">
                <Calendar
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid gap-3 md:gap-4 grid-cols-2 lg:grid-cols-5">
        <Link href="/admin/online-activity">
          <Card className="bg-gradient-to-br from-emerald-500/20 to-green-500/10 border-emerald-500/30 min-w-0 cursor-pointer hover:shadow-lg transition-shadow" data-testid="stat-online-users">
            <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
              <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground truncate">{t("onlineNow") || "Online Now"}</CardTitle>
              <div className="relative">
                <Wifi className="h-4 w-4 text-emerald-500 shrink-0" />
                {onlineUsers.uniqueCompanies > 0 && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold text-emerald-500">{onlineUsers.uniqueCompanies}</div>
              <p className="text-xs text-muted-foreground truncate">{onlineUsers.totalConnections} {t("connections") || "connections"}</p>
            </CardContent>
          </Card>
        </Link>
        <Card className="bg-card/50 backdrop-blur min-w-0" data-testid="stat-companies">
          <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground truncate">{t("totalCompanies")}</CardTitle>
            <Building2 className="h-4 w-4 text-blue-500 shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{stats.totalCompanies}</div>
            <p className="text-xs text-muted-foreground truncate">{stats.activeCompanies} {t("active")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur min-w-0" data-testid="stat-active">
          <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground truncate">{t("activeCompanies")}</CardTitle>
            <Users className="h-4 w-4 text-green-500 shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{stats.activeCompanies}</div>
            <p className="text-xs text-muted-foreground truncate">{t("currentlyActive")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur min-w-0" data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground truncate">{t("pendingOrders")}</CardTitle>
            <Activity className="h-4 w-4 text-orange-500 shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{stats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground truncate">{t("awaitingProcessing")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur min-w-0" data-testid="stat-completed">
          <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground truncate">{t("completedOrders")}</CardTitle>
            <FileCode className="h-4 w-4 text-purple-500 shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{stats.completedOrders}</div>
            <p className="text-xs text-muted-foreground truncate">{t("totalCompleted")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Prominent Pending Orders Block */}
      {!isLoadingOrders && stats.pendingOrders > 0 && (
        <Card className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-orange-500/30" data-testid="pending-orders-alert">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-orange-500/20 flex items-center justify-center">
                  <Activity className="h-7 w-7 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-orange-500 animate-pulse" />
                    {stats.pendingOrders} {t("customersWaiting")}
                  </h3>
                  <p className="text-muted-foreground">
                    {t("pendingFileServicesNeedAttention")}
                  </p>
                </div>
              </div>
              <Link href="/admin/file-services" className="shrink-0">
                <Button className="bg-orange-500 hover:bg-orange-600 whitespace-nowrap" data-testid="button-view-pending">
                  <span className="hidden sm:inline">{t("viewPendingOrders")}</span>
                  <span className="sm:hidden">{t("view")}</span>
                  <ChevronRight className="h-4 w-4 ml-1 sm:ml-2" />
                </Button>
              </Link>
            </div>
            
            {/* Quick list of pending orders */}
            {orders.filter(o => o.status === 'pending').length > 0 && (
              <div className="mt-4 pt-4 border-t border-orange-500/20">
                <p className="text-sm font-medium text-muted-foreground mb-2">{t("recentPendingOrders")}:</p>
                <div className="space-y-2">
                  {orders
                    .filter(o => o.status === 'pending')
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 5)
                    .map(order => (
                      <Link key={order.id} href={`/admin/file-services/${order.id}`}>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-background/50 hover:bg-background/80 cursor-pointer transition-colors" data-testid={`pending-order-${order.id}`}>
                          <div className="flex items-center gap-3">
                            <FileCode className="h-4 w-4 text-orange-500" />
                            <div>
                              <p className="font-medium text-sm">#{order.id} - {order.vehicleMake} {order.vehicleModel}</p>
                              <p className="text-xs text-muted-foreground">{order.company?.name || order.company?.email || "Unknown Company"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="file-services-chart" className="min-w-0 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base md:text-lg font-semibold">{t("fileServices") || "File Services"}</CardTitle>
                <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">{t("fileServicesPlacedWithinPeriod") || "File services placed within the selected period"}</p>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fileServicesChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} className="text-muted-foreground" interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name={t("fileServices") || "File Services"} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-2xl font-bold text-orange-500">{periodStats.pendingOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("pendingOrders") || "Pending orders"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-500">{periodStats.processingOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("processing") || "Processing"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">{periodStats.completedOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("completedOrders") || "Completed orders"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="revenue-chart" className="min-w-0 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base md:text-lg font-semibold">{t("revenue") || "Revenue"}</CardTitle>
                <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">{t("revenueForCompletedOrders") || "Revenue for completed orders within the selected period"}</p>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} className="text-muted-foreground" interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" tickFormatter={(value) => `€${value}`} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => [`€${value.toFixed(2)}`, t("revenue") || "Revenue"]} />
                      <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name={t("revenue") || "Revenue"} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-2xl font-bold text-primary">{periodStats.totalOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("totalOrders") || "Total orders"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">{periodStats.completedOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("completedOrders") || "Completed"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">€{periodStats.totalRevenue.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{t("totalRevenue") || "Total revenue"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="latest-orders-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">{t("latestOrders") || "Latest Orders"}</CardTitle>
              <Link href="/admin/file-services">
                <Button variant="ghost" size="sm" className="text-primary" data-testid="view-all-orders">
                  {t("viewAllOrders") || "View all orders"}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-4 pb-4">
                  {unifiedLatestOrders.length === 0 ? (
                    <p className="text-muted-foreground py-4">{t("noCompletedOrdersYet") || "No completed orders yet"}</p>
                  ) : (
                    unifiedLatestOrders.map(order => (
                      <Link key={`${order.type}-${order.id}`} href={order.link}>
                        <div className="flex-shrink-0 w-[280px] p-4 rounded-lg border border-border bg-card hover:bg-card/80 transition-all duration-150 cursor-pointer" data-testid={`latest-order-${order.type}-${order.id}`}>
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-xs text-muted-foreground">
                              {order.type === 'file_order' ? `Order nr. #${order.id}` : `#${order.id}`}
                            </span>
                            <Badge variant="default" className={`text-xs ${getOrderTypeBadgeColor(order.type)}`}>
                              {getOrderTypeLabel(order.type)}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium mb-1">{order.companyName}</p>
                          <p className="text-xs text-muted-foreground mb-2 truncate">{order.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
                            <span className="text-sm font-bold text-primary">€{order.amount.toFixed(2)}</span>
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t("newCustomers")}</CardTitle>
                <Link href="/admin/companies">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    {t("viewAll") || "View all"}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {isLoadingCompanies ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : (() => {
                  const newCustomers = companies.filter(company => {
                    if (!company.createdAt || !dateRange?.from || !dateRange?.to) return false;
                    const createdDate = new Date(company.createdAt);
                    return createdDate >= dateRange.from && createdDate <= dateRange.to;
                  });
                  return newCustomers.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">{t("noNewCustomers") || "No new customers in this period"}</p>
                  ) : (
                    <div className="space-y-4">
                      {newCustomers.slice(0, 5).map(company => (
                        <Link key={company.id} href={`/admin/companies/${company.id}`} className="block mb-3 last:mb-0">
                          <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card/95 hover:bg-muted/80 transition-colors duration-100 cursor-pointer">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{company.name || `${company.firstName || ''} ${company.lastName || ''}`.trim() || company.email}</p>
                              <p className="text-xs text-muted-foreground">{company.email} · #{company.id}</p>
                            </div>
                            <Badge 
                              variant="outline"
                              className={company.status === 'active' 
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                                : 'bg-gray-500/20 text-gray-400 border-gray-500/30'}
                            >
                              {t(company.status as any)}
                            </Badge>
                          </div>
                        </Link>
                      ))}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t("latestSupportTickets")}</CardTitle>
                <Link href="/admin/tickets">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    {t("viewAll") || "View all"}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {isLoadingTickets ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : tickets.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">{t("noTicketsYet") || "No support tickets yet"}</p>
                ) : (
                  <div className="space-y-4">
                    {tickets.slice(0, 5).map(ticket => {
                      const ticketCompany = companies.find(c => c.id === ticket.companyId);
                      const statusKey = `ticketStatus${ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}` as any;
                      return (
                        <Link key={ticket.id} href={`/admin/tickets/${ticket.id}`} className="block mb-3 last:mb-0">
                          <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card/95 hover:bg-muted/80 transition-colors duration-100 cursor-pointer">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{ticket.subject}</p>
                              <p className="text-xs text-muted-foreground">{ticketCompany?.name || 'Unknown'} · #{ticket.id}</p>
                            </div>
                            <Badge 
                              variant="outline"
                              className={
                                ticket.status === 'resolved' || ticket.status === 'closed' 
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                                  : ticket.status === 'open' 
                                    ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                                    : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              }
                            >
                              {t(statusKey) || ticket.status}
                            </Badge>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
      </div>
    </DashboardLayout>
  );
}
