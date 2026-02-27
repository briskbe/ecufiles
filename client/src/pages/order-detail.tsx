import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useRealtimeUpdates, playNotificationChime, type CustomerEvent } from "@/hooks/useFileOrderUpdates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, 
  Car, 
  Cpu, 
  FileText, 
  Download, 
  Wrench,
  MessageSquare,
  CreditCard,
  Image,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  Loader2,
  Paperclip,
  X,
  Shield,
  User
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import type { TuningOption } from "@shared/schema";

interface ExtraFile {
  name: string;
  url: string;
}

interface TicketMessage {
  id: number;
  message: string;
  isAdmin: boolean;
  senderName: string;
  attachments: { name: string; url: string }[];
  createdAt: string;
}

interface LinkedTicket {
  id: number;
  subject: string;
  status: string;
  messages: TicketMessage[];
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
  options: (string | number)[];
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

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { toast } = useToast();
  const { resolveStage } = useTuningGroupResolver();
  const [order, setOrder] = useState<FileOrder | null>(null);
  const [tuningOptions, setTuningOptions] = useState<TuningOption[]>([]);
  const [pricePerCredit, setPricePerCredit] = useState<number>(35);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [linkedTicket, setLinkedTicket] = useState<LinkedTicket | null>(null);

  usePageMeta({ titleKey: "pageTitleOrderDetail", indexable: false });

  const fetchLinkedTicket = useCallback(async () => {
    try {
      const res = await fetch(`/api/files/${id}/ticket`, { credentials: "include" });
      if (res.ok) {
        const ticketData = await res.json();
        setLinkedTicket(ticketData);
      }
    } catch (error) {
      console.error("Failed to fetch linked ticket:", error);
    }
  }, [id]);

