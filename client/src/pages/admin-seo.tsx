import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Edit2, Trash2, Eye, Globe, Save, RefreshCw, FileText, Code, Map, Settings, Bot, ExternalLink, Copy, Check, ChevronRight, Languages, Monitor } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { SeoPageWithTranslations, SeoRichSnippet, SeoDefault, SeoSitemapWithEntries } from "@shared/schema";

const SUPPORTED_LANGUAGES = ["en", "de", "nl", "fr", "tr", "bs", "sr"] as const;
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  de: "Deutsch",
  nl: "Nederlands",
  fr: "Français",
  tr: "Türkçe",
  bs: "Bosanski",
  sr: "Српски",
};

const LANGUAGE_FLAGS: Record<string, string> = {
  en: "🇬🇧",
  de: "🇩🇪",
  nl: "🇳🇱",
  fr: "🇫🇷",
  tr: "🇹🇷",
  bs: "🇧🇦",
  sr: "🇷🇸",
};

const PAGE_GROUPS = [
  { value: 'general', label: 'General Pages' },
  { value: 'landing', label: 'Landing Pages' },
  { value: 'product', label: 'Product Pages' },
  { value: 'auth', label: 'Authentication' },
  { value: 'legal', label: 'Legal Pages' },
  { value: 'blog', label: 'Blog/News' },
];

const SNIPPET_TYPES = [
  { value: 'Organization', label: 'Organization' },
  { value: 'LocalBusiness', label: 'Local Business' },
  { value: 'Product', label: 'Product' },
  { value: 'Service', label: 'Service' },
  { value: 'Article', label: 'Article' },
  { value: 'FAQPage', label: 'FAQ Page' },
  { value: 'BreadcrumbList', label: 'Breadcrumb List' },
  { value: 'WebSite', label: 'Website' },
  { value: 'SoftwareApplication', label: 'Software Application' },
];

const CHANGE_FREQUENCIES = [
  { value: 'always', label: 'Always' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'never', label: 'Never' },
];

function GooglePreview({ title, description, url }: { title: string; description: string; url: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 border rounded-lg p-4 max-w-xl" data-testid="seo-google-preview">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
          <span className="text-xs font-bold text-blue-600">HP</span>
        </div>
        <div className="text-sm">
          <div className="text-muted-foreground text-xs">{url || 'hp-chiptuningfiles.com'}</div>
        </div>
      </div>
      <h3 className="text-[#1a0dab] dark:text-blue-400 text-lg font-medium hover:underline cursor-pointer line-clamp-1">
        {title || 'Page Title'}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
        {description || 'Page description will appear here...'}
      </p>
    </div>
  );
}

function TwitterPreview({ title, description, image }: { title: string; description: string; image?: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 border rounded-xl overflow-hidden max-w-md" data-testid="seo-twitter-preview">
      <div className="aspect-video bg-muted relative">
        {image ? (
          <img src={image} alt="Twitter Card" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Monitor className="h-12 w-12" />
          </div>
        )}
      </div>
      <div className="p-3 border-t">
        <p className="text-sm text-muted-foreground">hp-chiptuningfiles.com</p>
        <h4 className="font-medium line-clamp-1">{title || 'Card Title'}</h4>
        <p className="text-sm text-muted-foreground line-clamp-2">{description || 'Card description...'}</p>
      </div>
    </div>
  );
}

