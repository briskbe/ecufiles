import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowLeft, 
  Car, 
  Cpu, 
  FileText, 
  Download, 
  User,
  Wrench,
  MessageSquare,
  CreditCard,
  Upload,
  Trash2,
  Image,
  Plus,
  Save,
  Loader2,
  Activity
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import type { TuningOption } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface ExtraFile {
  name: string;
  url: string;
}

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
  modifiedFileName: string | null;
  extraFiles: ExtraFile[] | null;
  dynographUrl: string | null;
  dynographName: string | null;
  adminRemarks: string | null;
  status: string;
  creditsUsed: number;
  createdAt: string;
  completedAt: string | null;
  engineHP: string | null;
  engineKW: string | null;
  vehicleYear: string | null;
  gearbox: string | null;
  licensePlate: string | null;
  fuelType: string | null;
  readMethod: string | null;
  hardwareNumber: string | null;
  softwareNumber: string | null;
  serviceTimeframe: string | null;
  onDyno: string | null;
  serviceInfo: string | null;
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
  createdAt: string;
}

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { toast } = useToast();
  const { resolveStage } = useTuningGroupResolver();
  const [order, setOrder] = useState<FileOrder | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [customerOrders, setCustomerOrders] = useState<FileOrder[]>([]);
  const [tuningOptions, setTuningOptions] = useState<TuningOption[]>([]);
  const [pricePerCredit, setPricePerCredit] = useState<number>(35);
  const [isLoading, setIsLoading] = useState(true);
  const [adminRemarks, setAdminRemarks] = useState("");
  const [isSavingRemarks, setIsSavingRemarks] = useState(false);
  const [isUploadingModified, setIsUploadingModified] = useState(false);
  const [isUploadingExtra, setIsUploadingExtra] = useState(false);
  const [isUploadingDynograph, setIsUploadingDynograph] = useState(false);
  
  const modifiedFileRef = useRef<HTMLInputElement>(null);
  const extraFileRef = useRef<HTMLInputElement>(null);
  const dynographFileRef = useRef<HTMLInputElement>(null);

  usePageMeta({ titleKey: "pageTitleAdminOrderDetail", indexable: false });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orderRes, optionsRes, packagesRes] = await Promise.all([
          fetch(`/api/files/${id}`, { credentials: "include" }),
          fetch("/api/tuning-options", { credentials: "include" }),
          fetch("/api/credit-packages", { credentials: "include" })
        ]);
        
        if (optionsRes.ok) {
          const optionsData = await optionsRes.json();
          setTuningOptions(optionsData);
        }
        
        if (packagesRes.ok) {
          const packagesData = await packagesRes.json();
          if (packagesData.length > 0) {
            const sorted = [...packagesData].sort((a: any, b: any) => a.sortOrder - b.sortOrder);
            setPricePerCredit(parseFloat(sorted[0].pricePerCredit) || 35);
          }
        }
        
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          setOrder(orderData);
          setAdminRemarks(orderData.adminRemarks || "");

          const [companyRes, ordersRes] = await Promise.all([
            fetch(`/api/admin/companies/${orderData.companyId}`, { credentials: "include" }),
            fetch(`/api/admin/companies/${orderData.companyId}/orders`, { credentials: "include" })
          ]);
          if (companyRes.ok) {
            const companyData = await companyRes.json();
            setCompany(companyData);
          }
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json();
            setCustomerOrders(ordersData);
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

  const handleUploadModified = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingModified(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const res = await fetch(`/api/admin/orders/${id}/upload-modified`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder);
        toast({ title: t("uploadSuccess"), description: t("modifiedFileUploaded") });
      } else {
        const err = await res.json();
        toast({ title: t("error"), description: err.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: String(error), variant: "destructive" });
    } finally {
      setIsUploadingModified(false);
      if (modifiedFileRef.current) modifiedFileRef.current.value = "";
    }
  };

  const handleUploadExtra = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingExtra(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const res = await fetch(`/api/admin/orders/${id}/upload-extra`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder);
        toast({ title: t("uploadSuccess"), description: t("extraFileUploaded") });
      } else {
        const err = await res.json();
        toast({ title: t("error"), description: err.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: String(error), variant: "destructive" });
    } finally {
      setIsUploadingExtra(false);
      if (extraFileRef.current) extraFileRef.current.value = "";
    }
  };

  const handleDeleteExtra = async (index: number) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}/extra/${index}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder);
        toast({ title: t("success"), description: t("fileDeleted") });
      } else {
        const err = await res.json();
        toast({ title: t("error"), description: err.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: String(error), variant: "destructive" });
    }
  };

  const handleUploadDynograph = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingDynograph(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const res = await fetch(`/api/admin/orders/${id}/upload-dynograph`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder);
        toast({ title: t("uploadSuccess"), description: t("dynographUploaded") });
      } else {
        const err = await res.json();
        toast({ title: t("error"), description: err.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: String(error), variant: "destructive" });
    } finally {
      setIsUploadingDynograph(false);
      if (dynographFileRef.current) dynographFileRef.current.value = "";
    }
  };

  const handleSaveRemarks = async () => {
    setIsSavingRemarks(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}/remarks`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminRemarks }),
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder);
        toast({ title: t("success"), description: t("remarksSaved") });
      } else {
        const err = await res.json();
        toast({ title: t("error"), description: err.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: String(error), variant: "destructive" });
    } finally {
      setIsSavingRemarks(false);
    }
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

  const resolvedOptions = (order.options || []).map((optId: string | number) => {
    const opt = tuningOptions.find(o => o.id.toString() === optId.toString());
    return opt?.name || String(optId);
  });

  const extraFiles = order.extraFiles || [];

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
                  {order.vehicleYear && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Year</label>
                      <p className="font-medium">{order.vehicleYear}</p>
                    </div>
                  )}
                  {order.gearbox && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Gearbox</label>
                      <p className="font-medium">{order.gearbox}</p>
                    </div>
                  )}
                  {order.fuelType && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Fuel Type</label>
                      <p className="font-medium">{order.fuelType}</p>
                    </div>
                  )}
                  {order.engineHP && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Engine HP</label>
                      <p className="font-medium">{order.engineHP} hp</p>
                    </div>
                  )}
                  {order.engineKW && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Engine kW</label>
                      <p className="font-medium">{order.engineKW} kW</p>
                    </div>
                  )}
                  {order.licensePlate && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">License Plate</label>
                      <p className="font-medium">{order.licensePlate}</p>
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
                  {order.readMethod && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Read Method</label>
                      <p className="font-medium">{order.readMethod}</p>
                    </div>
                  )}
                  {order.hardwareNumber && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Hardware #</label>
                      <p className="font-mono text-sm">{order.hardwareNumber}</p>
                    </div>
                  )}
                  {order.softwareNumber && (
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Software #</label>
                      <p className="font-mono text-sm">{order.softwareNumber}</p>
                    </div>
                  )}
                </div>
                {(order.serviceTimeframe || order.onDyno || order.serviceInfo) && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      {order.serviceTimeframe && (
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Service Timeframe</label>
                          <p className="font-medium">{order.serviceTimeframe}</p>
                        </div>
                      )}
                      {order.onDyno && (
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">On Dyno</label>
                          <p className="font-medium">{order.onDyno}</p>
                        </div>
                      )}
                      {order.serviceInfo && (
                        <div className="col-span-2">
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Service Info</label>
                          <p className="text-sm mt-1">{order.serviceInfo}</p>
                        </div>
                      )}
                    </div>
                  </>
                )}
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
                
                <Separator />
                
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("modifiedFile")}</label>
                  {order.modifiedFileUrl ? (
                    <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg mt-2">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium text-sm text-green-500">{order.modifiedFileName || t("modifiedFile")}</p>
                          <p className="text-xs text-muted-foreground">{t("tuningApplied")}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <a href={`/api/files/${order.id}/download`}>
                          <Button variant="outline" size="sm" className="gap-2 border-green-500/30 text-green-500 hover:bg-green-500/10" data-testid="button-download-modified">
                            <Download className="h-4 w-4" />
                            {t("download")}
                          </Button>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={modifiedFileRef}
                        onChange={handleUploadModified}
                        className="hidden"
                        data-testid="input-upload-modified"
                      />
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2"
                        onClick={() => modifiedFileRef.current?.click()}
                        disabled={isUploadingModified}
                        data-testid="button-upload-modified"
                      >
                        {isUploadingModified ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        {t("uploadModifiedFile")}
                      </Button>
                    </div>
                  )}
                  {order.modifiedFileUrl && (
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={modifiedFileRef}
                        onChange={handleUploadModified}
                        className="hidden"
                        data-testid="input-replace-modified"
                      />
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="gap-2 text-muted-foreground"
                        onClick={() => modifiedFileRef.current?.click()}
                        disabled={isUploadingModified}
                        data-testid="button-replace-modified"
                      >
                        {isUploadingModified ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        {t("replaceFile")}
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("extraFiles")}</label>
                  <div className="mt-2 space-y-2">
                    {extraFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <p className="font-medium text-sm">{file.name}</p>
                        </div>
                        <div className="flex gap-2">
                          <a href={`/api/admin/orders/${order.id}/download-extra/${idx}`}>
                            <Button variant="outline" size="sm" className="gap-2" data-testid={`button-download-extra-${idx}`}>
                              <Download className="h-4 w-4" />
                            </Button>
                          </a>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="gap-2 text-red-500 border-red-500/30 hover:bg-red-500/10"
                            onClick={() => handleDeleteExtra(idx)}
                            data-testid={`button-delete-extra-${idx}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <input
                      type="file"
                      ref={extraFileRef}
                      onChange={handleUploadExtra}
                      className="hidden"
                      data-testid="input-upload-extra"
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => extraFileRef.current?.click()}
                      disabled={isUploadingExtra}
                      data-testid="button-upload-extra"
                    >
                      {isUploadingExtra ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {t("addExtraFile")}
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wide">{t("dynograph")}</label>
                  {order.dynographUrl ? (
                    <div className="flex items-center justify-between p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg mt-2">
                      <div className="flex items-center gap-3">
                        <Image className="h-5 w-5 text-purple-500" />
                        <div>
                          <p className="font-medium text-sm text-purple-500">{order.dynographName || t("dynograph")}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <a href={`/api/admin/orders/${order.id}/download-dynograph`}>
                          <Button variant="outline" size="sm" className="gap-2 border-purple-500/30 text-purple-500 hover:bg-purple-500/10" data-testid="button-download-dynograph">
                            <Download className="h-4 w-4" />
                            {t("download")}
                          </Button>
                        </a>
                      </div>
                    </div>
                  ) : null}
                  <div className="mt-2">
                    <input
                      type="file"
                      ref={dynographFileRef}
                      onChange={handleUploadDynograph}
                      accept="image/*"
                      className="hidden"
                      data-testid="input-upload-dynograph"
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => dynographFileRef.current?.click()}
                      disabled={isUploadingDynograph}
                      data-testid="button-upload-dynograph"
                    >
                      {isUploadingDynograph ? <Loader2 className="h-4 w-4 animate-spin" /> : <Image className="h-4 w-4" />}
                      {order.dynographUrl ? t("replaceDynograph") : t("uploadDynograph")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  {t("adminRemarks")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={adminRemarks}
                  onChange={(e) => setAdminRemarks(e.target.value)}
                  placeholder={t("adminRemarksPlaceholder")}
                  rows={4}
                  data-testid="textarea-admin-remarks"
                />
                <Button 
                  onClick={handleSaveRemarks}
                  disabled={isSavingRemarks}
                  className="gap-2"
                  data-testid="button-save-remarks"
                >
                  {isSavingRemarks ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {t("saveRemarks")}
                </Button>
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
                  <span className="font-bold text-primary">
                    {order.creditsUsed} <span className="text-muted-foreground font-normal">(€{(order.creditsUsed * pricePerCredit).toFixed(2)})</span>
                  </span>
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

            {company && (
              <Card className="bg-card/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    {t("activity")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">{t("memberSince")}</span>
                    <span className="text-sm">{formatDate(company.createdAt)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">{t("totalOrders")}</span>
                    <span className="font-bold">{customerOrders.length}</span>
                  </div>
                  {order && customerOrders.length > 0 && (() => {
                    const sortedOrders = [...customerOrders].sort((a, b) => 
                      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                    );
                    const orderIndex = sortedOrders.findIndex(o => o.id === order.id) + 1;
                    const ordinalKey = orderIndex === 1 ? "firstOrder" : 
                                       orderIndex === 2 ? "secondOrder" : 
                                       orderIndex === 3 ? "thirdOrder" : "nthOrder";
                    return (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">{t("thisOrder")}</span>
                        <Badge variant="outline" className="font-medium">
                          {ordinalKey === "nthOrder" 
                            ? `${orderIndex}${t("ordinalSuffix") || "th"} ${t("order")?.toLowerCase() || "order"}`
                            : t(ordinalKey as any) || `${orderIndex}th order`}
                        </Badge>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
