import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, Plus, Edit2, Trash2, Star, GripVertical, CreditCard, CheckCircle, TrendingUp, TrendingDown, Users, DollarSign, BarChart3, PieChart, ArrowDownRight, ArrowUpRight, Calendar, XCircle, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell, Legend, AreaChart, Area } from "recharts";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SubscriptionPackage, CreditPackage } from "@shared/schema";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface ActiveSubscriber {
  subscriptionId: number;
  companyId: number;
  companyName: string;
  companyEmail: string;
  packageName: string;
  packageId: number;
  monthlyPrice: string;
  creditsPerMonth: number;
  commitmentMonths: number;
  status: string;
  startDate: string;
  nextBillingDate: string;
  commitmentEndDate: string;
  cancelledAt: string | null;
  pendingDowngrade: {
    packageName: string;
    newPrice: string;
    newCredits: number;
  } | null;
  paymentStatus?: string;
  paymentRetryCount?: number;
  nextPaymentRetryAt?: string;
  lastPaymentFailedAt?: string;
  paymentFailureReason?: string;
}

interface SubscriptionAnalytics {
  summary: {
    totalActiveSubscriptions: number;
    newSubscriptionsLast30Days: number;
    cancellationsLast30Days: number;
    pendingDowngrades: number;
    mrr: number;
    churnRate: string;
    totalRevenue: number;
    revenueLast30Days: number;
  };
  planDistribution: {
    packageId: number;
    packageName: string;
    activeSubscribers: number;
    monthlyPrice: number;
    creditsPerMonth: number;
  }[];
  subscriptionTimeline: {
    date: string;
    newSubs: number;
    cancellations: number;
  }[];
  commitmentDistribution: {
    threeMonths: number;
    sixMonths: number;
    twelveMonths: number;
  };
  recentEvents: {
    date: string;
    companyName: string;
    companyId: number;
    eventType: string;
    packageName: string;
    details?: string;
  }[];
  revenueByMonth: {
    month: string;
    revenue: number;
    invoiceCount: number;
  }[];
}

interface SortableRowProps {
  pkg: SubscriptionPackage;
  openEditDialog: (pkg: SubscriptionPackage) => void;
  setDeleteId: (id: number) => void;
  t: ReturnType<typeof useI18n>["t"];
}

