import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { CreditCard, Plus, Edit2, Trash2, Star } from "lucide-react";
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
import type { CreditPackage } from "@shared/schema";

export default function AdminCreditPrices() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<CreditPackage | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [credits, setCredits] = useState("");
  const [pricePerCredit, setPricePerCredit] = useState("");
  const [totalPrice, setTotalPrice] = useState("");
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [discountPercent, setDiscountPercent] = useState("0");

  const { data: packages = [], isLoading } = useQuery<CreditPackage[]>({
    queryKey: ["/api/admin/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/admin/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { credits: number; pricePerCredit: string; totalPrice: string; isPopular: boolean; isActive: boolean; sortOrder: number; discountPercent: number }) => {
      const res = await fetch("/api/admin/credit-packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create credit package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/credit-packages"] });
      toast({ title: t("success"), description: t("creditPackageCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("creditPackageCreateFailed"), variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { credits: number; pricePerCredit: string; totalPrice: string; isPopular: boolean; isActive: boolean; sortOrder: number; discountPercent: number } }) => {
      const res = await fetch(`/api/admin/credit-packages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update credit package");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/credit-packages"] });
      toast({ title: t("success"), description: t("creditPackageUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("creditPackageUpdateFailed"), variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/credit-packages/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete credit package");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/credit-packages"] });
      toast({ title: t("success"), description: t("creditPackageDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: t("creditPackageDeleteFailed"), variant: "destructive" });
    },
  });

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

  const openEditDialog = (pkg: CreditPackage) => {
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
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("creditPrices")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageCreditPackages")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-package">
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
            <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noPackagesYet")}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("creditPackages")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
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
                {packages.map((pkg) => (
                  <TableRow key={pkg.id} data-testid={`row-package-${pkg.id}`}>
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
                          data-testid={`button-edit-${pkg.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(pkg.id)}
                          data-testid={`button-delete-${pkg.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingPackage ? t("editPackage") : t("addPackage")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="credits">{t("credits")}</Label>
              <Input
                id="credits"
                type="number"
                min="1"
                value={credits}
                onChange={(e) => handleCreditsChange(e.target.value)}
                placeholder="100"
                data-testid="input-credits"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pricePerCredit">{t("pricePerCredit")} (€)</Label>
              <Input
                id="pricePerCredit"
                type="number"
                step="0.01"
                min="0"
                value={pricePerCredit}
                onChange={(e) => handlePricePerCreditChange(e.target.value)}
                placeholder="5.00"
                data-testid="input-price-per-credit"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalPrice">{t("totalPrice")} (€)</Label>
              <Input
                id="totalPrice"
                type="number"
                step="0.01"
                min="0"
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
                placeholder="500.00"
                data-testid="input-total-price"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sortOrder">{t("sortOrder")}</Label>
              <Input
                id="sortOrder"
                type="number"
                min="0"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                placeholder="0"
                data-testid="input-sort-order"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountPercent">{t("discountPercent")}</Label>
              <Input
                id="discountPercent"
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="0"
                data-testid="input-discount-percent"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isPopular">{t("markAsPopular")}</Label>
              <Switch
                id="isPopular"
                checked={isPopular}
                onCheckedChange={setIsPopular}
                data-testid="switch-popular"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">{t("active")}</Label>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
                data-testid="switch-active"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!credits || !pricePerCredit || !totalPrice}
              data-testid="button-save"
            >
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deletePackageConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deletePackageWarning")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">{t("cancel")}</AlertDialogCancel>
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
    </DashboardLayout>
  );
}
