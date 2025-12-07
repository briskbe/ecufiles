import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Car, 
  Cpu, 
  FileText, 
  Download, 
  User,
  Calendar,
  Hash,
  Wrench,
  MessageSquare,
  CreditCard,
  Upload
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import type { TuningOption } from "@shared/schema";

interface FileOrder {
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
  createdAt: string;
  completedAt: string | null;
}

interface Company {
  id: number;
  name: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  customerType: string;
  country: string;
  city: string;
  street: string;
  houseNumber: string;
  postalCode: string;
}

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const [order, setOrder] = useState<FileOrder | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [tuningOptions, setTuningOptions] = useState<TuningOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orderRes, optionsRes] = await Promise.all([
          fetch(`/api/files/${id}`, { credentials: "include" }),
          fetch("/api/tuning-options", { credentials: "include" })
        ]);
        
        if (optionsRes.ok) {
          const optionsData = await optionsRes.json();
          setTuningOptions(optionsData);
        }
        
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          setOrder(orderData);

          const companyRes = await fetch(`/api/admin/companies/${orderData.companyId}`, { credentials: "include" });
          if (companyRes.ok) {
            const companyData = await companyRes.json();
            setCompany(companyData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-blue-500 border-blue-500/30 bg-blue-500/10 text-sm px-3 py-1">{t("open")}</Badge>;
      case "processing":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10 text-sm px-3 py-1">{t("waiting")}</Badge>;
      case "completed":
        return <Badge variant="secondary" className="text-green-500 bg-green-500/10 text-sm px-3 py-1">{t("completed")}</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="text-red-500 bg-red-500/10 text-sm px-3 py-1">{t("cancelled")}</Badge>;
      default:
        return <Badge variant="secondary" className="text-sm px-3 py-1">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout>
        <div className="text-center py-24">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold mb-2">{t("orderNotFound")}</h2>
          <p className="text-muted-foreground mb-4">{t("orderNotFoundDesc")}</p>
          <Link href="/admin/file-services">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              {t("backToOrders")}
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const resolvedOptions = (order.options || []).map((optId: string) => {
    const opt = tuningOptions.find(o => o.id.toString() === optId);
    return opt?.name || optId;
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/file-services">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">
                  {t("order")} #{order.id}
                </h1>
                {getStatusBadge(order.status)}
              </div>
              <p className="text-muted-foreground mt-1 text-sm">
                {t("submitted")} {formatDate(order.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5 text-primary" />
                  {t("vehicleInformation")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("make")}</label>
                    <p className="font-medium">{order.vehicleMake}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("model")}</label>
                    <p className="font-medium">{order.vehicleModel}</p>
                  </div>
                  {order.vehicleGeneration && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("generation")}</label>
                      <p className="font-medium">{order.vehicleGeneration}</p>
                    </div>
                  )}
                  {order.engine && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("engine")}</label>
                      <p className="font-medium">{order.engine}</p>
                    </div>
                  )}
                </div>
                {order.vin && (
                  <>
                    <Separator />
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("vin")}</label>
                      <p className="font-mono font-medium">{order.vin}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-primary" />
                  {t("ecuDetails")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {order.ecuType && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("ecuType")}</label>
                      <p className="font-medium">{order.ecuType}</p>
                    </div>
                  )}
                  {order.toolUsed && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("toolUsed")}</label>
                      <p className="font-medium">{order.toolUsed}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  {t("tuningConfiguration")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("tuningStage")}</label>
                  <div className="mt-2">
                    <Badge variant="secondary" className="text-sm">
                      {resolveStage(order.tuningStage)}
                    </Badge>
                  </div>
                </div>
                {resolvedOptions.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("additionalOptions")}</label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {resolvedOptions.map((opt: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-sm">
                            {opt}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                {order.additionalComments && (
                  <>
                    <Separator />
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                        <MessageSquare className="h-3 w-3" />
                        {t("comments")}
                      </label>
                      <p className="mt-2 text-sm bg-muted/50 p-3 rounded-md">
                        {order.additionalComments}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  {t("files")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.originalFileUrl && (
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{t("originalFile")}</p>
                        <p className="text-xs text-muted-foreground">{order.originalFileName || 'original-file.bin'}</p>
                      </div>
                    </div>
                    <a href={`/api/files/${order.id}/download-original`}>
                      <Button variant="outline" size="sm" className="gap-2" data-testid="button-download-original">
                        <Download className="h-4 w-4" />
                        {t("download")}
                      </Button>
                    </a>
                  </div>
                )}
                {order.modifiedFileUrl && (
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium text-sm text-green-500">{t("modifiedFile")}</p>
                        <p className="text-xs text-muted-foreground">{t("tuningApplied")}</p>
                      </div>
                    </div>
                    <a href={`/api/files/${order.id}/download`}>
                      <Button variant="outline" size="sm" className="gap-2 border-green-500/30 text-green-500 hover:bg-green-500/10" data-testid="button-download-modified">
                        <Download className="h-4 w-4" />
                        {t("download")}
                      </Button>
                    </a>
                  </div>
                )}
                {!order.originalFileUrl && !order.modifiedFileUrl && (
                  <p className="text-muted-foreground text-sm">{t("noFilesAvailable")}</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  {t("customer")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {company ? (
                  <>
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("name")}</label>
                      <p className="font-medium">
                        {company.name || `${company.firstName} ${company.lastName}`}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("email")}</label>
                      <p className="font-medium text-sm">{company.email}</p>
                    </div>
                    {company.phone && (
                      <div>
                        <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("phone")}</label>
                        <p className="font-medium text-sm">{company.phone}</p>
                      </div>
                    )}
                    <Separator />
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("address")}</label>
                      <p className="font-medium text-sm">
                        {company.street} {company.houseNumber}<br />
                        {company.postalCode} {company.city}<br />
                        {company.country}
                      </p>
                    </div>
                    <Separator />
                    <Link href={`/admin/companies/${company.id}`}>
                      <Button variant="outline" size="sm" className="w-full gap-2" data-testid="button-view-customer">
                        <User className="h-4 w-4" />
                        {t("viewCustomer")}
                      </Button>
                    </Link>
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm">{t("customerNotFound")}</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  {t("orderSummary")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("orderId")}</span>
                  <span className="font-mono font-bold">#{order.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("status")}</span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("creditsUsed")}</span>
                  <span className="font-bold text-primary">{order.creditsUsed}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t("created")}</span>
                  <span className="text-sm">{formatDate(order.createdAt)}</span>
                </div>
                {order.completedAt && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">{t("completed")}</span>
                    <span className="text-sm">{formatDate(order.completedAt)}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
