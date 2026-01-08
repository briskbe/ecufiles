import { useState, useEffect, useCallback } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Save,
  Eye,
  Edit3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Undo,
  Redo,
  Image as ImageIcon,
  Upload,
  Loader2,
  Calendar,
  Clock,
  Table as TableIcon,
  Plus,
  Minus,
  Trash2,
  RowsIcon,
  Columns,
  Merge,
  Split,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { NewsCategory, NewsArticleWithCategory } from "@shared/schema";
import { format } from "date-fns";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function EditorToolbar({ editor }: { editor: any }) {
  if (!editor) return null;

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b bg-muted/30">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn(editor.isActive("bold") && "bg-muted")}
        data-testid="toolbar-bold"
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn(editor.isActive("italic") && "bg-muted")}
        data-testid="toolbar-italic"
      >
        <Italic className="h-4 w-4" />
      </Button>
      <div className="w-px h-6 bg-border self-center mx-1" />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={cn(editor.isActive("heading", { level: 1 }) && "bg-muted")}
        data-testid="toolbar-h1"
      >
        <Heading1 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={cn(editor.isActive("heading", { level: 2 }) && "bg-muted")}
        data-testid="toolbar-h2"
      >
        <Heading2 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={cn(editor.isActive("heading", { level: 3 }) && "bg-muted")}
        data-testid="toolbar-h3"
      >
        <Heading3 className="h-4 w-4" />
      </Button>
      <div className="w-px h-6 bg-border self-center mx-1" />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={cn(editor.isActive("bulletList") && "bg-muted")}
        data-testid="toolbar-bullet-list"
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={cn(editor.isActive("orderedList") && "bg-muted")}
        data-testid="toolbar-ordered-list"
      >
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={cn(editor.isActive("blockquote") && "bg-muted")}
        data-testid="toolbar-blockquote"
      >
        <Quote className="h-4 w-4" />
      </Button>
      <div className="w-px h-6 bg-border self-center mx-1" />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        data-testid="toolbar-undo"
      >
        <Undo className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        data-testid="toolbar-redo"
      >
        <Redo className="h-4 w-4" />
      </Button>
      <div className="w-px h-6 bg-border self-center mx-1" />
      {/* Table Controls */}
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          title="Insert Table (3x3)"
          data-testid="toolbar-insert-table"
        >
          <TableIcon className="h-4 w-4" />
        </Button>
        {editor.isActive('table') && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              title="Add Column"
              data-testid="toolbar-add-column"
            >
              <Columns className="h-4 w-4" />
              <Plus className="h-3 w-3 -ml-1" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().deleteColumn().run()}
              title="Delete Column"
              data-testid="toolbar-delete-column"
            >
              <Columns className="h-4 w-4" />
              <Minus className="h-3 w-3 -ml-1" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              title="Add Row"
              data-testid="toolbar-add-row"
            >
              <RowsIcon className="h-4 w-4" />
              <Plus className="h-3 w-3 -ml-1" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().deleteRow().run()}
              title="Delete Row"
              data-testid="toolbar-delete-row"
            >
              <RowsIcon className="h-4 w-4" />
              <Minus className="h-3 w-3 -ml-1" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().mergeCells().run()}
              title="Merge Cells"
              data-testid="toolbar-merge-cells"
            >
              <Merge className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().splitCell().run()}
              title="Split Cell"
              data-testid="toolbar-split-cell"
            >
              <Split className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().deleteTable().run()}
              title="Delete Table"
              className="text-destructive hover:text-destructive"
              data-testid="toolbar-delete-table"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function ArticlePreview({
  title,
  content,
  imageUrl,
  category,
  author,
  authorRole,
  readTime,
  excerpt,
}: {
  title: string;
  content: string;
  imageUrl: string;
  category?: NewsCategory | null;
  author: string;
  authorRole: string;
  readTime: string;
  excerpt: string;
}) {
  const now = new Date();

  return (
    <div className="bg-gray-900 text-white rounded-lg overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title || "Article preview"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

        <div className="absolute inset-0 flex items-end p-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-gradient-to-r from-primary to-amber-500 text-black text-xs font-bold rounded-full">
                {category?.name || "Uncategorized"}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar className="h-3 w-3" />
                {format(now, "MMM d, yyyy")}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="h-3 w-3" />
                {readTime || "5 min read"}
              </span>
            </div>
            <h1 className="text-lg font-bold text-white leading-tight">
              {title || "Article Title"}
            </h1>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-amber-500" />
          <div>
            <p className="text-sm font-semibold text-white">
              {author || "Author Name"}
            </p>
            <p className="text-xs text-gray-400">{authorRole || "Role"}</p>
          </div>
        </div>

        {excerpt && (
          <p className="text-sm text-gray-300 italic border-l-2 border-primary pl-3">
            {excerpt}
          </p>
        )}

        <div
          className="prose prose-sm prose-invert max-w-none 
            prose-headings:text-white prose-headings:font-bold 
            prose-p:text-gray-300 prose-strong:text-white 
            prose-a:text-primary prose-li:text-gray-300
            prose-blockquote:border-primary prose-blockquote:text-gray-400"
          dangerouslySetInnerHTML={{ __html: content || "<p>Start writing your article...</p>" }}
        />
      </div>
    </div>
  );
}

