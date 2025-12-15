import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Receipt, 
  Search, 
  Download, 
  Clock, 
  CheckCircle2, 
  Loader2,
  Calendar,
  ChevronDown,
  X,
  Eye,
  FileText,
  Car,
  Building2
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useTuningGroupResolver, useTuningOptionResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import { useAdminOrdersRealtime } from "@/hooks/useAdminRealtimeUpdates";
import type { Company } from "@shared/schema";

interface FileOrderWithCompany {
  id: number;
  companyId: number;
  vehicleMake: string;
  vehicleModel: string;
  vehicleGeneration: string | null;
  engine: string | null;
  vin: string | null;
  ecuType: string | null;
  toolUsed: string | null;
  tuningStage: string;
  options: string[];
  additionalComments: string | null;
  originalFileName: string | null;
  originalFileUrl: string | null;
  modifiedFileUrl: string | null;
  status: string;
  creditsUsed: number;
  createdAt: string | null;
  completedAt: string | null;
  company: Company;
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

export default function AdminOrders() {
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const { resolveOption } = useTuningOptionResolver();
  const [orders, setOrders] = useState<FileOrderWithCompany[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<FileOrderWithCompany | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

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
      setIsLoading(false);
    }
  };

  usePageMeta({ titleKey: "pageTitleAdminOrders", indexable: false });

  useEffect(() => {
    fetchOrders();
  }, []);

  // Real-time updates via unified admin WebSocket hook (for query invalidation)
  useAdminOrdersRealtime();

  // Listen for window events dispatched by DashboardLayout's socket
  useEffect(() => {
    const handleNewOrder = () => {
      console.log("New order received via window event, refreshing orders list...");
      fetchOrders();
    };
    window.addEventListener("admin-new-order", handleNewOrder);
    return () => window.removeEventListener("admin-new-order", handleNewOrder);
  }, []);


  const dateFilteredOrders = useMemo(() => {
    const { start, end } = getDateRange(datePreset);
    if (!start && !end) return orders;
    
    return orders.filter(o => {
      if (!o.createdAt) return false;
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
    const totalCredits = dateFilteredOrders.reduce((sum, o) => sum + (Number(o.creditsUsed) || 0), 0);
    
    return { open, waiting, completed, total: dateFilteredOrders.length, totalCredits };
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
        (o.company.name && o.company.name.toLowerCase().includes(term)) ||
        (o.company.email && o.company.email.toLowerCase().includes(term))
      );
    }

    return result;
  }, [dateFilteredOrders, statusFilter, searchTerm]);

