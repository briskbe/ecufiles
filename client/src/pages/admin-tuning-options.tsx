import { useState, useEffect } from "react";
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
import { ToggleLeft, Plus, Edit2, Trash2, GripVertical, Search, Copy, Power, PowerOff, Link } from "lucide-react";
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
import type { TuningOption, TuningGroup, CreditPackage } from "@shared/schema";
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
  option: TuningOption;
  linkedGroupIds: number[];
  groups: TuningGroup[];
  openEditDialog: (option: TuningOption, groupIds: number[]) => void;
  setDeleteId: (id: number) => void;
  onDuplicate: (option: TuningOption, groupIds: number[]) => void;
  isHighlighted: boolean;
  isSelected: boolean;
  onSelect: (id: number, selected: boolean) => void;
  t: ReturnType<typeof useI18n>["t"];
}

function SortableRow({ option, linkedGroupIds, groups, openEditDialog, setDeleteId, onDuplicate, isHighlighted, isSelected, onSelect, t }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: option.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const linkedGroupNames = groups
    .filter(g => linkedGroupIds.includes(g.id))
    .map(g => g.name)
    .join(", ");

  return (
    <TableRow 
      ref={setNodeRef} 
      style={style} 
      data-testid={`row-option-${option.id}`}
      className={isHighlighted ? "animate-pulse bg-primary/20 transition-colors duration-1000" : isSelected ? "bg-muted/50" : ""}
    >
      <TableCell className="w-10">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(option.id, !!checked)}
          data-testid={`checkbox-select-${option.id}`}
        />
      </TableCell>
      <TableCell className="w-10">
        <Button
          variant="ghost"
          size="icon"
          className="cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          data-testid={`drag-handle-${option.id}`}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </Button>
      </TableCell>
      <TableCell className="font-medium">{option.name}</TableCell>
      <TableCell>{option.credits}</TableCell>
      <TableCell>€{option.priceEuro}</TableCell>
      <TableCell className="max-w-xs truncate">{linkedGroupNames || "-"}</TableCell>
      <TableCell>
        <Badge variant={option.isActive ? "default" : "secondary"}>
          {option.isActive ? t("active") : t("inactive")}
        </Badge>
      </TableCell>
      <TableCell>{option.sortOrder}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDuplicate(option, linkedGroupIds)}
            data-testid={`button-duplicate-${option.id}`}
            title={t("duplicate")}
          >
            <Copy className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditDialog(option, linkedGroupIds)}
            data-testid={`button-edit-${option.id}`}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteId(option.id)}
            data-testid={`button-delete-${option.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminTuningOptions() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<TuningOption | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [credits, setCredits] = useState("");
  const [priceEuro, setPriceEuro] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);
  const [optionGroupsMap, setOptionGroupsMap] = useState<Record<number, number[]>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [duplicatedId, setDuplicatedId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [bulkAssignGroupIds, setBulkAssignGroupIds] = useState<number[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { data: options = [], isLoading } = useQuery<TuningOption[]>({
    queryKey: ["/api/admin/tuning-options"],
    queryFn: async () => {
      const res = await fetch("/api/admin/tuning-options", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning options");
      return res.json();
    },
  });

  const { data: groups = [] } = useQuery<TuningGroup[]>({
    queryKey: ["/api/admin/tuning-groups"],
    queryFn: async () => {
      const res = await fetch("/api/admin/tuning-groups", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning groups");
      return res.json();
    },
  });

  const { data: creditPackages = [] } = useQuery<CreditPackage[]>({
    queryKey: ["/api/admin/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/admin/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return res.json();
    },
  });

  const getBasePricePerCredit = (): number => {
    const activePackages = creditPackages.filter(p => p.isActive);
    if (activePackages.length === 0) return 0;
    const sortedPackages = [...activePackages].sort((a, b) => a.sortOrder - b.sortOrder);
    return parseFloat(sortedPackages[0].pricePerCredit);
  };

  const handleCreditsChange = (value: string) => {
    setCredits(value);
  };

  usePageMeta({ titleKey: "pageTitleAdminTuningOptions", indexable: false });

  useEffect(() => {
    if (credits && creditPackages.length > 0) {
      const numCredits = parseFloat(credits);
      if (!isNaN(numCredits) && numCredits > 0) {
        const activePackages = creditPackages.filter(p => p.isActive);
        if (activePackages.length > 0) {
          const sortedPackages = [...activePackages].sort((a, b) => a.sortOrder - b.sortOrder);
          const basePricePerCredit = parseFloat(sortedPackages[0].pricePerCredit);
          if (basePricePerCredit > 0) {
            const calculatedPrice = (numCredits * basePricePerCredit).toFixed(2);
            setPriceEuro(calculatedPrice);
          }
        }
      }
    }
  }, [credits, creditPackages]);

  useEffect(() => {
    const fetchGroupsForOptions = async () => {
      const map: Record<number, number[]> = {};
      for (const option of options) {
        try {
          const res = await fetch(`/api/admin/tuning-options/${option.id}/groups`, { credentials: "include" });
          if (res.ok) {
            const data = await res.json();
            map[option.id] = data.map((g: { tuningGroupId: number }) => g.tuningGroupId);
          }
        } catch (e) {
          map[option.id] = [];
        }
      }
      setOptionGroupsMap(map);
    };
    if (options.length > 0) {
      fetchGroupsForOptions();
    }
  }, [options]);

  const sortedOptions = [...options].sort((a, b) => a.sortOrder - b.sortOrder);
  const activeGroups = groups.filter(g => g.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  const filteredOptions = sortedOptions.filter((option) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const linkedGroupNames = groups
      .filter(g => (optionGroupsMap[option.id] || []).includes(g.id))
      .map(g => g.name.toLowerCase())
      .join(" ");
    return (
      option.name.toLowerCase().includes(query) ||
      (option.description && option.description.toLowerCase().includes(query)) ||
      linkedGroupNames.includes(query)
    );
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; credits: string; priceEuro: string; description: string | null; isActive: boolean; sortOrder: number; groupIds: number[] }) => {
      const { groupIds, ...optionData } = data;
      const res = await fetch("/api/admin/tuning-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(optionData),
      });
      if (!res.ok) throw new Error("Failed to create tuning option");
      const option = await res.json();
      
      if (groupIds.length > 0) {
        await fetch(`/api/admin/tuning-options/${option.id}/groups`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ groupIds }),
        });
      }
      return option;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: t("tuningOptionCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionCreateFailed"), variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { name: string; credits: string; priceEuro: string; description: string | null; isActive: boolean; sortOrder: number; groupIds: number[] } }) => {
      const { groupIds, ...optionData } = data;
      const res = await fetch(`/api/admin/tuning-options/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(optionData),
      });
      if (!res.ok) throw new Error("Failed to update tuning option");
      
      await fetch(`/api/admin/tuning-options/${id}/groups`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ groupIds }),
      });
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: t("tuningOptionUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionUpdateFailed"), variant: "destructive" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (updates: { id: number; sortOrder: number }[]) => {
      const promises = updates.map(({ id, sortOrder }) =>
        fetch(`/api/admin/tuning-options/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sortOrder }),
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: t("tuningOptionUpdated") });
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionUpdateFailed"), variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/tuning-options/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete tuning option");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: t("tuningOptionDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionDeleteFailed"), variant: "destructive" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async ({ option, groupIds }: { option: TuningOption; groupIds: number[] }) => {
      const optionData = {
        name: `${option.name} (${t("copy")})`,
        credits: option.credits.toString(),
        priceEuro: option.priceEuro.toString(),
        description: option.description,
        isActive: option.isActive,
        sortOrder: option.sortOrder + 1,
      };
      const res = await fetch("/api/admin/tuning-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(optionData),
      });
      if (!res.ok) throw new Error("Failed to duplicate tuning option");
      const newOption = await res.json();
      
      if (groupIds.length > 0) {
        await fetch(`/api/admin/tuning-options/${newOption.id}/groups`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ groupIds }),
        });
      }
      return newOption;
    },
    onSuccess: (newOption) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: t("tuningOptionDuplicated") });
      setDuplicatedId(newOption.id);
      setTimeout(() => setDuplicatedId(null), 2000);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionDuplicateFailed"), variant: "destructive" });
    },
  });

  const handleDuplicate = (option: TuningOption, groupIds: number[]) => {
    duplicateMutation.mutate({ option, groupIds });
  };

  const bulkActivateMutation = useMutation({
    mutationFn: async (isActiveValue: boolean) => {
      const res = await fetch("/api/admin/tuning-options/bulk", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: selectedIds, isActive: isActiveValue }),
      });
      if (!res.ok) throw new Error("Failed to bulk update tuning options");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: `${data.updated} ${t("tuningOptionsUpdated")}` });
      setSelectedIds([]);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionUpdateFailed"), variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/tuning-options/bulk", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (!res.ok) throw new Error("Failed to bulk delete tuning options");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: `${data.deleted} ${t("tuningOptionsDeleted")}` });
      setSelectedIds([]);
      setBulkDeleteOpen(false);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionDeleteFailed"), variant: "destructive" });
    },
  });

  const bulkAssignMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/tuning-options/bulk-assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ optionIds: selectedIds, groupIds: bulkAssignGroupIds }),
      });
      if (!res.ok) throw new Error("Failed to bulk assign tuning options");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tuning-options"] });
      toast({ title: t("success"), description: `${data.assigned} ${t("tuningOptionsAssigned")}` });
      setSelectedIds([]);
      setBulkAssignOpen(false);
      setBulkAssignGroupIds([]);
    },
    onError: () => {
      toast({ title: t("error"), description: t("tuningOptionAssignFailed"), variant: "destructive" });
    },
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredOptions.map(o => o.id));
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
      const oldIndex = sortedOptions.findIndex((option) => option.id === active.id);
      const newIndex = sortedOptions.findIndex((option) => option.id === over.id);

      const newOrder = arrayMove(sortedOptions, oldIndex, newIndex);
      
      const updates = newOrder.map((option, index) => ({
        id: option.id,
        sortOrder: index,
      }));

      reorderMutation.mutate(updates);
    }
  };

  const openCreateDialog = () => {
    setEditingOption(null);
    setName("");
    setCredits("");
    setPriceEuro("");
    setDescription("");
    setIsActive(true);
    setSortOrder("0");
    setSelectedGroupIds([]);
    setIsDialogOpen(true);
  };

  const openEditDialog = (option: TuningOption, groupIds: number[]) => {
    setEditingOption(option);
    setName(option.name);
    setCredits(option.credits.toString());
    setPriceEuro(option.priceEuro.toString());
    setDescription(option.description || "");
    setIsActive(option.isActive);
    setSortOrder(option.sortOrder.toString());
    setSelectedGroupIds(groupIds);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingOption(null);
    setName("");
    setCredits("");
    setPriceEuro("");
    setDescription("");
    setIsActive(true);
    setSortOrder("0");
    setSelectedGroupIds([]);
  };

  const handleSubmit = () => {
    if (!name || !credits || !priceEuro) return;
    
    const data = {
      name,
      credits,
      priceEuro,
      description: description || null,
      isActive,
      sortOrder: parseInt(sortOrder),
      groupIds: selectedGroupIds,
    };
    
    if (editingOption) {
      updateMutation.mutate({ id: editingOption.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const toggleGroupSelection = (groupId: number) => {
    setSelectedGroupIds(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("navTuningOptions")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageTuningOptions")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-option">
          <Plus className="h-4 w-4 mr-2" />
          {t("addTuningOption")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : options.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ToggleLeft className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noTuningOptions")}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {t("navTuningOptions")}
                <Badge variant="secondary">{options.length}</Badge>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("search")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-options"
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
                onClick={() => setBulkAssignOpen(true)}
                disabled={bulkAssignMutation.isPending}
                data-testid="button-bulk-assign"
              >
                <Link className="h-4 w-4 mr-1" />
                {t("assignToGroups")}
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
                <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={filteredOptions.length > 0 && selectedIds.length === filteredOptions.length}
                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>{t("name")}</TableHead>
                    <TableHead>{t("credits")}</TableHead>
                    <TableHead>{t("priceEuro")}</TableHead>
                    <TableHead>{t("linkedGroups")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("sortOrder") || "Sort Order"}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SortableContext
                    items={filteredOptions.map((option) => option.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {filteredOptions.map((option) => (
                      <SortableRow
                        key={option.id}
                        option={option}
                        linkedGroupIds={optionGroupsMap[option.id] || []}
                        groups={groups}
                        openEditDialog={openEditDialog}
                        setDeleteId={setDeleteId}
                        onDuplicate={handleDuplicate}
                        isHighlighted={duplicatedId === option.id}
                        isSelected={selectedIds.includes(option.id)}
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingOption ? t("editTuningOption") : t("addTuningOption")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="name">{t("name")}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="DPF Off"
                data-testid="input-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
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
                  onChange={(e) => setPriceEuro(e.target.value)}
                  placeholder="25.00"
                  data-testid="input-price-euro"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t("description")}</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("tuningOptionDescriptionPlaceholder")}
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
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">{t("active")}</Label>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
                data-testid="switch-active"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("linkedGroups")}</Label>
              {activeGroups.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("noGroupsSelected")}</p>
              ) : (
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {activeGroups.map((group) => (
                    <div key={group.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`group-${group.id}`}
                        checked={selectedGroupIds.includes(group.id)}
                        onCheckedChange={() => toggleGroupSelection(group.id)}
                        data-testid={`checkbox-group-${group.id}`}
                      />
                      <Label htmlFor={`group-${group.id}`} className="font-normal cursor-pointer">
                        {group.name}
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!name || !credits || !priceEuro}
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
            <AlertDialogTitle>{t("deleteTuningOptionConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteTuningOptionWarning")}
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

      <Dialog open={bulkAssignOpen} onOpenChange={setBulkAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("bulkAssignToGroups")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              {t("bulkAssignDescription", { count: selectedIds.length })}
            </p>
            {activeGroups.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noGroupsAvailable")}</p>
            ) : (
              <div className="border rounded-md p-3 space-y-2 max-h-60 overflow-y-auto">
                {activeGroups.map((group) => (
                  <div key={group.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`bulk-group-${group.id}`}
                      checked={bulkAssignGroupIds.includes(group.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setBulkAssignGroupIds(prev => [...prev, group.id]);
                        } else {
                          setBulkAssignGroupIds(prev => prev.filter(id => id !== group.id));
                        }
                      }}
                      data-testid={`checkbox-bulk-group-${group.id}`}
                    />
                    <Label htmlFor={`bulk-group-${group.id}`} className="font-normal cursor-pointer">
                      {group.name}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setBulkAssignOpen(false); setBulkAssignGroupIds([]); }} data-testid="button-cancel-bulk-assign">
              {t("cancel")}
            </Button>
            <Button 
              onClick={() => bulkAssignMutation.mutate()} 
              disabled={bulkAssignGroupIds.length === 0 || bulkAssignMutation.isPending}
              data-testid="button-confirm-bulk-assign"
            >
              {t("assign")} ({bulkAssignGroupIds.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