function SortableRow({ pkg, openEditDialog, setDeleteId, t }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pkg.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const services = pkg.includedServices || [];

  return (
    <TableRow ref={setNodeRef} style={style} data-testid={`row-subscription-${pkg.id}`}>
      <TableCell className="w-10">
        <Button
          variant="ghost"
          size="icon"
          className="cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          data-testid={`drag-handle-${pkg.id}`}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </Button>
      </TableCell>
      <TableCell className="font-medium">
        <div className="flex items-center gap-2">
          {pkg.name}
          {pkg.isPopular && (
            <Badge variant="secondary" className="gap-1">
              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
              {t("popular")}
            </Badge>
          )}
        </div>
        {pkg.description && (
          <p className="text-sm text-muted-foreground mt-1">{pkg.description}</p>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <span className="font-semibold">{pkg.creditsPerMonth}</span>
          <span className="text-sm text-muted-foreground">/mo</span>
        </div>
      </TableCell>
      <TableCell>€{pkg.monthlyPrice}</TableCell>
      <TableCell>
        {services.length > 0 ? (
          <div className="flex flex-wrap gap-1 max-w-xs">
            {services.slice(0, 3).map((service, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {service}
              </Badge>
            ))}
            {services.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{services.length - 3} more
              </Badge>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={pkg.isActive ? "default" : "secondary"}>
          {pkg.isActive ? t("active") : t("inactive")}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditDialog(pkg)}
            data-testid={`edit-subscription-${pkg.id}`}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteId(pkg.id)}
            data-testid={`delete-subscription-${pkg.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminSubscriptions() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<SubscriptionPackage | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const supportedLanguages = ["en", "de", "nl", "fr", "tr", "hr", "sr"];
  const languageNames: Record<string, string> = {
    en: "English",
    de: "Deutsch",
    nl: "Nederlands",
    fr: "Français",
    tr: "Türkçe",
    hr: "Hrvatski",
    sr: "Srpski"
  };
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    descriptionTranslations: {} as Record<string, string>,
    creditsPerMonth: 10,
    monthlyPrice: "49.00",
    regularPrice: "",
    minCommitment3Months: true,
    minCommitment6Months: true,
    minCommitment12Months: true,
    annualDiscountPercent: 10,
    includedServices: "",
    isPopular: false,
    isActive: true,
    sortOrder: 0,
  });

  usePageMeta({ titleKey: "pageTitleAdminSubscriptions", indexable: false });

  const { data: packages = [], isLoading } = useQuery<SubscriptionPackage[]>({
    queryKey: ["/api/admin/subscription-packages"],
    queryFn: async () => {
      const res = await fetch("/api/admin/subscription-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch packages");
      return res.json();
    },
  });

  const { data: creditPackages = [] } = useQuery<CreditPackage[]>({
    queryKey: ["/api/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return res.json();
    },
  });

  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = useQuery<SubscriptionAnalytics>({
    queryKey: ["/api/admin/subscription-analytics"],
    queryFn: async () => {
      const res = await fetch("/api/admin/subscription-analytics", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
  });

  const { data: activeSubscribers = [], isLoading: subscribersLoading } = useQuery<ActiveSubscriber[]>({
    queryKey: ["/api/admin/active-subscribers"],
    queryFn: async () => {
      const res = await fetch("/api/admin/active-subscribers", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch subscribers");
      return res.json();
    },
  });

  const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  const getRegularPrice = (credits: number): string => {
    if (creditPackages.length === 0 || credits <= 0) return "";
    const sortedPackages = [...creditPackages].sort((a, b) => a.credits - b.credits);
    const basePricePerCredit = parseFloat(sortedPackages[0]?.pricePerCredit || "0");
    if (basePricePerCredit <= 0) return "";
    return (credits * basePricePerCredit).toFixed(2);
  };

  useEffect(() => {
    if (!editingPackage && dialogOpen && creditPackages.length > 0) {
      const calculatedPrice = getRegularPrice(formData.creditsPerMonth);
      if (calculatedPrice && formData.regularPrice !== calculatedPrice) {
        setFormData(prev => ({ ...prev, regularPrice: calculatedPrice }));
      }
    }
  }, [formData.creditsPerMonth, creditPackages, dialogOpen, editingPackage]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/admin/subscription-packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-packages"] });
      toast({ title: t("success"), description: "Subscription package created" });
      setDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to create package", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await fetch(`/api/admin/subscription-packages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-packages"] });
      toast({ title: t("success"), description: "Subscription package updated" });
      setDialogOpen(false);
      setEditingPackage(null);
      resetForm();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to update package", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/subscription-packages/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-packages"] });
      toast({ title: t("success"), description: "Subscription package deleted" });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to delete package", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      descriptionTranslations: {},
      creditsPerMonth: 10,
      monthlyPrice: "49.00",
      regularPrice: "",
      minCommitment3Months: true,
      minCommitment6Months: true,
      minCommitment12Months: true,
      annualDiscountPercent: 10,
      includedServices: "",
      isPopular: false,
      isActive: true,
      sortOrder: 0,
    });
  };

  const openCreateDialog = () => {
    resetForm();
    setEditingPackage(null);
    setDialogOpen(true);
  };

  const openEditDialog = (pkg: SubscriptionPackage) => {
    setEditingPackage(pkg);
    setFormData({
      name: pkg.name,
      description: pkg.description || "",
      descriptionTranslations: (pkg.descriptionTranslations as Record<string, string>) || {},
      creditsPerMonth: pkg.creditsPerMonth,
      monthlyPrice: pkg.monthlyPrice,
      regularPrice: pkg.regularPrice || "",
      minCommitment3Months: pkg.minCommitment3Months ?? true,
      minCommitment6Months: pkg.minCommitment6Months ?? true,
      minCommitment12Months: pkg.minCommitment12Months ?? true,
      annualDiscountPercent: pkg.annualDiscountPercent ?? 0,
      includedServices: (pkg.includedServices || []).join("\n"),
      isPopular: pkg.isPopular,
      isActive: pkg.isActive,
      sortOrder: pkg.sortOrder,
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const cleanedTranslations = Object.fromEntries(
      Object.entries(formData.descriptionTranslations).filter(([_, v]) => v && v.trim())
    );
    const data = {
      name: formData.name,
      description: formData.description || null,
      descriptionTranslations: Object.keys(cleanedTranslations).length > 0 ? cleanedTranslations : null,
      creditsPerMonth: formData.creditsPerMonth,
      monthlyPrice: formData.monthlyPrice,
      regularPrice: formData.regularPrice || null,
      minCommitment3Months: formData.minCommitment3Months,
      minCommitment6Months: formData.minCommitment6Months,
      minCommitment12Months: formData.minCommitment12Months,
      annualDiscountPercent: formData.annualDiscountPercent,
      includedServices: formData.includedServices
        .split("\n")
        .map((s) => s.trim())
        .filter((s) => s.length > 0),
      isPopular: formData.isPopular,
      isActive: formData.isActive,
      sortOrder: formData.sortOrder,
    };

    if (editingPackage) {
      updateMutation.mutate({ id: editingPackage.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = packages.findIndex((p) => p.id === active.id);
    const newIndex = packages.findIndex((p) => p.id === over.id);
    const newOrder = arrayMove(packages, oldIndex, newIndex);

    for (let i = 0; i < newOrder.length; i++) {
      if (newOrder[i].sortOrder !== i) {
        await updateMutation.mutateAsync({ id: newOrder[i].id, data: { sortOrder: i } });
      }
    }
  };

  const commitmentData = analytics ? [
    { name: '3 Months', value: analytics.commitmentDistribution.threeMonths, fill: COLORS[0] },
    { name: '6 Months', value: analytics.commitmentDistribution.sixMonths, fill: COLORS[1] },
    { name: '12 Months', value: analytics.commitmentDistribution.twelveMonths, fill: COLORS[2] },
  ].filter(d => d.value > 0) : [];

  const formatEventType = (type: string) => {
    switch (type) {
      case 'new_subscription': return { label: 'New', color: 'bg-green-500' };
      case 'cancellation': return { label: 'Cancelled', color: 'bg-red-500' };
      case 'pending_downgrade': return { label: 'Downgrade', color: 'bg-orange-500' };
      case 'upgrade': return { label: 'Upgrade', color: 'bg-blue-500' };
      default: return { label: type, color: 'bg-gray-500' };
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" data-testid="page-title">
              {t("subscriptions")}
            </h1>
            <p className="text-muted-foreground">
              {t("manageSubscriptionPackages")}
            </p>
          </div>
          <Button onClick={openCreateDialog} data-testid="button-create-subscription">
            <Plus className="h-4 w-4 mr-2" />
            {t("createPackage")}
          </Button>
        </div>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="subscribers" className="gap-2">
              <Users className="h-4 w-4" />
              Subscribers
            </TabsTrigger>
            <TabsTrigger value="packages" className="gap-2">
              <Package className="h-4 w-4" />
              {t("subscriptionPackages")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            {analyticsLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading analytics...</div>
            ) : analytics ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="stat-active-subscriptions">
                        {analytics.summary.totalActiveSubscriptions}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="text-green-500 inline-flex items-center">
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          +{analytics.summary.newSubscriptionsLast30Days}
                        </span>
                        {" "}new this month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="stat-mrr">
                        €{analytics.summary.mrr.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        €{analytics.summary.revenueLast30Days.toLocaleString('nl-NL', { minimumFractionDigits: 2 })} collected this month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
                      <TrendingDown className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="stat-churn-rate">
                        {analytics.summary.churnRate}%
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="text-red-500 inline-flex items-center">
                          <XCircle className="h-3 w-3 mr-1" />
                          {analytics.summary.cancellationsLast30Days}
                        </span>
                        {" "}cancellations this month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Pending Changes</CardTitle>
                      <RefreshCw className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="stat-pending-downgrades">
                        {analytics.summary.pendingDowngrades}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Scheduled downgrades
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5" />
                        Customers by Plan
                      </CardTitle>
                      <CardDescription>Distribution of active subscribers across plans</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={analytics.planDistribution.filter(p => p.activeSubscribers > 0)}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, value }) => `${name}: ${value}`}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="activeSubscribers"
                              nameKey="packageName"
                            >
                              {analytics.planDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} subscribers`, 'Count']} />
                            <Legend />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 space-y-2">
                        {analytics.planDistribution.map((plan, index) => (
                          <div key={plan.packageId} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                              <span>{plan.packageName}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-muted-foreground">{plan.activeSubscribers} subs</span>
                              <span className="font-medium">€{(plan.activeSubscribers * plan.monthlyPrice).toLocaleString('nl-NL', { minimumFractionDigits: 2 })}/mo</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Subscription Trends
                      </CardTitle>
                      <CardDescription>New subscriptions vs cancellations (last 90 days)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={analytics.subscriptionTimeline}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis 
                              dataKey="date" 
                              tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              className="text-xs"
                            />
                            <YAxis className="text-xs" />
                            <Tooltip 
                              labelFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            />
                            <Area type="monotone" dataKey="newSubs" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="New Subscriptions" />
                            <Area type="monotone" dataKey="cancellations" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} name="Cancellations" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Revenue by Month
                      </CardTitle>
                      <CardDescription>Subscription revenue over the last 6 months</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.revenueByMonth}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="month" className="text-xs" />
                            <YAxis className="text-xs" tickFormatter={(val) => `€${val}`} />
                            <Tooltip formatter={(value) => [`€${Number(value).toLocaleString('nl-NL', { minimumFractionDigits: 2 })}`, 'Revenue']} />
                            <Bar dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 flex justify-between text-sm">
                        <span className="text-muted-foreground">Total lifetime revenue:</span>
                        <span className="font-bold">€{analytics.summary.totalRevenue.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Commitment Distribution
                      </CardTitle>
                      <CardDescription>Breakdown by commitment length</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={commitmentData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              fill="#8884d8"
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {commitmentData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <RefreshCw className="h-5 w-5" />
                      Recent Subscription Events
                    </CardTitle>
                    <CardDescription>Latest subscription activity (last 30 days)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {analytics.recentEvents.length === 0 ? (
                        <p className="text-center text-muted-foreground py-4">No recent events</p>
                      ) : (
                        analytics.recentEvents.map((event, index) => {
                          const eventInfo = formatEventType(event.eventType);
                          return (
                            <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${eventInfo.color}`} />
                                <div>
                                  <p className="font-medium">{event.companyName}</p>
                                  <p className="text-sm text-muted-foreground">{event.packageName}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="outline">{eventInfo.label}</Badge>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(event.date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </p>
                                {event.details && (
                                  <p className="text-xs text-muted-foreground">{event.details}</p>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">Failed to load analytics</div>
            )}
          </TabsContent>

          <TabsContent value="subscribers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Active Subscribers
                </CardTitle>
                <CardDescription>
                  All customers with active subscriptions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {subscribersLoading ? (
                  <div className="text-center py-8 text-muted-foreground">{t("loading")}</div>
                ) : activeSubscribers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No active subscribers found
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table className="min-w-[1000px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Monthly Price</TableHead>
                          <TableHead>Credits/Month</TableHead>
                          <TableHead>Commitment</TableHead>
                          <TableHead>Next Billing</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {activeSubscribers.map((sub) => (
                          <TableRow key={sub.subscriptionId} data-testid={`row-subscriber-${sub.subscriptionId}`}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{sub.companyName}</p>
                                <p className="text-sm text-muted-foreground">{sub.companyEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{sub.packageName}</Badge>
                            </TableCell>
                            <TableCell>€{sub.monthlyPrice}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <CreditCard className="h-4 w-4 text-muted-foreground" />
                                {sub.creditsPerMonth}
                              </div>
                            </TableCell>
                            <TableCell>{sub.commitmentMonths} months</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                {new Date(sub.nextBillingDate).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </div>
                            </TableCell>
                            <TableCell>
                              {sub.paymentStatus === "past_due" ? (
                                <div className="flex flex-col gap-1">
                                  <Badge variant="outline" className="text-amber-600 border-amber-500/50 bg-amber-500/10">
                                    <RefreshCw className="h-3 w-3 mr-1" />
                                    Past Due
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    Retry {sub.paymentRetryCount}/2
                                  </span>
                                  {sub.nextPaymentRetryAt && (
                                    <span className="text-xs text-muted-foreground">
                                      Next: {new Date(sub.nextPaymentRetryAt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}
                                    </span>
                                  )}
                                </div>
                              ) : sub.paymentStatus === "payment_failed" ? (
                                <Badge variant="outline" className="text-red-500 border-red-500/50 bg-red-500/10">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Failed
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-green-600 border-green-500/50 bg-green-500/10">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Active
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                {sub.cancelledAt ? (
                                  <>
                                    <Badge variant="outline" className="text-red-500 border-red-500/50 bg-red-500/10">
                                      Cancelled
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                      Active till {new Date(sub.commitmentEndDate).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>
                                  </>
                                ) : (
                                  <Badge variant={sub.status === 'active' ? 'default' : 'secondary'}>
                                    {t(sub.status as any)}
                                  </Badge>
                                )}
                                {sub.pendingDowngrade && (
                                  <Badge variant="outline" className="text-orange-500 border-orange-500">
                                    <ArrowDownRight className="h-3 w-3 mr-1" />
                                    Downgrade to {sub.pendingDowngrade.packageName}
                                  </Badge>
                                )}
                              </div>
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

          <TabsContent value="packages" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t("subscriptionPackages")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">{t("loading")}</div>
            ) : packages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {t("noSubscriptionPackages")}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={packages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                    <Table className="min-w-[800px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-10"></TableHead>
                        <TableHead>{t("name")}</TableHead>
                        <TableHead>{t("creditsPerMonth")}</TableHead>
                        <TableHead>{t("monthlyPrice")}</TableHead>
                        <TableHead>{t("includedServices")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {packages.map((pkg) => (
                        <SortableRow
                          key={pkg.id}
                          pkg={pkg}
                          openEditDialog={openEditDialog}
                          setDeleteId={setDeleteId}
                          t={t}
                        />
                      ))}
                    </TableBody>
                    </Table>
                  </SortableContext>
                </DndContext>
              </div>
            )}
          </CardContent>
        </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingPackage ? t("editSubscription") : t("createSubscription")}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("subscriptionName")}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Pro Plan"
                  data-testid="input-subscription-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t("description")} (Default/English)</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t("optionalDescription")}
                  data-testid="input-subscription-description"
                />
              </div>

              <div className="space-y-2">
                <Label>{t("description")} Translations</Label>
                <div className="grid grid-cols-2 gap-2 p-3 bg-muted/50 rounded-lg">
                  {supportedLanguages.map((lang) => (
                    <div key={lang} className="space-y-1">
                      <Label htmlFor={`desc-${lang}`} className="text-xs text-muted-foreground">
                        {languageNames[lang]}
                      </Label>
                      <Input
                        id={`desc-${lang}`}
                        value={formData.descriptionTranslations[lang] || ""}
                        onChange={(e) => setFormData({
                          ...formData,
                          descriptionTranslations: {
                            ...formData.descriptionTranslations,
                            [lang]: e.target.value
                          }
                        })}
                        placeholder={`Description in ${languageNames[lang]}`}
                        className="text-sm"
                        data-testid={`input-description-${lang}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="creditsPerMonth">{t("creditsPerMonth")}</Label>
                  <Input
                    id="creditsPerMonth"
                    type="number"
                    value={formData.creditsPerMonth}
                    onChange={(e) => setFormData({ ...formData, creditsPerMonth: parseInt(e.target.value) || 0 })}
                    data-testid="input-credits-per-month"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyPrice">{t("monthlyPriceEuro")}</Label>
                  <Input
                    id="monthlyPrice"
                    value={formData.monthlyPrice}
                    onChange={(e) => setFormData({ ...formData, monthlyPrice: e.target.value })}
                    placeholder="49.00"
                    data-testid="input-monthly-price"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="regularPrice">{t("regularPriceEuro")}</Label>
                <Input
                  id="regularPrice"
                  value={formData.regularPrice}
                  onChange={(e) => setFormData({ ...formData, regularPrice: e.target.value })}
                  placeholder="99.00"
                  data-testid="input-regular-price"
                />
                <p className="text-xs text-muted-foreground">{t("regularPriceHint")}</p>
              </div>

              <div className="space-y-3">
                <Label>{t("minimumCommitment")}</Label>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="minCommitment3Months"
                      checked={formData.minCommitment3Months}
                      onCheckedChange={(checked) => setFormData({ ...formData, minCommitment3Months: checked })}
                      data-testid="switch-3-months"
                    />
                    <Label htmlFor="minCommitment3Months" className="font-normal">{t("3months")}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="minCommitment6Months"
                      checked={formData.minCommitment6Months}
                      onCheckedChange={(checked) => setFormData({ ...formData, minCommitment6Months: checked })}
                      data-testid="switch-6-months"
                    />
                    <Label htmlFor="minCommitment6Months" className="font-normal">{t("6months")}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="minCommitment12Months"
                      checked={formData.minCommitment12Months}
                      onCheckedChange={(checked) => setFormData({ ...formData, minCommitment12Months: checked })}
                      data-testid="switch-12-months"
                    />
                    <Label htmlFor="minCommitment12Months" className="font-normal">{t("12months")}</Label>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t("commitmentHint")}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="annualDiscount">{t("annualDiscountPercent")}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="annualDiscount"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.annualDiscountPercent}
                    onChange={(e) => setFormData({ ...formData, annualDiscountPercent: parseInt(e.target.value) || 0 })}
                    className="w-24"
                    data-testid="input-annual-discount"
                  />
                  <span className="text-muted-foreground">%</span>
                </div>
                <p className="text-xs text-muted-foreground">{t("annualDiscountHint")}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="includedServices">{t("includedServicesLabel")}</Label>
                <Textarea
                  id="includedServices"
                  value={formData.includedServices}
                  onChange={(e) => setFormData({ ...formData, includedServices: e.target.value })}
                  placeholder={t("includedServicesPlaceholder")}
                  rows={4}
                  data-testid="input-included-services"
                />
                <p className="text-xs text-muted-foreground">{t("oneServicePerLine")}</p>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="isPopular"
                    checked={formData.isPopular}
                    onCheckedChange={(checked) => setFormData({ ...formData, isPopular: checked })}
                    data-testid="switch-is-popular"
                  />
                  <Label htmlFor="isPopular">{t("markAsPopular")}</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                    data-testid="switch-is-active"
                  />
                  <Label htmlFor="isActive">{t("active")}</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                {t("cancel")}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!formData.name || createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-subscription"
              >
                {editingPackage ? t("saveChanges") : t("createPackage")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("confirmDelete")}</AlertDialogTitle>
              <AlertDialogDescription>{t("deleteSubscriptionWarning")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && deleteMutation.mutate(deleteId)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="button-confirm-delete"
              >
                {t("delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
