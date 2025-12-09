import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Package, Plus, Edit2, Trash2, Star, GripVertical, CreditCard, CheckCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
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
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={packages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                  <Table>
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
            )}
          </CardContent>
        </Card>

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
