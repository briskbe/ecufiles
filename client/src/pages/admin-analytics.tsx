import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Users, 
  TrendingUp, 
  Eye, 
  Globe, 
  Smartphone, 
  Monitor, 
  Tablet,
  ShoppingCart,
  MousePointer,
  ArrowRight,
  RefreshCw,
  Activity,
  Clock
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import { format } from "date-fns";
import { io, Socket } from "socket.io-client";

const CHART_COLORS = [
  "#f97316", "#3b82f6", "#22c55e", "#a855f7", "#ef4444", 
  "#14b8a6", "#f59e0b", "#ec4899", "#6366f1", "#84cc16"
];

interface AnalyticsSummary {
  realtimeVisitors: number;
  period: string;
  topPages: { pagePath: string; count: number }[];
  countries: { country: string; count: number }[];
  languages: { language: string; count: number }[];
  devices: { deviceType: string; count: number }[];
  browsers: { browser: string; count: number }[];
  pricingFlow: {
    started: number;
    completed: number;
    conversionRate: number;
    avgStepsCompleted: number;
  };
  bundleStats: { bundleName: string; count: number; revenue: number }[];
  fileServiceStats: { stage: string; count: number }[];
  hourlyStats: { hour: string; visitors: number; pageViews: number }[];
}

interface ActiveSession {
  sessionId: string;
  visitorId: string;
  companyId: number | null;
  ipAddress: string;
  browser: string;
  os: string;
  deviceType: string;
  language: string;
  lastActivityAt: string;
  currentPage: string | null;
}

interface FunnelData {
  period: string;
  funnel: {
    step: string;
    stepNumber: number;
    count: number;
    dropoff: number;
  }[];
}

