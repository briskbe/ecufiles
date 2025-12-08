import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  FileCode, 
  Search, 
  Download, 
  Clock, 
  CheckCircle2, 
  Loader2,
  Calendar,
  ChevronDown,
  X,
  Eye
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import { Link } from "wouter";

interface FileOrder {
  id: number;
  companyId: number;
  companyName?: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleGeneration: string | null;
  engine: string | null;
  vin: string | null;
  ecuType: string | null;
  tuningStage: string;
  options: string[];
  status: string;
  creditsUsed: number;
  comments: string | null;
  createdAt: string;
}

type DatePreset = "all" | "today" | "yesterday" | "last7days" | "last30days" | "thisMonth" | "lastMonth" | "last3months" | "thisYear";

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
    default:
      return { start: null, end: null };
  }
};

export default function AdminFileServices() {
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);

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
  ];

  useEffect(() => {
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
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);


  const dateFilteredOrders = useMemo(() => {
    const { start, end } = getDateRange(datePreset);
    if (!start && !end) return orders;
    
    return orders.filter(o => {
      const d = new Date(o.createdAt);
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }, [orders, datePreset]);

  const stats = useMemo(() => {
    const open = dateFilteredOrders.filter(o => o.status === 'pending').length;
    const waiting = dateFilteredOrders.filter(o => o.status === 'processing').length;
    const completed = dateFilteredOrders.filter(o => o.status === 'completed').length;
    
    return { open, waiting, completed, total: dateFilteredOrders.length };
  }, [dateFilteredOrders]);

  const filteredOrders = useMemo(() => {
    let result = dateFilteredOrders;

    if (statusFilter !== "all") {
      result = result.filter(o => o.status === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(o => 
        o.vehicleMake.toLowerCase().includes(term) ||
        o.vehicleModel.toLowerCase().includes(term) ||
        o.id.toString().includes(term) ||
        (o.vin && o.vin.toLowerCase().includes(term)) ||
        (o.companyName && o.companyName.toLowerCase().includes(term))
      );
    }

    return result;
  }, [dateFilteredOrders, statusFilter, searchTerm]);

  const exportToCSV = () => {
    const headers = ["ID", "Company", "Vehicle", "Engine", "VIN", "ECU", "Stage", "Options", "Status", "Credits", "Date"];
    const rows = filteredOrders.map(o => [
      o.id,
      o.companyName || `Company #${o.companyId}`,
      `${o.vehicleMake} ${o.vehicleModel} ${o.vehicleGeneration || ''}`.trim(),
      o.engine || '',
      o.vin || '',
      o.ecuType || '',
      o.tuningStage,
      o.options?.join(', ') || '',
      o.status,
      o.creditsUsed,
      formatDate(o.createdAt)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `file-services-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-blue-500 border-blue-500/30 bg-blue-500/10">{t("open")}</Badge>;
      case "processing":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">{t("waiting")}</Badge>;
      case "completed":
        return <Badge variant="secondary" className="text-green-500 bg-green-500/10">{t("completed")}</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="text-red-500 bg-red-500/10">{t("cancelled")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("fileServices")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageFileServices")}</p>
        </div>
        <Button onClick={exportToCSV} variant="outline" className="gap-2" data-testid="button-export">
          <Download className="h-4 w-4" />
          {t("exportCSV")}
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-4">
        <Card 
          className={`bg-card/50 backdrop-blur border-primary/20 cursor-pointer transition-all hover:bg-primary/10 ${statusFilter === 'all' ? 'ring-2 ring-primary' : ''}`}
          data-testid="stat-all"
          onClick={() => setStatusFilter('all')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("all")}</CardTitle>
            <FileCode className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{orders.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("totalOrders")}</p>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur border-blue-500/20 cursor-pointer transition-all hover:bg-blue-500/10 ${statusFilter === 'pending' ? 'ring-2 ring-blue-500' : ''}`}
          data-testid="stat-open"
          onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("open")}</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-500">{stats.open}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("pendingOrders")}</p>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur border-orange-500/20 cursor-pointer transition-all hover:bg-orange-500/10 ${statusFilter === 'processing' ? 'ring-2 ring-orange-500' : ''}`}
          data-testid="stat-waiting"
          onClick={() => setStatusFilter(statusFilter === 'processing' ? 'all' : 'processing')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("waiting")}</CardTitle>
            <Loader2 className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-500">{stats.waiting}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("inProcessing")}</p>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur border-green-500/20 cursor-pointer transition-all hover:bg-green-500/10 ${statusFilter === 'completed' ? 'ring-2 ring-green-500' : ''}`}
          data-testid="stat-completed"
          onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("completed")}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{stats.completed}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("totalCompleted")}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <FileCode className="h-5 w-5 text-primary" />
              {t("allFileServices")} ({filteredOrders.length})
            </CardTitle>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("searchOrders")}
                  className="pl-10 h-9 w-[200px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] h-9" data-testid="select-status">
                  <SelectValue placeholder={t("allStatuses")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allStatuses")}</SelectItem>
                  <SelectItem value="pending">{t("open")}</SelectItem>
                  <SelectItem value="processing">{t("waiting")}</SelectItem>
                  <SelectItem value="completed">{t("completed")}</SelectItem>
                  <SelectItem value="cancelled">{t("cancelled")}</SelectItem>
                </SelectContent>
              </Select>

              <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 gap-2"
                    data-testid="button-date-filter"
                  >
                    <Calendar className="h-4 w-4" />
                    {datePresets.find(p => p.value === datePreset)?.label}
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-2" align="end">
                  <div className="space-y-1">
                    {datePresets.map((preset) => (
                      <button
                        key={preset.value}
                        onClick={() => {
                          setDatePreset(preset.value);
                          setDatePopoverOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                          datePreset === preset.value 
                            ? 'bg-primary text-primary-foreground' 
                            : 'hover:bg-muted'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              {(searchTerm || statusFilter !== "all" || datePreset !== "all") && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setDatePreset("all");
                  }}
                  className="h-9 px-2"
                  data-testid="button-clear-filters"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">{t("noOrdersFound")}</p>
            </div>
          ) : (
            <div className="rounded-md border border-border overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">{t("id")}</TableHead>
                    <TableHead>{t("customer")}</TableHead>
                    <TableHead>{t("vehicle")}</TableHead>
                    <TableHead>{t("engine")}</TableHead>
                    <TableHead>{t("service")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map(order => (
                    <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                      <TableCell className="font-mono text-xs font-bold">#{order.id}</TableCell>
                      <TableCell className="text-sm">
                        {order.companyName || `#${order.companyId}`}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{order.vehicleMake} {order.vehicleModel}</div>
                        {order.vehicleGeneration && (
                          <div className="text-xs text-muted-foreground">{order.vehicleGeneration}</div>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {order.engine || '-'}
                      </TableCell>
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
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="font-mono font-bold">{order.creditsUsed}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/admin/file-services/${order.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-view-${order.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
