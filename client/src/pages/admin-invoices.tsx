import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import JSZip from "jszip";
import { usePageMeta } from "@/hooks/usePageMeta";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { 
  Receipt, 
  Search, 
  Download, 
  FileDown, 
  TrendingUp,
  Euro,
  Calendar,
  Users,
  Filter,
  Loader2,
  ExternalLink,
  Wallet,
  Pencil,
  RefreshCw,
  Plus,
  Wrench,
  CreditCard,
  ListOrdered
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface Invoice {
  id: number;
  invoiceNumber: string;
  companyId: number;
  molliePaymentId: string | null;
  credits: number;
  subtotalAmount: string;
  vatPercentage: string;
  vatAmount: string;
  totalAmount: string;
  vatExempted: boolean;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerVatNumber: string | null;
  customerCountry: string;
  pdfUrl: string | null;
  status: string;
  createdAt: string;
}

interface Company {
  id: number;
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isAdmin: boolean;
}

export default function AdminInvoices() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInvoices, setSelectedInvoices] = useState<number[]>([]);
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [statsDateRange, setStatsDateRange] = useState<DateRange | undefined>(undefined);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [editCredits, setEditCredits] = useState("");
  const [editCustomerName, setEditCustomerName] = useState("");
  const [editCustomerEmail, setEditCustomerEmail] = useState("");
  const [editCustomerAddress, setEditCustomerAddress] = useState("");
  const [editCustomerVatNumber, setEditCustomerVatNumber] = useState("");
  const [editCustomerCountry, setEditCustomerCountry] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [regeneratePdf, setRegeneratePdf] = useState(true);
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createCompanyId, setCreateCompanyId] = useState<number | null>(null);
  const [createCredits, setCreateCredits] = useState("");
  const [createAmount, setCreateAmount] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createMolliePaymentId, setCreateMolliePaymentId] = useState("");

  usePageMeta({ titleKey: "pageTitleAdminInvoices", indexable: false });

  const { data: companies = [] } = useQuery<Company[]>({
    queryKey: ["/api/admin/companies"],
    queryFn: async () => {
      const res = await fetch("/api/admin/companies", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch companies");
      return res.json();
    },
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (data: { 
      companyId: number; 
      credits: string; 
      amountEuros: string;
      description: string;
      molliePaymentId?: string | null;
    }) => {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          companyId: data.companyId,
          credits: data.credits,
          amountEuros: data.amountEuros,
          description: data.description || undefined,
          molliePaymentId: data.molliePaymentId || null,
        }),
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        throw new Error(resData.message || "Failed to create invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/invoices"] });
      toast.success("Invoice created successfully");
      setShowCreateDialog(false);
      setCreateCompanyId(null);
      setCreateCredits("");
      setCreateAmount("");
      setCreateDescription("");
      setCreateMolliePaymentId("");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const backfillInvoicesMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/invoices/backfill", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        throw new Error(resData.message || "Failed to run backfill");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/invoices"] });
      const msg = `Backfill complete: ${data.created?.length || 0} created, ${data.skipped?.length || 0} skipped, ${data.errors?.length || 0} errors`;
      if (data.created?.length > 0) {
        toast.success(msg);
      } else if (data.errors?.length > 0) {
        toast.warning(msg);
      } else {
        toast.info(msg);
      }
      if (data.sequenceSync?.synced) {
        toast.info(`Invoice sequence synced: ${data.sequenceSync.previousValue} → ${data.sequenceSync.newValue}`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const mollieBackfillMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/invoices/backfill-from-mollie", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        throw new Error(resData.message || "Failed to run Mollie backfill");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/invoices"] });
      const msg = `Mollie backfill: ${data.created?.length || 0} created, ${data.skipped?.length || 0} skipped, ${data.errors?.length || 0} errors`;
      if (data.created?.length > 0) {
        toast.success(msg);
      } else if (data.errors?.length > 0) {
        toast.warning(msg);
      } else {
        toast.info(msg);
      }
      if (data.sequenceSync?.synced) {
        toast.info(`Invoice sequence synced: ${data.sequenceSync.previousValue} → ${data.sequenceSync.newValue}`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const renumberMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/invoices/renumber", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        throw new Error(resData.message || "Failed to renumber invoices");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/invoices"] });
      const msg = `Renumbering: ${data.updated?.length || 0} updated, ${data.skipped?.length || 0} skipped, ${data.errors?.length || 0} errors`;
      if (data.updated?.length > 0) {
        toast.success(msg);
      } else if (data.errors?.length > 0) {
        toast.warning(msg);
      } else {
        toast.info("All invoices already have correct sequential numbers");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateInvoice = () => {
    if (!createCompanyId) {
      toast.error("Please select a customer");
      return;
    }
    if (!createCredits || parseFloat(createCredits) < 0) {
      toast.error("Please enter valid credits");
      return;
    }
    if (!createAmount || parseFloat(createAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    createInvoiceMutation.mutate({
      companyId: createCompanyId,
      credits: createCredits,
      amountEuros: createAmount,
      description: createDescription,
      molliePaymentId: createMolliePaymentId || null,
    });
  };

  const customerCompanies = companies.filter(c => !c.isAdmin);

  const updateInvoiceMutation = useMutation({
    mutationFn: async (data: { 
      id: number; 
      credits: string; 
      customerName: string;
      customerEmail: string;
      customerAddress: string;
      customerVatNumber: string;
      customerCountry: string;
      description: string;
      regeneratePdf: boolean;
    }) => {
      const res = await fetch(`/api/admin/invoices/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          credits: data.credits,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerAddress: data.customerAddress,
          customerVatNumber: data.customerVatNumber || null,
          customerCountry: data.customerCountry,
          description: data.description,
          regeneratePdf: data.regeneratePdf,
        }),
      });
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}));
        throw new Error(resData.message || "Failed to update invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/invoices"] });
      toast.success("Invoice updated successfully");
      setEditingInvoice(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setEditCredits(String(parseFloat(String(invoice.credits))));
    setEditCustomerName(invoice.customerName || "");
    setEditCustomerEmail(invoice.customerEmail || "");
    setEditCustomerAddress(invoice.customerAddress || "");
    setEditCustomerVatNumber(invoice.customerVatNumber || "");
    setEditCustomerCountry(invoice.customerCountry || "");
    setEditDescription((invoice as any).description || "");
    setRegeneratePdf(true);
  };

  const handleSaveInvoice = () => {
    if (!editingInvoice) return;
    updateInvoiceMutation.mutate({
      id: editingInvoice.id,
      credits: editCredits,
      customerName: editCustomerName,
      customerEmail: editCustomerEmail,
      customerAddress: editCustomerAddress,
      customerVatNumber: editCustomerVatNumber,
      customerCountry: editCustomerCountry,
      description: editDescription,
      regeneratePdf,
    });
  };

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/admin/invoices"],
    queryFn: async () => {
      const res = await fetch("/api/admin/invoices", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invoices");
      return res.json();
    },
  });

  // Helper to get start of day
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  // Helper to get end of day
  const endOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

  const filteredInvoices = useMemo(() => {
    let filtered = invoices;

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(inv => 
        inv.invoiceNumber.toLowerCase().includes(search) ||
        inv.customerName.toLowerCase().includes(search) ||
        inv.customerEmail.toLowerCase().includes(search) ||
        inv.customerCountry.toLowerCase().includes(search)
      );
    }

    if (dateFilter !== "all") {
      const now = new Date();
      filtered = filtered.filter(inv => {
        const invDate = new Date(inv.createdAt);
        switch (dateFilter) {
          case "today":
            return invDate.toDateString() === now.toDateString();
          case "week":
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return invDate >= weekAgo;
          case "month":
            return invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
          case "quarter": {
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const invQuarter = Math.floor(invDate.getMonth() / 3);
            return invQuarter === currentQuarter && invDate.getFullYear() === now.getFullYear();
          }
          case "prevQuarter": {
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const prevQuarter = currentQuarter === 0 ? 3 : currentQuarter - 1;
            const prevQuarterYear = currentQuarter === 0 ? now.getFullYear() - 1 : now.getFullYear();
            const invQuarter = Math.floor(invDate.getMonth() / 3);
            return invQuarter === prevQuarter && invDate.getFullYear() === prevQuarterYear;
          }
          case "last6Months": {
            const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
            return invDate >= sixMonthsAgo;
          }
          case "year":
            return invDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      });
    }

    if (countryFilter !== "all") {
      filtered = filtered.filter(inv => inv.customerCountry.toLowerCase() === countryFilter.toLowerCase());
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [invoices, searchTerm, dateFilter, countryFilter]);

  const statsFilteredInvoices = useMemo(() => {
    if (!statsDateRange?.from) return invoices;
    return invoices.filter(inv => {
      const invDate = new Date(inv.createdAt);
      // Compare using start of day for 'from' and end of day for 'to'
      if (statsDateRange.from && invDate < startOfDay(statsDateRange.from)) return false;
      if (statsDateRange.to && invDate > endOfDay(statsDateRange.to)) return false;
      return true;
    });
  }, [invoices, statsDateRange]);

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = statsFilteredInvoices.filter(inv => {
      const d = new Date(inv.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const lastMonth = statsFilteredInvoices.filter(inv => {
      const d = new Date(inv.createdAt);
      const lastM = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.getMonth() === lastM.getMonth() && d.getFullYear() === lastM.getFullYear();
    });

    const totalRevenue = statsFilteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
    const netRevenue = statsFilteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.subtotalAmount), 0);
    const thisMonthRevenue = thisMonth.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
    const lastMonthRevenue = lastMonth.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
    const totalVat = statsFilteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.vatAmount), 0);
    const uniqueCustomers = new Set(statsFilteredInvoices.map(inv => inv.companyId)).size;

    const growthPercent = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : "0";

    return {
      totalRevenue,
      netRevenue,
      thisMonthRevenue,
      lastMonthRevenue,
      totalVat,
      uniqueCustomers,
      totalInvoices: statsFilteredInvoices.length,
      thisMonthInvoices: thisMonth.length,
      growthPercent,
    };
  }, [statsFilteredInvoices]);

  const countries = useMemo(() => {
    const countrySet = new Set(invoices.map(inv => inv.customerCountry));
    return Array.from(countrySet).sort();
  }, [invoices]);

  const toggleSelectAll = () => {
    if (selectedInvoices.length === filteredInvoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(filteredInvoices.map(inv => inv.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedInvoices(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const [isExporting, setIsExporting] = useState(false);

  const handleExportSelected = async () => {
    const selected = invoices.filter(inv => selectedInvoices.includes(inv.id) && inv.pdfUrl);
    if (selected.length === 0) return;

    if (selected.length === 1 && selected[0].pdfUrl) {
      const link = document.createElement('a');
      link.href = selected[0].pdfUrl;
      link.download = `${selected[0].invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    setIsExporting(true);
    try {
      const zip = new JSZip();
      
      await Promise.all(
        selected.map(async (inv) => {
          if (inv.pdfUrl) {
            const response = await fetch(inv.pdfUrl);
            const blob = await response.blob();
            zip.file(`${inv.invoiceNumber}.pdf`, blob);
          }
        })
      );

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoices-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error creating zip file:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const [isExportingAll, setIsExportingAll] = useState(false);

  const handleExportAll = async () => {
    const toExport = filteredInvoices.filter(inv => inv.pdfUrl);
    if (toExport.length === 0) return;

    if (toExport.length === 1 && toExport[0].pdfUrl) {
      const link = document.createElement('a');
      link.href = toExport[0].pdfUrl;
      link.download = `${toExport[0].invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    setIsExportingAll(true);
    try {
      const zip = new JSZip();
      
      await Promise.all(
        toExport.map(async (inv) => {
          if (inv.pdfUrl) {
            const response = await fetch(inv.pdfUrl);
            const blob = await response.blob();
            zip.file(`${inv.invoiceNumber}.pdf`, blob);
          }
        })
      );

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `all-invoices-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error creating zip file:", error);
    } finally {
      setIsExportingAll(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("nl-BE", {
      style: "currency",
      currency: "EUR",
    }).format(num);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display flex items-center gap-2" data-testid="page-title">
              <Receipt className="h-6 w-6" />
              {t("invoices")}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {t("manageAndExportInvoices")}
            </p>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[260px] justify-start text-left font-normal"
                data-testid="stats-date-range-picker"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {statsDateRange?.from ? (
                  statsDateRange.to ? (
                    <>
                      {format(statsDateRange.from, "dd/MM/yyyy")} - {format(statsDateRange.to, "dd/MM/yyyy")}
                    </>
                  ) : (
                    format(statsDateRange.from, "dd/MM/yyyy")
                  )
                ) : (
                  <span>{t("selectDateRange")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="flex">
                <div className="border-r p-2 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground px-2 py-1">{t("presets")}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      setStatsDateRange({ from: now, to: now });
                    }}
                  >
                    {t("today")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                      setStatsDateRange({ from: weekAgo, to: now });
                    }}
                  >
                    {t("thisWeek")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                      setStatsDateRange({ from: monthStart, to: now });
                    }}
                  >
                    {t("thisMonth")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
                      setStatsDateRange({ from: quarterStart, to: now });
                    }}
                  >
                    {t("thisQuarter")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const currentQuarter = Math.floor(now.getMonth() / 3);
                      const prevQuarter = currentQuarter === 0 ? 3 : currentQuarter - 1;
                      const year = currentQuarter === 0 ? now.getFullYear() - 1 : now.getFullYear();
                      const prevQuarterStart = new Date(year, prevQuarter * 3, 1);
                      const prevQuarterEnd = new Date(year, prevQuarter * 3 + 3, 0);
                      setStatsDateRange({ from: prevQuarterStart, to: prevQuarterEnd });
                    }}
                  >
                    {t("previousQuarter")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
                      setStatsDateRange({ from: sixMonthsAgo, to: now });
                    }}
                  >
                    {t("last6Months")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      const now = new Date();
                      const yearStart = new Date(now.getFullYear(), 0, 1);
                      setStatsDateRange({ from: yearStart, to: now });
                    }}
                  >
                    {t("thisYear")}
                  </Button>
                </div>
                <div>
                  <CalendarComponent
                    initialFocus
                    mode="range"
                    defaultMonth={statsDateRange?.from}
                    selected={statsDateRange}
                    onSelect={setStatsDateRange}
                    numberOfMonths={2}
                  />
                </div>
              </div>
              <div className="p-2 border-t">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setStatsDateRange(undefined)}
                >
                  {t("clearFilter")}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Euro className="h-4 w-4" />
                {t("totalRevenue")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold" data-testid="stat-total-revenue">
                {formatCurrency(stats.totalRevenue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.totalInvoices} {t("invoices").toLowerCase()}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                {t("netRevenue")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold" data-testid="stat-net-revenue">
                {formatCurrency(stats.netRevenue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("excludingVat")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                {t("thisMonth")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold" data-testid="stat-this-month">
                {formatCurrency(stats.thisMonthRevenue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {parseFloat(stats.growthPercent) >= 0 ? "+" : ""}{stats.growthPercent}% {t("vsLastMonth")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                {t("vatCollected")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold" data-testid="stat-vat">
                {formatCurrency(stats.totalVat)}
              </p>
              <p className="text-xs text-muted-foreground">
                21% {t("vatRate")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t("uniqueCustomers")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold" data-testid="stat-customers">
                {stats.uniqueCustomers}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("withPaidInvoices")}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle>{t("allInvoices")}</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportSelected}
                  disabled={selectedInvoices.length === 0 || isExporting}
                  data-testid="button-export-selected"
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  {t("exportSelected")} ({selectedInvoices.length})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportAll}
                  disabled={filteredInvoices.length === 0 || isExportingAll}
                  data-testid="button-export-all"
                >
                  {isExportingAll ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FileDown className="h-4 w-4 mr-2" />
                  )}
                  {t("exportAll")}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowCreateDialog(true)}
                  data-testid="button-create-invoice"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Invoice
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => backfillInvoicesMutation.mutate()}
                  disabled={backfillInvoicesMutation.isPending}
                  data-testid="button-backfill-invoices"
                >
                  {backfillInvoicesMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Wrench className="h-4 w-4 mr-2" />
                  )}
                  Backfill Missing
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => mollieBackfillMutation.mutate()}
                  disabled={mollieBackfillMutation.isPending}
                  data-testid="button-mollie-backfill"
                >
                  {mollieBackfillMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4 mr-2" />
                  )}
                  Sync from Mollie
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => renumberMutation.mutate()}
                  disabled={renumberMutation.isPending}
                  data-testid="button-renumber-invoices"
                >
                  {renumberMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ListOrdered className="h-4 w-4 mr-2" />
                  )}
                  Fix Numbering
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 md:flex-row md:items-center mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("searchInvoices")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-date-filter">
                    <Calendar className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allTime")}</SelectItem>
                    <SelectItem value="today">{t("today")}</SelectItem>
                    <SelectItem value="week">{t("thisWeek")}</SelectItem>
                    <SelectItem value="month">{t("thisMonth")}</SelectItem>
                    <SelectItem value="quarter">{t("thisQuarter")}</SelectItem>
                    <SelectItem value="prevQuarter">{t("previousQuarter")}</SelectItem>
                    <SelectItem value="last6Months">{t("last6Months")}</SelectItem>
                    <SelectItem value="year">{t("thisYear")}</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={countryFilter} onValueChange={setCountryFilter}>
                  <SelectTrigger className="w-[140px]" data-testid="select-country-filter">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allCountries")}</SelectItem>
                    {countries.map(country => (
                      <SelectItem key={country} value={country.toLowerCase()}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("noInvoicesFound")}</p>
              </div>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table className="min-w-[1000px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0}
                          onCheckedChange={toggleSelectAll}
                          data-testid="checkbox-select-all"
                        />
                      </TableHead>
                      <TableHead>{t("invoiceNumber")}</TableHead>
                      <TableHead>{t("customer")}</TableHead>
                      <TableHead>{t("country")}</TableHead>
                      <TableHead className="text-right">{t("subtotal")}</TableHead>
                      <TableHead className="text-right">{t("vat")}</TableHead>
                      <TableHead className="text-right">{t("total")}</TableHead>
                      <TableHead>{t("date")}</TableHead>
                      <TableHead>{t("status")}</TableHead>
                      <TableHead className="w-[80px]">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.map((invoice) => (
                      <TableRow key={invoice.id} data-testid={`row-invoice-${invoice.id}`}>
                        <TableCell>
                          <Checkbox
                            checked={selectedInvoices.includes(invoice.id)}
                            onCheckedChange={() => toggleSelect(invoice.id)}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {invoice.invoiceNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{invoice.customerName}</p>
                            <p className="text-xs text-muted-foreground">{invoice.customerEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>{invoice.customerCountry}</TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(invoice.subtotalAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {invoice.vatExempted ? (
                            <span className="text-muted-foreground text-xs">{t("reverseCharge")}</span>
                          ) : (
                            formatCurrency(invoice.vatAmount)
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium">
                          {formatCurrency(invoice.totalAmount)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(invoice.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              invoice.status === "paid" 
                                ? "bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30" 
                                : invoice.status === "canceled" || invoice.status === "failed" || invoice.status === "expired"
                                ? "bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30"
                                : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30"
                            }
                            variant="outline"
                          >
                            {t(invoice.status as "paid" | "pending" | "failed" | "expired" | "canceled")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditInvoice(invoice)}
                              data-testid={`button-edit-${invoice.id}`}
                              title="Edit Invoice"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            {invoice.pdfUrl && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = invoice.pdfUrl!;
                                    link.download = `${invoice.invoiceNumber}.pdf`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                  }}
                                  data-testid={`button-download-${invoice.id}`}
                                  title={t("download")}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => window.open(invoice.pdfUrl!, "_blank")}
                                  data-testid={`button-view-${invoice.id}`}
                                  title={t("view")}
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </Button>
                              </>
                            )}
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
      </div>

      <Dialog open={!!editingInvoice} onOpenChange={() => setEditingInvoice(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Invoice {editingInvoice?.invoiceNumber}</DialogTitle>
            <DialogDescription>
              Update invoice details and regenerate the PDF.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subtotal</Label>
                <p className="text-sm font-mono">€{parseFloat(editingInvoice?.subtotalAmount || "0").toFixed(2)}</p>
              </div>
              <div className="space-y-2">
                <Label>Total</Label>
                <p className="text-sm font-mono">€{parseFloat(editingInvoice?.totalAmount || "0").toFixed(2)}</p>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3">Customer Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-customer-name">Customer Name</Label>
                  <Input
                    id="edit-customer-name"
                    value={editCustomerName}
                    onChange={(e) => setEditCustomerName(e.target.value)}
                    data-testid="input-edit-customer-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-customer-email">Customer Email</Label>
                  <Input
                    id="edit-customer-email"
                    type="email"
                    value={editCustomerEmail}
                    onChange={(e) => setEditCustomerEmail(e.target.value)}
                    data-testid="input-edit-customer-email"
                  />
                </div>
              </div>
              <div className="space-y-2 mt-3">
                <Label htmlFor="edit-customer-address">Customer Address</Label>
                <textarea
                  id="edit-customer-address"
                  className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={editCustomerAddress}
                  onChange={(e) => setEditCustomerAddress(e.target.value)}
                  data-testid="input-edit-customer-address"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="space-y-2">
                  <Label htmlFor="edit-customer-country">Country</Label>
                  <Input
                    id="edit-customer-country"
                    value={editCustomerCountry}
                    onChange={(e) => setEditCustomerCountry(e.target.value)}
                    data-testid="input-edit-customer-country"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-customer-vat">VAT Number</Label>
                  <Input
                    id="edit-customer-vat"
                    value={editCustomerVatNumber}
                    onChange={(e) => setEditCustomerVatNumber(e.target.value)}
                    data-testid="input-edit-customer-vat"
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3">Invoice Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-credits">Credits (Qty)</Label>
                  <Input
                    id="edit-credits"
                    type="number"
                    step="0.01"
                    min="0"
                    value={editCredits}
                    onChange={(e) => setEditCredits(e.target.value)}
                    data-testid="input-edit-credits"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Input
                    id="edit-description"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    data-testid="input-edit-description"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 border-t pt-4">
              <Checkbox
                id="regenerate-pdf"
                checked={regeneratePdf}
                onCheckedChange={(checked) => setRegeneratePdf(!!checked)}
                data-testid="checkbox-regenerate-pdf"
              />
              <Label htmlFor="regenerate-pdf" className="text-sm font-normal cursor-pointer">
                Regenerate PDF with new values
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingInvoice(null)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveInvoice}
              disabled={updateInvoiceMutation.isPending}
              data-testid="button-save-invoice"
            >
              {updateInvoiceMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>
              Manually create an invoice for a customer (e.g., for failed automatic invoice generation).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-company">Customer</Label>
              <Select 
                value={createCompanyId?.toString() || ""} 
                onValueChange={(val) => setCreateCompanyId(parseInt(val))}
              >
                <SelectTrigger id="create-company" data-testid="select-create-company">
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {customerCompanies.map((company) => (
                    <SelectItem key={company.id} value={company.id.toString()}>
                      {company.name || company.firstName || company.email} ({company.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="create-credits">Credits (Qty)</Label>
                <Input
                  id="create-credits"
                  type="number"
                  step="0.01"
                  min="0"
                  value={createCredits}
                  onChange={(e) => setCreateCredits(e.target.value)}
                  placeholder="e.g., 1"
                  data-testid="input-create-credits"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-amount">Amount (EUR incl. VAT)</Label>
                <Input
                  id="create-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={createAmount}
                  onChange={(e) => setCreateAmount(e.target.value)}
                  placeholder="e.g., 5.45"
                  data-testid="input-create-amount"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-description">Description (optional)</Label>
              <Input
                id="create-description"
                value={createDescription}
                onChange={(e) => setCreateDescription(e.target.value)}
                placeholder="e.g., 1 Credit"
                data-testid="input-create-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-mollie-id">Mollie Payment ID (optional)</Label>
              <Input
                id="create-mollie-id"
                value={createMolliePaymentId}
                onChange={(e) => setCreateMolliePaymentId(e.target.value)}
                placeholder="e.g., tr_xxxxxxxxxx"
                data-testid="input-create-mollie-id"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateInvoice}
              disabled={createInvoiceMutation.isPending}
              data-testid="button-confirm-create-invoice"
            >
              {createInvoiceMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Invoice"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
