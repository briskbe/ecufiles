import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Layers, Plus, Edit2, Trash2, GripVertical, Search, Copy, CheckSquare, Power, PowerOff, Car } from "lucide-react";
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
import type { TuningGroup } from "@shared/schema";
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

const VEHICLE_TYPES = [
  { value: "car", labelKey: "car" as const },
  { value: "agriculture", labelKey: "agriculture" as const },
  { value: "truck", labelKey: "truck" as const },
];

interface SortableRowProps {
  group: TuningGroup;
  openEditDialog: (group: TuningGroup) => void;
  setDeleteId: (id: number) => void;
  onDuplicate: (group: TuningGroup) => void;
  isHighlighted: boolean;
  isSelected: boolean;
  onSelect: (id: number, selected: boolean) => void;
  t: ReturnType<typeof useI18n>["t"];
}

function SortableRow({ group, openEditDialog, setDeleteId, onDuplicate, isHighlighted, isSelected, onSelect, t }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: group.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow 
      ref={setNodeRef} 
      style={style} 
      data-testid={`row-group-${group.id}`}
      className={isHighlighted ? "animate-pulse bg-primary/20 transition-colors duration-1000" : isSelected ? "bg-muted/50" : ""}
    >
      <TableCell className="w-10">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(group.id, !!checked)}
          data-testid={`checkbox-select-${group.id}`}
        />
      </TableCell>
      <TableCell className="w-10">
        <Button
          variant="ghost"
          size="icon"
          className="cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          data-testid={`drag-handle-${group.id}`}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </Button>
      </TableCell>
      <TableCell className="font-medium">{group.name}</TableCell>
      <TableCell>{group.credits}</TableCell>
      <TableCell>€{parseFloat(group.priceEuro || "0").toFixed(2)}</TableCell>
      <TableCell className="max-w-xs truncate">{group.description || "-"}</TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {group.vehicleTypes && group.vehicleTypes.length > 0 ? (
            group.vehicleTypes.map((type) => (
              <Badge key={type} variant="outline" className="text-xs">
                {t(type as any)}
              </Badge>
            ))
          ) : (
            <span className="text-muted-foreground">-</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <Badge variant={group.isActive ? "default" : "secondary"}>
          {group.isActive ? t("active") : t("inactive")}
        </Badge>
      </TableCell>
      <TableCell>{group.sortOrder}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDuplicate(group)}
            data-testid={`button-duplicate-${group.id}`}
            title={t("duplicate")}
          >
            <Copy className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditDialog(group)}
            data-testid={`button-edit-${group.id}`}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteId(group.id)}
            data-testid={`button-delete-${group.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminTuningGroups() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<TuningGroup | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [credits, setCredits] = useState("");
  const [priceEuro, setPriceEuro] = useState("");
  const [isPriceManuallyEdited, setIsPriceManuallyEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [selectedVehicleTypes, setSelectedVehicleTypes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [duplicatedId, setDuplicatedId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkAssignVehicleTypesOpen, setBulkAssignVehicleTypesOpen] = useState(false);
  const [bulkVehicleTypes, setBulkVehicleTypes] = useState<string[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  usePageMeta({ titleKey: "pageTitleAdminTuningGroups", indexable: false });

  const { data: groups = [], isLoading } = useQuery<TuningGroup[]>({
    queryKey: ["/api/admin/tuning-groups"],
    queryFn: async () => {
      const res = await fetch("/api/admin/tuning-groups", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning groups");
      return res.json();
    },
  });

  const { data: creditPackages = [] } = useQuery<{ id: number; credits: number; pricePerCredit: string }[]>({
    queryKey: ["/api/admin/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/admin/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return res.json();
    },
  });

  const calculatePriceFromCredits = (creditsValue: string): string => {
    if (!creditsValue || creditPackages.length === 0) return "";
    const creditsNum = parseFloat(creditsValue);
    if (isNaN(creditsNum) || creditsNum <= 0) return "";
    
    const firstPackage = creditPackages[0];
    if (firstPackage?.pricePerCredit) {
      const pricePerCredit = parseFloat(firstPackage.pricePerCredit);
      return (creditsNum * pricePerCredit).toFixed(2);
    }
    return "";
  };

  const handleCreditsChange = (value: string) => {
    setCredits(value);
    if (!isPriceManuallyEdited && value) {
      const calculatedPrice = calculatePriceFromCredits(value);
      if (calculatedPrice) {
        setPriceEuro(calculatedPrice);
      }
    }
  };

  const handlePriceChange = (value: string) => {
    setPriceEuro(value);
    setIsPriceManuallyEdited(true);
  };

  const sortedGroups = [...groups].sort((a, b) => a.sortOrder - b.sortOrder);

  const filteredGroups = sortedGroups.filter((group) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      group.name.toLowerCase().includes(query) ||
      (group.description && group.description.toLowerCase().includes(query))
    );
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; credits: number | string; priceEuro: string; description: string | null; isActive: boolean; sortOrder: number; vehicleTypes: string[] }) => {
      const res = await fetch("/api/admin/tuning-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create tuning group");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: t("tuningGroupCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupCreateFailed"), variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { name?: string; credits?: number | string; priceEuro?: string; description?: string | null; isActive?: boolean; sortOrder?: number; vehicleTypes?: string[] } }) => {
      const res = await fetch(`/api/admin/tuning-groups/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update tuning group");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: t("tuningGroupUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupUpdateFailed"), variant: "destructive" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (updates: { id: number; sortOrder: number }[]) => {
      const promises = updates.map(({ id, sortOrder }) =>
        fetch(`/api/admin/tuning-groups/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sortOrder }),
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: t("tuningGroupUpdated") });
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupUpdateFailed"), variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/tuning-groups/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete tuning group");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: t("tuningGroupDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupDeleteFailed"), variant: "destructive" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (group: TuningGroup) => {
      const data = {
        name: `${group.name} (${t("copy")})`,
        credits: group.credits,
        priceEuro: group.priceEuro || "0",
        description: group.description,
        isActive: group.isActive,
        sortOrder: group.sortOrder + 1,
        vehicleTypes: group.vehicleTypes || [],
      };
      const res = await fetch("/api/admin/tuning-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to duplicate tuning group");
      return res.json();
    },
    onSuccess: (newGroup) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: t("tuningGroupDuplicated") });
      setDuplicatedId(newGroup.id);
      setTimeout(() => setDuplicatedId(null), 2000);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupDuplicateFailed"), variant: "destructive" });
    },
  });

  const handleDuplicate = (group: TuningGroup) => {
    duplicateMutation.mutate(group);
  };

  const bulkActivateMutation = useMutation({
    mutationFn: async (isActiveValue: boolean) => {
      const res = await fetch("/api/admin/tuning-groups/bulk", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: selectedIds, isActive: isActiveValue }),
      });
      if (!res.ok) throw new Error("Failed to bulk update tuning groups");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: `${data.updated} ${t("tuningGroupsUpdated")}` });
      setSelectedIds([]);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupUpdateFailed"), variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/tuning-groups/bulk", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (!res.ok) throw new Error("Failed to bulk delete tuning groups");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: `${data.deleted} ${t("tuningGroupsDeleted")}` });
      setSelectedIds([]);
      setBulkDeleteOpen(false);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupDeleteFailed"), variant: "destructive" });
    },
  });

  const bulkAssignVehicleTypesMutation = useMutation({
    mutationFn: async (vehicleTypes: string[]) => {
      const res = await fetch("/api/admin/tuning-groups/bulk-assign-vehicle-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ groupIds: selectedIds, vehicleTypes }),
      });
      if (!res.ok) throw new Error("Failed to bulk assign vehicle types");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-groups"] });
      toast({ title: t("success"), description: `${data.updated} ${t("tuningGroupsAssignedVehicleTypes")}` });
      setSelectedIds([]);
      setBulkAssignVehicleTypesOpen(false);
      setBulkVehicleTypes([]);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningGroupAssignVehicleTypesFailed"), variant: "destructive" });
    },
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredGroups.map(g => g.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id: number, selected: boolean) => {
    if (selected) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(i => i !== id));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedGroups.findIndex((group) => group.id === active.id);
      const newIndex = sortedGroups.findIndex((group) => group.id === over.id);

      const newOrder = arrayMove(sortedGroups, oldIndex, newIndex);
      
      const updates = newOrder.map((group, index) => ({
        id: group.id,
        sortOrder: index,
      }));

      reorderMutation.mutate(updates);
    }
  };

  const openCreateDialog = () => {
    setEditingGroup(null);
    setName("");
    setCredits("");
    setPriceEuro("");
    setIsPriceManuallyEdited(false);
    setDescription("");
    setIsActive(true);
    setSortOrder("0");
    setSelectedVehicleTypes([]);
    setIsDialogOpen(true);
  };

  const openEditDialog = (group: TuningGroup) => {
    setEditingGroup(group);
    setName(group.name);
    setCredits(group.credits.toString());
    setPriceEuro(group.priceEuro?.toString() || "");
    setIsPriceManuallyEdited(false);
    setDescription(group.description || "");
    setIsActive(group.isActive);
    setSortOrder(group.sortOrder.toString());
    setSelectedVehicleTypes(group.vehicleTypes || []);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingGroup(null);
    setName("");
    setCredits("");
    setPriceEuro("");
    setIsPriceManuallyEdited(false);
    setDescription("");
    setIsActive(true);
    setSortOrder("0");
    setSelectedVehicleTypes([]);
  };

  const handleSubmit = () => {
    if (!name || !credits) return;
    
    const data = {
      name,
      credits: credits,
      priceEuro: priceEuro || "0",
      description: description || null,
      isActive,
      sortOrder: parseInt(sortOrder),
      vehicleTypes: selectedVehicleTypes,
    };
    
    if (editingGroup) {
      updateMutation.mutate({ id: editingGroup.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("tuningGroups")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageTuningGroups")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-group">
          <Plus className="h-4 w-4 mr-2" />
          {t("addTuningGroup")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : groups.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Layers className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noTuningGroups")}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {t("tuningGroups")}
                <Badge variant="secondary">{groups.length}</Badge>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("search")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-groups"
                />
              </div>
            </CardTitle>
          </CardHeader>
          {selectedIds.length > 0 && (
            <div className="px-6 pb-4 flex items-center gap-2 flex-wrap border-b">
              <Badge variant="secondary" className="mr-2">
                {selectedIds.length} {t("selected")}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkActivateMutation.mutate(true)}
                disabled={bulkActivateMutation.isPending}
                data-testid="button-bulk-activate"
              >
                <Power className="h-4 w-4 mr-1" />
                {t("activate")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkActivateMutation.mutate(false)}
                disabled={bulkActivateMutation.isPending}
                data-testid="button-bulk-deactivate"
              >
                <PowerOff className="h-4 w-4 mr-1" />
                {t("deactivate")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setBulkVehicleTypes([]);
                  setBulkAssignVehicleTypesOpen(true);
                }}
                disabled={bulkAssignVehicleTypesMutation.isPending}
                data-testid="button-bulk-assign-vehicle-types"
              >
                <Car className="h-4 w-4 mr-1" />
                {t("bulkAssignVehicleTypes")}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setBulkDeleteOpen(true)}
                disabled={bulkDeleteMutation.isPending}
                data-testid="button-bulk-delete"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {t("delete")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedIds([])}
                data-testid="button-clear-selection"
              >
                {t("clearSelection")}
              </Button>
            </div>
          )}
          <CardContent>
            <div className="overflow-x-auto">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <Table className="min-w-[700px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={filteredGroups.length > 0 && selectedIds.length === filteredGroups.length}
                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>{t("name")}</TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("priceEuro")}</TableHead>
                    <TableHead>{t("description")}</TableHead>
                    <TableHead>{t("vehicleTypes")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("sortOrder")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SortableContext
                    items={filteredGroups.map((group) => group.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {filteredGroups.map((group) => (
                      <SortableRow
                        key={group.id}
                        group={group}
                        openEditDialog={openEditDialog}
                        setDeleteId={setDeleteId}
                        onDuplicate={handleDuplicate}
                        isHighlighted={duplicatedId === group.id}
                        isSelected={selectedIds.includes(group.id)}
                        onSelect={handleSelect}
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
              {editingGroup ? t("editTuningGroup") : t("addTuningGroup")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("name")}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Stage 1"
                data-testid="input-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="credits">{t("credits")}</Label>
              <Input
                id="credits"
                type="number"
                min="0"
                step="0.01"
                value={credits}
                onChange={(e) => handleCreditsChange(e.target.value)}
                placeholder="1.5"
                data-testid="input-credits"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priceEuro">{t("priceEuro")}</Label>
              <Input
                id="priceEuro"
                type="number"
                min="0"
                step="0.01"
                value={priceEuro}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="50.00"
                data-testid="input-price-euro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t("description")}</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("tuningGroupDescriptionPlaceholder")}
                data-testid="input-description"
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
              <Label>{t("vehicleTypes")}</Label>
              <div className="flex flex-wrap gap-4">
                {VEHICLE_TYPES.map((vt) => (
                  <div key={vt.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`vehicle-type-${vt.value}`}
                      checked={selectedVehicleTypes.includes(vt.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedVehicleTypes([...selectedVehicleTypes, vt.value]);
                        } else {
                          setSelectedVehicleTypes(selectedVehicleTypes.filter((v) => v !== vt.value));
                        }
                      }}
                      data-testid={`checkbox-vehicle-${vt.value}`}
                    />
                    <Label htmlFor={`vehicle-type-${vt.value}`} className="cursor-pointer">
                      {t(vt.labelKey)}
                    </Label>
                  </div>
                ))}
              </div>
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
              disabled={!name || !credits}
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
            <AlertDialogTitle>{t("deleteTuningGroupConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteTuningGroupWarning")}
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

      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("bulkDeleteConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("bulkDeleteWarning", { count: selectedIds.length })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-bulk-delete">{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => bulkDeleteMutation.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-bulk-delete"
            >
              {t("delete")} ({selectedIds.length})
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={bulkAssignVehicleTypesOpen} onOpenChange={setBulkAssignVehicleTypesOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("bulkAssignVehicleTypes")}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              {t("bulkAssignVehicleTypesDescription")}
            </p>
            <div className="flex flex-wrap gap-4">
              {VEHICLE_TYPES.map((vt) => (
                <div key={vt.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`bulk-vehicle-type-${vt.value}`}
                    checked={bulkVehicleTypes.includes(vt.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setBulkVehicleTypes([...bulkVehicleTypes, vt.value]);
                      } else {
                        setBulkVehicleTypes(bulkVehicleTypes.filter((v) => v !== vt.value));
                      }
                    }}
                    data-testid={`bulk-checkbox-vehicle-${vt.value}`}
                  />
                  <Label htmlFor={`bulk-vehicle-type-${vt.value}`} className="cursor-pointer">
                    {t(vt.labelKey)}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkAssignVehicleTypesOpen(false)} data-testid="button-cancel-bulk-vehicle-types">
              {t("cancel")}
            </Button>
            <Button
              onClick={() => bulkAssignVehicleTypesMutation.mutate(bulkVehicleTypes)}
              disabled={bulkAssignVehicleTypesMutation.isPending}
              data-testid="button-confirm-bulk-vehicle-types"
            >
              {t("assign")} ({selectedIds.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
