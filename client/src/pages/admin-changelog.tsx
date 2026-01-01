import { useState, type ChangeEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Plus, Edit2, Trash2, CalendarIcon, Rocket, Sparkles, Bug, Wrench, ExternalLink, Wand2, Loader2, Check, X, Download, Upload } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/date-utils";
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
import type { ChangelogEntry, ChangelogSuggestion } from "@shared/schema";

const CATEGORIES = [
  { value: "New Feature", icon: Rocket, color: "bg-green-500/10 text-green-500 border-green-500/20" },
  { value: "Improvement", icon: Sparkles, color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  { value: "Bug Fix", icon: Bug, color: "bg-red-500/10 text-red-500 border-red-500/20" },
  { value: "Other", icon: Wrench, color: "bg-gray-500/10 text-gray-500 border-gray-500/20" },
];

export default function AdminChangelog() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ChangelogEntry | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("New Feature");
  const [version, setVersion] = useState("");
  const [publishedAt, setPublishedAt] = useState<Date>(new Date());
  const [isGenerating, setIsGenerating] = useState(false);

  usePageMeta({ titleKey: "adminChangelog", indexable: false });

  const { data: entries = [], isLoading } = useQuery<ChangelogEntry[]>({
    queryKey: ["/api/admin/changelog"],
    queryFn: async () => {
      const res = await fetch("/api/admin/changelog", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch changelog entries");
      return res.json();
    },
  });

  const { data: suggestionsData } = useQuery<{ suggestions: ChangelogSuggestion[] }>({
    queryKey: ["/api/admin/changelog/suggestions"],
    queryFn: async () => {
      const res = await fetch("/api/admin/changelog/suggestions", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch suggestions");
      return res.json();
    },
  });
  
  const suggestions = suggestionsData?.suggestions || [];

  const createMutation = useMutation({
    mutationFn: async (data: { 
      title: string; 
      description: string;
      category: string;
      version?: string;
      publishedAt: string;
    }) => {
      const res = await fetch("/api/admin/changelog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create changelog entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog"] });
      toast({ title: t("success"), description: t("changelogEntryCreated") || "Changelog entry created" });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to create changelog entry", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { 
      id: number; 
      data: { 
        title: string; 
        description: string;
        category: string;
        version?: string;
        publishedAt: string;
      } 
    }) => {
      const res = await fetch(`/api/admin/changelog/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update changelog entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog"] });
      toast({ title: t("success"), description: t("changelogEntryUpdated") || "Changelog entry updated" });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to update changelog entry", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/changelog/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete changelog entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog"] });
      toast({ title: t("success"), description: t("changelogEntryDeleted") || "Changelog entry deleted" });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to delete changelog entry", variant: "destructive" });
    },
  });

  const openDialog = (entry?: ChangelogEntry) => {
    if (entry) {
      setEditingEntry(entry);
      setTitle(entry.title);
      setDescription(entry.description);
      setCategory(entry.category);
      setVersion(entry.version || "");
      setPublishedAt(new Date(entry.publishedAt));
    } else {
      setEditingEntry(null);
      setTitle("");
      setDescription("");
      setCategory("New Feature");
      setVersion("");
      setPublishedAt(new Date());
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingEntry(null);
    setTitle("");
    setDescription("");
    setCategory("New Feature");
    setVersion("");
    setPublishedAt(new Date());
  };

  const handleSubmit = () => {
    const data = {
      title,
      description,
      category,
      version: version || undefined,
      publishedAt: publishedAt.toISOString(),
    };

    if (editingEntry) {
      updateMutation.mutate({ id: editingEntry.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getCategoryBadge = (cat: string) => {
    const catConfig = CATEGORIES.find(c => c.value === cat) || CATEGORIES[3];
    const Icon = catConfig.icon;
    return (
      <Badge variant="outline" className={`flex items-center gap-1.5 ${catConfig.color}`}>
        <Icon className="w-3 h-3" />
        {cat}
      </Badge>
    );
  };

  const generateFromActivity = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/admin/changelog/generate", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate suggestions");
      const data = await res.json();
      
      // Refresh suggestions from database
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog/suggestions"] });
      
      if (data.message) {
        toast({ title: t("noNewActivity") || "No new activity", description: data.message });
      } else if (data.newCount === 0) {
        toast({ title: t("noNewActivity") || "No new activity", description: t("noRecentChangesToAdd") || "No recent changes found to add to changelog" });
      } else {
        toast({ title: t("success"), description: `${data.newCount} new suggestions generated` });
      }
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const acceptSuggestion = async (suggestion: ChangelogSuggestion) => {
    try {
      const res = await fetch(`/api/admin/changelog/suggestions/${suggestion.id}/accept`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to accept suggestion");
      
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog/suggestions"] });
      toast({ title: t("success"), description: t("changelogEntryCreated") || "Changelog entry created" });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
  };

  const dismissSuggestion = async (suggestion: ChangelogSuggestion) => {
    try {
      const res = await fetch(`/api/admin/changelog/suggestions/${suggestion.id}/dismiss`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to dismiss suggestion");
      
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog/suggestions"] });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
  };

  const exportChangelog = async () => {
    try {
      const res = await fetch("/api/admin/changelog/export", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to export changelog");
      const data = await res.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `changelog-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({ title: t("success"), description: `Exported ${data.count} changelog entries` });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
  };

  const importChangelog = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      const res = await fetch("/api/admin/changelog/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ entries: data.entries }),
      });
      
      if (!res.ok) throw new Error("Failed to import changelog");
      const result = await res.json();
      
      queryClient.invalidateQueries({ queryKey: ["/api/admin/changelog"] });
      toast({ title: t("success"), description: result.message });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
    
    event.target.value = "";
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-orange-500" />
              {t("changelog") || "Changelog"}
            </h1>
            <p className="text-gray-400 mt-1">{t("manageChangelogEntries") || "Manage changelog entries for your platform"}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              onClick={() => window.open("/changelog", "_blank")}
              data-testid="view-changelog-btn"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {t("viewPublicPage") || "View Public Page"}
            </Button>
            <Button 
              onClick={generateFromActivity}
              disabled={isGenerating}
              variant="outline"
              data-testid="generate-changelog-btn"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4 mr-2" />
              )}
              {t("generateFromActivity") || "Generate from Activity"}
            </Button>
            <Button 
              variant="outline"
              onClick={exportChangelog}
              data-testid="export-changelog-btn"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button 
              variant="outline"
              onClick={() => document.getElementById('changelog-import')?.click()}
              data-testid="import-changelog-btn"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <input
              id="changelog-import"
              type="file"
              accept=".json"
              onChange={importChangelog}
              className="hidden"
            />
            <Button 
              onClick={() => openDialog()} 
              className="bg-orange-500 hover:bg-orange-600"
              data-testid="add-changelog-entry-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t("addEntry") || "Add Entry"}
            </Button>
          </div>
        </div>

        {suggestions.length > 0 && (
          <Card className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-purple-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-400" />
                {t("aiSuggestions") || "AI Suggestions"}
                <Badge variant="outline" className="bg-purple-500/20 text-purple-300 border-purple-500/30 ml-2">
                  {suggestions.length}
                </Badge>
              </CardTitle>
              <p className="text-sm text-gray-400">{t("reviewAndAdd") || "Review and add these suggestions to your changelog"}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="bg-gray-900/50 rounded-lg p-4 border border-purple-500/20"
                  data-testid={`suggestion-${suggestion.id}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getCategoryBadge(suggestion.category)}
                        {suggestion.originalMessage && (
                          <span className="text-xs text-gray-500 truncate max-w-[200px]" title={suggestion.originalMessage}>
                            Original: {suggestion.originalMessage}
                          </span>
                        )}
                      </div>
                      <h4 className="text-white font-medium">{suggestion.title}</h4>
                      <p className="text-gray-400 text-sm mt-1">{suggestion.description}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => acceptSuggestion(suggestion)}
                        className="bg-green-600 hover:bg-green-700"
                        data-testid={`add-suggestion-${suggestion.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        {t("add") || "Add"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => dismissSuggestion(suggestion)}
                        data-testid={`dismiss-suggestion-${suggestion.id}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">{t("allEntries") || "All Entries"}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-400">{t("loading") || "Loading..."}</div>
            ) : entries.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t("noChangelogEntries") || "No changelog entries yet"}</p>
                <p className="text-sm mt-2">{t("addFirstEntry") || "Add your first entry to get started"}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-gray-900/50 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
                    data-testid={`admin-changelog-entry-${entry.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          {entry.version && (
                            <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/20">
                              {entry.version}
                            </Badge>
                          )}
                          {getCategoryBadge(entry.category)}
                          <span className="text-sm text-gray-500">
                            {formatDate(entry.publishedAt)}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-white">{entry.title}</h3>
                        <p className="text-gray-400 mt-1 line-clamp-2">{entry.description}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDialog(entry)}
                          data-testid={`edit-changelog-${entry.id}`}
                        >
                          <Edit2 className="w-4 h-4 text-gray-400 hover:text-white" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(entry.id)}
                          data-testid={`delete-changelog-${entry.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-400 hover:text-red-300" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">
                {editingEntry ? (t("editEntry") || "Edit Entry") : (t("addEntry") || "Add Entry")}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">{t("version") || "Version"} ({t("optional") || "optional"})</Label>
                  <Input
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="v1.2.0"
                    className="bg-gray-900 border-gray-600 text-white mt-1"
                    data-testid="changelog-version-input"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">{t("category") || "Category"}</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="bg-gray-900 border-gray-600 text-white mt-1" data-testid="changelog-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value} className="text-white">
                          <div className="flex items-center gap-2">
                            <cat.icon className="w-4 h-4" />
                            {cat.value}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label className="text-gray-300">{t("title") || "Title"}</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("changelogTitlePlaceholder") || "What's new?"}
                  className="bg-gray-900 border-gray-600 text-white mt-1"
                  data-testid="changelog-title-input"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">{t("description") || "Description"}</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("changelogDescriptionPlaceholder") || "Describe the changes..."}
                  rows={4}
                  className="bg-gray-900 border-gray-600 text-white mt-1 resize-none"
                  data-testid="changelog-description-input"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">{t("publishDate") || "Publish Date"}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-gray-900 border-gray-600 text-white mt-1",
                        !publishedAt && "text-gray-500"
                      )}
                      data-testid="changelog-date-picker"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {publishedAt ? format(publishedAt, "PPP") : t("pickDate") || "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-700">
                    <Calendar
                      mode="single"
                      selected={publishedAt}
                      onSelect={(date) => date && setPublishedAt(date)}
                      initialFocus
                      className="bg-gray-800 text-white"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeDialog} data-testid="changelog-cancel-btn">
                {t("cancel") || "Cancel"}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!title || !description || createMutation.isPending || updateMutation.isPending}
                className="bg-orange-500 hover:bg-orange-600"
                data-testid="changelog-save-btn"
              >
                {(createMutation.isPending || updateMutation.isPending) ? (t("saving") || "Saving...") : (t("save") || "Save")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent className="bg-gray-800 border-gray-700">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">{t("confirmDelete") || "Delete Entry"}</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-400">
                {t("confirmDeleteChangelog") || "Are you sure you want to delete this changelog entry? This action cannot be undone."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600" data-testid="delete-changelog-cancel">
                {t("cancel") || "Cancel"}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && deleteMutation.mutate(deleteId)}
                className="bg-red-600 hover:bg-red-700"
                data-testid="delete-changelog-confirm"
              >
                {t("delete") || "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
