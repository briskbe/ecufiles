import { useState, useCallback, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { getCarLogoUrl } from "@/lib/car-logos";
import { formatDate } from "@/lib/date-utils";
import { useFileOrderUpdates } from "@/hooks/useFileOrderUpdates";
import { usePageMeta } from "@/hooks/usePageMeta";
import { 
  FileCode, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Download,
  Plus,
  Phone,
  MapPin,
  ExternalLink,
  MessageCircle,
  Star,
  CreditCard,
  Eye,
  Loader2,
  ArrowRight,
  AlertTriangle,
  PartyPopper,
  Gift,
  Heart
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { gtmFileDownloaded } from "@/lib/gtm";
import { ValentinePromoPopup } from "@/components/ValentinePromo";

interface FileOrder {
  id: number;
  vehicleMake: string;
  vehicleModel: string;
  vehicleGeneration: string | null;
  engine: string | null;
  vin: string | null;
  ecuType: string | null;
  toolUsed: string | null;
  tuningStage: string;
  options: string[] | null;
  originalFileName: string | null;
  creditsUsed: number;
  status: string;
  createdAt: string;
  updatedAt: string | null;
  modifiedFileUrl: string | null;
}

interface SystemUpdate {
  id: number;
  title: string;
  description: string;
  publishedAt: string;
  isHighlighted: boolean;
  ctaLabel: string | null;
  ctaUrl: string | null;
  imageUrl: string | null;
  createdAt: string;
}

// Helper to convert system update image URLs to proper serving paths
function getSystemUpdateImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  // Handle object storage paths - convert to API serving endpoint
  if (imageUrl.startsWith('/objects/system-update-images/')) {
    const filename = imageUrl.replace('/objects/system-update-images/', '');
    return `/api/system-update-images/${encodeURIComponent(filename)}`;
  }
  // Legacy local paths - keep as is (may not work in production)
  return imageUrl;
}

function ValentineBannerCountdown({ endsAt }: { endsAt: string }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const endTime = new Date(endsAt).getTime();
    const update = () => {
      const diff = Math.max(0, endTime - Date.now());
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5 font-mono text-sm font-bold">
      <span className="bg-white/25 rounded px-1.5 py-0.5">{pad(timeLeft.hours)}</span>
      <span className="text-pink-200">:</span>
      <span className="bg-white/25 rounded px-1.5 py-0.5">{pad(timeLeft.minutes)}</span>
      <span className="text-pink-200">:</span>
      <span className="bg-white/25 rounded px-1.5 py-0.5">{pad(timeLeft.seconds)}</span>
    </div>
  );
}

function ValentineBanner({ promo }: { promo: { name: string; endsAt: string; bonusCredits: number; triggerCredits: number } }) {
  const totalCredits = promo.triggerCredits + promo.bonusCredits;
  const savings = promo.bonusCredits * 55;

  return (
    <div className="relative overflow-hidden rounded-xl mb-6 valentine-banner-glow" data-testid="valentine-dashboard-banner">
      <div className="absolute inset-0 bg-gradient-to-r from-rose-600 via-pink-600 to-red-600" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M20%2030c-5-5-10-10-10-15a10%2010%200%200%201%2020%200c0%205-5%2010-10%2015z%22%20fill%3D%22%23ffffff08%22%2F%3E%3C%2Fsvg%3E')] opacity-30" />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float-heart text-white/10"
            style={{ left: `${10 + i * 15}%`, animationDelay: `${i * 0.5}s`, animationDuration: `${3 + i % 2}s`, fontSize: `${16 + i * 3}px` }}
          >
            &#x2665;
          </div>
        ))}
      </div>

      <div className="relative z-[1] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center valentine-heart-beat">
              <Heart className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-white font-display">
                  Valentine's Day Special
                </h2>
                <span className="bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse whitespace-nowrap">
                  Save €{savings}
                </span>
              </div>
              <p className="text-pink-100 text-sm sm:text-base mt-0.5">
                Buy {promo.triggerCredits} credits, get <span className="font-bold text-yellow-300">{promo.bonusCredits} FREE</span> — receive {totalCredits} credits for just €{promo.triggerCredits * 55}
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-pink-200 text-xs">
                <Clock className="w-3.5 h-3.5" />
                <span>Ends in</span>
                <ValentineBannerCountdown endsAt={promo.endsAt} />
              </div>
            </div>
          </div>

          <Link href="/valentine-deal" className="shrink-0 w-full sm:w-auto">
            <Button
              className="bg-white text-rose-600 hover:bg-pink-50 font-bold shadow-lg hover:shadow-xl transition-all w-full sm:w-auto gap-2 text-sm sm:text-base px-6"
              data-testid="button-valentine-banner-cta"
            >
              <Gift className="w-4 h-4" />
              Redeem Promotion
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { resolveStage } = useTuningGroupResolver();
  const [recentFiles, setRecentFiles] = useState<FileOrder[]>([]);

  usePageMeta({ titleKey: "pageTitleDashboard", indexable: false });
  
  const { data: promoStatus } = useQuery<{ isActive: boolean; promo: { name: string; multiplier: number; endsAt: string; message: string; bonusCredits: number; triggerCredits: number } | null }>({
    queryKey: ["/api/public/promo-status"],
    queryFn: async () => {
      const res = await fetch("/api/public/promo-status");
      if (!res.ok) return { isActive: false, promo: null };
      return res.json();
    },
    staleTime: 60000,
  });
  const [systemUpdates, setSystemUpdates] = useState<SystemUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUpdate, setSelectedUpdate] = useState<SystemUpdate | null>(null);
  const [showAllUpdates, setShowAllUpdates] = useState(false);
  const [allUpdates, setAllUpdates] = useState<SystemUpdate[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    processing: 0,
    openTickets: 0
  });
  const [pendingFiles, setPendingFiles] = useState<FileOrder[]>([]);
  const [recentlyCompletedIds, setRecentlyCompletedIds] = useState<Set<number>>(new Set());

  const fetchData = useCallback(async () => {
    try {
      const [filesRes, updatesRes, ticketsRes] = await Promise.all([
        fetch("/api/files", { credentials: "include" }),
        fetch("/api/system-updates", { credentials: "include" }),
        fetch("/api/tickets", { credentials: "include" })
      ]);
      
      if (filesRes.ok) {
        const data = await filesRes.json();
        setRecentFiles(data.slice(0, 5));
        const inProgress = data.filter((f: FileOrder) => f.status === "pending" || f.status === "processing");
        setPendingFiles(inProgress);
        
        let openTicketsCount = 0;
        if (ticketsRes.ok) {
          const ticketsData = await ticketsRes.json();
          openTicketsCount = ticketsData.filter((t: any) => t.status === "open" || t.status === "in_progress").length;
        }
        
        setStats({
          total: data.length,
          processing: inProgress.length,
          openTickets: openTicketsCount
        });
      }
      
      if (updatesRes.ok) {
        const updatesData = await updatesRes.json();
        setAllUpdates(updatesData);
        setSystemUpdates(updatesData.slice(0, 2));
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleOrderUpdate = useCallback((update: { type: string; orderId?: number }) => {
    fetchData();
    if (update.type === "order_completed" && update.orderId) {
      // Add to recently completed set
      setRecentlyCompletedIds(prev => new Set([...prev, update.orderId!]));
      
      // Remove from set after 30 seconds
      setTimeout(() => {
        setRecentlyCompletedIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(update.orderId!);
          return newSet;
        });
      }, 30000);
      
      import("canvas-confetti").then((confetti) => {
        confetti.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#22c55e", "#16a34a", "#15803d", "#fbbf24", "#f59e0b"],
        });
      });
    }
  }, [fetchData]);

  useFileOrderUpdates(handleOrderUpdate);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} ${t("minsAgo")}`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ${t("hoursAgo")}`;
    const days = Math.floor(hours / 24);
    return `${days} ${t("daysAgo")}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
      case "processing":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">{t("processing")}</Badge>;
      case "completed":
        return <Badge variant="secondary" className="text-green-500 bg-green-500/10">{t("completed")}</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="text-red-500 bg-red-500/10">{t("cancelled")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <ValentinePromoPopup />
      
      {promoStatus?.isActive && promoStatus.promo && (
        <ValentineBanner promo={promoStatus.promo} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="dashboard-title">{t("dashboard")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("overviewActivity")}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto xl:hidden">
          <Link href="/files/new" className="w-full sm:w-auto">
            <Button className="gap-2 shadow-lg shadow-primary/20 w-full" data-testid="button-new-file">
              <Plus className="h-4 w-4" />
              {t("newFileRequest")}
            </Button>
          </Link>
          <Link href="/credits" className="w-full sm:w-auto">
            <Button variant="outline" className="gap-2 w-full" data-testid="button-buy-credits">
              <CreditCard className="h-4 w-4" />
              {t("buyCredits")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Migrated User Banner */}
      {user?.migratedAt && (
        <Card className="bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-red-500/15 border-amber-500/40 shadow-lg shadow-amber-500/10" data-testid="card-migrated-user-banner">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex items-start gap-4 flex-1">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-6 w-6 md:h-7 md:w-7 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-base md:text-lg font-bold text-foreground" data-testid="text-migrated-banner-title">
                    {t("migratedUserBannerTitle")}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1" data-testid="text-migrated-banner-message">
                    {t("migratedUserBannerMessage")}
                  </p>
                </div>
              </div>
              <a 
                href="https://chiptuningwebsite.com/account/en/login" 
                target="_blank" 
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <Button className="gap-2 bg-amber-500 hover:bg-amber-600 text-white w-full md:w-auto" data-testid="button-visit-old-platform">
                  <ExternalLink className="h-4 w-4" />
                  {t("migratedUserBannerButton")}
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {pendingFiles.length > 0 && (
        <Card className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-yellow-500/10 border-orange-500/30 shadow-lg shadow-orange-500/10" data-testid="card-files-in-progress">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 md:gap-4 min-w-0">
                  <div className="h-12 w-12 md:h-16 md:w-16 rounded-full bg-orange-500/20 flex items-center justify-center animate-pulse shrink-0">
                    <Loader2 className="h-6 w-6 md:h-8 md:w-8 text-orange-500 animate-spin" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base md:text-xl font-bold text-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4 md:h-5 md:w-5 text-orange-500 shrink-0" />
                      <span className="truncate">{t("filesInProgress") || "Files in Progress"}</span>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {t("engineersWorkingOnFile") || "Our engineers are working on your file"}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-0.5">
                      {t("estimatedDelivery") || "Estimated delivery time"}: 15-45 min
                    </p>
                  </div>
                </div>
                <Link href="/files" className="shrink-0">
                  <Button variant="outline" size="sm" className="gap-2 border-orange-500/30 hover:bg-orange-500/10 md:hidden" data-testid="button-view-all-pending-mobile">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" className="gap-2 border-orange-500/30 hover:bg-orange-500/10 hidden md:flex" data-testid="button-view-all-pending">
                    {t("viewAll") || "View All"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              
              <div className="grid gap-3 grid-cols-1 lg:grid-cols-2">
                {pendingFiles.slice(0, 2).map((file) => (
                  <div 
                    key={file.id} 
                    className="p-4 rounded-lg bg-background/60 border border-orange-500/20"
                    data-testid={`pending-file-${file.id}`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="h-12 w-12 rounded-lg bg-white flex items-center justify-center border border-orange-500/20 shrink-0 p-2">
                        <img 
                          src={getCarLogoUrl(file.vehicleMake)} 
                          alt={file.vehicleMake}
                          className="h-full w-full object-contain"
                          onError={(e) => { 
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement!.innerHTML = `<span class="font-bold text-sm text-orange-600">${file.vehicleMake.slice(0, 3).toUpperCase()}</span>`;
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-sm truncate">{file.vehicleMake} {file.vehicleModel}</p>
                          <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10 text-xs shrink-0">
                            #{file.id}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {file.vehicleGeneration && `${file.vehicleGeneration}`}
                          {file.vehicleGeneration && file.engine && " • "}
                          {file.engine && `${file.engine}`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      {file.vin && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">{t("vin") || "VIN"}:</span>
                          <span className="ml-1 font-mono">{file.vin}</span>
                        </div>
                      )}
                      {file.ecuType && (
                        <div>
                          <span className="text-muted-foreground">{t("ecuType") || "ECU"}:</span>
                          <span className="ml-1">{file.ecuType}</span>
                        </div>
                      )}
                      {file.toolUsed && (
                        <div>
                          <span className="text-muted-foreground">{t("toolUsed") || "Tool"}:</span>
                          <span className="ml-1">{file.toolUsed}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">{t("tuningStage") || "Stage"}:</span>
                        <span className="ml-1 font-medium">{resolveStage(file.tuningStage)}</span>
                      </div>
                      {file.options && file.options.length > 0 && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">{t("options") || "Options"}:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {file.options.map((option: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {option}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">{t("credits") || "Credits"}:</span>
                        <span className="ml-1 font-medium text-orange-500">{file.creditsUsed}</span>
                      </div>
                      {file.originalFileName && (
                        <div className="col-span-2 overflow-hidden">
                          <span className="text-muted-foreground">{t("originalFile")}:</span>
                          <span className="ml-1 font-mono text-xs truncate inline-block max-w-[60%] align-bottom">{file.originalFileName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {pendingFiles.length > 2 && (
                <p className="text-sm text-muted-foreground text-center">
                  +{pendingFiles.length - 2} {t("moreFilesInQueue") || "more files in queue"}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title={t("totalFiles")} 
          value={stats.total.toString()} 
          change={t("allTime")} 
          icon={<FileCode className="h-4 w-4 text-blue-500" />} 
          testId="stat-total"
          href="/files"
        />
        <StatsCard 
          title={t("creditBalance")} 
          value={(user?.creditBalance || 0).toString()} 
          change={user?.creditBalance && user.creditBalance < 10 ? t("lowBalance") : t("available")} 
          icon={<TrendingUp className="h-4 w-4 text-green-500" />} 
          testId="stat-credits"
          href="/credits"
        />
        <StatsCard 
          title={t("processing")} 
          value={stats.processing.toString()} 
          change={t("inQueue")} 
          icon={<Clock className="h-4 w-4 text-orange-500" />} 
          testId="stat-processing"
          href="/files"
        />
        <StatsCard 
          title={t("openTickets") || "Open Tickets"} 
          value={stats.openTickets.toString()} 
          change={t("needsAttention") || "Needs attention"} 
          icon={<MessageCircle className="h-4 w-4 text-purple-500" />} 
          testId="stat-open-tickets"
          href="/tickets"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-7 w-full overflow-hidden">
        <Card className="lg:col-span-4 bg-card/50 backdrop-blur overflow-hidden w-full min-w-0">
          <CardHeader>
            <CardTitle>{t("recentFiles")}</CardTitle>
          </CardHeader>
          <CardContent className="overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : recentFiles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("noFilesYet")}</p>
                <Link href="/files/new">
                  <Button variant="outline" className="mt-4">{t("uploadFile")}</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3 overflow-hidden">
                {recentFiles.map((file) => {
                  const isCompleted = file.status === "completed";
                  const isNewlyCompleted = recentlyCompletedIds.has(file.id);
                  
                  return (
                  <Link key={file.id} href={`/files/${file.id}`} className="block overflow-hidden">
                    <div 
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 md:p-4 rounded-lg transition-all duration-300 gap-3 cursor-pointer overflow-hidden ${
                        isNewlyCompleted 
                          ? 'bg-green-500/10 border-2 border-green-500/40 hover:border-green-500/60 hover:bg-green-500/15 shadow-[0_0_15px_rgba(34,197,94,0.2)] animate-pulse-subtle' 
                          : 'bg-muted/40 hover:bg-muted/60 border border-transparent hover:border-border'
                      }`} 
                      data-testid={`file-row-${file.id}`}
                    >
                      <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1 overflow-hidden">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden ${
                          isNewlyCompleted 
                            ? 'bg-green-500/20 border-2 border-green-500/50' 
                            : 'bg-background border border-border'
                        }`}>
                          {isNewlyCompleted ? (
                            <CheckCircle2 className="w-6 h-6 text-green-500" />
                          ) : (
                            <img 
                              src={getCarLogoUrl(file.vehicleMake)} 
                              alt={file.vehicleMake}
                              className="w-7 h-7 object-contain"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.parentElement!.innerHTML = `<span class="font-bold text-xs text-muted-foreground">${file.vehicleMake.slice(0, 3).toUpperCase()}</span>`;
                              }}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="flex items-center gap-2 min-w-0">
                            <p className={`font-medium text-sm truncate max-w-full ${isNewlyCompleted ? 'text-green-400' : ''}`}>
                              {file.vehicleMake} {file.vehicleModel} {resolveStage(file.tuningStage)}
                            </p>
                            {isNewlyCompleted && (
                              <Badge className="bg-green-500 text-white text-[10px] px-1.5 py-0 h-4 animate-bounce shrink-0">
                                {t("readyToDownload") || "READY!"}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{t("orderNumber")} #{file.id} • {formatTimeAgo(file.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-4 justify-between sm:justify-end">
                        {getStatusBadge(file.status)}
                        <div className="flex items-center gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid={`button-view-${file.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isCompleted && file.modifiedFileUrl && (
                            <a href={`/api/files/${file.id}/download`} onClick={(e) => {
                              e.stopPropagation();
                              gtmFileDownloaded(file.id.toString(), file.vehicleMake, file.vehicleModel);
                            }}>
                              <Button size="icon" variant="ghost" className="h-8 w-8" data-testid={`button-download-${file.id}`}>
                                <Download className="h-4 w-4" />
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 bg-gradient-to-br from-card to-card/50 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              {t("systemUpdates")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {systemUpdates.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">{t("noUpdatesYet")}</p>
            ) : (
              systemUpdates.map((update) => (
                <div 
                  key={update.id} 
                  className={`space-y-2 p-3 rounded-lg ${update.isHighlighted ? 'bg-primary/10 border border-primary/30' : ''}`}
                  data-testid={`dashboard-update-${update.id}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-primary">
                      {formatDate(update.publishedAt).toUpperCase()}
                    </span>
                    {update.isHighlighted && (
                      <Badge variant="secondary" className="bg-primary/20 text-primary text-xs gap-1">
                        <Star className="h-3 w-3 fill-primary" />
                        {t("highlightedPost") || "Pinned"}
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-medium">{update.title}</h4>
                  {update.imageUrl && getSystemUpdateImageUrl(update.imageUrl) && (
                    <img 
                      src={getSystemUpdateImageUrl(update.imageUrl)!} 
                      alt={update.title} 
                      className="w-full h-32 object-cover rounded-lg"
                      data-testid={`dashboard-update-image-${update.id}`}
                    />
                  )}
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {update.description}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedUpdate(update)}
                      className="text-primary hover:underline text-sm font-medium"
                      data-testid={`button-read-more-${update.id}`}
                    >
                      {t("readMore") || "Read more"}
                    </button>
                    {update.ctaLabel && update.ctaUrl && (
                      <a 
                        href={update.ctaUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
                        data-testid={`dashboard-update-cta-${update.id}`}
                      >
                        {update.ctaLabel}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}

            <Button variant="outline" className="w-full" onClick={() => setShowAllUpdates(true)}>{t("viewAllUpdates")}</Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showAllUpdates} onOpenChange={(open) => { setShowAllUpdates(open); if (!open) setSelectedUpdate(null); }}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedUpdate && (
                <button onClick={() => setSelectedUpdate(null)} className="text-muted-foreground hover:text-foreground">
                  ←
                </button>
              )}
              {selectedUpdate ? selectedUpdate.title : t("systemUpdates")}
            </DialogTitle>
          </DialogHeader>
          {selectedUpdate ? (
            <div className="space-y-4">
              {selectedUpdate.imageUrl && getSystemUpdateImageUrl(selectedUpdate.imageUrl) && (
                <img src={getSystemUpdateImageUrl(selectedUpdate.imageUrl)!} alt={selectedUpdate.title} className="w-full rounded-lg" />
              )}
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{selectedUpdate.description}</p>
              {selectedUpdate.ctaLabel && selectedUpdate.ctaUrl && (
                <a href={selectedUpdate.ctaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium">
                  {selectedUpdate.ctaLabel}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {allUpdates.map((update) => (
                <div 
                  key={update.id} 
                  className={`p-3 rounded-lg cursor-pointer hover:bg-muted/60 transition-colors ${update.isHighlighted ? 'bg-primary/10 border border-primary/30' : 'bg-muted/40'}`}
                  onClick={() => setSelectedUpdate(update)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-primary">
                      {formatDate(update.publishedAt).toUpperCase()}
                    </span>
                    {update.isHighlighted && (
                      <Badge variant="secondary" className="bg-primary/20 text-primary text-xs gap-1">
                        <Star className="h-3 w-3 fill-primary" />
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-medium">{update.title}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-1">{update.description}</p>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={selectedUpdate !== null && !showAllUpdates} onOpenChange={() => setSelectedUpdate(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedUpdate?.title}</DialogTitle>
          </DialogHeader>
          {selectedUpdate && (
            <div className="space-y-4">
              {selectedUpdate.imageUrl && getSystemUpdateImageUrl(selectedUpdate.imageUrl) && (
                <img 
                  src={getSystemUpdateImageUrl(selectedUpdate.imageUrl)!} 
                  alt={selectedUpdate.title} 
                  className="w-full rounded-lg"
                />
              )}
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {selectedUpdate.description}
              </p>
              {selectedUpdate.ctaLabel && selectedUpdate.ctaUrl && (
                <a 
                  href={selectedUpdate.ctaUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
                >
                  {selectedUpdate.ctaLabel}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CompanyInfoCard />
    </DashboardLayout>
  );
}

function StatsCard({ title, value, change, icon, testId, href }: { title: string, value: string, change: string, icon: React.ReactNode, testId?: string, href?: string }) {
  const content = (
    <Card className="bg-card/50 backdrop-blur hover:bg-muted/50 transition-colors duration-100 cursor-pointer" data-testid={testId}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{change}</p>
      </CardContent>
    </Card>
  );
  
  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}

interface OpeningHoursData {
  id?: number;
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

const DAYS_ORDER = [
  { key: "monday", dayOfWeek: 1 },
  { key: "tuesday", dayOfWeek: 2 },
  { key: "wednesday", dayOfWeek: 3 },
  { key: "thursday", dayOfWeek: 4 },
  { key: "friday", dayOfWeek: 5 },
  { key: "saturday", dayOfWeek: 6 },
  { key: "sunday", dayOfWeek: 0 },
];

function CompanyInfoCard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hoursData, setHoursData] = useState<OpeningHoursData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useI18n();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchHours = async () => {
      try {
        const res = await fetch("/api/opening-hours", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setHoursData(data);
        }
      } catch (error) {
        console.error("Failed to fetch opening hours:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHours();
  }, []);

  const getHoursForDay = (dayOfWeek: number) => {
    const dayData = hoursData.find(h => h.dayOfWeek === dayOfWeek);
    if (!dayData || dayData.isClosed) {
      return t("closed") || "Closed";
    }
    return `${dayData.openTime || "09:00"} - ${dayData.closeTime || "18:00"}`;
  };

  const checkIfOpen = () => {
    // Use Amsterdam timezone for business hours comparison
    const now = new Date();
    const amsterdamOptions: Intl.DateTimeFormatOptions = { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false };
    const amsterdamFormatter = new Intl.DateTimeFormat('en-US', amsterdamOptions);
    const parts = amsterdamFormatter.formatToParts(now);
    
    const weekdayPart = parts.find(p => p.type === 'weekday')?.value || '';
    const hourPart = parts.find(p => p.type === 'hour')?.value || '00';
    const minutePart = parts.find(p => p.type === 'minute')?.value || '00';
    
    // Convert weekday to day number (0 = Sunday, 1 = Monday, etc.)
    const weekdayMap: Record<string, number> = { 'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6 };
    const currentDay = weekdayMap[weekdayPart] ?? new Date().getDay();
    const currentTimeStr = `${hourPart}:${minutePart}`;
    
    const todayData = hoursData.find(h => h.dayOfWeek === currentDay);
    if (!todayData || todayData.isClosed) {
      return false;
    }
    
    const openTime = todayData.openTime || "09:00";
    const closeTime = todayData.closeTime || "18:00";
    
    return currentTimeStr >= openTime && currentTimeStr <= closeTime;
  };

  const openingHours = DAYS_ORDER.map(day => ({
    day: day.key.charAt(0).toUpperCase() + day.key.slice(1),
    hours: getHoursForDay(day.dayOfWeek),
  }));

  const isOpen = hoursData.length > 0 ? checkIfOpen() : true;
  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Card className="bg-card/50 backdrop-blur" data-testid="card-company-info">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          {t("companyInfo") || "Company Information"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center p-4 rounded-lg bg-muted/40 border border-border">
              <div className={`h-14 w-14 rounded-full flex items-center justify-center mb-3 ${isOpen ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                <Clock className="h-7 w-7" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">{t("currentTime") || "The current time is"} {timeString}</p>
              <Badge className={isOpen ? "bg-green-500 hover:bg-green-600" : "bg-rose-500/80 hover:bg-rose-500/90 text-white/90"}>
                {isOpen ? (t("currentlyOpen") || "Currently open") : (t("currentlyClosed") || "Currently closed")}
              </Badge>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {openingHours.map((item, index) => (
                    <tr key={item.day} className={index % 2 === 0 ? "bg-muted/30" : "bg-transparent"}>
                      <td className="px-4 py-2.5 font-medium">{t(item.day.toLowerCase() as any) || item.day}</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-right font-mono text-xs">{item.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/40 border border-border text-center space-y-3">
              <div className="flex justify-center pt-2 pb-3">
                <img src="/logo-email.webp" alt="HP Chiptuningfiles" className="h-6 w-auto opacity-90" />
              </div>
              <div className="flex items-center justify-center gap-2 text-primary">
                <MapPin className="h-4 w-4" />
                <span className="font-semibold">HP Chiptuningfiles</span>
              </div>
              <div className="text-sm text-muted-foreground space-y-0.5">
                <p>Jan habexlaan 17/17</p>
                <p>3600 Genk</p>
                <p>Belgium</p>
              </div>
              <a href="tel:+32486699937" className="inline-flex items-center gap-2 text-primary hover:underline text-sm">
                <Phone className="h-4 w-4" />
                +32486699937
              </a>
            </div>

            <div className="flex items-center justify-center gap-3">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-10 w-10 rounded-full border-2 border-primary/50 flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                data-testid="link-facebook"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-10 w-10 rounded-full border-2 border-primary/50 flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                data-testid="link-instagram"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r="1.5" fill="currentColor"/></svg>
              </a>
              <a 
                href="https://hpchiptuningfiles.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-10 w-10 rounded-full border-2 border-primary/50 flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                data-testid="link-website"
              >
                <ExternalLink className="h-5 w-5" />
              </a>
            </div>

            <a 
              href="https://wa.me/32486699937" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium transition-colors"
              data-testid="button-whatsapp"
            >
              <MessageCircle className="h-5 w-5" />
              {t("chatOnWhatsapp") || "Chat on WhatsApp"}
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
