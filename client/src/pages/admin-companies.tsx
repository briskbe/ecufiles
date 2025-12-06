import { useEffect, useState, useMemo } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Eye, Building2, UserCircle, TrendingUp, TrendingDown, Minus, CreditCard, Calendar } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface Company {
  id: number;
  customerType: string;
  name: string | null;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: string;
  creditBalance: number;
  createdAt: string;
}

type StatFilter = "all" | "active" | "suspended" | "b2b" | "b2c" | "newThisMonth" | "newLastMonth";

export default function AdminCompanies() {
  const { t } = useI18n();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeStatFilter, setActiveStatFilter] = useState<StatFilter>("all");

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await fetch("/api/admin/companies", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setCompanies(data);
        }
      } catch (error) {
        console.error("Failed to fetch companies:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const twoMonthsAgoStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const twoMonthsAgoEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0);

    const isB2B = (c: Company) => c.customerType === 'business' || c.customerType === 'company';
    
    const newThisMonth = companies.filter(c => new Date(c.createdAt) >= thisMonthStart);
    const newLastMonth = companies.filter(c => {
      const d = new Date(c.createdAt);
      return d >= lastMonthStart && d <= lastMonthEnd;
    });
    const newTwoMonthsAgo = companies.filter(c => {
      const d = new Date(c.createdAt);
      return d >= twoMonthsAgoStart && d <= twoMonthsAgoEnd;
    });

    const calcChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    const active = companies.filter(c => c.status === 'active');
    const suspended = companies.filter(c => c.status === 'suspended');
    const b2b = companies.filter(isB2B);
    const b2c = companies.filter(c => !isB2B(c));
    const totalCredits = companies.reduce((sum, c) => sum + c.creditBalance, 0);

    const activeLastMonth = companies.filter(c => {
      const d = new Date(c.createdAt);
      return c.status === 'active' && d <= lastMonthEnd;
    });

    return {
      total: companies.length,
      active: active.length,
      suspended: suspended.length,
      b2b: b2b.length,
      b2c: b2c.length,
      totalCredits,
      newThisMonth: newThisMonth.length,
      newLastMonth: newLastMonth.length,
      newThisMonthChange: calcChange(newThisMonth.length, newLastMonth.length),
      newLastMonthChange: calcChange(newLastMonth.length, newTwoMonthsAgo.length),
      b2bPercentage: companies.length > 0 ? Math.round((b2b.length / companies.length) * 100) : 0,
      activePercentage: companies.length > 0 ? Math.round((active.length / companies.length) * 100) : 0,
    };
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const isB2B = (c: Company) => c.customerType === 'business' || c.customerType === 'company';

    return companies.filter(c => {
      const matchesSearch = 
        (c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      
      let matchesStatFilter = true;
      if (activeStatFilter === "active") matchesStatFilter = c.status === 'active';
      else if (activeStatFilter === "suspended") matchesStatFilter = c.status === 'suspended';
      else if (activeStatFilter === "b2b") matchesStatFilter = isB2B(c);
      else if (activeStatFilter === "b2c") matchesStatFilter = !isB2B(c);
      else if (activeStatFilter === "newThisMonth") matchesStatFilter = new Date(c.createdAt) >= thisMonthStart;
      else if (activeStatFilter === "newLastMonth") {
        const d = new Date(c.createdAt);
        matchesStatFilter = d >= lastMonthStart && d <= lastMonthEnd;
      }
      
      return matchesSearch && matchesStatus && matchesStatFilter;
    });
  }, [companies, searchTerm, statusFilter, activeStatFilter]);

  const handleStatClick = (filter: StatFilter) => {
    setActiveStatFilter(activeStatFilter === filter ? "all" : filter);
    setStatusFilter("all");
  };

  const ChangeIndicator = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
    if (value === 0) return (
      <div className="flex items-center gap-1 text-muted-foreground text-xs">
        <Minus className="h-3 w-3" />
        <span>0%{suffix}</span>
      </div>
    );
    if (value > 0) return (
      <div className="flex items-center gap-1 text-green-500 text-xs">
        <TrendingUp className="h-3 w-3" />
        <span>+{value}%{suffix}</span>
      </div>
    );
    return (
      <div className="flex items-center gap-1 text-red-500 text-xs">
        <TrendingDown className="h-3 w-3" />
        <span>{value}%{suffix}</span>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">
            {t("companies")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            {t("manageCompanies")}
          </p>
        </div>
        {activeStatFilter !== "all" && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setActiveStatFilter("all")}
            data-testid="button-clear-filter"
          >
            {t("clearFilter")}
          </Button>
        )}
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 ${activeStatFilter === "all" ? "ring-2 ring-primary" : ""}`}
          onClick={() => handleStatClick("all")}
          data-testid="stat-total"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Building2 className="h-5 w-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("totalCompanies")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-green-500/50 ${activeStatFilter === "active" ? "ring-2 ring-green-500" : ""}`}
          onClick={() => handleStatClick("active")}
          data-testid="stat-active"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Users className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("active")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.active}</p>
                  <span className="text-xs text-muted-foreground">{stats.activePercentage}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-red-500/50 ${activeStatFilter === "suspended" ? "ring-2 ring-red-500" : ""}`}
          onClick={() => handleStatClick("suspended")}
          data-testid="stat-suspended"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <UserCircle className="h-5 w-5 text-red-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("suspended")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.suspended}</p>
                  <span className="text-xs text-muted-foreground">
                    {stats.total > 0 ? Math.round((stats.suspended / stats.total) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-purple-500/50 ${activeStatFilter === "b2b" ? "ring-2 ring-purple-500" : ""}`}
          onClick={() => handleStatClick("b2b")}
          data-testid="stat-b2b"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Building2 className="h-5 w-5 text-purple-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">B2B</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.b2b}</p>
                  <span className="text-xs text-muted-foreground">{stats.b2bPercentage}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-orange-500/50 ${activeStatFilter === "b2c" ? "ring-2 ring-orange-500" : ""}`}
          onClick={() => handleStatClick("b2c")}
          data-testid="stat-b2c"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <UserCircle className="h-5 w-5 text-orange-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">B2C</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.b2c}</p>
                  <span className="text-xs text-muted-foreground">
                    {stats.total > 0 ? 100 - stats.b2bPercentage : 0}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-cyan-500/50 ${activeStatFilter === "newThisMonth" ? "ring-2 ring-cyan-500" : ""}`}
          onClick={() => handleStatClick("newThisMonth")}
          data-testid="stat-new-this-month"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10">
                <Calendar className="h-5 w-5 text-cyan-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("newThisMonth")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.newThisMonth}</p>
                  <ChangeIndicator value={stats.newThisMonthChange} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`bg-card/50 backdrop-blur cursor-pointer transition-all hover:ring-2 hover:ring-slate-500/50 ${activeStatFilter === "newLastMonth" ? "ring-2 ring-slate-500" : ""}`}
          onClick={() => handleStatClick("newLastMonth")}
          data-testid="stat-new-last-month"
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-500/10">
                <Calendar className="h-5 w-5 text-slate-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("newLastMonth")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold">{stats.newLastMonth}</p>
                  <ChangeIndicator value={stats.newLastMonthChange} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur" data-testid="stat-total-credits">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <CreditCard className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{t("totalCredits")}</p>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold font-mono">{stats.totalCredits.toLocaleString()}</p>
                  <span className="text-xs text-muted-foreground">
                    Ø {stats.total > 0 ? Math.round(stats.totalCredits / stats.total) : 0}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchCompanies")}
            className="pl-10 h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-companies"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatuses")}</SelectItem>
            <SelectItem value="active">{t("active")}</SelectItem>
            <SelectItem value="suspended">{t("suspended")}</SelectItem>
          </SelectContent>
        </Select>
        {activeStatFilter !== "all" && (
          <Badge variant="secondary" className="text-sm">
            {activeStatFilter === "active" && t("active")}
            {activeStatFilter === "suspended" && t("suspended")}
            {activeStatFilter === "b2b" && "B2B"}
            {activeStatFilter === "b2c" && "B2C"}
            {activeStatFilter === "newThisMonth" && t("newThisMonth")}
            {activeStatFilter === "newLastMonth" && t("newLastMonth")}
            : {filteredCompanies.length}
          </Badge>
        )}
      </div>

      <div className="rounded-md border border-border bg-card overflow-x-auto">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("noCompaniesFound")}</p>
          </div>
        ) : (
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t("companyName2")}</TableHead>
                <TableHead>{t("contactPerson")}</TableHead>
                <TableHead>{t("email")}</TableHead>
                <TableHead>{t("credits")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("joined")}</TableHead>
                <TableHead className="text-right">{t("actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.map(company => (
                <TableRow key={company.id} data-testid={`company-row-${company.id}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {company.customerType === 'business' || company.customerType === 'company' ? 'B2B' : 'B2C'}
                      </Badge>
                      {company.name || '-'}
                    </div>
                  </TableCell>
                  <TableCell>{company.firstName} {company.lastName}</TableCell>
                  <TableCell className="text-muted-foreground">{company.email}</TableCell>
                  <TableCell>
                    <span className={`font-mono font-bold ${company.creditBalance > 50 ? 'text-green-500' : company.creditBalance > 10 ? 'text-primary' : 'text-orange-500'}`}>
                      {company.creditBalance}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={company.status === 'active' ? 'default' : 'destructive'}>
                      {company.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(company.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/admin/companies/${company.id}`}>
                      <Button variant="ghost" size="sm" data-testid={`button-view-${company.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        {t("view")}
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </DashboardLayout>
  );
}
