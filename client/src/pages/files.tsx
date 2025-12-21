import { useState, useCallback, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Search, Filter, Download, Eye, FileText, Plus, CheckCircle, Sparkles, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { getCarLogoUrl } from "@/lib/car-logos";
import { formatDate } from "@/lib/date-utils";
import confetti from "canvas-confetti";
import { useFileOrderUpdates } from "@/hooks/useFileOrderUpdates";
import { useI18n } from "@/lib/i18n";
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

interface TuningOption {
  id: number;
  name: string;
}

export default function FileHistory() {
  const { resolveStage } = useTuningGroupResolver();
  const { t } = useI18n();
  const [location, setLocation] = useLocation();
  const [files, setFiles] = useState<FileOrder[]>([]);
  const [tuningOptions, setTuningOptions] = useState<TuningOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const handleDownload = async (fileId: number) => {
    setDownloadingId(fileId);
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
      setDownloadingId(null);
    }
  };

  usePageMeta({ titleKey: "pageTitleOrders", indexable: false });

  useEffect(() => {
    const fetchTuningOptions = async () => {
      try {
        const res = await fetch("/api/tuning-options", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setTuningOptions(data);
        }
      } catch (error) {
        console.error("Failed to fetch tuning options:", error);
      }
    };
    fetchTuningOptions();
  }, []);

  const resolveOptionName = (optionId: string | number): string => {
    const option = tuningOptions.find(o => o.id.toString() === optionId.toString());
    return option?.name || String(optionId);
  };

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch("/api/files", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setFiles(data);
      }
    } catch (error) {
      console.error("Failed to fetch files:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleOrderUpdate = useCallback((update: any) => {
    if (update.type === "order_completed" || update.type === "order_status_updated") {
      fetchFiles();
      
      if (update.type === "order_completed") {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#22c55e", "#16a34a", "#15803d", "#fbbf24", "#f59e0b"],
        });
      }
    }
  }, [fetchFiles]);

  useFileOrderUpdates(handleOrderUpdate);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("payment") === "success") {
      setShowPaymentSuccess(true);
      window.history.replaceState({}, "", "/files");
      
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#22c55e", "#16a34a", "#15803d", "#fbbf24", "#f59e0b"],
        });
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#22c55e", "#16a34a", "#15803d"],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#22c55e", "#16a34a", "#15803d"],
        });
      }, 300);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const filteredFiles = files.filter((file) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      file.vehicleMake.toLowerCase().includes(searchLower) ||
      file.vehicleModel.toLowerCase().includes(searchLower) ||
      file.vin?.toLowerCase().includes(searchLower) ||
      file.id.toString().includes(searchLower)
    );
  });


  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">Pending</Badge>;
      case "processing":
        return <Badge variant="outline" className="text-blue-500 border-blue-500/30 bg-blue-500/10">Processing</Badge>;
      case "completed":
        return <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">Completed</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="text-red-500 border-red-500/30 bg-red-500/10">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">File History</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Manage and download your tuning files</p>
        </div>
        <Link href="/files/new">
          <Button className="gap-2 w-full sm:w-auto" data-testid="button-new-file">
            <Plus className="h-4 w-4" />
            New File
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-card p-4 rounded-lg border border-border">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by vehicle, VIN, or ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>

        <div className="rounded-md border border-border bg-card overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{searchTerm ? "No files match your search" : "No files yet"}</p>
              <Link href="/files/new">
                <Button variant="outline" className="mt-4">Upload Your First File</Button>
              </Link>
            </div>
          ) : (
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>ID</TableHead>
                  <TableHead>Vehicle Info</TableHead>
                  <TableHead className="hidden md:table-cell">Details</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFiles.map((file) => (
                  <TableRow key={file.id} data-testid={`file-row-${file.id}`}>
                    <TableCell className="font-mono text-xs text-muted-foreground">#{file.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                          <img 
                            src={getCarLogoUrl(file.vehicleMake)} 
                            alt={file.vehicleMake}
                            className="w-8 h-8 object-contain"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.parentElement!.innerHTML = `<span class="text-xs font-bold text-muted-foreground">${file.vehicleMake.slice(0, 3).toUpperCase()}</span>`;
                            }}
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium">{file.vehicleMake} {file.vehicleModel}</span>
                          <span className="text-xs text-muted-foreground">{file.engine || file.vehicleGeneration}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-col text-xs text-muted-foreground">
                        <span>{file.ecuType || '-'}</span>
                        <span className="font-mono">{file.vin ? `${file.vin.slice(0, 8)}...` : '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary">
                          {resolveStage(file.tuningStage)}
                        </Badge>
                        {file.options?.map((option: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {resolveOptionName(option)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(file.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(file.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/files/${file.id}`}>
                          <Button size="sm" variant="outline" data-testid={`button-view-${file.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        {file.status === "completed" && file.modifiedFileUrl && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleDownload(file.id)}
                            disabled={downloadingId === file.id}
                            data-testid={`button-download-${file.id}`}
                          >
                            {downloadingId === file.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <Dialog open={showPaymentSuccess} onOpenChange={setShowPaymentSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
            <DialogTitle className="text-2xl font-bold text-center">Payment Successful!</DialogTitle>
            <DialogDescription className="text-center text-base mt-2">
              Your credits have been added to your account. You can now submit tuning file requests.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-4">
            <Link href="/files/new">
              <Button className="w-full gap-2 bg-green-600 hover:bg-green-700" data-testid="button-new-file-modal">
                <Sparkles className="h-4 w-4" />
                Submit New File Request
              </Button>
            </Link>
            <Button variant="outline" onClick={() => setShowPaymentSuccess(false)} data-testid="button-close-modal">
              View File History
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
