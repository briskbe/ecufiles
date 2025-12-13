import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Receipt, Building2, MapPin, CreditCard, Save, Globe, Phone, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { BillingSettings } from "@shared/schema";
import { Separator } from "@/components/ui/separator";

export default function AdminBilling() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery<BillingSettings>({
    queryKey: ["/api/admin/billing-settings"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/billing-settings");
      return res.json();
    },
  });

  const [formData, setFormData] = useState({
    companyName: "",
    vatNumber: "",
    street: "",
    postalCode: "",
    city: "",
    country: "",
    email: "",
    phone: "",
    website: "",
    iban: "",
    bic: "",
    bankName: "",
    invoicePrefix: "",
    invoiceFooter: "",
  });

  usePageMeta({ titleKey: "pageTitleAdminBilling", indexable: false });

  useEffect(() => {
    if (settings) {
      setFormData({
        companyName: settings.companyName || "",
        vatNumber: settings.vatNumber || "",
        street: settings.street || "",
        postalCode: settings.postalCode || "",
        city: settings.city || "",
        country: settings.country || "",
        email: settings.email || "",
        phone: settings.phone || "",
        website: settings.website || "",
        iban: settings.iban || "",
        bic: settings.bic || "",
        bankName: settings.bankName || "",
        invoicePrefix: settings.invoicePrefix || "",
        invoiceFooter: settings.invoiceFooter || "",
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("PUT", "/api/admin/billing-settings", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("saved"), description: t("billingSettingsUpdated") });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing-settings"] });
    },
    onError: (error: any) => {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display flex items-center gap-2" data-testid="page-title">
              <Receipt className="h-6 w-6" />
              {t("billingSettings")}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {t("billingSettingsDescription")}
            </p>
          </div>
          <Button 
            onClick={handleSave} 
            disabled={updateMutation.isPending}
            data-testid="button-save-billing"
          >
            <Save className="h-4 w-4 mr-2" />
            {updateMutation.isPending ? t("saving") : t("saveChanges")}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {t("companyDetails")}
              </CardTitle>
              <CardDescription>{t("companyDetailsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">{t("companyName")}</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="ECU Group BV"
                  data-testid="input-company-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vatNumber">{t("vatNumber")}</Label>
                <Input
                  id="vatNumber"
                  value={formData.vatNumber}
                  onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                  placeholder="BE1021559062"
                  data-testid="input-vat-number"
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {t("email")}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="info@ecugroup.be"
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {t("phone")}
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+32 123 456 789"
                  data-testid="input-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  {t("website")}
                </Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://www.ecugroup.be"
                  data-testid="input-website"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t("address")}
              </CardTitle>
              <CardDescription>{t("addressDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="street">{t("street")}</Label>
                <Input
                  id="street"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  placeholder="Jan Habexlaan 17/17"
                  data-testid="input-street"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="postalCode">{t("postalCode")}</Label>
                  <Input
                    id="postalCode"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    placeholder="3600"
                    data-testid="input-postal-code"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">{t("city")}</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Genk"
                    data-testid="input-city"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">{t("country")}</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="Belgium"
                  data-testid="input-country"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                {t("bankDetails")}
              </CardTitle>
              <CardDescription>{t("bankDetailsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="iban">IBAN</Label>
                <Input
                  id="iban"
                  value={formData.iban}
                  onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                  placeholder="BE12 3456 7890 1234"
                  data-testid="input-iban"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bic">BIC/SWIFT</Label>
                  <Input
                    id="bic"
                    value={formData.bic}
                    onChange={(e) => setFormData({ ...formData, bic: e.target.value })}
                    placeholder="GEBABEBB"
                    data-testid="input-bic"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankName">{t("bankName")}</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="BNP Paribas Fortis"
                    data-testid="input-bank-name"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                {t("invoiceSettings")}
              </CardTitle>
              <CardDescription>{t("invoiceSettingsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invoicePrefix">{t("invoicePrefix")}</Label>
                <Input
                  id="invoicePrefix"
                  value={formData.invoicePrefix}
                  onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value })}
                  placeholder="INV"
                  data-testid="input-invoice-prefix"
                />
                <p className="text-xs text-muted-foreground">{t("invoicePrefixHelp")}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceFooter">{t("invoiceFooter")}</Label>
                <Textarea
                  id="invoiceFooter"
                  value={formData.invoiceFooter}
                  onChange={(e) => setFormData({ ...formData, invoiceFooter: e.target.value })}
                  placeholder={t("invoiceFooterPlaceholder")}
                  rows={4}
                  data-testid="input-invoice-footer"
                />
                <p className="text-xs text-muted-foreground">{t("invoiceFooterHelp")}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
