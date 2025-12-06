import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StickyNote, Plus, Edit2, Trash2 } from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Memo } from "@shared/schema";

export default function AdminMemos() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMemo, setEditingMemo] = useState<Memo | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<"high" | "normal" | "low">("normal");

  const { data: memos = [], isLoading } = useQuery<Memo[]>({
    queryKey: ["/api/admin/memos"],
    queryFn: async () => {
      const res = await fetch("/api/admin/memos", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch memos");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; priority: string }) => {
      const res = await fetch("/api/admin/memos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create memo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/memos"] });
      toast({ title: t("success"), description: t("memoCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to create memo", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { title: string; content: string; priority: string } }) => {
      const res = await fetch(`/api/admin/memos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update memo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/memos"] });
      toast({ title: t("success"), description: t("memoUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to update memo", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/memos/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete memo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/memos"] });
      toast({ title: t("success"), description: t("memoDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to delete memo", variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingMemo(null);
    setTitle("");
    setContent("");
    setPriority("normal");
    setIsDialogOpen(true);
  };

  const openEditDialog = (memo: Memo) => {
    setEditingMemo(memo);
    setTitle(memo.title);
    setContent(memo.content);
    setPriority(memo.priority as "high" | "normal" | "low");
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingMemo(null);
    setTitle("");
    setContent("");
    setPriority("normal");
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) return;
    
    const data = { title, content, priority };
    
    if (editingMemo) {
      updateMutation.mutate({ id: editingMemo.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive" data-testid="badge-priority-high">{t("highPriority")}</Badge>;
      case "low":
        return <Badge variant="secondary" data-testid="badge-priority-low">{t("lowPriority")}</Badge>;
      default:
        return <Badge variant="default" data-testid="badge-priority-normal">{t("normalPriority")}</Badge>;
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("memos")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("internalMemos")}</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-memo">
          <Plus className="h-4 w-4 mr-2" />
          {t("addMemo")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : memos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <StickyNote className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("noMemosYet")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {memos.map((memo) => (
            <Card key={memo.id} data-testid={`card-memo-${memo.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <StickyNote className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{memo.title}</CardTitle>
                        {getPriorityBadge(memo.priority)}
                      </div>
                      <p className="text-sm text-muted-foreground">{formatDate(memo.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(memo)}
                      data-testid={`button-edit-${memo.id}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(memo.id)}
                      data-testid={`button-delete-${memo.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{memo.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingMemo ? t("editMemo") : t("addMemo")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">{t("memoTitle")}</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("memoTitle")}
                data-testid="input-memo-title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="content">{t("memoContent")}</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t("memoContent")}
                rows={4}
                data-testid="input-memo-content"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">{t("priority")}</Label>
              <Select value={priority} onValueChange={(value: "high" | "normal" | "low") => setPriority(value)}>
                <SelectTrigger data-testid="select-priority">
                  <SelectValue placeholder={t("priority")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high" data-testid="option-high">{t("highPriority")}</SelectItem>
                  <SelectItem value="normal" data-testid="option-normal">{t("normalPriority")}</SelectItem>
                  <SelectItem value="low" data-testid="option-low">{t("lowPriority")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!title.trim() || !content.trim() || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-memo"
            >
              {createMutation.isPending || updateMutation.isPending ? t("saving") : t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteMemoConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteMemoWarning")}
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
