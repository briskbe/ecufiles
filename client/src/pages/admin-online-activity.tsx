import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { Search, Monitor, Smartphone, Tablet, Users, Clock, Globe, Activity, UserSearch, RefreshCw } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useAdminRealtimeUpdates } from "@/hooks/useAdminRealtimeUpdates";
import { Button } from "@/components/ui/button";

interface UserSessionWithCompany {
  id: number;
  companyId: number;
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
  loginAt: string;
  logoutAt: string | null;
  lastSeenAt: string;
  isActive: boolean;
  authMethod: string | null;
  company: {
    id: number;
    name: string | null;
    email: string;
    firstName: string;
    lastName: string;
    isAdmin: boolean;
  };
}

function getDeviceIcon(device: string | null) {
  switch (device?.toLowerCase()) {
    case "mobile":
      return <Smartphone className="h-4 w-4" />;
    case "tablet":
      return <Tablet className="h-4 w-4" />;
    default:
      return <Monitor className="h-4 w-4" />;
  }
}

interface CompanyUser {
  id: number;
  name: string | null;
  email: string;
  firstName: string;
  lastName: string;
  isAdmin: boolean;
  status: string;
  lastLoginAt: string | null;
  lastCreditPurchase: string | null;
  createdAt: string;
}

export default function AdminOnlineActivity() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  usePageMeta({ titleKey: "pageTitleAdminOnlineActivity", indexable: false });

  useAdminRealtimeUpdates((event) => {
    if (event.type === "online_users_updated") {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/online-activity/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/online-activity"] });
    }
  }, ["online_users_updated"]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
    }, 300);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["/api/admin/online-activity/active"] }),
      queryClient.invalidateQueries({ queryKey: ["/api/admin/online-activity"] }),
      queryClient.invalidateQueries({ queryKey: ["/api/admin/companies"] }),
    ]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const { data: allSessions, isLoading: isLoadingAll } = useQuery<UserSessionWithCompany[]>({
    queryKey: ["/api/admin/online-activity", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      params.set("limit", "200");
      const res = await apiRequest("GET", `/api/admin/online-activity?${params.toString()}`);
      return res.json();
    },
    refetchInterval: 10000,
  });

  const { data: activeSessions, isLoading: isLoadingActive } = useQuery<UserSessionWithCompany[]>({
    queryKey: ["/api/admin/online-activity/active"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/online-activity/active");
      return res.json();
    },
    refetchInterval: 5000,
  });

  const { data: allCompanies, isLoading: isLoadingCompanies } = useQuery<CompanyUser[]>({
    queryKey: ["/api/admin/companies", debouncedSearch],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/companies");
      return res.json();
    },
  });

  const onlineCompanyIds = useMemo(() => {
    return new Set(activeSessions?.map(s => s.companyId) || []);
  }, [activeSessions]);

  const lastSeenByCompany = useMemo(() => {
    const map = new Map<number, Date>();
    activeSessions?.forEach(s => {
      const existing = map.get(s.companyId);
      const lastSeen = new Date(s.lastSeenAt);
      if (!existing || lastSeen > existing) {
        map.set(s.companyId, lastSeen);
      }
    });
    return map;
  }, [activeSessions]);

  const filteredCompanies = useMemo(() => {
    if (!allCompanies) return [];
    const searchLower = debouncedSearch.toLowerCase();
    return allCompanies
      .filter(c => !c.isAdmin)
      .filter(c => {
        if (!searchLower) return true;
        return (
          c.email.toLowerCase().includes(searchLower) ||
          (c.name && c.name.toLowerCase().includes(searchLower)) ||
          c.firstName.toLowerCase().includes(searchLower) ||
          c.lastName.toLowerCase().includes(searchLower)
        );
      })
      .sort((a, b) => {
        const aOnline = onlineCompanyIds.has(a.id);
        const bOnline = onlineCompanyIds.has(b.id);
        
        // Online users always come first
        if (aOnline && !bOnline) return -1;
        if (!aOnline && bOnline) return 1;
        
        // For online users, sort by lastSeenAt
        if (aOnline && bOnline) {
          const aLastSeen = lastSeenByCompany.get(a.id)?.getTime() || 0;
          const bLastSeen = lastSeenByCompany.get(b.id)?.getTime() || 0;
          return bLastSeen - aLastSeen;
        }
        
        // For offline users, sort by lastLoginAt
        const aDate = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0;
        const bDate = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0;
        return bDate - aDate;
      });
  }, [allCompanies, debouncedSearch, onlineCompanyIds, lastSeenByCompany]);

  const onlineCount = activeSessions?.filter(s => !s.company.isAdmin).length || 0;

  const customerSessions = useMemo(() => {
    if (!allSessions) return [];
    const customerMap = new Map<number, UserSessionWithCompany>();
    allSessions.forEach(session => {
      if (session.company.isAdmin) return;
      const existing = customerMap.get(session.companyId);
      if (!existing || new Date(session.loginAt) > new Date(existing.loginAt)) {
        customerMap.set(session.companyId, session);
      }
    });
    return Array.from(customerMap.values())
      .sort((a, b) => new Date(b.loginAt).getTime() - new Date(a.loginAt).getTime());
  }, [allSessions]);

  const renderSessionTable = (sessions: UserSessionWithCompany[] | undefined, isLoading: boolean, showStatus: boolean = true) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("user")}</TableHead>
          <TableHead>{t("email")}</TableHead>
          <TableHead>{t("device")}</TableHead>
          <TableHead>{t("browser")}</TableHead>
          <TableHead>{t("ipAddress")}</TableHead>
          <TableHead>{t("loginTime")}</TableHead>
          {showStatus && <TableHead>{t("status")}</TableHead>}
          <TableHead>{t("lastSeen")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableRow>
            <TableCell colSpan={showStatus ? 8 : 7} className="text-center py-8">
              {t("loading")}...
            </TableCell>
          </TableRow>
        ) : sessions?.length === 0 ? (
          <TableRow>
            <TableCell colSpan={showStatus ? 8 : 7} className="text-center py-8 text-muted-foreground">
              {t("noData")}
            </TableCell>
          </TableRow>
        ) : (
          sessions?.map((session) => (
            <TableRow key={session.id} data-testid={`row-session-${session.id}`}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  {session.company.isAdmin && (
                    <Badge variant="secondary" className="text-xs">Admin</Badge>
                  )}
                  <span>{session.company.name || `${session.company.firstName} ${session.company.lastName}`}</span>
                </div>
              </TableCell>
              <TableCell>{session.company.email}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {getDeviceIcon(session.device)}
                  <span className="text-sm">{session.device || "Desktop"}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-sm">{session.browser || "Unknown"}</span>
                  <span className="text-xs text-muted-foreground">{session.os || ""}</span>
                </div>
              </TableCell>
              <TableCell className="font-mono text-sm">{session.ipAddress || "-"}</TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-sm">{format(new Date(session.loginAt), "MMM d, yyyy")}</span>
                  <span className="text-xs text-muted-foreground">{format(new Date(session.loginAt), "HH:mm:ss")}</span>
                </div>
              </TableCell>
              {showStatus && (
                <TableCell>
                  {session.isActive ? (
                    <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                      <Activity className="h-3 w-3 mr-1" />
                      Online
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      Offline
                    </Badge>
                  )}
                </TableCell>
              )}
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(session.lastSeenAt), { addSuffix: true })}
                </span>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("onlineActivity")}</h1>
            <p className="text-muted-foreground">{t("onlineActivityDescription")}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              data-testid="button-refresh"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              {t("refresh") || "Refresh"}
            </Button>
            <div className="flex items-center gap-2 rounded-lg bg-green-500/10 px-4 py-2 border border-green-500/20">
              <div className="relative">
                <Users className="h-5 w-5 text-green-500" />
                {onlineCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                )}
              </div>
              <span className="font-semibold text-green-600">{onlineCount}</span>
              <span className="text-sm text-muted-foreground">{t("usersOnline")}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("onlineNow")}</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{onlineCount}</div>
              <p className="text-xs text-muted-foreground">{t("activeUsers")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("totalLogins")}</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allSessions?.length || 0}</div>
              <p className="text-xs text-muted-foreground">{t("recentSessions")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("desktopUsers")}</CardTitle>
              <Monitor className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activeSessions?.filter(s => s.device === "Desktop" || !s.device).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">{t("currentlyActive")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("mobileUsers")}</CardTitle>
              <Smartphone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activeSessions?.filter(s => s.device === "Mobile" || s.device === "Tablet").length || 0}
              </div>
              <p className="text-xs text-muted-foreground">{t("currentlyActive")}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("sessionHistory")}</CardTitle>
            <CardDescription>{t("sessionHistoryDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="online" className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <TabsList className="flex-wrap h-auto gap-1">
                  <TabsTrigger value="online" data-testid="tab-online">
                    <Activity className="h-4 w-4 mr-2" />
                    {t("onlineNow")} ({onlineCount})
                  </TabsTrigger>
                  <TabsTrigger value="users" data-testid="tab-users">
                    <UserSearch className="h-4 w-4 mr-2" />
                    {t("allUsers") || "All Users"} ({filteredCompanies.length})
                  </TabsTrigger>
                  <TabsTrigger value="all" data-testid="tab-all">
                    <Clock className="h-4 w-4 mr-2" />
                    {t("allSessions")}
                  </TabsTrigger>
                </TabsList>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("searchByNameOrEmail")}
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />
                </div>
              </div>

              <TabsContent value="online" className="mt-0">
                <div className="rounded-md border">
                  {renderSessionTable(activeSessions?.filter(s => !s.company.isAdmin), isLoadingActive, false)}
                </div>
              </TabsContent>

              <TabsContent value="users" className="mt-0">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("user")}</TableHead>
                        <TableHead>{t("email")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("lastLogin") || "Last Login"}</TableHead>
                        <TableHead>{t("lastCreditPurchase") || "Last Purchase"}</TableHead>
                        <TableHead>{t("registeredAt") || "Registered"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoadingCompanies ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            {t("loading")}...
                          </TableCell>
                        </TableRow>
                      ) : filteredCompanies.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            {debouncedSearch ? t("noSearchResults") || "No users found matching your search" : t("noData")}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredCompanies.map((company) => {
                          const isOnline = onlineCompanyIds.has(company.id);
                          return (
                            <TableRow key={company.id} data-testid={`row-user-${company.id}`}>
                              <TableCell className="font-medium">
                                <span>{company.name || `${company.firstName} ${company.lastName}`}</span>
                              </TableCell>
                              <TableCell>{company.email}</TableCell>
                              <TableCell>
                                {isOnline ? (
                                  <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                                    <Activity className="h-3 w-3 mr-1" />
                                    {t("online") || "Online"}
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">
                                    {t("offline") || "Offline"}
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                {company.lastLoginAt ? (
                                  <div className="flex flex-col">
                                    <span className="text-sm">{format(new Date(company.lastLoginAt), "MMM d, yyyy")}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(new Date(company.lastLoginAt), { addSuffix: true })}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground text-sm">{t("never") || "Never"}</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {company.lastCreditPurchase ? (
                                  <div className="flex flex-col">
                                    <span className="text-sm">{format(new Date(company.lastCreditPurchase), "MMM d, yyyy")}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(new Date(company.lastCreditPurchase), { addSuffix: true })}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground text-sm">{t("never") || "Never"}</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="text-sm">{format(new Date(company.createdAt), "MMM d, yyyy")}</span>
                                  <span className="text-xs text-muted-foreground">{format(new Date(company.createdAt), "HH:mm")}</span>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="all" className="mt-0">
                <div className="rounded-md border">
                  {renderSessionTable(allSessions, isLoadingAll, true)}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
