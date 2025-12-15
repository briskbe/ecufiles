import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Plus, Edit2, Trash2, Eye, Code, Globe, Bold, Italic, List, ListOrdered, Download, Upload } from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/date-utils";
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import type { EmailTemplateWithTranslations, EmailTemplateTranslation, EmailType } from "@shared/schema";
import { EMAIL_TYPES, EMAIL_TYPE_VARIABLES } from "@shared/schema";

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

const EMAIL_TYPE_LABELS: Record<string, string> = {
  ticket_created: "A support ticket has been created (Admin)",
  ticket_created_file_service: "A support ticket has been created for file service (Admin)",
  ticket_open_reminder: "Your support ticket is still open (Customer)",
  ticket_updated_admin: "A support ticket has been updated (Admin)",
  ticket_updated_customer: "Your support ticket has been updated (Customer)",
  vat_number_submitted: "New VAT number submitted (Admin)",
  account_created: "Your account on HP Chiptuningfiles (Customer)",
  account_confirm: "Please confirm your account (Customer)",
  credits_added: "Credits added to your account (Customer)",
  transaction_notification: "Transaction notification (Customer)",
  profile_changes_approved: "Your profile changes are approved (Customer)",
  file_service_assigned: "File service assigned to you (Customer)",
  file_service_ready: "Your file service is ready! (Customer)",
  dynograph_uploaded: "New dynograph has been uploaded (Customer)",
  file_service_submitted: "New file service has been submitted (Admin)",
  order_completed_admin: "An order has been completed (Admin)",
  order_completed_customer: "Your order has been completed (Customer)",
  order_placed_admin: "An order has been placed (Admin)",
  order_placed_customer: "Thank you for your order (Customer)",
};

type TranslationData = {
  subject: string;
  htmlContent: string;
};

function RichTextEditor({ 
  content, 
  onChange, 
  placeholder = "Write your email content here..." 
}: { 
  content: string; 
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="border rounded-md overflow-hidden">
      <div className="flex items-center gap-1 p-2 border-b bg-muted/50">
        <Button
          type="button"
          variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className="h-8 w-8 p-0"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className="h-8 w-8 p-0"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="h-8 w-8 p-0"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className="h-8 w-8 p-0"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>
      <EditorContent 
        editor={editor} 
        className="prose prose-sm prose-invert max-w-none p-3 min-h-[200px] focus:outline-none [&_.ProseMirror]:min-h-[180px] [&_.ProseMirror]:outline-none [&_.ProseMirror]:text-white [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none"
      />
    </div>
  );
}

