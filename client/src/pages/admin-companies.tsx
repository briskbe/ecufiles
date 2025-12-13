import { useEffect, useState, useMemo } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Users, Search, Eye, Building2, UserCircle, TrendingUp, TrendingDown, Minus, CreditCard, Calendar, X, CalendarDays, ChevronDown, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatDate } from "@/lib/date-utils";
import { useAdminCompaniesRealtime } from "@/hooks/useAdminRealtimeUpdates";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  AreaChart, Area, XAxis, YAxis, Tooltip
} from "recharts";

interface Company {
  id: number;
  customerType: string;
  name: string | null;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: string;
  creditBalance: number;
  createdAt: string;
}

type StatFilter = "all" | "active" | "suspended" | "b2b" | "b2c" | "newThisMonth" | "newLastMonth";
type DatePreset = "all" | "today" | "yesterday" | "last7days" | "last30days" | "thisMonth" | "lastMonth" | "last3months" | "thisYear" | "lastYear";
type SortColumn = "name" | "contactPerson" | "email" | "credits" | "status" | "createdAt";
type SortDirection = "asc" | "desc";

const COLORS = {
  b2b: "#8b5cf6",
  b2c: "#f97316",
  active: "#22c55e",
  suspended: "#ef4444",
  primary: "#3b82f6",
  cyan: "#06b6d4",
};

const getDateRange = (preset: DatePreset): { start: Date | null; end: Date | null } => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (preset) {
    case "today":
      return { start: today, end: now };
    case "yesterday":
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return { start: yesterday, end: today };
    case "last7days":
      const last7 = new Date(today);
      last7.setDate(last7.getDate() - 7);
      return { start: last7, end: now };
    case "last30days":
      const last30 = new Date(today);
      last30.setDate(last30.getDate() - 30);
      return { start: last30, end: now };
    case "thisMonth":
      return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
    case "lastMonth":
      return { 
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1), 
        end: new Date(now.getFullYear(), now.getMonth(), 0) 
      };
    case "last3months":
      return { start: new Date(now.getFullYear(), now.getMonth() - 3, 1), end: now };
    case "thisYear":
      return { start: new Date(now.getFullYear(), 0, 1), end: now };
    case "lastYear":
      return { 
        start: new Date(now.getFullYear() - 1, 0, 1), 
        end: new Date(now.getFullYear() - 1, 11, 31) 
      };
    default:
      return { start: null, end: null };
  }
};

