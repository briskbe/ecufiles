import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Cpu, Plus, Edit2, Trash2, Star, GripVertical } from "lucide-react";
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
import type { EvcCreditPackage } from "@shared/schema";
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
  pkg: EvcCreditPackage;
  openEditDialog: (pkg: EvcCreditPackage) => void;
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

  return (
    <TableRow ref={setNodeRef} style={style} data-testid={`row-evc-package-${pkg.id}`}>
      <TableCell className="w-10">
        <Button
          variant="ghost"
          size="icon"
          className="cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          data-testid={`drag-handle-evc-${pkg.id}`}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </Button>
      </TableCell>
      <TableCell className="font-medium">
        <div className="flex items-center gap-2">
          {pkg.credits}
          {pkg.isPopular && (
            <Badge variant="secondary" className="gap-1">
              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
              {t("popular")}
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell>
        {(pkg.discountPercent || 0) > 0 ? (
          <div className="flex flex-col">
            <span className="line-through text-muted-foreground">€{pkg.pricePerCredit}</span>
            <span className="text-green-600 font-medium">
              €{(parseFloat(pkg.totalPrice) * (1 - (pkg.discountPercent || 0) / 100) / pkg.credits).toFixed(2)}
            </span>
          </div>
        ) : (
          <>€{pkg.pricePerCredit}</>
        )}
      </TableCell>
      <TableCell>
        {(pkg.discountPercent || 0) > 0 ? (
          <div className="flex flex-col">
            <span className="line-through text-muted-foreground">€{pkg.totalPrice}</span>
            <span className="text-green-600 font-medium">
              €{(parseFloat(pkg.totalPrice) * (1 - (pkg.discountPercent || 0) / 100)).toFixed(2)}
            </span>
          </div>
        ) : (
          <>€{pkg.totalPrice}</>
        )}
      </TableCell>
      <TableCell>
        {(pkg.discountPercent || 0) > 0 ? (
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            {pkg.discountPercent}%
          </Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={pkg.isActive ? "default" : "secondary"}>
          {pkg.isActive ? t("active") : t("inactive")}
        </Badge>
      </TableCell>
      <TableCell>{pkg.sortOrder}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditDialog(pkg)}
            data-testid={`button-edit-evc-${pkg.id}`}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteId(pkg.id)}
            data-testid={`button-delete-evc-${pkg.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminEvcCreditPackages() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<EvcCreditPackage | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [credits, setCredits] = useState("");
  const [pricePerCredit, setPricePerCredit] = useState("");
  const [totalPrice, setTotalPrice] = useState("");
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [discountPercent, setDiscountPercent] = useState("0");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { data: packages = [], isLoading } = useQuery<EvcCreditPackage[]>({
    queryKey: ["/api/admin/evc-credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/admin/evc-credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch EVC credit packages");
      return res.json();
    },
  });

  const sortedPackages = [...packages].sort((a, b) => a.sortOrder - b.sortOrder);

  const createMutation = useMutation({
    mutationFn: async (data: { credits: number; pricePerCredit: string; totalPrice: string; isPopular: boolean; isActive: boolean; sortOrder: number; discountPercent: number }) => {
      const res = await fetch("/api/admin/evc-credit-packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create EVC credit package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/evc-credit-packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evc/credit-packages"] });
      toast({ title: t("success"), description: t("evcPackageCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("evcPackageCreateFailed"), variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { credits: number; pricePerCredit: string; totalPrice: string; isPopular: boolean; isActive: boolean; sortOrder: number; discountPercent: number } }) => {
      const res = await fetch(`/api/admin/evc-credit-packages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update EVC credit package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/evc-credit-packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evc/credit-packages"] });
      toast({ title: t("success"), description: t("evcPackageUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("evcPackageUpdateFailed"), variant: "destructive" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (updates: { id: number; sortOrder: number }[]) => {
      const promises = updates.map(({ id, sortOrder }) =>
        fetch(`/api/admin/evc-credit-packages/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sortOrder }),
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/evc-credit-packages"] });
      toast({ title: t("success"), description: t("evcPackageUpdated") });
    },
    onError: () => {
      toast({ title: t("error"), description: t("evcPackageUpdateFailed"), variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/evc-credit-packages/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete EVC credit package");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/evc-credit-packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evc/credit-packages"] });
      toast({ title: t("success"), description: t("evcPackageDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: t("evcPackageDeleteFailed"), variant: "destructive" });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedPackages.findIndex((pkg) => pkg.id === active.id);
      const newIndex = sortedPackages.findIndex((pkg) => pkg.id === over.id);

      const newOrder = arrayMove(sortedPackages, oldIndex, newIndex);
      
      const updates = newOrder.map((pkg, index) => ({
        id: pkg.id,
        sortOrder: index,
      }));

      reorderMutation.mutate(updates);
    }
  };

  const openCreateDialog = () => {
    setEditingPackage(null);
    setCredits("");
    setPricePerCredit("");
    setTotalPrice("");
    setIsPopular(false);
    setIsActive(true);
    setSortOrder("0");
    setDiscountPercent("0");
    setIsDialogOpen(true);
  };

  const openEditDialog = (pkg: EvcCreditPackage) => {
    setEditingPackage(pkg);
    setCredits(pkg.credits.toString());
    setPricePerCredit(pkg.pricePerCredit);
    setTotalPrice(pkg.totalPrice);
    setIsPopular(pkg.isPopular);
    setIsActive(pkg.isActive);
    setSortOrder(pkg.sortOrder.toString());
    setDiscountPercent((pkg.discountPercent || 0).toString());
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPackage(null);
    setCredits("");
    setPricePerCredit("");
    setTotalPrice("");
    setIsPopular(false);
    setIsActive(true);
    setSortOrder("0");
    setDiscountPercent("0");
  };

  const handleCreditsChange = (value: string) => {
    setCredits(value);
    if (pricePerCredit && value) {
      const calculatedTotal = (parseFloat(pricePerCredit) * parseInt(value)).toFixed(2);
      setTotalPrice(calculatedTotal);
    }
  };

  const handlePricePerCreditChange = (value: string) => {
    setPricePerCredit(value);
    if (credits && value) {
      const calculatedTotal = (parseFloat(value) * parseInt(credits)).toFixed(2);
      setTotalPrice(calculatedTotal);
    }
  };

  const handleSubmit = () => {
    if (!credits || !pricePerCredit || !totalPrice) return;
    
    const parsedDiscount = parseInt(discountPercent) || 0;
    const validatedDiscount = Math.min(100, Math.max(0, parsedDiscount));
    
    const data = {
      credits: parseInt(credits),
      pricePerCredit,
      totalPrice,
      isPopular,
      isActive,
      sortOrder: parseInt(sortOrder),
      discountPercent: validatedDiscount,
    };
    
    if (editingPackage) {
      updateMutation.mutate({ id: editingPackage.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("evcCreditPackages")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageEvcCreditPackages")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-evc-package">
          <Plus className="h-4 w-4 mr-2" />
          {t("addPackage")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : packages.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Cpu className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noEvcPackagesYet")}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("evcCreditPackages")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("pricePerCredit")}</TableHead>
                    <TableHead>{t("totalPrice")}</TableHead>
                    <TableHead>{t("discountPercent")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("sortOrder")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SortableContext
                    items={sortedPackages.map((pkg) => pkg.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {sortedPackages.map((pkg) => (
                      <SortableRow
                        key={pkg.id}
                        pkg={pkg}
                        openEditDialog={openEditDialog}
                        setDeleteId={setDeleteId}
                        t={t}
                      />
                    ))}
                  </SortableContext>
                </TableBody>
                </Table>
              </DndContext>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingPackage ? t("editEvcPackage") : t("createEvcPackage")}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="credits">{t("credits")}</Label>
              <Input
                id="credits"
                type="number"
                min="1"
                value={credits}
                onChange={(e) => handleCreditsChange(e.target.value)}
                placeholder="10"
                data-testid="input-evc-credits"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pricePerCredit">{t("pricePerCredit")} (€)</Label>
              <Input
                id="pricePerCredit"
                type="number"
                step="0.01"
                min="0"
                value={pricePerCredit}
                onChange={(e) => handlePricePerCreditChange(e.target.value)}
                placeholder="55.00"
                data-testid="input-evc-price-per-credit"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="totalPrice">{t("totalPrice")} (€)</Label>
              <Input
                id="totalPrice"
                type="number"
                step="0.01"
                min="0"
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
                placeholder="550.00"
                data-testid="input-evc-total-price"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="discountPercent">{t("discountPercent")} (%)</Label>
              <Input
                id="discountPercent"
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="0"
                data-testid="input-evc-discount"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sortOrder">{t("sortOrder")}</Label>
              <Input
                id="sortOrder"
                type="number"
                min="0"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                placeholder="0"
                data-testid="input-evc-sort-order"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isPopular">{t("markAsPopular")}</Label>
              <Switch
                id="isPopular"
                checked={isPopular}
                onCheckedChange={setIsPopular}
                data-testid="switch-evc-is-popular"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">{t("active")}</Label>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
                data-testid="switch-evc-is-active"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-evc">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!credits || !pricePerCredit || !totalPrice || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-evc-package"
            >
              {(createMutation.isPending || updateMutation.isPending) ? t("saving") : t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteEvcPackage")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteEvcPackageConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-evc">{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-evc"
            >
              {deleteMutation.isPending ? t("deleting") : t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