export default function AdminAnalytics() {
  const { t } = useI18n();
  const [period, setPeriod] = useState("24h");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [realtimeCount, setRealtimeCount] = useState(0);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  usePageMeta({ titleKey: "pageTitleAdminAnalytics", indexable: false });

  const invalidateAnalyticsQueries = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics/funnel"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics/active-sessions"] });
    }, 2000);
  }, []);

  useEffect(() => {
    const newSocket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });
    
    newSocket.on('connect', () => {
      newSocket.emit('join-admin-analytics');
    });

    newSocket.on('analytics-update', (data) => {
      if (data.realtimeVisitors !== undefined) {
        setRealtimeCount(data.realtimeVisitors);
      }
      invalidateAnalyticsQueries();
    });

    setSocket(newSocket);

    return () => {
      newSocket.emit('leave-admin-analytics');
      newSocket.disconnect();
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [invalidateAnalyticsQueries]);

  const { data: summary, isLoading: summaryLoading, error: summaryError, refetch: refetchSummary } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/admin/analytics/summary", period],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/admin/analytics/summary?period=${period}`);
      return res.json();
    },
    refetchInterval: 30000,
    retry: 1,
  });

  const { data: funnel, isLoading: funnelLoading } = useQuery<FunnelData>({
    queryKey: ["/api/admin/analytics/funnel", period],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/admin/analytics/funnel?period=${period}`);
      return res.json();
    },
  });

  const { data: activeSessions } = useQuery<ActiveSession[]>({
    queryKey: ["/api/admin/analytics/active-sessions"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/analytics/active-sessions");
      return res.json();
    },
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (summary?.realtimeVisitors !== undefined) {
      setRealtimeCount(summary.realtimeVisitors);
    }
  }, [summary]);

  const deviceChartData = useMemo(() => {
    if (!summary?.devices) return [];
    return summary.devices.map(d => ({
      name: d.deviceType === 'desktop' ? 'Desktop' : d.deviceType === 'mobile' ? 'Mobile' : 'Tablet',
      value: d.count
    }));
  }, [summary?.devices]);

  const browserChartData = useMemo(() => {
    if (!summary?.browsers) return [];
    return summary.browsers.slice(0, 5).map(b => ({
      name: b.browser,
      value: b.count
    }));
  }, [summary?.browsers]);

  const hourlyChartData = useMemo(() => {
    if (!summary?.hourlyStats) return [];
    return summary.hourlyStats.map(h => ({
      hour: h.hour,
      visitors: h.visitors,
      pageViews: h.pageViews
    }));
  }, [summary?.hourlyStats]);

  const funnelChartData = useMemo(() => {
    if (!funnel?.funnel) return [];
    return funnel.funnel.map((f: any) => ({
      step: f.step,
      users: f.count,
      dropoff: f.dropoff,
      dropoffRate: f.dropoffRate
    }));
  }, [funnel]);

  const DeviceIcon = ({ type }: { type: string }) => {
    switch (type) {
      case 'desktop': return <Monitor className="h-4 w-4" />;
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">{t("analyticsTitle") || "Website Analytics"}</h1>
            <p className="text-muted-foreground">{t("analyticsSubtitle") || "Real-time insights into visitor activity"}</p>
          </div>
          <div className="flex gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => refetchSummary()}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {summaryLoading && !summary && (
          <div className="bg-blue-500/10 border border-blue-500/30 text-blue-500 p-4 rounded-md flex items-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading analytics data...</span>
          </div>
        )}

        {summaryError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-4 rounded-md">
            <p className="font-medium">Error loading analytics data</p>
            <p className="text-sm">{summaryError instanceof Error ? summaryError.message : 'Unknown error'}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetchSummary()}>
              Try Again
            </Button>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Real-time Visitors</CardTitle>
              <Activity className="h-4 w-4 text-green-500 animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{realtimeCount}</div>
              <p className="text-xs text-muted-foreground">Active in last 10 minutes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Page Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {summary?.topPages?.reduce((sum, p) => sum + p.count, 0) || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {summary?.topPages?.length || 0} unique pages
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pricing Flow Started</CardTitle>
              <MousePointer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{summary?.pricingFlow?.started || 0}</div>
              <p className="text-xs text-muted-foreground">
                {summary?.pricingFlow?.completed || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {(summary?.pricingFlow?.conversionRate || 0).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Pricing flow completion
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="traffic" className="space-y-4">
          <TabsList>
            <TabsTrigger value="traffic">Traffic</TabsTrigger>
            <TabsTrigger value="funnel">Pricing Funnel</TabsTrigger>
            <TabsTrigger value="pages">Top Pages</TabsTrigger>
            <TabsTrigger value="visitors">Active Visitors</TabsTrigger>
          </TabsList>

          <TabsContent value="traffic" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Hourly Traffic</CardTitle>
                  <CardDescription>Visitors and page views over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {hourlyChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={hourlyChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                          <XAxis dataKey="hour" stroke="#888" fontSize={12} />
                          <YAxis stroke="#888" fontSize={12} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                            labelStyle={{ color: '#fff' }}
                          />
                          <Legend />
                          <Area 
                            type="monotone" 
                            dataKey="visitors" 
                            stroke="#f97316" 
                            fill="#f97316" 
                            fillOpacity={0.3}
                            name="Visitors"
                          />
                          <Area 
                            type="monotone" 
                            dataKey="pageViews" 
                            stroke="#3b82f6" 
                            fill="#3b82f6" 
                            fillOpacity={0.3}
                            name="Page Views"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        No traffic data for this period
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Devices</CardTitle>
                  <CardDescription>Visitor device breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {deviceChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={deviceChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {deviceChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        No device data
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Browsers</CardTitle>
                  <CardDescription>Top browsers by visitor count</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {browserChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={browserChartData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                          <XAxis type="number" stroke="#888" fontSize={12} />
                          <YAxis dataKey="name" type="category" stroke="#888" fontSize={12} width={80} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                          />
                          <Bar dataKey="value" fill="#f97316" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        No browser data
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Languages</CardTitle>
                  <CardDescription>Visitor language preferences</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {summary?.languages?.map((lang, i) => (
                        <div key={lang.language} className="flex items-center justify-between p-2 rounded bg-muted/30">
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{lang.language.toUpperCase()}</span>
                          </div>
                          <Badge variant="secondary">{lang.count}</Badge>
                        </div>
                      )) || (
                        <div className="text-center text-muted-foreground py-8">
                          No language data
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="funnel" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Pricing Flow Funnel</CardTitle>
                  <CardDescription>User journey through the pricing and checkout flow</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    {funnelChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={funnelChartData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={true} vertical={false} />
                          <XAxis type="number" stroke="#888" fontSize={12} />
                          <YAxis type="category" dataKey="step" stroke="#888" fontSize={11} width={140} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                            formatter={(value: number, name: string, props: any) => {
                              if (name === 'users') return [value, 'Users at this step'];
                              if (name === 'dropoff') {
                                const rate = props.payload?.dropoffRate || 0;
                                return [`${value} (${rate}%)`, 'Dropped off'];
                              }
                              return [value, name];
                            }}
                          />
                          <Legend />
                          <Bar dataKey="users" fill="#22c55e" name="Users" radius={[0, 4, 4, 0]} stackId="stack" />
                          <Bar dataKey="dropoff" fill="#ef4444" name="Drop-off" radius={[0, 4, 4, 0]} stackId="stack" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        No funnel data for this period
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Funnel Summary</CardTitle>
                  <CardDescription>Key conversion metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="text-sm text-green-400">Completed</div>
                    <div className="text-3xl font-bold text-green-500">{summary?.pricingFlow?.completed || 0}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <div className="text-sm text-blue-400">Started</div>
                    <div className="text-3xl font-bold text-blue-500">{summary?.pricingFlow?.started || 0}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                    <div className="text-sm text-orange-400">Conversion Rate</div>
                    <div className="text-3xl font-bold text-orange-500">
                      {(summary?.pricingFlow?.conversionRate || 0).toFixed(1)}%
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                    <div className="text-sm text-purple-400">Avg Steps</div>
                    <div className="text-3xl font-bold text-purple-500">
                      {(summary?.pricingFlow?.avgStepsCompleted || 0).toFixed(1)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Bundle Purchases</CardTitle>
                  <CardDescription>Credit bundle sales</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[250px]">
                    <div className="space-y-2">
                      {summary?.bundleStats?.length ? summary.bundleStats.map((bundle, i) => (
                        <div key={bundle.bundleName} className="flex items-center justify-between p-3 rounded bg-muted/30">
                          <div>
                            <div className="font-medium">{bundle.bundleName}</div>
                            <div className="text-sm text-muted-foreground">{bundle.count} purchases</div>
                          </div>
                          <Badge className="bg-green-500/20 text-green-400">
                            €{bundle.revenue.toFixed(2)}
                          </Badge>
                        </div>
                      )) : (
                        <div className="text-center text-muted-foreground py-8">
                          No bundle purchases in this period
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>File Service Usage</CardTitle>
                  <CardDescription>Tuning stage popularity</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[250px]">
                    <div className="space-y-2">
                      {summary?.fileServiceStats?.length ? summary.fileServiceStats.map((service, i) => (
                        <div key={service.stage} className="flex items-center justify-between p-3 rounded bg-muted/30">
                          <div className="font-medium capitalize">{service.stage.replace('_', ' ')}</div>
                          <Badge variant="secondary">{service.count} orders</Badge>
                        </div>
                      )) : (
                        <div className="text-center text-muted-foreground py-8">
                          No file service usage in this period
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="pages" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Pages</CardTitle>
                <CardDescription>Most visited pages in the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {summary?.topPages?.map((page, i) => (
                      <div key={page.pagePath} className="flex items-center justify-between p-3 rounded bg-muted/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500 font-bold text-sm">
                            {i + 1}
                          </div>
                          <div className="font-mono text-sm truncate max-w-[400px]">{page.pagePath}</div>
                        </div>
                        <Badge variant="secondary">{page.count} views</Badge>
                      </div>
                    )) || (
                      <div className="text-center text-muted-foreground py-8">
                        No page view data
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visitors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-500 animate-pulse" />
                  Active Visitors
                </CardTitle>
                <CardDescription>Currently browsing your website (last 10 minutes)</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {activeSessions?.length ? activeSessions.map((session) => (
                      <div key={session.sessionId} className="flex items-center justify-between p-3 rounded bg-muted/30">
                        <div className="flex items-center gap-3">
                          <DeviceIcon type={session.deviceType} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{session.browser} / {session.os}</span>
                              <Badge variant="outline" className="text-xs">{session.language}</Badge>
                              {session.companyId && (
                                <Badge className="bg-blue-500/20 text-blue-400">Logged in</Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(session.lastActivityAt), 'HH:mm:ss')}
                              {session.currentPage && (
                                <>
                                  <ArrowRight className="h-3 w-3 mx-1" />
                                  <span className="font-mono truncate max-w-[200px]">{session.currentPage}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                          Active
                        </Badge>
                      </div>
                    )) : (
                      <div className="text-center text-muted-foreground py-8">
                        No active visitors
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