export default function AdminCompanies() {
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeStatFilter, setActiveStatFilter] = useState<StatFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState<SortColumn>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return sortDirection === "asc" 
      ? <ArrowUp className="h-4 w-4 ml-1" /> 
      : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  const datePresets: { value: DatePreset; label: string }[] = [
    { value: "all", label: t("allTime") },
    { value: "today", label: t("today") },
    { value: "yesterday", label: t("yesterday") },
    { value: "last7days", label: t("last7Days") },
    { value: "last30days", label: t("last30Days") },
    { value: "thisMonth", label: t("thisMonth") },
    { value: "lastMonth", label: t("lastMonth") },
    { value: "last3months", label: t("last3Months") },
    { value: "thisYear", label: t("thisYear") },
    { value: "lastYear", label: t("lastYear") },
  ];

  usePageMeta({ titleKey: "pageTitleAdminCompanies", indexable: false });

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
        setIsLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  // Real-time updates via unified admin WebSocket hook (for query invalidation)
  useAdminCompaniesRealtime();

  // Listen for window events dispatched by DashboardLayout's socket
  useEffect(() => {
    const handlePaymentReceived = async () => {
      console.log("Payment received via window event, refreshing companies...");
      try {
        const res = await fetch("/api/admin/companies", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setCompanies(data);
        }
      } catch (error) {
        console.error("Failed to refetch companies:", error);
      }
    };
    window.addEventListener("admin-payment-received", handlePaymentReceived);
    return () => window.removeEventListener("admin-payment-received", handlePaymentReceived);
  }, []);

  const dateFilteredCompanies = useMemo(() => {
    const { start, end } = getDateRange(datePreset);
    if (!start && !end) return companies;
    
    return companies.filter(c => {
      const d = new Date(c.createdAt);
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }, [companies, datePreset]);

  const stats = useMemo(() => {
    const now = new Date();
    const isB2B = (c: Company) => c.customerType === 'business' || c.customerType === 'company';
    
    const monthlyData: { month: string; b2b: number; b2c: number; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthName = monthStart.toLocaleDateString('en-US', { month: 'short' });
      
      const monthCompanies = dateFilteredCompanies.filter(c => {
        const d = new Date(c.createdAt);
        return d >= monthStart && d <= monthEnd;
      });
      
      monthlyData.push({
        month: monthName,
        b2b: monthCompanies.filter(isB2B).length,
        b2c: monthCompanies.filter(c => !isB2B(c)).length,
        total: monthCompanies.length
      });
    }

    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const twoMonthsAgoStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const twoMonthsAgoEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0);

    const newThisMonth = dateFilteredCompanies.filter(c => new Date(c.createdAt) >= thisMonthStart);
    const newLastMonth = dateFilteredCompanies.filter(c => {
      const d = new Date(c.createdAt);
      return d >= lastMonthStart && d <= lastMonthEnd;
    });
    const newTwoMonthsAgo = dateFilteredCompanies.filter(c => {
      const d = new Date(c.createdAt);
      return d >= twoMonthsAgoStart && d <= twoMonthsAgoEnd;
    });

    const calcChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    const active = dateFilteredCompanies.filter(c => c.status === 'active');
    const suspended = dateFilteredCompanies.filter(c => c.status === 'suspended');
    const b2b = dateFilteredCompanies.filter(isB2B);
    const b2c = dateFilteredCompanies.filter(c => !isB2B(c));
    const totalCredits = dateFilteredCompanies.reduce((sum, c) => sum + (Number(c.creditBalance) || 0), 0);

    const typeData = [
      { name: 'B2B', value: b2b.length, color: COLORS.b2b },
      { name: 'B2C', value: b2c.length, color: COLORS.b2c },
    ];

    const statusData = [
      { name: t("active"), value: active.length, color: COLORS.active },
      { name: t("suspended"), value: suspended.length, color: COLORS.suspended },
    ];

    return {
      total: dateFilteredCompanies.length,
      active: active.length,
      suspended: suspended.length,
      b2b: b2b.length,
      b2c: b2c.length,
      totalCredits,
      avgCredits: dateFilteredCompanies.length > 0 ? Math.round(totalCredits / dateFilteredCompanies.length) : 0,
      newThisMonth: newThisMonth.length,
      newLastMonth: newLastMonth.length,
      newThisMonthChange: calcChange(newThisMonth.length, newLastMonth.length),
      newLastMonthChange: calcChange(newLastMonth.length, newTwoMonthsAgo.length),
      b2bPercentage: dateFilteredCompanies.length > 0 ? Math.round((b2b.length / dateFilteredCompanies.length) * 100) : 0,
      activePercentage: dateFilteredCompanies.length > 0 ? Math.round((active.length / dateFilteredCompanies.length) * 100) : 0,
      monthlyData,
      typeData,
      statusData,
    };
  }, [dateFilteredCompanies, t]);

  const filteredCompanies = useMemo(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const isB2B = (c: Company) => c.customerType === 'business' || c.customerType === 'company';

    const filtered = dateFilteredCompanies.filter(c => {
      const matchesSearch = 
        (c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      
      let matchesStatFilter = true;
      if (activeStatFilter === "active") matchesStatFilter = c.status === 'active';
      else if (activeStatFilter === "suspended") matchesStatFilter = c.status === 'suspended';
      else if (activeStatFilter === "b2b") matchesStatFilter = isB2B(c);
      else if (activeStatFilter === "b2c") matchesStatFilter = !isB2B(c);
      else if (activeStatFilter === "newThisMonth") matchesStatFilter = new Date(c.createdAt) >= thisMonthStart;
      else if (activeStatFilter === "newLastMonth") {
        const d = new Date(c.createdAt);
        matchesStatFilter = d >= lastMonthStart && d <= lastMonthEnd;
      }
      
      return matchesSearch && matchesStatus && matchesStatFilter;
    });

    return filtered.sort((a, b) => {
      const multiplier = sortDirection === "asc" ? 1 : -1;
      
      switch (sortColumn) {
        case "name":
          return multiplier * ((a.name || "").localeCompare(b.name || ""));
        case "contactPerson":
          const aContact = `${a.firstName} ${a.lastName}`;
          const bContact = `${b.firstName} ${b.lastName}`;
          return multiplier * aContact.localeCompare(bContact);
        case "email":
          return multiplier * a.email.localeCompare(b.email);
        case "credits":
          return multiplier * (a.creditBalance - b.creditBalance);
        case "status":
          return multiplier * a.status.localeCompare(b.status);
        case "createdAt":
          return multiplier * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        default:
          return 0;
      }
    });
  }, [dateFilteredCompanies, searchTerm, statusFilter, activeStatFilter, sortColumn, sortDirection]);

  const handleStatClick = (filter: StatFilter) => {
    setActiveStatFilter(activeStatFilter === filter ? "all" : filter);
    setStatusFilter("all");
  };

  const handlePieClick = (data: { name: string }) => {
    if (data.name === 'B2B') handleStatClick('b2b');
    else if (data.name === 'B2C') handleStatClick('b2c');
    else if (data.name === t("active")) handleStatClick('active');
    else if (data.name === t("suspended")) handleStatClick('suspended');
  };

  const clearAllFilters = () => {
    setActiveStatFilter("all");
    setStatusFilter("all");
    setDatePreset("all");
    setSearchTerm("");
  };

  const hasActiveFilters = activeStatFilter !== "all" || datePreset !== "all" || searchTerm !== "";

  const ChangeIndicator = ({ value }: { value: number }) => {
    if (value === 0) return (
      <div className="flex items-center gap-1 text-muted-foreground text-sm">
        <Minus className="h-4 w-4" />
        <span>0%</span>
      </div>
    );
    if (value > 0) return (
      <div className="flex items-center gap-1 text-green-500 text-sm font-medium">
        <TrendingUp className="h-4 w-4" />
        <span>+{value}%</span>
      </div>
    );
    return (
      <div className="flex items-center gap-1 text-red-500 text-sm font-medium">
        <TrendingDown className="h-4 w-4" />
        <span>{value}%</span>
      </div>
    );
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>{entry.name}: {entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const currentDateLabel = datePresets.find(p => p.value === datePreset)?.label || t("allTime");

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">
            {t("companies")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            {t("manageCompanies")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="gap-2 min-w-[180px] justify-between"
                data-testid="button-date-filter"
              >
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  <span>{currentDateLabel}</span>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-2" align="end">
              <div className="grid gap-1">
                {datePresets.map((preset) => (
                  <Button
                    key={preset.value}
                    variant={datePreset === preset.value ? "secondary" : "ghost"}
                    className="w-full justify-start text-left font-normal"
                    onClick={() => {
                      setDatePreset(preset.value);
                      setDatePopoverOpen(false);
                    }}
                    data-testid={`date-preset-${preset.value}`}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          {hasActiveFilters && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearAllFilters}
              className="gap-2"
              data-testid="button-clear-filter"
            >
              <X className="h-4 w-4" />
              {t("clearFilter")}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="bg-card/50 backdrop-blur lg:col-span-1" data-testid="chart-customer-type">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">B2B vs B2C</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.typeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    onClick={handlePieClick}
                    className="cursor-pointer"
                  >
                    {stats.typeData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color}
                        stroke={activeStatFilter === entry.name.toLowerCase() ? "#fff" : "transparent"}
                        strokeWidth={3}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-popover border border-border rounded-lg shadow-lg p-3">
                            <p className="font-medium">{data.name}</p>
                            <p className="text-sm text-muted-foreground">{data.value} {t("companies").toLowerCase()}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
              {stats.typeData.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleStatClick(item.name.toLowerCase() as StatFilter)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors duration-100 ${
                    activeStatFilter === item.name.toLowerCase() 
                      ? 'bg-muted ring-2 ring-primary' 
                      : 'hover:bg-muted/50'
                  }`}
                  data-testid={`legend-${item.name.toLowerCase()}`}
                >
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">({item.value})</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur lg:col-span-2" data-testid="chart-monthly-growth">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">{t("newThisMonth")} - 6 {t("months")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorB2B" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.b2b} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.b2b} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorB2C" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.b2c} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.b2c} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="b2b" 
                    name="B2B"
                    stroke={COLORS.b2b} 
                    fillOpacity={1} 
                    fill="url(#colorB2B)" 
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="b2c" 
                    name="B2C"
                    stroke={COLORS.b2c} 
                    fillOpacity={1} 
                    fill="url(#colorB2C)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.b2b }} />
                <span className="text-sm text-muted-foreground">B2B</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.b2c }} />
                <span className="text-sm text-muted-foreground">B2C</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:scale-[1.02] ${activeStatFilter === "all" ? "ring-2 ring-primary" : "hover:ring-1 hover:ring-primary/50"}`}
          onClick={() => handleStatClick("all")}
          data-testid="stat-total"
        >
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10">
                <Users className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("totalCompanies")}</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:scale-[1.02] ${activeStatFilter === "active" ? "ring-2 ring-green-500" : "hover:ring-1 hover:ring-green-500/50"}`}
          onClick={() => handleStatClick("active")}
          data-testid="stat-active"
        >
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-green-500/10">
                <UserCircle className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("active")}</p>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-bold">{stats.active}</p>
                  <span className="text-sm text-green-500 font-medium">{stats.activePercentage}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:scale-[1.02] ${activeStatFilter === "newThisMonth" ? "ring-2 ring-cyan-500" : "hover:ring-1 hover:ring-cyan-500/50"}`}
          onClick={() => handleStatClick("newThisMonth")}
          data-testid="stat-new-this-month"
        >
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10">
                <Calendar className="h-5 w-5 text-cyan-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("newThisMonth")}</p>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-bold">{stats.newThisMonth}</p>
                  <ChangeIndicator value={stats.newThisMonthChange} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:scale-[1.02] ${activeStatFilter === "newLastMonth" ? "ring-2 ring-slate-500" : "hover:ring-1 hover:ring-slate-500/50"}`}
          onClick={() => handleStatClick("newLastMonth")}
          data-testid="stat-new-last-month"
        >
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-500/10">
                <Calendar className="h-5 w-5 text-slate-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("newLastMonth")}</p>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-bold">{stats.newLastMonth}</p>
                  <ChangeIndicator value={stats.newLastMonthChange} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur" data-testid="stat-total-credits">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-yellow-500/10">
                <CreditCard className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("totalCredits")}</p>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-bold font-mono">{stats.totalCredits.toLocaleString()}</p>
                  <span className="text-sm text-muted-foreground">Ø {stats.avgCredits}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchCompanies")}
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-companies"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatuses")}</SelectItem>
            <SelectItem value="active">{t("active")}</SelectItem>
            <SelectItem value="suspended">{t("suspended")}</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 flex-wrap">
          {datePreset !== "all" && (
            <Badge variant="secondary" className="text-sm px-3 py-1.5 gap-1">
              <CalendarDays className="h-3 w-3" />
              {currentDateLabel}
            </Badge>
          )}
          {activeStatFilter !== "all" && (
            <Badge variant="secondary" className="text-sm px-3 py-1.5">
              {activeStatFilter === "active" && t("active")}
              {activeStatFilter === "suspended" && t("suspended")}
              {activeStatFilter === "b2b" && "B2B"}
              {activeStatFilter === "b2c" && "B2C"}
              {activeStatFilter === "newThisMonth" && t("newThisMonth")}
              {activeStatFilter === "newLastMonth" && t("newLastMonth")}
              : {filteredCompanies.length}
            </Badge>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg">{t("noCompaniesFound")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("name")}
                  >
                    <div className="flex items-center">
                      {t("companyName2")}
                      {getSortIcon("name")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("contactPerson")}
                  >
                    <div className="flex items-center">
                      {t("contactPerson")}
                      {getSortIcon("contactPerson")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("email")}
                  >
                    <div className="flex items-center">
                      {t("email")}
                      {getSortIcon("email")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("credits")}
                  >
                    <div className="flex items-center">
                      {t("credits")}
                      {getSortIcon("credits")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("status")}
                  >
                    <div className="flex items-center">
                      {t("status")}
                      {getSortIcon("status")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="font-semibold cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("createdAt")}
                  >
                    <div className="flex items-center">
                      {t("joined")}
                      {getSortIcon("createdAt")}
                    </div>
                  </TableHead>
                  <TableHead className="text-right font-semibold">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.map(company => (
                  <TableRow 
                    key={company.id} 
                    className="hover:bg-muted/30 cursor-pointer" 
                    data-testid={`company-row-${company.id}`}
                    onClick={() => navigate(`/admin/companies/${company.id}`)}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            company.customerType === 'business' || company.customerType === 'company' 
                              ? 'border-purple-500/50 text-purple-500' 
                              : 'border-orange-500/50 text-orange-500'
                          }`}
                        >
                          {company.customerType === 'business' || company.customerType === 'company' ? 'B2B' : 'B2C'}
                        </Badge>
                        {company.name || '-'}
                      </div>
                    </TableCell>
                    <TableCell>{company.firstName} {company.lastName}</TableCell>
                    <TableCell className="text-muted-foreground">{company.email}</TableCell>
                    <TableCell>
                      <span className={`font-mono font-bold ${company.creditBalance > 50 ? 'text-green-500' : company.creditBalance > 10 ? 'text-primary' : 'text-orange-500'}`}>
                        {company.creditBalance}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={company.status === 'active' ? 'default' : 'destructive'} className="font-medium">
                        {company.status === 'active' ? t("active") : t("suspended")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(company.createdAt)}</TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/admin/companies/${company.id}`}>
                        <Button variant="ghost" size="sm" className="gap-1.5" data-testid={`button-view-${company.id}`}>
                          <Eye className="h-4 w-4" />
                          {t("view")}
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