  const downloadInvoice = async (orderId: number) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/invoice`, { credentials: "include" });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${orderId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Failed to download invoice:", error);
    }
  };

  const exportToCSV = () => {
    const headers = ["ID", "Company", "Email", "Vehicle", "Engine", "VIN", "ECU", "Stage", "Options", "Status", "Credits", "Date"];
    const rows = filteredOrders.map(o => [
      o.id,
      o.company.name || '',
      o.company.email,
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
    link.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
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

  const openDetails = (order: FileOrderWithCompany) => {
    setSelectedOrder(order);
    setDetailsOpen(true);
  };


  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("orders")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageOrders")}</p>
        </div>
        <Button onClick={exportToCSV} variant="outline" className="gap-2" data-testid="button-export">
          <Download className="h-4 w-4" />
          {t("exportCSV")}
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur border-blue-500/20" data-testid="stat-open">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("open")}</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-500">{stats.open}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("pendingOrders")}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-orange-500/20" data-testid="stat-waiting">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("waiting")}</CardTitle>
            <Loader2 className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-500">{stats.waiting}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("inProcessing")}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-green-500/20" data-testid="stat-completed">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("completed")}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{stats.completed}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("totalCompleted")}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-primary/20" data-testid="stat-credits">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("credits")}</CardTitle>
            <Receipt className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.totalCredits}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("totalCreditsUsed")}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              {t("allOrders")} ({filteredOrders.length})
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
              <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">{t("noOrdersFound")}</p>
            </div>
          ) : (
            <div className="rounded-md border border-border overflow-x-auto">
              <Table className="min-w-[1000px]">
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
                      <TableCell>
                        <div className="font-medium">{order.company.name || 'N/A'}</div>
                        <div className="text-xs text-muted-foreground">{order.company.email}</div>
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
                              {resolveOption(option)}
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
                        <div className="flex items-center justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8" 
                            onClick={() => openDetails(order)}
                            data-testid={`button-view-${order.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8" 
                            onClick={() => downloadInvoice(order.id)}
                            data-testid={`button-invoice-${order.id}`}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              {t("orderDetails")} #{selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6 py-4">
              <div className="flex items-center justify-between">
                {getStatusBadge(selectedOrder.status)}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => downloadInvoice(selectedOrder.id)}
                >
                  <FileText className="h-4 w-4" />
                  {t("downloadInvoice")}
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {t("customer")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <p className="font-medium">{selectedOrder.company.name || 'N/A'}</p>
                    <p className="text-muted-foreground">{selectedOrder.company.email}</p>
                    {selectedOrder.company.phone && (
                      <p className="text-muted-foreground">{selectedOrder.company.phone}</p>
                    )}
                    {selectedOrder.company.street && (
                      <p className="text-muted-foreground">
                        {selectedOrder.company.street} {selectedOrder.company.houseNumber}
                      </p>
                    )}
                    {(selectedOrder.company.postalCode || selectedOrder.company.city) && (
                      <p className="text-muted-foreground">
                        {selectedOrder.company.postalCode} {selectedOrder.company.city}
                      </p>
                    )}
                    {selectedOrder.company.country && (
                      <p className="text-muted-foreground">{selectedOrder.company.country}</p>
                    )}
                    {selectedOrder.company.vatNumber && (
                      <p className="text-muted-foreground">VAT: {selectedOrder.company.vatNumber}</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Car className="h-4 w-4" />
                      {t("vehicle")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <p className="font-medium">{selectedOrder.vehicleMake} {selectedOrder.vehicleModel}</p>
                    {selectedOrder.vehicleGeneration && (
                      <p className="text-muted-foreground">{selectedOrder.vehicleGeneration}</p>
                    )}
                    {selectedOrder.engine && (
                      <p className="text-muted-foreground">{t("engine")}: {selectedOrder.engine}</p>
                    )}
                    {selectedOrder.vin && (
                      <p className="text-muted-foreground font-mono text-xs">VIN: {selectedOrder.vin}</p>
                    )}
                    {selectedOrder.ecuType && (
                      <p className="text-muted-foreground">ECU: {selectedOrder.ecuType}</p>
                    )}
                    {selectedOrder.toolUsed && (
                      <p className="text-muted-foreground">{t("toolUsed")}: {selectedOrder.toolUsed}</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{t("serviceDetails")}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("tuningStage")}:</span>
                    <Badge variant="secondary">{resolveStage(selectedOrder.tuningStage)}</Badge>
                  </div>
                  {selectedOrder.options && selectedOrder.options.length > 0 && (
                    <div className="flex justify-between items-start">
                      <span className="text-muted-foreground">{t("options")}:</span>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {selectedOrder.options.map((opt, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{opt}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("creditsUsed")}:</span>
                    <span className="font-mono font-bold">{selectedOrder.creditsUsed}</span>
                  </div>
                  {selectedOrder.originalFileName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("originalFile")}:</span>
                      <span className="text-xs font-mono truncate max-w-[200px]">{selectedOrder.originalFileName}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {selectedOrder.additionalComments && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{t("additionalComments")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedOrder.additionalComments}
                    </p>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-between text-xs text-muted-foreground pt-4 border-t">
                <span>{t("created")}: {formatDate(selectedOrder.createdAt)}</span>
                {selectedOrder.completedAt && (
                  <span>{t("completed")}: {formatDate(selectedOrder.completedAt)}</span>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
