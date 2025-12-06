import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your tuning activity</p>
        </div>
        <Link href="/files/new">
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" />
            New File Request
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Files" 
          value="1,248" 
          change="+12% this month" 
          icon={<FileCode className="h-4 w-4 text-blue-500" />} 
        />
        <StatsCard 
          title="Credits Balance" 
          value="50" 
          change="Low balance" 
          icon={<TrendingUp className="h-4 w-4 text-green-500" />} 
          trend="neutral"
        />
        <StatsCard 
          title="Processing" 
          value="2" 
          change="Est. 15m wait" 
          icon={<Clock className="h-4 w-4 text-orange-500" />} 
          trend="up"
        />
        <StatsCard 
          title="Completed" 
          value="1,230" 
          change="98.5% success rate" 
          icon={<CheckCircle2 className="h-4 w-4 text-purple-500" />} 
        />
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        {/* Recent Activity */}
        <Card className="col-span-4 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Recent Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors border border-transparent hover:border-border">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center border border-border">
                      <span className="font-bold text-xs">BMW</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">BMW 330d F30 Stage 1</p>
                      <p className="text-xs text-muted-foreground">VIN: WBA330...882 • 2 mins ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={i === 1 ? "outline" : "secondary"} className={i === 1 ? "text-orange-500 border-orange-500/30 bg-orange-500/10" : "text-green-500 bg-green-500/10"}>
                      {i === 1 ? "Processing" : "Ready"}
                    </Badge>
                    {i !== 1 && (
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Status / News */}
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

function StatsCard({ title, value, change, icon, trend }: { title: string, value: string, change: string, icon: React.ReactNode, trend?: 'up' | 'down' | 'neutral' }) {
  return (
    <Card className="bg-card/50 backdrop-blur hover:bg-card/80 transition-colors">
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