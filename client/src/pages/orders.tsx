import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Download, Eye, FileText, CreditCard, ShoppingCart, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { getCarLogoUrl } from "@/lib/car-logos";
import { formatDate } from "@/lib/date-utils";
import { usePageMeta } from "@/hooks/usePageMeta";

interface FileOrder {
  id: number;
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
  createdAt: string;
  modifiedFileUrl: string | null;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  credits: number;
  subtotalAmount: string;
  vatPercentage: string;
  vatAmount: string;
  totalAmount: string;
  vatExempted: boolean;
  status: string;
  pdfUrl: string | null;
  createdAt: string;
}

export default function Orders() {
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const { resolveStage } = useTuningGroupResolver();
  const [fileOrders, setFileOrders] = useState<FileOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [downloadingFileId, setDownloadingFileId] = useState<number | null>(null);

  const handleDownload = async (fileId: number) => {
    setDownloadingFileId(fileId);
    try {
      const response = await fetch(`/api/files/${fileId}/download`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        console.error("Download failed:", response.status);
        return;
      }
      
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "download.zip";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
        if (match) filename = match[1];
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    } finally {
      setDownloadingFileId(null);
    }
  };
  
  usePageMeta({ titleKey: "pageTitleOrders", indexable: false });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, invoicesRes] = await Promise.all([
          fetch("/api/files", { credentials: "include" }),
          fetch("/api/my-invoices", { credentials: "include" }),
        ]);

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setFileOrders(ordersData);
        }
        if (invoicesRes.ok) {
          const invoicesData = await invoicesRes.json();
          setInvoices(invoicesData);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredOrders = fileOrders.filter((order) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.vehicleMake.toLowerCase().includes(searchLower) ||
      order.vehicleModel.toLowerCase().includes(searchLower) ||
      order.vin?.toLowerCase().includes(searchLower) ||
      order.id.toString().includes(searchLower)
    );
  });

  const filteredInvoices = invoices.filter((invoice) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      invoice.invoiceNumber.toLowerCase().includes(searchLower) ||
      invoice.credits.toString().includes(searchLower)
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">{t("pending")}</Badge>;
      case "processing":
        return <Badge variant="outline" className="text-blue-500 border-blue-500/30 bg-blue-500/10">{t("processing")}</Badge>;
      case "completed":
        return <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">{t("completed")}</Badge>;
      case "paid":
        return <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">{t("paid")}</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="text-red-500 border-red-500/30 bg-red-500/10">{t("cancelled")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("navOrders")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("ordersDescription")}</p>
        </div>
      </div>

      <Tabs defaultValue="file-orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="file-orders" data-testid="tab-file-orders">
            <ShoppingCart className="h-4 w-4 mr-2" />
            {t("fileOrders")} ({fileOrders.length})
          </TabsTrigger>
          <TabsTrigger value="invoices" data-testid="tab-invoices">
            <FileText className="h-4 w-4 mr-2" />
            {t("invoices")} ({invoices.length})
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-card p-4 rounded-lg border border-border">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("searchOrders")}
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>

        <TabsContent value="file-orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("fileOrders")}</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{searchTerm ? t("noOrdersFound") : t("noOrdersYet")}</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("id")}</TableHead>
                        <TableHead>{t("vehicle")}</TableHead>
                        <TableHead>{t("service")}</TableHead>
                        <TableHead>{t("credits")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("date")}</TableHead>
                        <TableHead className="text-right">{t("actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => (
                        <TableRow 
                          key={order.id} 
                          data-testid={`order-row-${order.id}`}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/files/${order.id}`)}
                        >
                          <TableCell className="font-mono text-xs">#{order.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                                <img 
                                  src={getCarLogoUrl(order.vehicleMake)} 
                                  alt={order.vehicleMake}
                                  className="w-6 h-6 object-contain"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-medium">{order.vehicleMake} {order.vehicleModel}</p>
                                {order.vehicleGeneration && (
                                  <p className="text-xs text-muted-foreground">{order.vehicleGeneration}</p>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {resolveStage(order.tuningStage)}
                              {order.options?.length > 0 && ` + ${order.options.length}`}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{order.creditsUsed}</TableCell>
                          <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/files/${order.id}`);
                              }}
                              data-testid={`button-view-order-${order.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {order.status === "completed" && order.modifiedFileUrl && (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={downloadingFileId === order.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownload(order.id);
                                }}
                                data-testid={`button-download-file-${order.id}`}
                              >
                                {downloadingFileId === order.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Download className="h-4 w-4" />
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("invoices")}</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredInvoices.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{searchTerm ? t("noInvoicesFound") : t("noInvoicesYet")}</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("invoiceNumber")}</TableHead>
                        <TableHead>{t("credits")}</TableHead>
                        <TableHead>{t("subtotal")}</TableHead>
                        <TableHead>{t("vat")}</TableHead>
                        <TableHead>{t("total")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("date")}</TableHead>
                        <TableHead className="text-right">{t("actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => (
                        <TableRow key={invoice.id} data-testid={`invoice-row-${invoice.id}`}>
                          <TableCell className="font-mono text-xs">{invoice.invoiceNumber}</TableCell>
                          <TableCell className="font-mono">{invoice.credits}</TableCell>
                          <TableCell className="font-mono">€{invoice.subtotalAmount}</TableCell>
                          <TableCell className="font-mono">
                            {invoice.vatExempted ? (
                              <span className="text-muted-foreground">{t("vatExempted")}</span>
                            ) : (
                              <>€{invoice.vatAmount} ({invoice.vatPercentage}%)</>
                            )}
                          </TableCell>
                          <TableCell className="font-mono font-bold">€{invoice.totalAmount}</TableCell>
                          <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                          <TableCell className="text-muted-foreground">{formatDate(invoice.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(`/api/invoices/${invoice.id}/download`, '_blank')}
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
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
