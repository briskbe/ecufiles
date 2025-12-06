import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { 
  FileCode, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Download,
  Plus
} from "lucide-react";
import { Link } from "wouter";

interface FileOrder {
  id: number;
  vehicleMake: string;
  vehicleModel: string;
  tuningStage: string;
  status: string;
  createdAt: string;
  modifiedFileUrl: string | null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [recentFiles, setRecentFiles] = useState<FileOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    processing: 0,
    completed: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/files", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setRecentFiles(data.slice(0, 5));
          setStats({
            total: data.length,
            processing: data.filter((f: FileOrder) => f.status === "pending" || f.status === "processing").length,
            completed: data.filter((f: FileOrder) => f.status === "completed").length
          });
        }
      } catch (error) {
        console.error("Failed to fetch files:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} mins ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
      case "processing":
        return <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">Processing</Badge>;
      case "completed":
        return <Badge variant="secondary" className="text-green-500 bg-green-500/10">Ready</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="text-red-500 bg-red-500/10">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your tuning activity</p>
        </div>
        <Link href="/files/new">
          <Button className="gap-2 shadow-lg shadow-primary/20" data-testid="button-new-file">
            <Plus className="h-4 w-4" />
            New File Request
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Files" 
          value={stats.total.toString()} 
          change="All time" 
          icon={<FileCode className="h-4 w-4 text-blue-500" />} 
          testId="stat-total"
        />
        <StatsCard 
          title="Credits Balance" 
          value={(user?.creditBalance || 0).toString()} 
          change={user?.creditBalance && user.creditBalance < 10 ? "Low balance" : "Available"} 
          icon={<TrendingUp className="h-4 w-4 text-green-500" />} 
          testId="stat-credits"
        />
        <StatsCard 
          title="Processing" 
          value={stats.processing.toString()} 
          change="In queue" 
          icon={<Clock className="h-4 w-4 text-orange-500" />} 
          testId="stat-processing"
        />
        <StatsCard 
          title="Completed" 
          value={stats.completed.toString()} 
          change="Ready for download" 
          icon={<CheckCircle2 className="h-4 w-4 text-purple-500" />} 
          testId="stat-completed"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Recent Files</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : recentFiles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No files yet. Upload your first file to get started.</p>
                <Link href="/files/new">
                  <Button variant="outline" className="mt-4">Upload File</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentFiles.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors border border-transparent hover:border-border" data-testid={`file-row-${file.id}`}>
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center border border-border">
                        <span className="font-bold text-xs">{file.vehicleMake.slice(0, 3).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{file.vehicleMake} {file.vehicleModel} {file.tuningStage}</p>
                        <p className="text-xs text-muted-foreground">Order #{file.id} • {formatTimeAgo(file.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(file.status)}
                      {file.status === "completed" && file.modifiedFileUrl && (
                        <a href={`/api/files/${file.id}/download`}>
                          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid={`button-download-${file.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-gradient-to-br from-card to-card/50 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              System Updates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-mono text-primary">DEC 06, 2025</span>
              <h4 className="font-medium">New Bosch MD1/MG1 Solutions</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We have added new support for the latest BMW and Mercedes Bosch MD1/MG1 ECUs. Instant unlocking now available via API.
              </p>
            </div>
            
            <div className="space-y-2">
              <span className="text-xs font-mono text-primary">DEC 01, 2025</span>
              <h4 className="font-medium">VAG Simos 19.6 Support</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Full support for Golf 8 GTI and R models with Simos 19.6. Check the pricing page for credit costs.
              </p>
            </div>

            <Button variant="outline" className="w-full">View All Updates</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

function StatsCard({ title, value, change, icon, testId }: { title: string, value: string, change: string, icon: React.ReactNode, testId?: string }) {
  return (
    <Card className="bg-card/50 backdrop-blur hover:bg-card/80 transition-colors" data-testid={testId}>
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
}
