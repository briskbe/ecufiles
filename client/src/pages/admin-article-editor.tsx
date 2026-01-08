import { useState, useEffect, useCallback, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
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
  Underline as UnderlineIcon,
  Strikethrough,
  Link as LinkIcon,
  Unlink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Highlighter,
  Code,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Youtube as YoutubeIcon,
  Palette,
  Type,
  MinusSquare,
  ExternalLink,
  Video,
  MousePointer2,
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
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [showYoutubeInput, setShowYoutubeInput] = useState(false);
  const [showButtonInput, setShowButtonInput] = useState(false);
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [buttonStyle, setButtonStyle] = useState<"primary" | "secondary" | "outline">("primary");
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const addLink = () => {
    if (linkUrl) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run();
      setLinkUrl("");
      setShowLinkInput(false);
    }
  };

  const addImage = () => {
    if (imageUrl) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      setImageUrl("");
      setShowImageInput(false);
    }
  };

  const addYoutube = () => {
    if (youtubeUrl) {
      editor.chain().focus().setYoutubeVideo({ src: youtubeUrl }).run();
      setYoutubeUrl("");
      setShowYoutubeInput(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/news/upload-image", {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        const { url } = await response.json();
        editor.chain().focus().setImage({ src: url }).run();
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
    } finally {
      setIsUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/news/upload-video", {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        const { url } = await response.json();
        const videoHtml = `<video controls class="w-full max-w-2xl rounded-lg"><source src="${url}" type="${file.type}">Your browser does not support the video tag.</video>`;
        editor.chain().focus().insertContent(videoHtml).run();
      }
    } catch (error) {
      console.error("Failed to upload video:", error);
    } finally {
      setIsUploading(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const addButton = () => {
    if (buttonText && buttonUrl) {
      const styleClasses = {
        primary: "inline-block px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity no-underline",
        secondary: "inline-block px-6 py-3 bg-secondary text-secondary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity no-underline",
        outline: "inline-block px-6 py-3 border-2 border-primary text-primary font-medium rounded-lg hover:bg-primary/10 transition-colors no-underline",
      };
      const buttonHtml = `<a href="${buttonUrl}" class="${styleClasses[buttonStyle]}" target="_blank" rel="noopener noreferrer">${buttonText}</a>`;
      editor.chain().focus().insertContent(buttonHtml).run();
      setButtonText("");
      setButtonUrl("");
      setShowButtonInput(false);
    }
  };

  const colors = [
    { name: 'Default', value: '' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Pink', value: '#ec4899' },
  ];

  const highlightColors = [
    { name: 'Yellow', value: '#fef08a' },
    { name: 'Green', value: '#bbf7d0' },
    { name: 'Blue', value: '#bfdbfe' },
    { name: 'Pink', value: '#fbcfe8' },
    { name: 'Orange', value: '#fed7aa' },
  ];

  return (
    <div className="border-b bg-muted/30">
      {/* Row 1: Undo/Redo, Text formatting */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border/50">
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">
          <Undo className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">
          <Redo className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBold().run()} className={cn(editor.isActive("bold") && "bg-muted")} title="Bold">
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleItalic().run()} className={cn(editor.isActive("italic") && "bg-muted")} title="Italic">
          <Italic className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleUnderline().run()} className={cn(editor.isActive("underline") && "bg-muted")} title="Underline">
          <UnderlineIcon className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleStrike().run()} className={cn(editor.isActive("strike") && "bg-muted")} title="Strikethrough">
          <Strikethrough className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleSubscript().run()} className={cn(editor.isActive("subscript") && "bg-muted")} title="Subscript">
          <SubscriptIcon className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleSuperscript().run()} className={cn(editor.isActive("superscript") && "bg-muted")} title="Superscript">
          <SuperscriptIcon className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        {/* Text Color */}
        <Select onValueChange={(value) => value ? editor.chain().focus().setColor(value).run() : editor.chain().focus().unsetColor().run()}>
          <SelectTrigger className="w-[90px] h-8">
            <Palette className="h-4 w-4 mr-1" />
            <span className="text-xs">Color</span>
          </SelectTrigger>
          <SelectContent>
            {colors.map((color) => (
              <SelectItem key={color.name} value={color.value || 'default'}>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border" style={{ backgroundColor: color.value || 'currentColor' }} />
                  {color.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {/* Highlight */}
        <Select onValueChange={(value) => editor.chain().focus().toggleHighlight({ color: value }).run()}>
          <SelectTrigger className="w-[100px] h-8">
            <Highlighter className="h-4 w-4 mr-1" />
            <span className="text-xs">Highlight</span>
          </SelectTrigger>
          <SelectContent>
            {highlightColors.map((color) => (
              <SelectItem key={color.name} value={color.value}>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border" style={{ backgroundColor: color.value }} />
                  {color.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Row 2: Headings, Lists, Alignment */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border/50">
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setParagraph().run()} className={cn(editor.isActive("paragraph") && "bg-muted")} title="Paragraph">
          <Type className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={cn(editor.isActive("heading", { level: 1 }) && "bg-muted")} title="Heading 1">
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={cn(editor.isActive("heading", { level: 2 }) && "bg-muted")} title="Heading 2">
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={cn(editor.isActive("heading", { level: 3 }) && "bg-muted")} title="Heading 3">
          <Heading3 className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBulletList().run()} className={cn(editor.isActive("bulletList") && "bg-muted")} title="Bullet List">
          <List className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={cn(editor.isActive("orderedList") && "bg-muted")} title="Ordered List">
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={cn(editor.isActive("blockquote") && "bg-muted")} title="Blockquote">
          <Quote className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={cn(editor.isActive("codeBlock") && "bg-muted")} title="Code Block">
          <Code className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={cn(editor.isActive({ textAlign: 'left' }) && "bg-muted")} title="Align Left">
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={cn(editor.isActive({ textAlign: 'center' }) && "bg-muted")} title="Align Center">
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={cn(editor.isActive({ textAlign: 'right' }) && "bg-muted")} title="Align Right">
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={cn(editor.isActive({ textAlign: 'justify' }) && "bg-muted")} title="Justify">
          <AlignJustify className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border self-center mx-1" />
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
          <MinusSquare className="h-4 w-4" />
        </Button>
      </div>

      {/* Row 3: Links, Images, Videos, Tables, Buttons */}
      <div className="flex flex-wrap items-center gap-1 p-2">
        {/* Link */}
        {showLinkInput ? (
          <div className="flex items-center gap-1">
            <Input
              type="url"
              placeholder="Enter URL..."
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="h-8 w-48 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addLink()}
            />
            <Button type="button" variant="ghost" size="sm" onClick={addLink}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowLinkInput(false)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowLinkInput(true)} className={cn(editor.isActive("link") && "bg-muted")} title="Add Link">
              <LinkIcon className="h-4 w-4" />
            </Button>
            {editor.isActive("link") && (
              <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetLink().run()} title="Remove Link">
                <Unlink className="h-4 w-4" />
              </Button>
            )}
          </>
        )}
        <div className="w-px h-6 bg-border self-center mx-1" />
        {/* Image - URL or Upload */}
        {showImageInput ? (
          <div className="flex items-center gap-1">
            <Input
              type="url"
              placeholder="Image URL..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="h-8 w-40 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addImage()}
            />
            <Button type="button" variant="ghost" size="sm" onClick={addImage}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowImageInput(false)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowImageInput(true)} title="Add Image URL">
              <ImageIcon className="h-4 w-4" />
            </Button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => imageInputRef.current?.click()} disabled={isUploading} title="Upload Image">
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </Button>
          </>
        )}
        {/* Video Upload */}
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={handleVideoUpload}
          className="hidden"
        />
        <Button type="button" variant="ghost" size="sm" onClick={() => videoInputRef.current?.click()} disabled={isUploading} title="Upload Video">
          <Video className="h-4 w-4" />
        </Button>
        {/* YouTube */}
        {showYoutubeInput ? (
          <div className="flex items-center gap-1">
            <Input
              type="url"
              placeholder="YouTube URL..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="h-8 w-40 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addYoutube()}
            />
            <Button type="button" variant="ghost" size="sm" onClick={addYoutube}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowYoutubeInput(false)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowYoutubeInput(true)} title="Add YouTube Video">
            <YoutubeIcon className="h-4 w-4" />
          </Button>
        )}
        <div className="w-px h-6 bg-border self-center mx-1" />
        {/* Button Component */}
        {showButtonInput ? (
          <div className="flex items-center gap-1">
            <Input
              type="text"
              placeholder="Button text..."
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              className="h-8 w-28 text-sm"
            />
            <Input
              type="url"
              placeholder="Button URL..."
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              className="h-8 w-32 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addButton()}
            />
            <Select value={buttonStyle} onValueChange={(v: "primary" | "secondary" | "outline") => setButtonStyle(v)}>
              <SelectTrigger className="w-[90px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
                <SelectItem value="outline">Outline</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" variant="ghost" size="sm" onClick={addButton}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowButtonInput(false)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowButtonInput(true)} title="Add Button">
            <MousePointer2 className="h-4 w-4" />
          </Button>
        )}
        <div className="w-px h-6 bg-border self-center mx-1" />
        {/* Table */}
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Insert Table (3x3)">
          <TableIcon className="h-4 w-4" />
        </Button>
        {editor.isActive('table') && (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().addColumnAfter().run()} title="Add Column">
              <Columns className="h-4 w-4" /><Plus className="h-3 w-3 -ml-1" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().deleteColumn().run()} title="Delete Column">
              <Columns className="h-4 w-4" /><Minus className="h-3 w-3 -ml-1" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().addRowAfter().run()} title="Add Row">
              <RowsIcon className="h-4 w-4" /><Plus className="h-3 w-3 -ml-1" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().deleteRow().run()} title="Delete Row">
              <RowsIcon className="h-4 w-4" /><Minus className="h-3 w-3 -ml-1" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().mergeCells().run()} title="Merge Cells">
              <Merge className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().splitCell().run()} title="Split Cell">
              <Split className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().deleteTable().run()} title="Delete Table" className="text-destructive hover:text-destructive">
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
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline cursor-pointer',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      Youtube.configure({
        HTMLAttributes: {
          class: 'w-full aspect-video rounded-lg',
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Subscript,
      Superscript,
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