export default function AdminArticleEditor() {
  const [, params] = useRoute("/admin/news-articles/:id/edit");
  const [, newRoute] = useRoute("/admin/news-articles/new");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const articleId = params?.id ? parseInt(params.id) : null;
  const isEditing = !!articleId;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState<string>("none");
  const [imageUrl, setImageUrl] = useState("");
  const [author, setAuthor] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [readTime, setReadTime] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [activeView, setActiveView] = useState<"editor" | "preview" | "split">("split");
  const [editorContent, setEditorContent] = useState("");

  useEffect(() => {
    document.title = isEditing ? "Edit Article - Admin" : "New Article - Admin";
  }, [isEditing]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Start writing your article content here...",
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse border border-border',
        },
      }),
      TableRow,
      TableHeader.configure({
        HTMLAttributes: {
          class: 'border border-border bg-muted font-semibold p-2 text-left',
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: 'border border-border p-2',
        },
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none focus:outline-none min-h-[400px] p-4 prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-table:border-collapse prose-td:border prose-td:border-border prose-td:p-2 prose-th:border prose-th:border-border prose-th:bg-muted prose-th:p-2",
      },
    },
    onUpdate: ({ editor }) => {
      setEditorContent(editor.getHTML());
    },
  });

  const { data: categories = [] } = useQuery<NewsCategory[]>({
    queryKey: ["/api/admin/news/categories"],
    queryFn: async () => {
      const res = await fetch("/api/admin/news/categories", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  const { data: article, isLoading: articleLoading } =
    useQuery<NewsArticleWithCategory>({
      queryKey: ["/api/admin/news/articles", articleId],
      queryFn: async () => {
        const res = await fetch(`/api/admin/news/articles/${articleId}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch article");
        return res.json();
      },
      enabled: !!articleId,
    });

  useEffect(() => {
    if (article && editor) {
      setTitle(article.title);
      setSlug(article.slug);
      setExcerpt(article.excerpt || "");
      setCategoryId(article.categoryId ? String(article.categoryId) : "none");
      setImageUrl(article.imageUrl || "");
      setAuthor(article.author || "");
      setAuthorRole(article.authorRole || "");
      setReadTime(article.readTime || "");
      setIsFeatured(article.isFeatured);
      setIsPublished(article.isPublished);
      setMetaTitle(article.metaTitle || "");
      setMetaDescription(article.metaDescription || "");
      editor.commands.setContent(article.content || "");
      setEditorContent(article.content || "");
    }
  }, [article, editor]);

  const createMutation = useMutation({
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
      setLocation("/admin/news-articles");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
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
      setLocation("/admin/news-articles");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
        return;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/news/upload-image", {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        if (!res.ok) {
          throw new Error("Failed to upload image");
        }

        const { url } = await res.json();
        setImageUrl(url);
        toast({ title: "Image uploaded successfully" });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to upload image",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
      }
    },
    [toast]
  );

  function handleSave() {
    const content = editor?.getHTML() || "";
    const data = {
      title,
      slug: slug || slugify(title),
      excerpt: excerpt || null,
      content,
      categoryId: categoryId && categoryId !== "none" ? parseInt(categoryId) : null,
      imageUrl: imageUrl || null,
      author: author || null,
      authorRole: authorRole || null,
      readTime: readTime || null,
      isFeatured,
      isPublished,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
      relatedArticleIds: [],
    };

    if (isEditing && articleId) {
      updateMutation.mutate({ id: articleId, data });
    } else {
      createMutation.mutate(data);
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const selectedCategory = categories.find((c) => String(c.id) === categoryId);

  if (articleLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/admin/news-articles")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                {isEditing ? "Edit Article" : "New Article"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isEditing ? "Update your article content" : "Create a new news article"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center border rounded-lg p-0.5">
              <Button
                type="button"
                variant={activeView === "editor" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveView("editor")}
                data-testid="view-editor"
              >
                <Edit3 className="h-4 w-4 mr-1" />
                Editor
              </Button>
              <Button
                type="button"
                variant={activeView === "split" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveView("split")}
                data-testid="view-split"
              >
                Split
              </Button>
              <Button
                type="button"
                variant={activeView === "preview" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveView("preview")}
                data-testid="view-preview"
              >
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
            </div>

            <Button onClick={handleSave} disabled={isSaving} data-testid="button-save">
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isEditing ? "Update" : "Create"}
            </Button>
          </div>
        </div>

        <div
          className={cn(
            "grid gap-4",
            activeView === "split" ? "lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {(activeView === "editor" || activeView === "split") && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Article Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (!isEditing) {
                          setSlug(slugify(e.target.value));
                        }
                      }}
                      placeholder="Enter article title"
                      data-testid="input-title"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="slug">Slug</Label>
                      <Input
                        id="slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="article-slug"
                        data-testid="input-slug"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select value={categoryId} onValueChange={setCategoryId}>
                        <SelectTrigger data-testid="select-category">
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="excerpt">Excerpt</Label>
                    <Textarea
                      id="excerpt"
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="Brief summary of the article"
                      rows={2}
                      data-testid="input-excerpt"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Featured Image</Label>
                    <div className="flex gap-2">
                      <Input
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="Image URL or upload"
                        className="flex-1"
                        data-testid="input-image-url"
                      />
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={isUploading}
                          data-testid="input-image-upload"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isUploading}
                        >
                          {isUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="mt-2 w-full h-32 object-cover rounded-lg"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="author">Author</Label>
                      <Input
                        id="author"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="Author name"
                        data-testid="input-author"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="authorRole">Author Role</Label>
                      <Input
                        id="authorRole"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Team"
                        data-testid="input-author-role"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="readTime">Read Time</Label>
                      <Input
                        id="readTime"
                        value={readTime}
                        onChange={(e) => setReadTime(e.target.value)}
                        placeholder="5 min read"
                        data-testid="input-read-time"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={isFeatured}
                        onCheckedChange={setIsFeatured}
                        data-testid="switch-featured"
                      />
                      <Label className="cursor-pointer">Featured</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={isPublished}
                        onCheckedChange={setIsPublished}
                        data-testid="switch-published"
                      />
                      <Label className="cursor-pointer">Published</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-0">
                  <CardTitle className="text-base">Content</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <EditorToolbar editor={editor} />
                  <EditorContent editor={editor} data-testid="editor-content" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">SEO Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="metaTitle">Meta Title</Label>
                    <Input
                      id="metaTitle"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="SEO title (defaults to article title)"
                      data-testid="input-meta-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="metaDescription">Meta Description</Label>
                    <Textarea
                      id="metaDescription"
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="SEO description (defaults to excerpt)"
                      rows={2}
                      data-testid="input-meta-description"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {(activeView === "preview" || activeView === "split") && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Live Preview</CardTitle>
                    <Badge variant="outline">
                      {isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ArticlePreview
                    title={title}
                    content={editorContent}
                    imageUrl={imageUrl}
                    category={selectedCategory}
                    author={author}
                    authorRole={authorRole}
                    readTime={readTime}
                    excerpt={excerpt}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
