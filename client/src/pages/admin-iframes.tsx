import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Code2, 
  Search, 
  Download, 
  CheckCircle,
  Clock,
  XCircle,
  Euro,
  Users,
  Loader2,
  ExternalLink,
  Building2
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface IframeSubscription {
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
  description: string | null;
  createdAt: string;
}

export default function AdminIframes() {
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  usePageMeta({ titleKey: "pageTitleAdminIframes", indexable: false });

  const { data: iframes = [], isLoading } = useQuery<IframeSubscription[]>({
    queryKey: ["/api/admin/iframes"],
    queryFn: async () => {
      const res = await fetch("/api/admin/iframes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch iFrame subscriptions");
      return res.json();
    },
  });

  const filteredIframes = useMemo(() => {
    let filtered = iframes;

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(sub => 
        sub.invoiceNumber.toLowerCase().includes(search) ||
        sub.customerName.toLowerCase().includes(search) ||
        sub.customerEmail.toLowerCase().includes(search) ||
        sub.customerCountry.toLowerCase().includes(search)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(sub => sub.status === statusFilter);
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [iframes, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const totalRevenue = iframes.reduce((sum, sub) => sum + parseFloat(sub.totalAmount), 0);
    const netRevenue = iframes.reduce((sum, sub) => sum + parseFloat(sub.subtotalAmount), 0);
    const uniqueCustomers = new Set(iframes.map(sub => sub.companyId)).size;
    const paidCount = iframes.filter(sub => sub.status === "paid").length;
    const pendingCount = iframes.filter(sub => sub.status === "pending").length;

    return {
      totalRevenue,
      netRevenue,
      uniqueCustomers,
      totalSubscriptions: iframes.length,
      paidCount,
      pendingCount,
    };
  }, [iframes]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <CheckCircle className="h-3 w-3 mr-1" />
            {t("paid")}
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
            <Clock className="h-3 w-3 mr-1" />
            {t("pending")}
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
            <XCircle className="h-3 w-3 mr-1" />
            {t("failed")}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            {status}
          </Badge>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
              <Code2 className="h-6 w-6 text-primary" />
              {t("navIframes")}
            </h1>
            <p className="text-muted-foreground mt-1">
              {t("iframeSubscriptionsDescription")}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{t("totalSubscriptions")}</CardTitle>
              <Code2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-subscriptions">
                {stats.totalSubscriptions}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{t("uniqueCustomers")}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-unique-customers">
                {stats.uniqueCustomers}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{t("totalRevenue")}</CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-revenue">
                €{stats.totalRevenue.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("netRevenue")}: €{stats.netRevenue.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{t("activeSubscriptions")}</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500" data-testid="stat-paid-count">
                {stats.paidCount}
              </div>
              {stats.pendingCount > 0 && (
                <p className="text-xs text-yellow-500">
                  {stats.pendingCount} {t("pending")}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("iframeSubscriptions")}</CardTitle>
            <CardDescription>{t("iframeSubscriptionsTableDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("searchPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder={t("filterByStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allStatuses")}</SelectItem>
                  <SelectItem value="paid">{t("paid")}</SelectItem>
                  <SelectItem value="pending">{t("pending")}</SelectItem>
                  <SelectItem value="failed">{t("failed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredIframes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Code2 className="h-12 w-12 mb-4 opacity-50" />
                <p>{t("noIframeSubscriptionsFound")}</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("invoiceNumber")}</TableHead>
                      <TableHead>{t("customer")}</TableHead>
                      <TableHead>{t("country")}</TableHead>
                      <TableHead>{t("amount")}</TableHead>
                      <TableHead>{t("status")}</TableHead>
                      <TableHead>{t("purchaseDate")}</TableHead>
                      <TableHead className="text-right">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIframes.map((subscription) => (
                      <TableRow key={subscription.id} data-testid={`row-iframe-${subscription.id}`}>
                        <TableCell className="font-mono text-sm">
                          {subscription.invoiceNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium flex items-center gap-1">
                              <Building2 className="h-3 w-3 text-muted-foreground" />
                              {subscription.customerName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {subscription.customerEmail}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{subscription.customerCountry}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">€{parseFloat(subscription.totalAmount).toFixed(2)}</div>
                            {subscription.vatExempted ? (
                              <span className="text-xs text-muted-foreground">{t("vatExempt")}</span>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {t("inclVat")} €{parseFloat(subscription.vatAmount).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(subscription.status)}
                        </TableCell>
                        <TableCell>
                          {format(new Date(subscription.createdAt), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {subscription.pdfUrl && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(subscription.pdfUrl!, "_blank")}
                                data-testid={`button-download-invoice-${subscription.id}`}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/admin/companies?id=${subscription.companyId}`, "_blank")}
                              data-testid={`button-view-company-${subscription.id}`}
                            >
                              <ExternalLink className="h-4 w-4" />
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
      </div>
    </DashboardLayout>
  );
}