  const fetchOrderData = useCallback(async () => {
    try {
      const orderRes = await fetch(`/api/files/${id}`, { credentials: "include" });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrder(orderData);
      }
      await fetchLinkedTicket();
    } catch (error) {
      console.error("Failed to fetch order:", error);
    }
  }, [id, fetchLinkedTicket]);

  // Real-time updates for order events
  const handleOrderEvent = useCallback((event: CustomerEvent) => {
    if (event.orderId === parseInt(id)) {
      playNotificationChime();
      fetchOrderData();
    }
  }, [id, fetchOrderData]);
  
  useRealtimeUpdates(handleOrderEvent, ["order_completed", "order_status_updated"]);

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
        }
        
        await fetchLinkedTicket();
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id, fetchLinkedTicket]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10 gap-1">
            <Clock className="h-3 w-3" />
            {t("pending")}
          </Badge>
        );
      case "processing":
        return (
          <Badge variant="outline" className="text-blue-500 border-blue-500/30 bg-blue-500/10 gap-1">
            <AlertCircle className="h-3 w-3" />
            {t("processing")}
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {t("completed")}
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="outline" className="text-red-500 border-red-500/30 bg-red-500/10 gap-1">
            {t("cancelled")}
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };


  const resolveOptionName = (optionId: string | number): string => {
    const option = tuningOptions.find(o => o.id.toString() === optionId.toString());
    return option?.name || String(optionId);
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !order) return;
    
    setIsSending(true);
    try {
      const formData = new FormData();
      formData.append("message", message.trim());
      attachments.forEach((file) => {
        formData.append("attachments", file);
      });
      
      let res;
      if (linkedTicket) {
        res = await fetch(`/api/tickets/${linkedTicket.id}/messages`, {
          method: "POST",
          credentials: "include",
          body: formData,
        });
      } else {
        formData.append("fileOrderId", order.id.toString());
        res = await fetch("/api/files/contact-admin", {
          method: "POST",
          credentials: "include",
          body: formData,
        });
      }
      
      if (res.ok) {
        toast({
          title: t("success"),
          description: t("messageSentSuccessfully"),
        });
        setMessage("");
        setAttachments([]);
        await fetchLinkedTicket();
      } else {
        const data = await res.json();
        toast({
          title: t("error"),
          description: data.message || "Failed to send message",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 5) {
      toast({
        title: t("error"),
        description: t("maxFiles5") || "Maximum 5 files allowed",
        variant: "destructive",
      });
      return;
    }
    setAttachments([...attachments, ...files]);
    e.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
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

  if (!order) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">{t("orderNotFound")}</h2>
          <p className="text-muted-foreground mb-4">{t("orderNotFoundDesc")}</p>
          <Link href="/files">
            <Button>{t("backToOrders")}</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/files">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold" data-testid="order-title">
                {t("order")} #{order.id}
              </h1>
              {getStatusBadge(order.status)}
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              {t("submitted")}: {formatDate(order.createdAt)}
              {order.completedAt && ` • ${t("completed")}: ${formatDate(order.completedAt)}`}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                {t("vehicleDetails")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t("make")}</p>
                  <p className="font-medium">{order.vehicleMake}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("model")}</p>
                  <p className="font-medium">{order.vehicleModel}</p>
                </div>
                {order.vehicleGeneration && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("generation")}</p>
                    <p className="font-medium">{order.vehicleGeneration}</p>
                  </div>
                )}
                {order.engine && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("engine")}</p>
                    <p className="font-medium">{order.engine}</p>
                  </div>
                )}
                {order.vehicleYear && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("year") || "Year"}</p>
                    <p className="font-medium">{order.vehicleYear}</p>
                  </div>
                )}
                {order.gearbox && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("gearbox") || "Gearbox"}</p>
                    <p className="font-medium">{order.gearbox}</p>
                  </div>
                )}
                {order.fuelType && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("fuelType") || "Fuel Type"}</p>
                    <p className="font-medium">{order.fuelType}</p>
                  </div>
                )}
                {order.engineHP && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("engineHP") || "Engine HP"}</p>
                    <p className="font-medium">{order.engineHP} hp</p>
                  </div>
                )}
                {order.engineKW && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("engineKW") || "Engine kW"}</p>
                    <p className="font-medium">{order.engineKW} kW</p>
                  </div>
                )}
                {order.licensePlate && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("licensePlate") || "License Plate"}</p>
                    <p className="font-medium">{order.licensePlate}</p>
                  </div>
                )}
              </div>
              {order.vin && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground">{t("vin")}</p>
                    <p className="font-mono text-sm">{order.vin}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5" />
                {t("ecuDetails")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {order.ecuType && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("ecuType")}</p>
                    <p className="font-medium">{order.ecuType}</p>
                  </div>
                )}
                {order.toolUsed && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("readingTool")}</p>
                    <p className="font-medium">{order.toolUsed}</p>
                  </div>
                )}
                {order.readMethod && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("readMethod") || "Read Method"}</p>
                    <p className="font-medium">{order.readMethod}</p>
                  </div>
                )}
                {order.hardwareNumber && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("hardwareNumber") || "Hardware #"}</p>
                    <p className="font-mono text-sm">{order.hardwareNumber}</p>
                  </div>
                )}
                {order.softwareNumber && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("softwareNumber") || "Software #"}</p>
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
                        <p className="text-sm text-muted-foreground">{t("serviceTimeframe") || "Service Timeframe"}</p>
                        <p className="font-medium">{order.serviceTimeframe}</p>
                      </div>
                    )}
                    {order.onDyno && (
                      <div>
                        <p className="text-sm text-muted-foreground">{t("onDyno") || "On Dyno"}</p>
                        <p className="font-medium">{order.onDyno}</p>
                      </div>
                    )}
                    {order.serviceInfo && (
                      <div className="col-span-2">
                        <p className="text-sm text-muted-foreground">{t("serviceInfo") || "Service Info"}</p>
                        <p className="text-sm">{order.serviceInfo}</p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5" />
                {t("tuningConfiguration")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">{t("stage")}</p>
                <Badge variant="secondary" className="mt-1">
                  {resolveStage(order.tuningStage)}
                </Badge>
              </div>
              {order.options && order.options.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t("additionalOptions")}</p>
                  <div className="flex flex-wrap gap-2">
                    {order.options.map((optionId, index) => (
                      <Badge key={index} variant="outline">
                        {resolveOptionName(optionId)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <Separator />
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{t("creditsUsed")}:</span>
                <span className="font-bold">{order.creditsUsed} <span className="text-muted-foreground font-normal">(€{(order.creditsUsed * pricePerCredit).toFixed(2)})</span></span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t("files")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.originalFileName && (
                <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{t("originalFile")}</p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5" title={order.originalFileName}>
                          {order.originalFileName}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <a href={`/api/files/${order.id}/download-original`} className="block">
                        <Button size="sm" variant="outline" className="w-full gap-2" data-testid="button-download-original">
                          <Download className="h-4 w-4" />
                          {t("download")}
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {order.status === "completed" && order.modifiedFileUrl && (
                <div className="rounded-lg border-2 border-green-500/40 bg-green-500/5 overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-green-500">{t("modifiedFile")}</p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5" title={order.modifiedFileName || t("readyForDownload")}>
                          {order.modifiedFileName || t("readyForDownload")}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <a href={`/api/files/${order.id}/download`} className="block">
                        <Button size="sm" className="w-full gap-2 bg-green-600 hover:bg-green-700" data-testid="button-download-modified">
                          <Download className="h-4 w-4" />
                          {t("download")}
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {order.extraFiles && order.extraFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-1">{t("extraFiles")}</p>
                  {order.extraFiles.map((file, index) => (
                    <div key={index} className="rounded-lg border border-border bg-muted/30 overflow-hidden">
                      <div className="p-3 flex items-center gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded bg-muted flex items-center justify-center">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="flex-1 min-w-0 text-sm truncate" title={file.name}>{file.name}</span>
                        <a href={`/api/files/${order.id}/download-extra/${index}`} className="flex-shrink-0">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" data-testid={`button-download-extra-${index}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {order.dynographUrl && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-1">{t("dynograph")}</p>
                  <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
                    <div className="p-3 flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded bg-muted flex items-center justify-center">
                        <Image className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="flex-1 min-w-0 text-sm truncate" title={order.dynographName || "Dynograph"}>
                        {order.dynographName || "Dynograph"}
                      </span>
                      <a href={`/api/files/${order.id}/download-dynograph`} className="flex-shrink-0">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" data-testid="button-download-dynograph">
                          <Download className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {order.status !== "completed" && !order.originalFileName && (
                <div className="text-center py-6 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{t("noFilesAvailable")}</p>
                  <p className="text-xs">{t("processing")}...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {order.additionalComments && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                {t("comments")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{order.additionalComments}</p>
            </CardContent>
          </Card>
        )}

        {order.adminRemarks && (
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <AlertCircle className="h-5 w-5" />
                {t("adminRemarks") || "Admin Remarks"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{order.adminRemarks}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              {t("contactAdmin")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {linkedTicket && linkedTicket.messages.length > 0 ? (
              <div className="space-y-4">
                {linkedTicket.messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${!msg.isAdmin ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${index}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 break-words overflow-hidden ${
                        !msg.isAdmin
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-secondary text-secondary-foreground rounded-bl-sm"
                      }`}
                    >
                      <div className={`flex items-center gap-2 mb-1 ${!msg.isAdmin ? "justify-end" : ""}`}>
                        {msg.isAdmin && <Shield className="h-3 w-3" />}
                        <span className="font-medium text-sm">{msg.senderName}</span>
                        {!msg.isAdmin && <User className="h-3 w-3" />}
                      </div>
                      <div 
                        className="text-sm leading-relaxed [&_p]:m-0"
                        dangerouslySetInnerHTML={{ __html: msg.message }}
                      />
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.attachments.map((att, i) => (
                            <a
                              key={i}
                              href={`/api/tickets/attachment/download?url=${encodeURIComponent(att.url)}&name=${encodeURIComponent(att.name)}`}
                              download={att.name}
                              className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                                !msg.isAdmin 
                                  ? "bg-primary-foreground/20 hover:bg-primary-foreground/30" 
                                  : "bg-background/50 hover:bg-background/70"
                              }`}
                            >
                              <Paperclip className="h-3 w-3" />
                              {att.name}
                            </a>
                          ))}
                        </div>
                      )}
                      <div className={`text-xs mt-1 opacity-70 ${!msg.isAdmin ? "text-right" : ""}`}>
                        {formatDate(msg.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("contactAdminDescription")}
              </p>
            )}
            
            {linkedTicket && linkedTicket.messages.length > 0 && (
              <Separator />
            )}
            
            {(!linkedTicket || linkedTicket.status !== "closed") && (
              <>
                <Textarea
                  placeholder={t("writeYourMessage")}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  data-testid="textarea-contact-message"
                />
                
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground flex items-center gap-2">
                    <Paperclip className="h-4 w-4" />
                    {t("optionalAttachments")}
                  </Label>
                  <Input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="cursor-pointer"
                    data-testid="input-attachments"
                    disabled={attachments.length >= 5}
                  />
                  {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {attachments.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full text-sm">
                          <span className="truncate max-w-[150px]">{file.name}</span>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {file.size < 1024 * 1024 
                              ? `${(file.size / 1024).toFixed(1)} KB`
                              : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(index)}
                            className="text-muted-foreground hover:text-foreground"
                            data-testid={`button-remove-attachment-${index}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={handleSendMessage} 
                  disabled={!message.trim() || isSending}
                  className="gap-2"
                  data-testid="button-send-message"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("sending") || "Sending..."}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {t("sendMessage")}
                    </>
                  )}
                </Button>
              </>
            )}
            
            {linkedTicket?.status === "closed" && (
              <div className="text-center py-4 text-muted-foreground">
                {t("ticketClosed")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