export default function AdminSeoPage() {
  usePageMeta({ titleKey: "admin.seo.title" as any, indexable: false });
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("pages");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("en");

  // Dialogs
  const [pageDialogOpen, setPageDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<SeoPageWithTranslations | null>(null);
  const [deletePageId, setDeletePageId] = useState<number | null>(null);

  const [snippetDialogOpen, setSnippetDialogOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<SeoRichSnippet | null>(null);
  const [deleteSnippetId, setDeleteSnippetId] = useState<number | null>(null);

  const [defaultsDialogOpen, setDefaultsDialogOpen] = useState(false);
  const [editingDefault, setEditingDefault] = useState<SeoDefault | null>(null);

  // Form states
  const [pageForm, setPageForm] = useState({
    pageKey: '',
    route: '',
    pageGroup: 'general',
    isActive: true,
    translations: {} as Record<string, { title: string; description: string; keywords: string; ogTitle: string; ogDescription: string; robots: string; }>
  });

  const [snippetForm, setSnippetForm] = useState({
    snippetType: 'Organization',
    name: '',
    isActive: true,
    schemaData: '{}',
    applyToPages: [] as string[],
    priority: 0
  });

  const [defaultForm, setDefaultForm] = useState({
    language: 'en',
    defaultTitle: '',
    defaultDescription: '',
    defaultKeywords: '',
    defaultOgImage: '',
    defaultTwitterImage: '',
    titleSuffix: ' | HP Chiptuningfiles',
    twitterSite: '@hpchiptuning',
    facebookAppId: ''
  });

  const [robotsContent, setRobotsContent] = useState('');
  const [robotsActive, setRobotsActive] = useState(false);

  // Queries
  const { data: seoPages = [], isLoading: pagesLoading } = useQuery<SeoPageWithTranslations[]>({
    queryKey: ["/api/admin/seo/pages"],
  });

  const { data: richSnippets = [], isLoading: snippetsLoading } = useQuery<SeoRichSnippet[]>({
    queryKey: ["/api/admin/seo/rich-snippets"],
  });

  const { data: seoDefaults = [], isLoading: defaultsLoading } = useQuery<SeoDefault[]>({
    queryKey: ["/api/admin/seo/defaults"],
  });

  const { data: sitemaps = [], isLoading: sitemapsLoading } = useQuery<SeoSitemapWithEntries[]>({
    queryKey: ["/api/admin/seo/sitemaps"],
  });

  const { data: robotsData } = useQuery<{ content: string; isActive: boolean }>({
    queryKey: ["/api/admin/seo/robots"],
  });

  useEffect(() => {
    if (robotsData) {
      setRobotsContent(robotsData.content || '');
      setRobotsActive(robotsData.isActive || false);
    }
  }, [robotsData]);

  // Mutations
  const createPageMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/seo/pages", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/pages"] });
      toast({ title: "Success", description: "SEO page created successfully" });
      setPageDialogOpen(false);
      resetPageForm();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const updatePageMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PUT", `/api/admin/seo/pages/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/pages"] });
      toast({ title: "Success", description: "SEO page updated successfully" });
      setPageDialogOpen(false);
      setEditingPage(null);
      resetPageForm();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const deletePageMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/seo/pages/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/pages"] });
      toast({ title: "Success", description: "SEO page deleted successfully" });
      setDeletePageId(null);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const createSnippetMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/seo/rich-snippets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/rich-snippets"] });
      toast({ title: "Success", description: "Rich snippet created successfully" });
      setSnippetDialogOpen(false);
      resetSnippetForm();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const updateSnippetMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PUT", `/api/admin/seo/rich-snippets/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/rich-snippets"] });
      toast({ title: "Success", description: "Rich snippet updated successfully" });
      setSnippetDialogOpen(false);
      setEditingSnippet(null);
      resetSnippetForm();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const deleteSnippetMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/seo/rich-snippets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/rich-snippets"] });
      toast({ title: "Success", description: "Rich snippet deleted successfully" });
      setDeleteSnippetId(null);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const updateDefaultMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PUT", `/api/admin/seo/defaults/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/defaults"] });
      toast({ title: "Success", description: "SEO defaults updated successfully" });
      setDefaultsDialogOpen(false);
      setEditingDefault(null);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const initializeDefaultsMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/seo/defaults/initialize");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/defaults"] });
      toast({ title: "Success", description: "SEO defaults initialized for all languages" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const initializeSitemapsMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/seo/sitemaps/initialize");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/sitemaps"] });
      toast({ title: "Success", description: "Sitemaps initialized for all languages" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const initializePagesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/seo/pages/initialize");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/pages"] });
      toast({ title: "Success", description: data.message || "SEO pages initialized successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const regenerateSitemapMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/admin/seo/sitemaps/${id}/generate`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/sitemaps"] });
      toast({ title: "Success", description: "Sitemap marked for regeneration" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const updateRobotsMutation = useMutation({
    mutationFn: async (data: { content: string; isActive: boolean }) => {
      const res = await apiRequest("PUT", "/api/admin/seo/robots", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/robots"] });
      toast({ title: "Success", description: "Robots.txt updated successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  // Helper functions
  const resetPageForm = () => {
    setPageForm({
      pageKey: '',
      route: '',
      pageGroup: 'general',
      isActive: true,
      translations: {}
    });
  };

  const resetSnippetForm = () => {
    setSnippetForm({
      snippetType: 'Organization',
      name: '',
      isActive: true,
      schemaData: '{}',
      applyToPages: [],
      priority: 0
    });
  };

  const openEditPage = (page: SeoPageWithTranslations) => {
    setEditingPage(page);
    const translations: Record<string, any> = {};
    page.translations.forEach(t => {
      translations[t.language] = {
        title: t.title,
        description: t.description,
        keywords: t.keywords || '',
        ogTitle: t.ogTitle || '',
        ogDescription: t.ogDescription || '',
        robots: t.robots || 'index, follow',
      };
    });
    setPageForm({
      pageKey: page.pageKey,
      route: page.route,
      pageGroup: page.pageGroup,
      isActive: page.isActive,
      translations
    });
    setPageDialogOpen(true);
  };

  const openEditSnippet = (snippet: SeoRichSnippet) => {
    setEditingSnippet(snippet);
    setSnippetForm({
      snippetType: snippet.snippetType,
      name: snippet.name,
      isActive: snippet.isActive,
      schemaData: JSON.stringify(snippet.schemaData, null, 2),
      applyToPages: snippet.applyToPages || [],
      priority: snippet.priority
    });
    setSnippetDialogOpen(true);
  };

  const openEditDefault = (def: SeoDefault) => {
    setEditingDefault(def);
    setDefaultForm({
      language: def.language,
      defaultTitle: def.defaultTitle,
      defaultDescription: def.defaultDescription,
      defaultKeywords: def.defaultKeywords || '',
      defaultOgImage: def.defaultOgImage || '',
      defaultTwitterImage: def.defaultTwitterImage || '',
      titleSuffix: def.titleSuffix || ' | HP Chiptuningfiles',
      twitterSite: def.twitterSite || '@hpchiptuning',
      facebookAppId: def.facebookAppId || ''
    });
    setDefaultsDialogOpen(true);
  };

  const handleSavePage = () => {
    const translations = Object.entries(pageForm.translations).map(([language, data]) => ({
      language,
      title: data.title,
      description: data.description,
      keywords: data.keywords || null,
      ogTitle: data.ogTitle || null,
      ogDescription: data.ogDescription || null,
      robots: data.robots || 'index, follow',
    }));

    const payload = {
      pageKey: pageForm.pageKey,
      route: pageForm.route,
      pageGroup: pageForm.pageGroup,
      isActive: pageForm.isActive,
      translations
    };

    if (editingPage) {
      updatePageMutation.mutate({ id: editingPage.id, data: payload });
    } else {
      createPageMutation.mutate(payload);
    }
  };

  const handleSaveSnippet = () => {
    let schemaData;
    try {
      schemaData = JSON.parse(snippetForm.schemaData);
    } catch {
      toast({ title: "Error", description: "Invalid JSON in schema data", variant: "destructive" });
      return;
    }

    const payload = {
      snippetType: snippetForm.snippetType,
      name: snippetForm.name,
      isActive: snippetForm.isActive,
      schemaData,
      applyToPages: snippetForm.applyToPages,
      priority: snippetForm.priority
    };

    if (editingSnippet) {
      updateSnippetMutation.mutate({ id: editingSnippet.id, data: payload });
    } else {
      createSnippetMutation.mutate(payload);
    }
  };

  const handleSaveDefault = () => {
    if (editingDefault) {
      updateDefaultMutation.mutate({ id: editingDefault.id, data: defaultForm });
    }
  };

  const filteredPages = seoPages.filter(page => 
    page.pageKey.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTranslation = (page: SeoPageWithTranslations, lang: string) => {
    return page.translations.find(t => t.language === lang);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6" data-testid="admin-seo-page">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Search className="h-6 w-6" />
              SEO Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage SEO settings, meta tags, rich snippets, and sitemaps for all 7 languages
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Languages className="h-3 w-3" />
              {SUPPORTED_LANGUAGES.length} Languages
            </Badge>
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" />
              {seoPages.length} Pages
            </Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6" data-testid="seo-tabs">
            <TabsTrigger value="pages" className="gap-1" data-testid="tab-pages">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Pages</span>
            </TabsTrigger>
            <TabsTrigger value="bulk" className="gap-1" data-testid="tab-bulk">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Bulk Edit</span>
            </TabsTrigger>
            <TabsTrigger value="snippets" className="gap-1" data-testid="tab-snippets">
              <Code className="h-4 w-4" />
              <span className="hidden sm:inline">Rich Snippets</span>
            </TabsTrigger>
            <TabsTrigger value="sitemaps" className="gap-1" data-testid="tab-sitemaps">
              <Map className="h-4 w-4" />
              <span className="hidden sm:inline">Sitemaps</span>
            </TabsTrigger>
            <TabsTrigger value="defaults" className="gap-1" data-testid="tab-defaults">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Defaults</span>
            </TabsTrigger>
            <TabsTrigger value="robots" className="gap-1" data-testid="tab-robots">
              <Bot className="h-4 w-4" />
              <span className="hidden sm:inline">Robots</span>
            </TabsTrigger>
          </TabsList>

          {/* Pages Tab */}
          <TabsContent value="pages" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>SEO Pages</CardTitle>
                  <CardDescription>Manage SEO settings for individual pages</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => initializePagesMutation.mutate()} 
                    disabled={initializePagesMutation.isPending}
                    data-testid="btn-init-pages"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {initializePagesMutation.isPending ? 'Initializing...' : 'Initialize Default Pages'}
                  </Button>
                  <Button onClick={() => { resetPageForm(); setEditingPage(null); setPageDialogOpen(true); }} data-testid="btn-add-page">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Page
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search pages..." 
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-search-pages"
                    />
                  </div>
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-[180px]" data-testid="select-language-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map(lang => (
                        <SelectItem key={lang} value={lang}>
                          {LANGUAGE_FLAGS[lang]} {LANGUAGE_NAMES[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {pagesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredPages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No SEO pages found. Create your first page to get started.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Page Key</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Title ({LANGUAGE_NAMES[selectedLanguage]})</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Languages</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPages.map(page => {
                        const translation = getTranslation(page, selectedLanguage);
                        return (
                          <TableRow key={page.id} data-testid={`row-page-${page.id}`}>
                            <TableCell className="font-mono text-sm">{page.pageKey}</TableCell>
                            <TableCell className="text-muted-foreground">{page.route}</TableCell>
                            <TableCell className="max-w-xs truncate">
                              {translation?.title || <span className="text-muted-foreground italic">Not translated</span>}
                            </TableCell>
                            <TableCell>
                              <Badge variant={page.isActive ? "default" : "secondary"}>
                                {page.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-0.5">
                                {SUPPORTED_LANGUAGES.map(lang => {
                                  const hasTranslation = page.translations.some(t => t.language === lang);
                                  return (
                                    <span 
                                      key={lang} 
                                      className={`text-sm ${hasTranslation ? '' : 'opacity-30'}`}
                                      title={LANGUAGE_NAMES[lang]}
                                    >
                                      {LANGUAGE_FLAGS[lang]}
                                    </span>
                                  );
                                })}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" onClick={() => openEditPage(page)} data-testid={`btn-edit-page-${page.id}`}>
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => setDeletePageId(page.id)} data-testid={`btn-delete-page-${page.id}`}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bulk Edit Tab */}
          <TabsContent value="bulk" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Bulk SEO Editor</CardTitle>
                <CardDescription>Edit SEO content across multiple pages and languages at once</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex gap-4">
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-[200px]" data-testid="bulk-select-language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map(lang => (
                        <SelectItem key={lang} value={lang}>
                          {LANGUAGE_FLAGS[lang]} {LANGUAGE_NAMES[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Accordion type="single" collapsible className="w-full">
                  {seoPages.map(page => {
                    const translation = getTranslation(page, selectedLanguage);
                    return (
                      <AccordionItem key={page.id} value={`page-${page.id}`}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{page.pageKey}</Badge>
                            <span className="text-muted-foreground text-sm">{page.route}</span>
                            {!translation && <Badge variant="secondary" className="text-xs">Missing translation</Badge>}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Title</Label>
                                <Input 
                                  value={translation?.title || ''} 
                                  placeholder="Page title"
                                  data-testid={`bulk-input-title-${page.id}`}
                                />
                              </div>
                              <div>
                                <Label>Keywords</Label>
                                <Input 
                                  value={translation?.keywords || ''} 
                                  placeholder="keyword1, keyword2, keyword3"
                                  data-testid={`bulk-input-keywords-${page.id}`}
                                />
                              </div>
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea 
                                value={translation?.description || ''} 
                                placeholder="Page description for search engines"
                                rows={2}
                                data-testid={`bulk-input-description-${page.id}`}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <GooglePreview 
                                title={translation?.title || ''} 
                                description={translation?.description || ''}
                                url={`hp-chiptuningfiles.com${page.route}`}
                              />
                              <div className="flex gap-2 items-start justify-end">
                                <Button size="sm" variant="outline" onClick={() => openEditPage(page)}>
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Full Edit
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rich Snippets Tab */}
          <TabsContent value="snippets" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Rich Snippets (Schema.org)</CardTitle>
                  <CardDescription>Configure structured data for enhanced search results</CardDescription>
                </div>
                <Button onClick={() => { resetSnippetForm(); setEditingSnippet(null); setSnippetDialogOpen(true); }} data-testid="btn-add-snippet">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Snippet
                </Button>
              </CardHeader>
              <CardContent>
                {snippetsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : richSnippets.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No rich snippets configured. Add structured data to enhance your search presence.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {richSnippets.map(snippet => (
                      <Card key={snippet.id} data-testid={`card-snippet-${snippet.id}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge>{snippet.snippetType}</Badge>
                              <span className="font-medium">{snippet.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={snippet.isActive ? "default" : "secondary"}>
                                {snippet.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                              <Button variant="ghost" size="sm" onClick={() => openEditSnippet(snippet)}>
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => setDeleteSnippetId(snippet.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-sm text-muted-foreground mb-2">
                            Applied to: {snippet.applyToPages?.length ? snippet.applyToPages.join(', ') : 'All pages (*)'}
                          </div>
                          <pre className="bg-muted p-3 rounded text-xs overflow-x-auto max-h-32">
                            {JSON.stringify(snippet.schemaData, null, 2)}
                          </pre>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sitemaps Tab */}
          <TabsContent value="sitemaps" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Sitemap Configuration</CardTitle>
                  <CardDescription>Manage sitemaps for each language</CardDescription>
                </div>
                <Button onClick={() => initializeSitemapsMutation.mutate()} disabled={initializeSitemapsMutation.isPending} data-testid="btn-init-sitemaps">
                  <Plus className="h-4 w-4 mr-2" />
                  Initialize All Languages
                </Button>
              </CardHeader>
              <CardContent>
                {sitemapsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : sitemaps.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No sitemaps configured. Click "Initialize All Languages" to create sitemaps for all 7 languages.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {sitemaps.map(sitemap => (
                      <Card key={sitemap.id} data-testid={`card-sitemap-${sitemap.language}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{LANGUAGE_FLAGS[sitemap.language]}</span>
                              <span className="font-medium">{LANGUAGE_NAMES[sitemap.language]}</span>
                            </div>
                            <Badge variant={sitemap.autoGenerate ? "default" : "secondary"}>
                              {sitemap.autoGenerate ? 'Auto' : 'Manual'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Include Images</span>
                            <Badge variant="outline">{sitemap.includeImages ? 'Yes' : 'No'}</Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Include News</span>
                            <Badge variant="outline">{sitemap.includeNews ? 'Yes' : 'No'}</Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Entries</span>
                            <Badge variant="outline">{sitemap.entries?.length || 0}</Badge>
                          </div>
                          {sitemap.lastGenerated && (
                            <div className="text-xs text-muted-foreground">
                              Last generated: {formatDate(new Date(sitemap.lastGenerated), 'PPp')}
                            </div>
                          )}
                        </CardContent>
                        <CardFooter className="pt-0">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => regenerateSitemapMutation.mutate(sitemap.id)}
                            disabled={regenerateSitemapMutation.isPending}
                            data-testid={`btn-regenerate-${sitemap.language}`}
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Regenerate
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Defaults Tab */}
          <TabsContent value="defaults" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Global SEO Defaults</CardTitle>
                  <CardDescription>Default SEO settings applied when page-specific settings are not defined</CardDescription>
                </div>
                <Button onClick={() => initializeDefaultsMutation.mutate()} disabled={initializeDefaultsMutation.isPending} data-testid="btn-init-defaults">
                  <Plus className="h-4 w-4 mr-2" />
                  Initialize All Languages
                </Button>
              </CardHeader>
              <CardContent>
                {defaultsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : seoDefaults.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No defaults configured. Click "Initialize All Languages" to create defaults for all 7 languages.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {seoDefaults.map(def => (
                      <Card key={def.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => openEditDefault(def)} data-testid={`card-default-${def.language}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{LANGUAGE_FLAGS[def.language]}</span>
                            <span className="font-medium">{LANGUAGE_NAMES[def.language]}</span>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <span className="text-muted-foreground">Title:</span>
                            <p className="truncate font-medium">{def.defaultTitle}</p>
                          </div>
                          <div className="text-sm">
                            <span className="text-muted-foreground">Description:</span>
                            <p className="line-clamp-2 text-muted-foreground">{def.defaultDescription}</p>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Suffix: {def.titleSuffix}
                          </div>
                        </CardContent>
                        <CardFooter className="pt-0">
                          <Button variant="ghost" size="sm" className="w-full">
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Robots Tab */}
          <TabsContent value="robots" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Robots.txt Configuration</CardTitle>
                <CardDescription>Control how search engines crawl your website</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Label htmlFor="robots-active" className="font-medium">Enable Custom Robots.txt</Label>
                  <Switch 
                    id="robots-active" 
                    checked={robotsActive} 
                    onCheckedChange={setRobotsActive}
                    data-testid="switch-robots-active"
                  />
                </div>
                <div>
                  <Label>Robots.txt Content</Label>
                  <Textarea 
                    value={robotsContent}
                    onChange={(e) => setRobotsContent(e.target.value)}
                    rows={15}
                    className="font-mono text-sm"
                    placeholder={`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Sitemap: https://hp-chiptuningfiles.com/sitemap.xml`}
                    data-testid="textarea-robots"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                      <ExternalLink className="h-3 w-3" />
                      View live robots.txt
                    </a>
                  </div>
                  <Button 
                    onClick={() => updateRobotsMutation.mutate({ content: robotsContent, isActive: robotsActive })}
                    disabled={updateRobotsMutation.isPending}
                    data-testid="btn-save-robots"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Page Dialog */}
        <Dialog open={pageDialogOpen} onOpenChange={setPageDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-page">
            <DialogHeader>
              <DialogTitle>{editingPage ? 'Edit SEO Page' : 'Add New SEO Page'}</DialogTitle>
              <DialogDescription>Configure SEO settings for this page across all languages</DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Page Key</Label>
                  <Input 
                    value={pageForm.pageKey}
                    onChange={(e) => setPageForm(p => ({ ...p, pageKey: e.target.value }))}
                    placeholder="homepage"
                    data-testid="input-page-key"
                  />
                </div>
                <div>
                  <Label>Route</Label>
                  <Input 
                    value={pageForm.route}
                    onChange={(e) => setPageForm(p => ({ ...p, route: e.target.value }))}
                    placeholder="/"
                    data-testid="input-page-route"
                  />
                </div>
                <div>
                  <Label>Page Group</Label>
                  <Select value={pageForm.pageGroup} onValueChange={(v) => setPageForm(p => ({ ...p, pageGroup: v }))}>
                    <SelectTrigger data-testid="select-page-group">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_GROUPS.map(g => (
                        <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  checked={pageForm.isActive}
                  onCheckedChange={(checked) => setPageForm(p => ({ ...p, isActive: checked }))}
                  data-testid="switch-page-active"
                />
                <Label>Page is Active</Label>
              </div>

              <Tabs defaultValue="en">
                <TabsList className="mb-4">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <TabsTrigger key={lang} value={lang} className="gap-1">
                      {LANGUAGE_FLAGS[lang]} {lang.toUpperCase()}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {SUPPORTED_LANGUAGES.map(lang => (
                  <TabsContent key={lang} value={lang} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div>
                          <Label>Title</Label>
                          <Input 
                            value={pageForm.translations[lang]?.title || ''}
                            onChange={(e) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], title: e.target.value }
                              }
                            }))}
                            placeholder="Page Title"
                            data-testid={`input-title-${lang}`}
                          />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Textarea 
                            value={pageForm.translations[lang]?.description || ''}
                            onChange={(e) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], description: e.target.value }
                              }
                            }))}
                            placeholder="Meta description for search engines"
                            rows={3}
                            data-testid={`input-description-${lang}`}
                          />
                        </div>
                        <div>
                          <Label>Keywords</Label>
                          <Input 
                            value={pageForm.translations[lang]?.keywords || ''}
                            onChange={(e) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], keywords: e.target.value }
                              }
                            }))}
                            placeholder="keyword1, keyword2, keyword3"
                            data-testid={`input-keywords-${lang}`}
                          />
                        </div>
                        <div>
                          <Label>OG Title</Label>
                          <Input 
                            value={pageForm.translations[lang]?.ogTitle || ''}
                            onChange={(e) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], ogTitle: e.target.value }
                              }
                            }))}
                            placeholder="Open Graph title (defaults to page title)"
                            data-testid={`input-og-title-${lang}`}
                          />
                        </div>
                        <div>
                          <Label>OG Description</Label>
                          <Textarea 
                            value={pageForm.translations[lang]?.ogDescription || ''}
                            onChange={(e) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], ogDescription: e.target.value }
                              }
                            }))}
                            placeholder="Open Graph description"
                            rows={2}
                            data-testid={`input-og-description-${lang}`}
                          />
                        </div>
                        <div>
                          <Label>Robots</Label>
                          <Select 
                            value={pageForm.translations[lang]?.robots || 'index, follow'}
                            onValueChange={(v) => setPageForm(p => ({
                              ...p,
                              translations: {
                                ...p.translations,
                                [lang]: { ...p.translations[lang], robots: v }
                              }
                            }))}
                          >
                            <SelectTrigger data-testid={`select-robots-${lang}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="index, follow">index, follow</SelectItem>
                              <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                              <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                              <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <Label>Live Preview</Label>
                        <div className="space-y-4">
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Google Search Result</p>
                            <GooglePreview 
                              title={pageForm.translations[lang]?.title || ''} 
                              description={pageForm.translations[lang]?.description || ''}
                              url={`hp-chiptuningfiles.com${pageForm.route}`}
                            />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Twitter/Social Card</p>
                            <TwitterPreview 
                              title={pageForm.translations[lang]?.ogTitle || pageForm.translations[lang]?.title || ''} 
                              description={pageForm.translations[lang]?.ogDescription || pageForm.translations[lang]?.description || ''}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPageDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleSavePage}
                disabled={createPageMutation.isPending || updatePageMutation.isPending}
                data-testid="btn-save-page"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingPage ? 'Update Page' : 'Create Page'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Snippet Dialog */}
        <Dialog open={snippetDialogOpen} onOpenChange={setSnippetDialogOpen}>
          <DialogContent className="max-w-2xl" data-testid="dialog-snippet">
            <DialogHeader>
              <DialogTitle>{editingSnippet ? 'Edit Rich Snippet' : 'Add Rich Snippet'}</DialogTitle>
              <DialogDescription>Configure structured data for enhanced search results</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Snippet Type</Label>
                  <Select value={snippetForm.snippetType} onValueChange={(v) => setSnippetForm(p => ({ ...p, snippetType: v }))}>
                    <SelectTrigger data-testid="select-snippet-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SNIPPET_TYPES.map(t => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Name</Label>
                  <Input 
                    value={snippetForm.name}
                    onChange={(e) => setSnippetForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="My Organization Schema"
                    data-testid="input-snippet-name"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  checked={snippetForm.isActive}
                  onCheckedChange={(checked) => setSnippetForm(p => ({ ...p, isActive: checked }))}
                  data-testid="switch-snippet-active"
                />
                <Label>Snippet is Active</Label>
              </div>
              <div>
                <Label>Apply to Pages (comma-separated, or * for all)</Label>
                <Input 
                  value={snippetForm.applyToPages.join(', ')}
                  onChange={(e) => setSnippetForm(p => ({ 
                    ...p, 
                    applyToPages: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  }))}
                  placeholder="homepage, about, contact OR *"
                  data-testid="input-snippet-pages"
                />
              </div>
              <div>
                <Label>Schema Data (JSON-LD)</Label>
                <Textarea 
                  value={snippetForm.schemaData}
                  onChange={(e) => setSnippetForm(p => ({ ...p, schemaData: e.target.value }))}
                  rows={10}
                  className="font-mono text-sm"
                  placeholder={`{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "HP Chiptuningfiles",
  "url": "https://hp-chiptuningfiles.com"
}`}
                  data-testid="textarea-snippet-schema"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSnippetDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleSaveSnippet}
                disabled={createSnippetMutation.isPending || updateSnippetMutation.isPending}
                data-testid="btn-save-snippet"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingSnippet ? 'Update Snippet' : 'Create Snippet'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Defaults Dialog */}
        <Dialog open={defaultsDialogOpen} onOpenChange={setDefaultsDialogOpen}>
          <DialogContent className="max-w-2xl" data-testid="dialog-defaults">
            <DialogHeader>
              <DialogTitle>
                Edit SEO Defaults - {editingDefault && LANGUAGE_FLAGS[editingDefault.language]} {editingDefault && LANGUAGE_NAMES[editingDefault.language]}
              </DialogTitle>
              <DialogDescription>Configure default SEO settings for this language</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Default Title</Label>
                <Input 
                  value={defaultForm.defaultTitle}
                  onChange={(e) => setDefaultForm(p => ({ ...p, defaultTitle: e.target.value }))}
                  placeholder="HP Chiptuningfiles"
                  data-testid="input-default-title"
                />
              </div>
              <div>
                <Label>Default Description</Label>
                <Textarea 
                  value={defaultForm.defaultDescription}
                  onChange={(e) => setDefaultForm(p => ({ ...p, defaultDescription: e.target.value }))}
                  placeholder="Professional chip tuning files..."
                  rows={3}
                  data-testid="input-default-description"
                />
              </div>
              <div>
                <Label>Default Keywords</Label>
                <Input 
                  value={defaultForm.defaultKeywords}
                  onChange={(e) => setDefaultForm(p => ({ ...p, defaultKeywords: e.target.value }))}
                  placeholder="chip tuning, ECU, remapping"
                  data-testid="input-default-keywords"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Title Suffix</Label>
                  <Input 
                    value={defaultForm.titleSuffix}
                    onChange={(e) => setDefaultForm(p => ({ ...p, titleSuffix: e.target.value }))}
                    placeholder=" | HP Chiptuningfiles"
                    data-testid="input-default-suffix"
                  />
                </div>
                <div>
                  <Label>Twitter Site</Label>
                  <Input 
                    value={defaultForm.twitterSite}
                    onChange={(e) => setDefaultForm(p => ({ ...p, twitterSite: e.target.value }))}
                    placeholder="@hpchiptuning"
                    data-testid="input-default-twitter"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Default OG Image URL</Label>
                  <Input 
                    value={defaultForm.defaultOgImage}
                    onChange={(e) => setDefaultForm(p => ({ ...p, defaultOgImage: e.target.value }))}
                    placeholder="https://..."
                    data-testid="input-default-og-image"
                  />
                </div>
                <div>
                  <Label>Default Twitter Image URL</Label>
                  <Input 
                    value={defaultForm.defaultTwitterImage}
                    onChange={(e) => setDefaultForm(p => ({ ...p, defaultTwitterImage: e.target.value }))}
                    placeholder="https://..."
                    data-testid="input-default-twitter-image"
                  />
                </div>
              </div>
              <div>
                <Label>Facebook App ID</Label>
                <Input 
                  value={defaultForm.facebookAppId}
                  onChange={(e) => setDefaultForm(p => ({ ...p, facebookAppId: e.target.value }))}
                  placeholder="Optional"
                  data-testid="input-default-fb-app"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDefaultsDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleSaveDefault}
                disabled={updateDefaultMutation.isPending}
                data-testid="btn-save-defaults"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Defaults
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Page Confirmation */}
        <AlertDialog open={deletePageId !== null} onOpenChange={() => setDeletePageId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete SEO Page?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this SEO page and all its translations. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => deletePageId && deletePageMutation.mutate(deletePageId)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="btn-confirm-delete-page"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Snippet Confirmation */}
        <AlertDialog open={deleteSnippetId !== null} onOpenChange={() => setDeleteSnippetId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Rich Snippet?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this rich snippet. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => deleteSnippetId && deleteSnippetMutation.mutate(deleteSnippetId)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="btn-confirm-delete-snippet"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
