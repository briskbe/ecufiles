import { useEffect, useState, useMemo } from "react";
import { useLocation, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, FileCode, Activity, Search, MoreHorizontal, CheckCircle, XCircle, Building2, Settings, Plus, Minus, Save, Clock, Phone, MapPin, TrendingUp, Euro, ChevronRight } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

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

export default function AdminDashboard() {
  const [location] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();
  const { resolveStage } = useTuningGroupResolver();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditOperation, setCreditOperation] = useState<"add" | "remove">("add");
  const [fileServicesPeriod, setFileServicesPeriod] = useState("30");
  const [revenuePeriod, setRevenuePeriod] = useState("30");

  const activeTab = location.includes("/orders") ? "orders" : location.includes("/companies") ? "companies" : location.includes("/settings") ? "settings" : "overview";

  const CREDIT_PRICE = 55;

  const fileServicesChartData = useMemo(() => {
    const days = parseInt(fileServicesPeriod);
    const data: { date: string; count: number }[] = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const count = orders.filter(o => {
        const orderDate = new Date(o.createdAt).toISOString().split('T')[0];
        return orderDate === dateStr;
      }).length;
      
      data.push({ date: displayDate, count });
    }
    return data;
  }, [orders, fileServicesPeriod]);

  const revenueChartData = useMemo(() => {
    const days = parseInt(revenuePeriod);
    const data: { date: string; revenue: number }[] = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dayRevenue = orders
        .filter(o => o.status === 'completed' && o.completedAt)
        .filter(o => {
          const completedDate = new Date(o.completedAt!).toISOString().split('T')[0];
          return completedDate === dateStr;
        })
        .reduce((sum, o) => sum + (o.creditsUsed * CREDIT_PRICE), 0);
      
      data.push({ date: displayDate, revenue: dayRevenue });
    }
    return data;
  }, [orders, revenuePeriod]);

  const revenueStats = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const completedOrders = orders.filter(o => o.status === 'completed' && o.completedAt);
    
    const thisWeek = completedOrders
      .filter(o => new Date(o.completedAt!) >= startOfWeek)
      .reduce((sum, o) => sum + (o.creditsUsed * CREDIT_PRICE), 0);
    
    const thisMonth = completedOrders
      .filter(o => new Date(o.completedAt!) >= startOfMonth)
      .reduce((sum, o) => sum + (o.creditsUsed * CREDIT_PRICE), 0);
    
    const lastMonth = completedOrders
      .filter(o => {
        const d = new Date(o.completedAt!);
        return d >= startOfLastMonth && d <= endOfLastMonth;
      })
      .reduce((sum, o) => sum + (o.creditsUsed * CREDIT_PRICE), 0);

    return { thisWeek, thisMonth, lastMonth };
  }, [orders]);

  const latestCompletedOrders = useMemo(() => {
    return orders
      .filter(o => o.status === 'completed')
      .sort((a, b) => new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime())
      .slice(0, 10);
  }, [orders]);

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

    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/admin/orders", { credentials: "include" });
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

    fetchCompanies();
    fetchOrders();
  }, []);

  const handleStatusChange = async (companyId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/companies/${companyId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setCompanies(companies.map(c => c.id === companyId ? { ...c, status: newStatus } : c));
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleOrderStatusChange = async (orderId: number, newStatus: string) => {
    try {
      const formData = new FormData();
      formData.append("status", newStatus);
      
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (error) {
      console.error("Failed to update order status:", error);
    }
  };

  const openCreditDialog = (company: Company, operation: "add" | "remove") => {
    setSelectedCompany(company);
    setCreditOperation(operation);
    setCreditAmount("");
    setCreditDialogOpen(true);
  };

  const handleCreditChange = async () => {
    if (!selectedCompany || !creditAmount) return;
    
    const amount = parseInt(creditAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: t("error"), description: "Please enter a valid amount", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch(`/api/admin/companies/${selectedCompany.id}/credits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          amount: creditOperation === "add" ? amount : -amount,
          description: creditOperation === "add" ? "Admin credit addition" : "Admin credit deduction"
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setCompanies(companies.map(c => 
          c.id === selectedCompany.id ? { ...c, creditBalance: data.newBalance } : c
        ));
        toast({ 
          title: t("success"), 
          description: `${creditOperation === "add" ? "Added" : "Removed"} ${amount} credits ${creditOperation === "add" ? "to" : "from"} ${selectedCompany.name}` 
        });
        setCreditDialogOpen(false);
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message || "Failed to update credits", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to update credits:", error);
      toast({ title: t("error"), description: "Failed to update credits", variant: "destructive" });
    }
  };


  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter(o =>
    o.vehicleMake.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.id.toString().includes(searchTerm)
  );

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
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur" data-testid="stat-companies">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalCompanies")}</CardTitle>
            <Building2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCompanies}</div>
            <p className="text-xs text-muted-foreground">{stats.activeCompanies} {t("active")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur" data-testid="stat-active">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("activeCompanies")}</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCompanies}</div>
            <p className="text-xs text-muted-foreground">{t("currentlyActive")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur" data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("pendingOrders")}</CardTitle>
            <Activity className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">{t("awaitingProcessing")}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur" data-testid="stat-completed">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("completedOrders")}</CardTitle>
            <FileCode className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedOrders}</div>
            <p className="text-xs text-muted-foreground">{t("totalCompleted")}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={activeTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
          <TabsTrigger value="companies">{t("companies")}</TabsTrigger>
          <TabsTrigger value="orders">{t("fileOrders")}</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="h-4 w-4 mr-1" />{t("settings")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="file-services-chart">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg font-semibold">{t("fileServices") || "File Services"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{t("fileServicesPlacedWithinPeriod") || "File services placed within the selected period"}</p>
                </div>
                <Select value={fileServicesPeriod} onValueChange={setFileServicesPeriod}>
                  <SelectTrigger className="w-[160px]" data-testid="select-file-services-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">{t("past7Days") || "Past 7 days"}</SelectItem>
                    <SelectItem value="14">{t("past14Days") || "Past 14 days"}</SelectItem>
                    <SelectItem value="30">{t("past30Days") || "Past 30 days"}</SelectItem>
                    <SelectItem value="90">{t("past90Days") || "Past 90 days"}</SelectItem>
                  </SelectContent>
                </Select>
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
                    <p className="text-2xl font-bold text-orange-500">{stats.pendingOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("pendingOrders") || "Pending orders"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-500">{orders.filter(o => o.status === 'processing').length}</p>
                    <p className="text-xs text-muted-foreground">{t("processing") || "Processing"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">{stats.completedOrders}</p>
                    <p className="text-xs text-muted-foreground">{t("completedOrders") || "Completed orders"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="revenue-chart">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg font-semibold">{t("orders") || "Orders"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{t("revenueForCompletedOrders") || "Revenue for completed orders, placed within the selected period"}</p>
                </div>
                <Select value={revenuePeriod} onValueChange={setRevenuePeriod}>
                  <SelectTrigger className="w-[160px]" data-testid="select-revenue-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">{t("past7Days") || "Past 7 days"}</SelectItem>
                    <SelectItem value="14">{t("past14Days") || "Past 14 days"}</SelectItem>
                    <SelectItem value="30">{t("past30Days") || "Past 30 days"}</SelectItem>
                    <SelectItem value="90">{t("past90Days") || "Past 90 days"}</SelectItem>
                  </SelectContent>
                </Select>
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
                    <p className="text-2xl font-bold text-primary">€{revenueStats.thisWeek.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{t("thisWeek") || "This week"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">€{revenueStats.thisMonth.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{t("thisMonth") || "This month"}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-muted-foreground">€{revenueStats.lastMonth.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{t("lastMonth") || "Last month"}</p>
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
                  {latestCompletedOrders.length === 0 ? (
                    <p className="text-muted-foreground py-4">{t("noCompletedOrdersYet") || "No completed orders yet"}</p>
                  ) : (
                    latestCompletedOrders.map(order => {
                      const orderCompany = companies.find(c => c.id === order.companyId);
                      return (
                        <Link key={order.id} href={`/admin/file-services/${order.id}`}>
                          <div className="flex-shrink-0 w-[280px] p-4 rounded-lg border bg-card hover:bg-accent transition-colors cursor-pointer" data-testid={`latest-order-${order.id}`}>
                            <div className="flex items-start justify-between mb-2">
                              <span className="text-xs text-muted-foreground">Order nr. #{order.id}</span>
                              <Badge variant="default" className="text-xs">{order.status}</Badge>
                            </div>
                            <p className="text-sm font-medium mb-1">{orderCompany?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground mb-2">{order.vehicleMake} {order.vehicleModel}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">{formatDate(order.completedAt || order.createdAt)}</span>
                              <span className="text-sm font-bold text-primary">€{(order.creditsUsed * CREDIT_PRICE).toFixed(2)}</span>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("recentCompanies")}</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingCompanies ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : companies.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">{t("noCompaniesYet")}</p>
                ) : (
                  <div className="space-y-3">
                    {companies.slice(0, 5).map(company => (
                      <div key={company.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="font-medium">{company.name}</p>
                          <p className="text-sm text-muted-foreground">{company.email}</p>
                        </div>
                        <Badge variant={company.status === 'active' ? 'default' : 'secondary'}>
                          {company.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("recentOrders")}</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingOrders ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">{t("noOrdersYet")}</p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="font-medium">{order.vehicleMake} {order.vehicleModel}</p>
                          <p className="text-sm text-muted-foreground">{resolveStage(order.tuningStage)} - #{order.id}</p>
                        </div>
                        <Badge variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}>
                          {order.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="companies" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchCompanies")}
                className="pl-10 h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-companies"
              />
            </div>
          </div>

          <div className="rounded-md border border-border bg-card overflow-x-auto">
            {isLoadingCompanies ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredCompanies.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("noCompaniesFound")}</p>
              </div>
            ) : (
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("companyName2")}</TableHead>
                    <TableHead>{t("contact")}</TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("joined")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCompanies.map(company => (
                    <TableRow key={company.id} data-testid={`company-row-${company.id}`}>
                      <TableCell className="font-medium">{company.name}</TableCell>
                      <TableCell>{company.email}</TableCell>
                      <TableCell>
                        <span className={`font-mono font-bold ${company.creditBalance > 50 ? 'text-green-500' : company.creditBalance > 10 ? 'text-primary' : 'text-orange-500'}`}>
                          {company.creditBalance}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={company.status === 'active' ? 'default' : 'secondary'}>
                          {company.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(company.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-actions-${company.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openCreditDialog(company, "add")}>
                              <Plus className="mr-2 h-4 w-4" />
                              {t("addCredits")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openCreditDialog(company, "remove")}>
                              <Minus className="mr-2 h-4 w-4" />
                              {t("removeCredits")}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {company.status === 'active' ? (
                              <DropdownMenuItem onClick={() => handleStatusChange(company.id, 'suspended')} className="text-destructive">
                                <XCircle className="mr-2 h-4 w-4" />
                                {t("suspend")}
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleStatusChange(company.id, 'active')}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                {t("activate")}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchOrders")}
                className="pl-10 h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-orders"
              />
            </div>
          </div>

          <div className="rounded-md border border-border bg-card overflow-x-auto">
            {isLoadingOrders ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("noOrdersFound")}</p>
              </div>
            ) : (
              <Table className="min-w-[700px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("id")}</TableHead>
                    <TableHead>{t("vehicle")}</TableHead>
                    <TableHead>{t("service")}</TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map(order => (
                    <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                      <TableCell className="font-mono text-xs">#{order.id}</TableCell>
                      <TableCell className="font-medium">{order.vehicleMake} {order.vehicleModel}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="secondary">
                            {resolveStage(order.tuningStage)}
                          </Badge>
                          {order.options?.map((option: string, idx: number) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {option}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{order.creditsUsed}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-order-actions-${order.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {order.status === 'pending' && (
                              <DropdownMenuItem onClick={() => handleOrderStatusChange(order.id, 'processing')}>
                                <Activity className="mr-2 h-4 w-4" />
                                {t("markProcessing")}
                              </DropdownMenuItem>
                            )}
                            {(order.status === 'pending' || order.status === 'processing') && (
                              <DropdownMenuItem onClick={() => handleOrderStatusChange(order.id, 'completed')}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                {t("markCompleted")}
                              </DropdownMenuItem>
                            )}
                            {order.status !== 'cancelled' && order.status !== 'completed' && (
                              <DropdownMenuItem onClick={() => handleOrderStatusChange(order.id, 'cancelled')} className="text-destructive">
                                <XCircle className="mr-2 h-4 w-4" />
                                {t("cancel")}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCode className="h-5 w-5" />
                  {t("servicePricing")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("stage1Price")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" defaultValue="3" className="w-24" data-testid="input-stage1-price" />
                    <span className="text-muted-foreground">{t("credits")}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("stage2Price")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" defaultValue="5" className="w-24" data-testid="input-stage2-price" />
                    <span className="text-muted-foreground">{t("credits")}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("originalFilePrice")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" defaultValue="2" className="w-24" data-testid="input-original-price" />
                    <span className="text-muted-foreground">{t("credits")}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("additionalOptionPrice")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" defaultValue="1" className="w-24" data-testid="input-option-price" />
                    <span className="text-muted-foreground">{t("creditsPerOption")}</span>
                  </div>
                </div>
                <Button className="mt-4" data-testid="button-save-pricing">
                  <Save className="mr-2 h-4 w-4" />
                  {t("savePricing")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {t("openingHours")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("weekdays")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="time" defaultValue="09:00" className="w-32" data-testid="input-weekday-open" />
                    <span className="text-muted-foreground">-</span>
                    <Input type="time" defaultValue="18:00" className="w-32" data-testid="input-weekday-close" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("saturday")}</Label>
                  <div className="flex items-center gap-2">
                    <Input type="time" defaultValue="10:00" className="w-32" data-testid="input-saturday-open" />
                    <span className="text-muted-foreground">-</span>
                    <Input type="time" defaultValue="14:00" className="w-32" data-testid="input-saturday-close" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("sunday")}</Label>
                  <p className="text-sm text-muted-foreground">{t("closed")}</p>
                </div>
                <Button className="mt-4" data-testid="button-save-hours">
                  <Save className="mr-2 h-4 w-4" />
                  {t("saveHours")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  {t("contactInfo")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("phone")}</Label>
                  <Input type="tel" defaultValue="+31 6 12345678" data-testid="input-phone" />
                </div>
                <div className="space-y-2">
                  <Label>{t("email")}</Label>
                  <Input type="email" defaultValue="info@tunedflow.com" data-testid="input-contact-email" />
                </div>
                <div className="space-y-2">
                  <Label>{t("whatsapp")}</Label>
                  <Input type="tel" defaultValue="+31 6 12345678" data-testid="input-whatsapp" />
                </div>
                <Button className="mt-4" data-testid="button-save-contact">
                  <Save className="mr-2 h-4 w-4" />
                  {t("saveContact")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {t("address")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("street")}</Label>
                  <Input defaultValue="Industrieweg 123" data-testid="input-street" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("postalCode")}</Label>
                    <Input defaultValue="1234 AB" data-testid="input-postal" />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("city")}</Label>
                    <Input defaultValue="Amsterdam" data-testid="input-city" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("country")}</Label>
                  <Input defaultValue="Netherlands" data-testid="input-country" />
                </div>
                <Button className="mt-4" data-testid="button-save-address">
                  <Save className="mr-2 h-4 w-4" />
                  {t("saveAddress")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={creditDialogOpen} onOpenChange={setCreditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {creditOperation === "add" ? t("addCredits") : t("removeCredits")} - {selectedCompany?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t("currentBalance")}: <span className="font-mono font-bold">{selectedCompany?.creditBalance}</span> {t("credits")}</Label>
            </div>
            <div className="space-y-2">
              <Label>{t("amount")}</Label>
              <Input 
                type="number" 
                value={creditAmount} 
                onChange={(e) => setCreditAmount(e.target.value)} 
                placeholder={t("enterAmount")}
                data-testid="input-credit-amount"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreditDialogOpen(false)} data-testid="button-cancel-credits">
              {t("cancel")}
            </Button>
            <Button onClick={handleCreditChange} data-testid="button-confirm-credits">
              {creditOperation === "add" ? t("addCredits") : t("removeCredits")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
