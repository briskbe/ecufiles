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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Newspaper, Plus, Edit2, Trash2, Eye, FolderOpen, Star } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { NewsCategory, NewsArticle, NewsArticleWithCategory } from "@shared/schema";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function AdminNewsArticles() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  useEffect(() => {
    document.title = "News Articles - Admin";
  }, []);

  const [activeTab, setActiveTab] = useState("articles");
  
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<NewsCategory | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categoryColor, setCategoryColor] = useState("#3b82f6");
  const [categoryIsActive, setCategoryIsActive] = useState(true);
  const [categorySortOrder, setCategorySortOrder] = useState("0");

  const [isArticleDialogOpen, setIsArticleDialogOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticleWithCategory | null>(null);
  const [deleteArticleId, setDeleteArticleId] = useState<number | null>(null);
  const [articleTitle, setArticleTitle] = useState("");
  const [articleSlug, setArticleSlug] = useState("");
  const [articleExcerpt, setArticleExcerpt] = useState("");
  const [articleContent, setArticleContent] = useState("");
  const [articleCategoryId, setArticleCategoryId] = useState<string>("none");
  const [articleImageUrl, setArticleImageUrl] = useState("");
  const [articleAuthor, setArticleAuthor] = useState("");
  const [articleAuthorRole, setArticleAuthorRole] = useState("");
  const [articleReadTime, setArticleReadTime] = useState("");
  const [articleIsFeatured, setArticleIsFeatured] = useState(false);
  const [articleIsPublished, setArticleIsPublished] = useState(false);
  const [articleMetaTitle, setArticleMetaTitle] = useState("");
  const [articleMetaDescription, setArticleMetaDescription] = useState("");
  const [articleRelatedIds, setArticleRelatedIds] = useState<number[]>([]);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<NewsCategory[]>({
    queryKey: ["/api/admin/news/categories"],
    queryFn: async () => {
      const res = await fetch("/api/admin/news/categories", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  const { data: articles = [], isLoading: articlesLoading } = useQuery<NewsArticleWithCategory[]>({
    queryKey: ["/api/admin/news/articles"],
    queryFn: async () => {
      const res = await fetch("/api/admin/news/articles", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: Partial<NewsCategory>) => {
      const res = await fetch("/api/admin/news/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create category");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/categories"] });
      toast({ title: "Category created successfully" });
      closeCategoryDialog();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<NewsCategory> }) => {
      const res = await fetch(`/api/admin/news/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update category");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/categories"] });
      toast({ title: "Category updated successfully" });
      closeCategoryDialog();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/news/categories/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete category");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/categories"] });
      toast({ title: "Category deleted successfully" });
      setDeleteCategoryId(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    },
  });

  const createArticleMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/admin/news/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create article");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/articles"] });
      toast({ title: "Article created successfully" });
      closeArticleDialog();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateArticleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await fetch(`/api/admin/news/articles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update article");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/articles"] });
      toast({ title: "Article updated successfully" });
      closeArticleDialog();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteArticleMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/news/articles/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete article");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news/articles"] });
      toast({ title: "Article deleted successfully" });
      setDeleteArticleId(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete article", variant: "destructive" });
    },
  });

  function openCategoryDialog(category?: NewsCategory) {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
      setCategorySlug(category.slug);
      setCategoryDescription(category.description || "");
      setCategoryColor(category.color || "#3b82f6");
      setCategoryIsActive(category.isActive);
      setCategorySortOrder(String(category.sortOrder));
    } else {
      setEditingCategory(null);
      setCategoryName("");
      setCategorySlug("");
      setCategoryDescription("");
      setCategoryColor("#3b82f6");
      setCategoryIsActive(true);
      setCategorySortOrder("0");
    }
    setIsCategoryDialogOpen(true);
  }

  function closeCategoryDialog() {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
    setCategoryName("");
    setCategorySlug("");
    setCategoryDescription("");
    setCategoryColor("#3b82f6");
    setCategoryIsActive(true);
    setCategorySortOrder("0");
  }

  function handleCategorySubmit() {
    const data = {
      name: categoryName,
      slug: categorySlug || slugify(categoryName),
      description: categoryDescription || null,
      color: categoryColor,
      isActive: categoryIsActive,
      sortOrder: parseInt(categorySortOrder) || 0,
    };
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data });
    } else {
      createCategoryMutation.mutate(data);
    }
  }

  function openArticleDialog(article?: NewsArticleWithCategory) {
    if (article) {
      setEditingArticle(article);
      setArticleTitle(article.title);
      setArticleSlug(article.slug);
      setArticleExcerpt(article.excerpt || "");
      setArticleContent(article.content);
      setArticleCategoryId(article.categoryId ? String(article.categoryId) : "none");
      setArticleImageUrl(article.imageUrl || "");
      setArticleAuthor(article.author || "");
      setArticleAuthorRole(article.authorRole || "");
      setArticleReadTime(article.readTime || "");
      setArticleIsFeatured(article.isFeatured);
      setArticleIsPublished(article.isPublished);
      setArticleMetaTitle(article.metaTitle || "");
      setArticleMetaDescription(article.metaDescription || "");
      setArticleRelatedIds((article.relatedArticleIds as number[]) || []);
    } else {
      setEditingArticle(null);
      setArticleTitle("");
      setArticleSlug("");
      setArticleExcerpt("");
      setArticleContent("");
      setArticleCategoryId("none");
      setArticleImageUrl("");
      setArticleAuthor("");
      setArticleAuthorRole("");
      setArticleReadTime("");
      setArticleIsFeatured(false);
      setArticleIsPublished(false);
      setArticleMetaTitle("");
      setArticleMetaDescription("");
      setArticleRelatedIds([]);
    }
    setIsArticleDialogOpen(true);
  }

  function closeArticleDialog() {
    setIsArticleDialogOpen(false);
    setEditingArticle(null);
  }

  function handleArticleSubmit() {
    const data = {
      title: articleTitle,
      slug: articleSlug || slugify(articleTitle),
      excerpt: articleExcerpt || null,
      content: articleContent,
      categoryId: articleCategoryId && articleCategoryId !== "none" ? parseInt(articleCategoryId) : null,
      imageUrl: articleImageUrl || null,
      author: articleAuthor || null,
      authorRole: articleAuthorRole || null,
      readTime: articleReadTime || null,
      isFeatured: articleIsFeatured,
      isPublished: articleIsPublished,
      metaTitle: articleMetaTitle || null,
      metaDescription: articleMetaDescription || null,
      relatedArticleIds: articleRelatedIds,
    };
    if (editingArticle) {
      updateArticleMutation.mutate({ id: editingArticle.id, data });
    } else {
      createArticleMutation.mutate(data);
    }
  }

  const isSubmittingCategory = createCategoryMutation.isPending || updateCategoryMutation.isPending;
  const isSubmittingArticle = createArticleMutation.isPending || updateArticleMutation.isPending;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Newspaper className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">News Articles</h1>
              <p className="text-muted-foreground">Manage news categories and articles</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="articles" className="gap-2" data-testid="tab-articles">
              <Newspaper className="h-4 w-4" />
              Articles
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-2" data-testid="tab-categories">
              <FolderOpen className="h-4 w-4" />
              Categories
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Categories</CardTitle>
                <Button onClick={() => openCategoryDialog()} data-testid="button-add-category">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </CardHeader>
              <CardContent>
                {categoriesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : categories.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No categories yet</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Color</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Order</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories.map((cat) => (
                        <TableRow key={cat.id} data-testid={`row-category-${cat.id}`}>
                          <TableCell className="font-medium">{cat.name}</TableCell>
                          <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded"
                                style={{ backgroundColor: cat.color || "#3b82f6" }}
                              />
                              <span className="text-xs text-muted-foreground">{cat.color}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={cat.isActive ? "default" : "secondary"}>
                              {cat.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>{cat.sortOrder}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openCategoryDialog(cat)}
                                data-testid={`button-edit-category-${cat.id}`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteCategoryId(cat.id)}
                                data-testid={`button-delete-category-${cat.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="articles" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Articles</CardTitle>
                <Button onClick={() => openArticleDialog()} data-testid="button-add-article">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Article
                </Button>
              </CardHeader>
              <CardContent>
                {articlesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : articles.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No articles yet</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Featured</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {articles.map((article) => (
                        <TableRow key={article.id} data-testid={`row-article-${article.id}`}>
                          <TableCell className="font-medium max-w-xs truncate">
                            {article.title}
                          </TableCell>
                          <TableCell>
                            {article.category ? (
                              <Badge
                                variant="outline"
                                style={{
                                  borderColor: article.category.color || "#3b82f6",
                                  color: article.category.color || "#3b82f6",
                                }}
                              >
                                {article.category.name}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>{article.author || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={article.isPublished ? "default" : "secondary"}>
                              {article.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {article.isFeatured && (
                              <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {article.createdAt
                              ? new Date(article.createdAt).toLocaleDateString()
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openArticleDialog(article)}
                                data-testid={`button-edit-article-${article.id}`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteArticleId(article.id)}
                                data-testid={`button-delete-article-${article.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Name *</Label>
              <Input
                id="categoryName"
                value={categoryName}
                onChange={(e) => {
                  setCategoryName(e.target.value);
                  if (!editingCategory) {
                    setCategorySlug(slugify(e.target.value));
                  }
                }}
                placeholder="Category name"
                data-testid="input-category-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="categorySlug">Slug *</Label>
              <Input
                id="categorySlug"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                placeholder="category-slug"
                data-testid="input-category-slug"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="categoryDescription">Description</Label>
              <Textarea
                id="categoryDescription"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                placeholder="Optional description"
                data-testid="input-category-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categoryColor">Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="categoryColor"
                    type="color"
                    value={categoryColor}
                    onChange={(e) => setCategoryColor(e.target.value)}
                    className="w-12 h-10 p-1"
                    data-testid="input-category-color"
                  />
                  <Input
                    value={categoryColor}
                    onChange={(e) => setCategoryColor(e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="categorySortOrder">Sort Order</Label>
                <Input
                  id="categorySortOrder"
                  type="number"
                  value={categorySortOrder}
                  onChange={(e) => setCategorySortOrder(e.target.value)}
                  data-testid="input-category-sort-order"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="categoryIsActive"
                checked={categoryIsActive}
                onCheckedChange={setCategoryIsActive}
                data-testid="switch-category-active"
              />
              <Label htmlFor="categoryIsActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeCategoryDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleCategorySubmit}
              disabled={!categoryName || isSubmittingCategory}
              data-testid="button-save-category"
            >
              {isSubmittingCategory ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Article Dialog */}
      <Dialog open={isArticleDialogOpen} onOpenChange={setIsArticleDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingArticle ? "Edit Article" : "Add Article"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="articleTitle">Title *</Label>
                <Input
                  id="articleTitle"
                  value={articleTitle}
                  onChange={(e) => {
                    setArticleTitle(e.target.value);
                    if (!editingArticle) {
                      setArticleSlug(slugify(e.target.value));
                    }
                  }}
                  placeholder="Article title"
                  data-testid="input-article-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="articleSlug">Slug *</Label>
                <Input
                  id="articleSlug"
                  value={articleSlug}
                  onChange={(e) => setArticleSlug(e.target.value)}
                  placeholder="article-slug"
                  data-testid="input-article-slug"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="articleExcerpt">Excerpt</Label>
              <Textarea
                id="articleExcerpt"
                value={articleExcerpt}
                onChange={(e) => setArticleExcerpt(e.target.value)}
                placeholder="Short description for listings"
                rows={2}
                data-testid="input-article-excerpt"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="articleContent">Content *</Label>
              <Textarea
                id="articleContent"
                value={articleContent}
                onChange={(e) => setArticleContent(e.target.value)}
                placeholder="Article content (HTML supported)"
                rows={8}
                data-testid="input-article-content"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="articleCategory">Category</Label>
                <Select value={articleCategoryId} onValueChange={setArticleCategoryId}>
                  <SelectTrigger data-testid="select-article-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="articleImageUrl">Image URL</Label>
                <Input
                  id="articleImageUrl"
                  value={articleImageUrl}
                  onChange={(e) => setArticleImageUrl(e.target.value)}
                  placeholder="https://..."
                  data-testid="input-article-image"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="articleAuthor">Author</Label>
                <Input
                  id="articleAuthor"
                  value={articleAuthor}
                  onChange={(e) => setArticleAuthor(e.target.value)}
                  placeholder="Author name"
                  data-testid="input-article-author"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="articleAuthorRole">Author Role</Label>
                <Input
                  id="articleAuthorRole"
                  value={articleAuthorRole}
                  onChange={(e) => setArticleAuthorRole(e.target.value)}
                  placeholder="e.g. Technical Editor"
                  data-testid="input-article-author-role"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="articleReadTime">Read Time</Label>
                <Input
                  id="articleReadTime"
                  value={articleReadTime}
                  onChange={(e) => setArticleReadTime(e.target.value)}
                  placeholder="e.g. 5 min read"
                  data-testid="input-article-read-time"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="articleMetaTitle">Meta Title (SEO)</Label>
                <Input
                  id="articleMetaTitle"
                  value={articleMetaTitle}
                  onChange={(e) => setArticleMetaTitle(e.target.value)}
                  placeholder="SEO title"
                  data-testid="input-article-meta-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="articleMetaDescription">Meta Description (SEO)</Label>
                <Input
                  id="articleMetaDescription"
                  value={articleMetaDescription}
                  onChange={(e) => setArticleMetaDescription(e.target.value)}
                  placeholder="SEO description"
                  data-testid="input-article-meta-description"
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="articleIsFeatured"
                  checked={articleIsFeatured}
                  onCheckedChange={setArticleIsFeatured}
                  data-testid="switch-article-featured"
                />
                <Label htmlFor="articleIsFeatured">Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="articleIsPublished"
                  checked={articleIsPublished}
                  onCheckedChange={setArticleIsPublished}
                  data-testid="switch-article-published"
                />
                <Label htmlFor="articleIsPublished">Published</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeArticleDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleArticleSubmit}
              disabled={!articleTitle || !articleContent || isSubmittingArticle}
              data-testid="button-save-article"
            >
              {isSubmittingArticle ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Category Confirmation */}
      <AlertDialog open={!!deleteCategoryId} onOpenChange={() => setDeleteCategoryId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Articles in this category will not be deleted but will lose their category assignment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteCategoryId && deleteCategoryMutation.mutate(deleteCategoryId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-category"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Article Confirmation */}
      <AlertDialog open={!!deleteArticleId} onOpenChange={() => setDeleteArticleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Article?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The article will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteArticleId && deleteArticleMutation.mutate(deleteArticleId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-article"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
