import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Building2, FileText, Download, Save, Receipt, AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import type { Invoice, SubscriptionInvoice } from "@shared/schema";
import { Alert, AlertDescription } from "@/components/ui/alert";

const CUSTOMER_TYPES = [
  { value: "private", label: "Private" },
  { value: "business", label: "Business" },
];

export default function Billing() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  usePageMeta({ titleKey: "pageTitleBilling", indexable: false });

  const [formData, setFormData] = useState({
    customerType: user?.customerType || "private",
    name: user?.name || "",
    vatNumber: user?.vatNumber || "",
    contactPerson: user?.contactPerson || "",
  });

  const [originalVatNumber] = useState(user?.vatNumber || "");

  const { data: invoices = [], isLoading: invoicesLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/invoices");
      return res.json();
    },
  });

  const { data: subscriptionInvoices = [], isLoading: subInvoicesLoading } = useQuery<SubscriptionInvoice[]>({
    queryKey: ["/api/subscription-invoices"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/subscription-invoices");
      return res.json();
    },
  });

  const updateBillingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PUT", "/api/billing", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("billingUpdated"), description: t("billingUpdatedSuccess") });
      refreshUser();
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
    onError: (error: any) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    },
  });

  const handleSaveBilling = () => {
    const vatChanged = formData.vatNumber !== originalVatNumber;
    updateBillingMutation.mutate({
      ...formData,
      vatChanged,
    });
  };

  const handleDownloadInvoice = async (invoiceId: number, type: "credit" | "subscription") => {
    try {
      const endpoint = type === "credit" 
        ? `/api/invoices/${invoiceId}/download`
        : `/api/subscription-invoices/${invoiceId}/download`;
      
      const res = await fetch(endpoint, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to download invoice");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast({ title: t("error"), description: t("downloadFailed"), variant: "destructive" });
    }
  };

  const allInvoices = [
    ...invoices.map(inv => ({ ...inv, type: "credit" as const })),
    ...subscriptionInvoices.map(inv => ({ ...inv, type: "subscription" as const })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">{t("paid")}</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">{t("pending")}</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-500 border-red-500/30">{t("failed")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display flex items-center gap-2" data-testid="page-title">
            <Receipt className="h-6 w-6" />
            {t("billing")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t("manageBillingDetails")}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {t("companyDetails")}
              </CardTitle>
              <CardDescription>{t("updateCompanyBillingInfo")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerType">{t("customerType")}</Label>
                <Select
                  value={formData.customerType}
                  onValueChange={(value) => setFormData({ ...formData, customerType: value })}
                >
                  <SelectTrigger data-testid="select-customer-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CUSTOMER_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.value === "private" ? t("private") : t("business")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.customerType === "business" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="companyName">{t("companyName")}</Label>
                    <Input
                      id="companyName"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t("enterCompanyName")}
                      data-testid="input-company-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vatNumber">{t("vatNumber")}</Label>
                    <Input
                      id="vatNumber"
                      value={formData.vatNumber}
                      onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                      placeholder="BE0123456789"
                      data-testid="input-vat-number"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("vatNumberFormat")}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactPerson">{t("contactPerson")}</Label>
                    <Input
                      id="contactPerson"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder={t("enterContactPerson")}
                      data-testid="input-contact-person"
                    />
                  </div>
                </>
              )}

              {formData.vatNumber !== originalVatNumber && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {t("vatChangeNotice")}
                  </AlertDescription>
                </Alert>
              )}

              <Button 
                onClick={handleSaveBilling} 
                disabled={updateBillingMutation.isPending}
                className="w-full"
                data-testid="button-save-billing"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateBillingMutation.isPending ? t("saving") : t("saveChanges")}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t("billingOverview")}
              </CardTitle>
              <CardDescription>{t("yourBillingSummary")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="text-sm text-muted-foreground">{t("customerType")}</div>
                  <div className="text-lg font-semibold capitalize">{user?.customerType === "business" ? t("business") : t("private")}</div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="text-sm text-muted-foreground">{t("totalInvoices")}</div>
                  <div className="text-lg font-semibold">{allInvoices.length}</div>
                </div>
              </div>
              {user?.name && (
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="text-sm text-muted-foreground">{t("companyName")}</div>
                  <div className="text-lg font-semibold">{user.name}</div>
                </div>
              )}
              {user?.vatNumber && (
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="text-sm text-muted-foreground">{t("vatNumber")}</div>
                  <div className="text-lg font-semibold">{user.vatNumber}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {t("invoices")}
            </CardTitle>
            <CardDescription>{t("viewAndDownloadInvoices")}</CardDescription>
          </CardHeader>
          <CardContent>
            {invoicesLoading || subInvoicesLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : allInvoices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("noInvoicesYet")}</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("invoiceNumber")}</TableHead>
                      <TableHead>{t("date")}</TableHead>
                      <TableHead>{t("type")}</TableHead>
                      <TableHead>{t("amount")}</TableHead>
                      <TableHead>{t("status")}</TableHead>
                      <TableHead className="text-right">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allInvoices.map((invoice) => (
                      <TableRow key={`${invoice.type}-${invoice.id}`} data-testid={`row-invoice-${invoice.id}`}>
                        <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                        <TableCell>{format(new Date(invoice.createdAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {invoice.type === "credit" ? t("creditPurchase") : t("subscription")}
                          </Badge>
                        </TableCell>
                        <TableCell>€{parseFloat(invoice.totalAmount).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadInvoice(invoice.id, invoice.type)}
                            data-testid={`button-download-invoice-${invoice.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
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
