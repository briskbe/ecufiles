import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Bell, Plus, Edit2, Trash2 } from "lucide-react";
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
import type { SystemUpdate } from "@shared/schema";

export default function AdminUpdates() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<SystemUpdate | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const { data: updates = [], isLoading } = useQuery<SystemUpdate[]>({
    queryKey: ["/api/admin/system-updates"],
    queryFn: async () => {
      const res = await fetch("/api/admin/system-updates", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch updates");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      const res = await fetch("/api/admin/system-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create update");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/system-updates"] });
      toast({ title: t("success"), description: t("updateCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to create update", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { title: string; description: string } }) => {
      const res = await fetch(`/api/admin/system-updates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/system-updates"] });
      toast({ title: t("success"), description: t("updateUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to update", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/system-updates/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/system-updates"] });
      toast({ title: t("success"), description: t("updateDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to delete", variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingUpdate(null);
    setTitle("");
    setDescription("");
    setIsDialogOpen(true);
  };

  const openEditDialog = (update: SystemUpdate) => {
    setEditingUpdate(update);
    setTitle(update.title);
    setDescription(update.description);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingUpdate(null);
    setTitle("");
    setDescription("");
  };

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) return;
    
    if (editingUpdate) {
      updateMutation.mutate({ id: editingUpdate.id, data: { title, description } });
    } else {
      createMutation.mutate({ title, description });
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("navUpdates")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageUpdates")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-update">
          <Plus className="h-4 w-4 mr-2" />
          {t("addUpdate")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : updates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noUpdatesYet")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {updates.map((update) => (
            <Card key={update.id} data-testid={`card-update-${update.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{update.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{formatDate(update.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(update)}
                      data-testid={`button-edit-${update.id}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(update.id)}
                      data-testid={`button-delete-${update.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{update.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUpdate ? t("editUpdate") : t("addUpdate")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">{t("updateTitle")}</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("updateTitle")}
                data-testid="input-update-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t("updateDescription")}</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("updateDescription")}
                rows={4}
                data-testid="input-update-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!title.trim() || !description.trim() || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-update"
            >
              {createMutation.isPending || updateMutation.isPending ? t("saving") : t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirmDeleteUpdate")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteUpdateWarning")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? t("loading") : t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