export default function AdminEmailTemplates() {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplateWithTranslations | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplateWithTranslations | null>(null);
  const [previewLanguage, setPreviewLanguage] = useState("en");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  
  const [name, setName] = useState("");
  const [emailType, setEmailType] = useState<string>("");
  const [description, setDescription] = useState("");
  const [variables, setVariables] = useState("");
  const [defaultLanguage, setDefaultLanguage] = useState("en");
  const [isActive, setIsActive] = useState(true);
  const [activeLanguageTab, setActiveLanguageTab] = useState("en");
  const [translations, setTranslations] = useState<Record<string, TranslationData>>({
    en: { subject: "", htmlContent: "" },
  });

  usePageMeta({ titleKey: "pageTitleAdminEmailTemplates", indexable: false });

  const { data: templates = [], isLoading } = useQuery<EmailTemplateWithTranslations[]>({
    queryKey: ["/api/admin/email-templates"],
    queryFn: async () => {
      const res = await fetch("/api/admin/email-templates", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch templates");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/admin/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create template");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/email-templates"] });
      toast({ title: t("success"), description: t("templateCreated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to create template", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await fetch(`/api/admin/email-templates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update template");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/email-templates"] });
      toast({ title: t("success"), description: t("templateUpdated") });
      closeDialog();
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to update template", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/email-templates/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete template");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/email-templates"] });
      toast({ title: t("success"), description: t("templateDeleted") });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: t("error"), description: "Failed to delete template", variant: "destructive" });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (data: { templates: any[] }) => {
      const res = await fetch("/api/admin/email-templates/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: `HTTP ${res.status}: ${res.statusText}` }));
        throw new Error(errorData.message || `Failed to import (${res.status})`);
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/email-templates"] });
      toast({ 
        title: t("success"), 
        description: `Imported: ${data.created} created, ${data.updated} updated` 
      });
    },
    onError: (error: Error) => {
      toast({ title: t("error"), description: error.message || "Failed to import templates", variant: "destructive" });
    },
  });

  const handleExport = () => {
    window.open("/api/admin/email-templates/export", "_blank");
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.templates || !Array.isArray(data.templates)) {
          toast({ title: t("error"), description: "Invalid file format", variant: "destructive" });
          return;
        }
        importMutation.mutate({ templates: data.templates });
      } catch {
        toast({ title: t("error"), description: "Could not read file", variant: "destructive" });
      }
    };
    input.click();
  };

  const openCreateDialog = () => {
    setEditingTemplate(null);
    setName("");
    setEmailType("");
    setDescription("");
    setVariables("");
    setDefaultLanguage("en");
    setIsActive(true);
    setActiveLanguageTab("en");
    setTranslations({
      en: { subject: "", htmlContent: "" },
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (template: EmailTemplateWithTranslations) => {
    setEditingTemplate(template);
    setName(template.name);
    setEmailType(template.emailType || "");
    setDescription(template.description || "");
    setVariables((template.variables || []).join(", "));
    setDefaultLanguage(template.defaultLanguage || "en");
    setIsActive(template.isActive);
    
    const translationsMap: Record<string, TranslationData> = {};
    template.translations.forEach((t) => {
      translationsMap[t.language] = {
        subject: t.subject,
        htmlContent: t.htmlContent,
      };
    });
    setTranslations(translationsMap);
    setActiveLanguageTab(template.defaultLanguage || "en");
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingTemplate(null);
  };

  const updateTranslation = (language: string, field: keyof TranslationData, value: string) => {
    setTranslations(prev => ({
      ...prev,
      [language]: {
        ...prev[language],
        [field]: value,
      },
    }));
  };

  const addLanguage = (language: string) => {
    if (!translations[language]) {
      setTranslations(prev => ({
        ...prev,
        [language]: { subject: "", htmlContent: "" },
      }));
    }
    setActiveLanguageTab(language);
  };

  const removeLanguage = (language: string) => {
    if (language === defaultLanguage) {
      toast({ title: t("error"), description: "Cannot remove default language", variant: "destructive" });
      return;
    }
    setTranslations(prev => {
      const newTranslations = { ...prev };
      delete newTranslations[language];
      return newTranslations;
    });
    if (activeLanguageTab === language) {
      setActiveLanguageTab(defaultLanguage);
    }
  };

  const hasValidTranslations = () => {
    const defaultTrans = translations[defaultLanguage];
    return defaultTrans && defaultTrans.subject.trim() && defaultTrans.htmlContent.trim();
  };

  const handleSubmit = () => {
    if (!name.trim() || !hasValidTranslations()) {
      toast({ title: t("error"), description: "Name and default language content are required", variant: "destructive" });
      return;
    }
    
    const translationsArray = Object.entries(translations)
      .filter(([_, trans]) => trans.subject.trim() && trans.htmlContent.trim())
      .map(([language, trans]) => ({
        language,
        subject: trans.subject,
        htmlContent: trans.htmlContent,
      }));
    
    const data = { 
      name, 
      emailType: emailType || null,
      description: description || null,
      variables: variables.split(",").map(v => v.trim()).filter(Boolean),
      defaultLanguage,
      isActive,
      translations: translationsArray,
    };
    
    if (editingTemplate) {
      updateMutation.mutate({ id: editingTemplate.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getPreviewTranslation = (template: EmailTemplateWithTranslations, lang: string): EmailTemplateTranslation | undefined => {
    return template.translations.find(t => t.language === lang) 
      || template.translations.find(t => t.language === template.defaultLanguage)
      || template.translations[0];
  };

  const generateEmailPreview = (content: string): string => {
    const baseUrl = window.location.origin;
    const logoUrl = `${baseUrl}/logo-email.png`;
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HP Chiptuningfiles</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0a0a0a;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #141414; border-radius: 12px; overflow: hidden; border: 1px solid #262626;">
          <!-- Header with Logo -->
          <tr>
            <td align="center" style="padding: 32px 40px; background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%); border-bottom: 1px solid #262626;">
              <img src="${logoUrl}" alt="HP Chiptuningfiles" style="max-width: 200px; height: auto;" />
            </td>
          </tr>
          
          <!-- Content Area -->
          <tr>
            <td style="padding: 40px; color: #e5e5e5; font-size: 16px; line-height: 1.6;">
              ${content}
            </td>
          </tr>
          
          <!-- CTA Button -->
          <tr>
            <td align="center" style="padding: 0 40px 40px 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius: 8px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                    <a href="${baseUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; color: #000000; text-decoration: none; font-weight: 600; font-size: 16px;">Go to Platform</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #0d0d0d; border-top: 1px solid #262626;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="color: #737373; font-size: 13px; line-height: 1.5;">
                    <p style="margin: 0 0 8px 0;">HP Chiptuningfiles - Professional ECU Tuning Services</p>
                    <p style="margin: 0;">
                      <a href="${baseUrl}" style="color: #f59e0b; text-decoration: none;">Visit our platform</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <!-- Sub-footer -->
        <table role="presentation" width="600" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 24px 20px; color: #525252; font-size: 12px;">
              <p style="margin: 0;">This is an automated message from HP Chiptuningfiles.</p>
              <p style="margin: 8px 0 0 0;">Please do not reply directly to this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  };

  const availableLanguagesToAdd = SUPPORTED_LANGUAGES.filter(lang => !translations[lang]);
  
  const usedEmailTypes = templates.map(t => t.emailType).filter(Boolean);
  const availableEmailTypes = EMAIL_TYPES.filter(type => 
    !usedEmailTypes.includes(type) || (editingTemplate && editingTemplate.emailType === type)
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("emailTemplates")}</h1>
            {!isLoading && templates.length > 0 && (
              <Badge variant="secondary" className="text-sm" data-testid="badge-template-count">
                {templates.length}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageEmailTemplates")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} data-testid="button-export-templates">
            <Download className="h-4 w-4 mr-2" />
            {t("export")}
          </Button>
          <Button variant="outline" onClick={handleImport} disabled={importMutation.isPending} data-testid="button-import-templates">
            <Upload className="h-4 w-4 mr-2" />
            {t("import")}
          </Button>
          <Button onClick={openCreateDialog} data-testid="button-create-template">
            <Plus className="h-4 w-4 mr-2" />
            {t("createTemplate")}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Mail className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t("noTemplates")}</h3>
            <p className="text-muted-foreground text-center mb-4">{t("noTemplatesDescription")}</p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              {t("createFirstTemplate")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {templates.map((template) => (
            <Card key={template.id} data-testid={`card-template-${template.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      {template.isActive ? (
                        <Badge variant="default" data-testid={`badge-active-${template.id}`}>{t("active")}</Badge>
                      ) : (
                        <Badge variant="secondary" data-testid={`badge-inactive-${template.id}`}>{t("inactive")}</Badge>
                      )}
                    </div>
                    {template.emailType && (
                      <Badge variant="outline" className="mt-1">
                        {EMAIL_TYPE_LABELS[template.emailType] || template.emailType}
                      </Badge>
                    )}
                    {template.description && (
                      <CardDescription className="mt-1">{template.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        setPreviewTemplate(template);
                        setPreviewLanguage(template.defaultLanguage || "en");
                        setIsPreviewOpen(true);
                      }}
                      data-testid={`button-preview-${template.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => openEditDialog(template)}
                      data-testid={`button-edit-${template.id}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setDeleteId(template.id)}
                      data-testid={`button-delete-${template.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    <span className="font-medium">{t("languages")}:</span>
                    <div className="flex gap-1">
                      {template.translations.map(trans => (
                        <Badge 
                          key={trans.language} 
                          variant={trans.language === template.defaultLanguage ? "default" : "outline"}
                          className="text-xs"
                        >
                          {trans.language.toUpperCase()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {template.variables && template.variables.length > 0 && (
                    <div className="flex items-center gap-1">
                      <Code className="h-3 w-3" />
                      <span className="font-medium">{t("variables")}:</span> 
                      {template.variables.map(v => `{{${v}}}`).join(", ")}
                    </div>
                  )}
                  <div>
                    <span className="font-medium">{t("lastUpdated")}:</span> {formatDate(template.updatedAt)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? t("editTemplate") : t("createTemplate")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("templateName")} *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("templateNamePlaceholder")}
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailType">{t("emailType")}</Label>
                <Select value={emailType || "none"} onValueChange={(val) => {
                  const newType = val === "none" ? "" : val;
                  setEmailType(newType);
                  if (newType && EMAIL_TYPE_VARIABLES[newType as EmailType]) {
                    setVariables(EMAIL_TYPE_VARIABLES[newType as EmailType].join(", "));
                  } else {
                    setVariables("");
                  }
                }}>
                  <SelectTrigger data-testid="select-email-type">
                    <SelectValue placeholder={t("selectEmailType")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("noEmailType")}</SelectItem>
                    {availableEmailTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {EMAIL_TYPE_LABELS[type] || type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="description">{t("description")}</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("templateDescriptionPlaceholder")}
                  data-testid="input-template-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="variables">{t("templateVariables")}</Label>
                {emailType && EMAIL_TYPE_VARIABLES[emailType as EmailType] ? (
                  <div className="flex flex-wrap gap-2 p-2 border rounded-md bg-muted/30 min-h-[40px]">
                    {EMAIL_TYPE_VARIABLES[emailType as EmailType].map((varName) => (
                      <button
                        key={varName}
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`{{${varName}}}`);
                          toast({ title: "Copied!", description: `{{${varName}}}` });
                        }}
                        className="px-2 py-1 text-xs font-mono bg-amber-500/20 text-amber-500 rounded hover:bg-amber-500/30 transition-colors cursor-pointer"
                        title={`Click to copy {{${varName}}}`}
                        data-testid={`variable-badge-${varName}`}
                      >
                        {`{{${varName}}}`}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Input
                    id="variables"
                    value={variables}
                    onChange={(e) => setVariables(e.target.value)}
                    placeholder="firstName, lastName, companyName"
                    data-testid="input-template-variables"
                  />
                )}
                <p className="text-xs text-muted-foreground">Click a variable to copy it</p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-2">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                  data-testid="switch-template-active"
                />
                <Label htmlFor="isActive">{t("templateActive")}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Label>{t("defaultLanguage")}:</Label>
                <Select value={defaultLanguage} onValueChange={setDefaultLanguage}>
                  <SelectTrigger className="w-40" data-testid="select-default-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(translations).map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {LANGUAGE_NAMES[lang]} ({lang.toUpperCase()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">{t("languageContent")}</Label>
                {availableLanguagesToAdd.length > 0 && (
                  <Select onValueChange={addLanguage}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder={t("addLanguage")} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableLanguagesToAdd.map((lang) => (
                        <SelectItem key={lang} value={lang}>
                          {LANGUAGE_NAMES[lang]} ({lang.toUpperCase()})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <Tabs value={activeLanguageTab} onValueChange={setActiveLanguageTab}>
                <TabsList className="flex flex-wrap h-auto gap-1 w-full justify-start">
                  {Object.keys(translations).map((lang) => (
                    <TabsTrigger 
                      key={lang} 
                      value={lang}
                      className="relative"
                    >
                      {LANGUAGE_NAMES[lang]}
                      {lang === defaultLanguage && (
                        <Badge variant="secondary" className="ml-1 text-[10px] px-1 py-0">
                          {t("default")}
                        </Badge>
                      )}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {Object.entries(translations).map(([lang, trans]) => (
                  <TabsContent key={lang} value={lang} className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{LANGUAGE_NAMES[lang]} {t("content")}</h4>
                      {lang !== defaultLanguage && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => removeLanguage(lang)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {t("remove")}
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>{t("emailSubject")} *</Label>
                      <Input
                        value={trans.subject}
                        onChange={(e) => updateTranslation(lang, "subject", e.target.value)}
                        placeholder={t("emailSubjectPlaceholder")}
                        data-testid={`input-subject-${lang}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t("emailContent")} *</Label>
                      <RichTextEditor
                        key={`editor-${lang}-${editingTemplate?.id || 'new'}`}
                        content={trans.htmlContent}
                        onChange={(html) => updateTranslation(lang, "htmlContent", html)}
                        placeholder={t("writeEmailContent") || "Write your email content here..."}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("preview")}</Label>
                      <iframe
                        srcDoc={generateEmailPreview(trans.htmlContent)}
                        className="w-full min-h-[200px] border rounded-md"
                        title="Email Preview"
                      />
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!name.trim() || !hasValidTranslations() || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-template"
            >
              {editingTemplate ? t("save") : t("create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>{previewTemplate?.name}</DialogTitle>
              {previewTemplate && previewTemplate.translations.length > 1 && (
                <Select value={previewLanguage} onValueChange={setPreviewLanguage}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {previewTemplate.translations.map((trans) => (
                      <SelectItem key={trans.language} value={trans.language}>
                        {LANGUAGE_NAMES[trans.language]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="text-sm">
                <span className="font-medium">{t("subject")}:</span>{" "}
                {getPreviewTranslation(previewTemplate, previewLanguage)?.subject}
              </div>
              <iframe
                srcDoc={generateEmailPreview(getPreviewTranslation(previewTemplate, previewLanguage)?.htmlContent || "")}
                className="w-full h-[600px] border rounded-md"
                title="Email Preview"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTemplate")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteTemplateConfirm")}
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
    </DashboardLayout>
  );
}
