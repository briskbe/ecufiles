import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Bell, Plus, Edit2, Trash2, CalendarIcon, Star, Upload, X, ExternalLink, Image as ImageIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<SystemUpdate | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [publishedAt, setPublishedAt] = useState<Date>(new Date());
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const { data: updates = [], isLoading } = useQuery<SystemUpdate[]>({
    queryKey: ["/api/admin/system-updates"],
    queryFn: async () => {
      const res = await fetch("/api/admin/system-updates", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch updates");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { 
      title: string; 
      description: string;
      publishedAt: string;
      isHighlighted: boolean;
      ctaLabel?: string;
      ctaUrl?: string;
      imageUrl?: string;
    }) => {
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
    mutationFn: async ({ id, data }: { 
      id: number; 
      data: { 
        title: string; 
        description: string;
        publishedAt: string;
        isHighlighted: boolean;
        ctaLabel?: string;
        ctaUrl?: string;
        imageUrl?: string;
      } 
    }) => {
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
    setPublishedAt(new Date());
    setIsHighlighted(false);
    setCtaLabel("");
    setCtaUrl("");
    setImageUrl("");
    setImageFile(null);
    setImagePreview(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (update: SystemUpdate) => {
    setEditingUpdate(update);
    setTitle(update.title);
    setDescription(update.description);
    setPublishedAt(new Date(update.publishedAt));
    setIsHighlighted(update.isHighlighted);
    setCtaLabel(update.ctaLabel || "");
    setCtaUrl(update.ctaUrl || "");
    setImageUrl(update.imageUrl || "");
    setImageFile(null);
    setImagePreview(update.imageUrl || null);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingUpdate(null);
    setTitle("");
    setDescription("");
    setPublishedAt(new Date());
    setIsHighlighted(false);
    setCtaLabel("");
    setCtaUrl("");
    setImageUrl("");
    setImageFile(null);
    setImagePreview(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadImage = async (updateId: number): Promise<string | null> => {
    if (!imageFile) return imageUrl || null;
    
    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      
      const res = await fetch(`/api/admin/system-updates/${updateId}/image`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      
      if (!res.ok) throw new Error("Failed to upload image");
      const data = await res.json();
      return data.imageUrl;
    } catch (error) {
      console.error("Image upload failed:", error);
      return null;
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return;
    
    const data = {
      title,
      description,
      publishedAt: publishedAt.toISOString(),
      isHighlighted,
      ctaLabel: ctaLabel.trim() || undefined,
      ctaUrl: ctaUrl.trim() || undefined,
      imageUrl: imageUrl || undefined,
    };
    
    if (editingUpdate) {
      if (imageFile) {
        const uploadedUrl = await uploadImage(editingUpdate.id);
        if (uploadedUrl) data.imageUrl = uploadedUrl;
      }
      updateMutation.mutate({ id: editingUpdate.id, data });
    } else {
      createMutation.mutate(data, {
        onSuccess: async (newUpdate) => {
          if (imageFile && newUpdate?.id) {
            const uploadedUrl = await uploadImage(newUpdate.id);
            if (uploadedUrl) {
              await fetch(`/api/admin/system-updates/${newUpdate.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ ...data, imageUrl: uploadedUrl }),
              });
              queryClient.invalidateQueries({ queryKey: ["/api/admin/system-updates"] });
            }
          }
        }
      });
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
            <Card key={update.id} data-testid={`card-update-${update.id}`} className={cn(
              update.isHighlighted && "border-primary/50 bg-primary/5"
            )}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-full flex items-center justify-center",
                      update.isHighlighted ? "bg-primary/20" : "bg-primary/10"
                    )}>
                      {update.isHighlighted ? (
                        <Star className="h-5 w-5 text-primary fill-primary" />
                      ) : (
                        <Bell className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{update.title}</CardTitle>
                        {update.isHighlighted && (
                          <Badge variant="secondary" className="bg-primary/20 text-primary text-xs">
                            {t("highlightedPost") || "Highlighted"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{formatDate(update.publishedAt)}</p>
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
              <CardContent className="space-y-3">
                {update.imageUrl && (
                  <img 
                    src={update.imageUrl} 
                    alt={update.title} 
                    className="w-full h-40 object-cover rounded-lg"
                    data-testid={`image-update-${update.id}`}
                  />
                )}
                <p className="text-sm text-muted-foreground">{update.description}</p>
                {update.ctaLabel && update.ctaUrl && (
                  <a 
                    href={update.ctaUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
                    data-testid={`cta-update-${update.id}`}
                  >
                    {update.ctaLabel}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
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

            <div className="space-y-2">
              <Label>{t("publishDate") || "Publish Date"}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !publishedAt && "text-muted-foreground"
                    )}
                    data-testid="input-publish-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {publishedAt ? format(publishedAt, "PPP") : t("selectDate") || "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={publishedAt}
                    onSelect={(date) => date && setPublishedAt(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="highlighted" className="text-base">
                  {t("highlightedPost") || "Highlighted Post"}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {t("highlightedPostDesc") || "Pin this update to the top of the list"}
                </p>
              </div>
              <Switch
                id="highlighted"
                checked={isHighlighted}
                onCheckedChange={setIsHighlighted}
                data-testid="switch-highlighted"
              />
            </div>

            <div className="space-y-2">
              <Label>{t("uploadImage") || "Upload Image"}</Label>
              {imagePreview ? (
                <div className="relative">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-40 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={removeImage}
                    data-testid="button-remove-image"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="dropzone-image"
                >
                  <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {t("clickToUpload") || "Click to upload an image"}
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
                data-testid="input-image"
              />
            </div>

            <div className="space-y-4 rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="text-base">{t("callToAction") || "Call to Action"}</Label>
                <p className="text-sm text-muted-foreground">
                  {t("ctaDesc") || "Add an optional button to link to more information"}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ctaLabel">{t("ctaLabel") || "Button Text"}</Label>
                  <Input
                    id="ctaLabel"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder={t("ctaLabelPlaceholder") || "Learn More"}
                    data-testid="input-cta-label"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ctaUrl">{t("ctaUrl") || "Button URL"}</Label>
                  <Input
                    id="ctaUrl"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://..."
                    data-testid="input-cta-url"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!title.trim() || !description.trim() || createMutation.isPending || updateMutation.isPending || isUploadingImage}
              data-testid="button-save-update"
            >
              {createMutation.isPending || updateMutation.isPending || isUploadingImage ? t("saving") : t("save")}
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
