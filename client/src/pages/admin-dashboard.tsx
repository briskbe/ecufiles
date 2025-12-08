import { useEffect, useState, useMemo } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileCode, Activity, Building2, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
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
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [fileServicesPeriod, setFileServicesPeriod] = useState("30");
  const [revenuePeriod, setRevenuePeriod] = useState("30");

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

      <div className="space-y-6">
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
      </div>
    </DashboardLayout>
  );
}
